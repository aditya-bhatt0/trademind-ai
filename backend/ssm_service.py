"""TradeMind AI - AWS SSM Showcase Integration Module

Provides secure, least-privilege AWS SSM orchestration EXCLUSIVELY for the
TradeMind Showcase EC2 instance (SHOWCASE_EC2_INSTANCE_ID in SHOWCASE_AWS_REGION).

Strict Security & Architectural Rules:
- Website Start, Stop, and Status endpoints control ONLY the dedicated Showcase EC2 instance (i-0f0fa9fde93af8628).
- Uses ONLY the custom SSM document: TradeMindShowcaseServiceControl.
  (AWS-RunShellScript is strictly disallowed).
- Supports exactly three fixed operations: 'start', 'stop', 'status'.
- Service name is permanently fixed: 'trademind-showcase.service'.
- Dedicated Showcase AWS credentials ONLY:
  - SHOWCASE_AWS_ACCESS_KEY_ID
  - SHOWCASE_AWS_SECRET_ACCESS_KEY
  (Generic/production AWS credentials are never used or inherited).
- Distinguishes reliably between:
  a. Running: active (running)
  b. Naturally completed: inactive with Result=success and ManualStop=false
  c. Manually stopped: inactive with ManualStop=true
  d. Failed: failed or inactive with non-success error
- Arbitrary commands, instance IDs, and service names from user input are strictly rejected.
- Requires explicit SHOWCASE_EC2_INSTANCE_ID configuration.
- Zero fallback to production configuration.
- Full preservation of frontend API response contract.
"""

from __future__ import annotations

import os
import threading
import time
from dataclasses import asdict, dataclass
from typing import Any, Dict, List, Optional, Tuple

import boto3
from botocore.exceptions import ClientError, EndpointConnectionError, NoCredentialsError, PartialCredentialsError


@dataclass
class AlgoState:
    running: bool = False
    starting: bool = False
    message: str = "Idle"
    started_at: Optional[float] = None
    stopped_at: Optional[float] = None
    last_error: Optional[str] = None
    target_env: str = "showcase"
    instance_id: Optional[str] = None
    ec2_ping_status: Optional[str] = None
    service_state: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


# Global status cache and lock
_status_lock = threading.Lock()
_cached_state = AlgoState()
_last_status_fetch_time: float = 0.0
_STATUS_CACHE_TTL_SEC: float = 3.5  # Cache TTL to accommodate 1.5s polling without exhausting SSM quota

# Fixed constants
SHOWCASE_SERVICE_NAME: str = "trademind-showcase.service"
SHOWCASE_CUSTOM_DOCUMENT: str = "TradeMindShowcaseServiceControl"
ALLOWED_OPERATIONS: Tuple[str, ...] = ("start", "stop", "status")


def get_showcase_config() -> Dict[str, Any]:
    """
    Retrieve dedicated showcase configuration from environment variables.
    
    CRITICAL:
    - Requires SHOWCASE_EC2_INSTANCE_ID to be explicitly set.
    - Zero fallback to production variables (EC2_INSTANCE_ID, SSM_INSTANCE_ID, ALGO_REMOTE_DIR).
    - If SHOWCASE_EC2_INSTANCE_ID is missing or empty, returns configured=False with clear error.
    - Service name and custom SSM document are immutable constants.
    """
    instance_id = (os.getenv("SHOWCASE_EC2_INSTANCE_ID") or "").strip()
    region = (os.getenv("SHOWCASE_AWS_REGION") or "ap-southeast-2").strip()
    algo_dir = (os.getenv("SHOWCASE_ALGO_DIR") or "/home/ec2-user/TradeMind-Showcase").strip()
    exec_mode = (os.getenv("SHOWCASE_EXEC_MODE") or "ssm").strip().lower()

    if not instance_id:
        return {
            "configured": False,
            "error": "SHOWCASE_EC2_INSTANCE_ID is not configured. Dedicated showcase instance is required.",
            "target_env": "showcase",
            "instance_id": None,
            "region": region,
            "algo_dir": algo_dir,
            "exec_mode": exec_mode,
            "service_name": SHOWCASE_SERVICE_NAME,
            "document_name": SHOWCASE_CUSTOM_DOCUMENT,
        }

    return {
        "configured": True,
        "error": None,
        "target_env": "showcase",
        "instance_id": instance_id,
        "region": region,
        "algo_dir": algo_dir,
        "exec_mode": exec_mode,
        "service_name": SHOWCASE_SERVICE_NAME,
        "document_name": SHOWCASE_CUSTOM_DOCUMENT,
    }


def _get_boto3_ssm_client(region: str) -> boto3.client:
    """
    Create a Boto3 SSM client respecting DEDICATED Showcase credentials ONLY.
    
    Strict Isolation:
    - Must use SHOWCASE_AWS_ACCESS_KEY_ID and SHOWCASE_AWS_SECRET_ACCESS_KEY.
    - Never falls back to AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, or generic production credentials.
    """
    showcase_key = (os.getenv("SHOWCASE_AWS_ACCESS_KEY_ID") or "").strip()
    showcase_secret = (os.getenv("SHOWCASE_AWS_SECRET_ACCESS_KEY") or "").strip()
    showcase_token = (os.getenv("SHOWCASE_AWS_SESSION_TOKEN") or "").strip()

    if not showcase_key or not showcase_secret:
        raise NoCredentialsError()

    kwargs: Dict[str, Any] = {
        "region_name": region,
        "aws_access_key_id": showcase_key,
        "aws_secret_access_key": showcase_secret,
    }
    if showcase_token:
        kwargs["aws_session_token"] = showcase_token

    return boto3.client("ssm", **kwargs)


def _check_ssm_instance_online(ssm_client: Any, instance_id: str) -> Tuple[bool, str]:
    """
    Check if the target EC2 instance is reporting 'Online' to AWS SSM.
    Returns: (is_online, ping_status_or_error)
    """
    try:
        resp = ssm_client.describe_instance_information(
            Filters=[{"Key": "InstanceIds", "Values": [instance_id]}]
        )
        info_list = resp.get("InstanceInformationList", [])
        if not info_list:
            return False, "Not Registered in SSM"

        ping_status = info_list[0].get("PingStatus", "Unknown")
        return ping_status.lower() == "online", ping_status
    except ClientError as e:
        code = e.response.get("Error", {}).get("Code", "")
        if "AccessDenied" in code or "Unauthorized" in code:
            return False, "Authentication Failure (AccessDenied)"
        return False, f"SSM Error: {code}"
    except (NoCredentialsError, PartialCredentialsError):
        return False, "Authentication Failure (Missing SHOWCASE_AWS_ACCESS_KEY_ID or SECRET)"
    except Exception as e:
        return False, f"Connection Failure: {str(e)[:80]}"


def _execute_service_operation(
    ssm_client: Any,
    instance_id: str,
    operation: str,
    timeout_seconds: int = 15,
) -> Tuple[int, str]:
    """
    Execute a dedicated service operation ONLY via TradeMindShowcaseServiceControl SSM document.
    
    Security:
    - Operation MUST be strictly one of: 'start', 'stop', 'status'.
    - Only TradeMindShowcaseServiceControl is permitted. AWS-RunShellScript is blocked.
    """
    if operation not in ALLOWED_OPERATIONS:
        raise ValueError(f"Unauthorized SSM operation '{operation}'. Allowed: {ALLOWED_OPERATIONS}")

    try:
        send_resp = ssm_client.send_command(
            InstanceIds=[instance_id],
            DocumentName=SHOWCASE_CUSTOM_DOCUMENT,
            Parameters={"Operation": [operation]},
            TimeoutSeconds=timeout_seconds,
            Comment=f"TradeMind Showcase Service Control ({operation})",
        )
        command_id = send_resp["Command"]["CommandId"]
    except Exception as e:
        return 1, f"SSM SendCommand Error: {str(e)}"

    # Poll for command completion
    start_time = time.time()
    while time.time() - start_time < timeout_seconds:
        time.sleep(1.0)
        try:
            inv = ssm_client.get_command_invocation(
                CommandId=command_id,
                InstanceId=instance_id,
            )
            status = inv.get("Status", "")
            if status in ("Success", "Cancelled", "TimedOut", "Failed"):
                stdout = inv.get("StandardOutputContent", "")
                stderr = inv.get("StandardErrorContent", "")
                exit_code = inv.get("ResponseCode", 0 if status == "Success" else 1)
                return exit_code, (stdout + "\n" + stderr).strip()
        except ssm_client.exceptions.InvocationDoesNotExist:
            continue

    return 1, f"Command execution timed out after {timeout_seconds}s"


def _query_live_ec2_service_state() -> AlgoState:
    """Query live Showcase EC2 and systemd service status via AWS SSM."""
    config = get_showcase_config()

    if not config["configured"]:
        return AlgoState(
            running=False,
            starting=False,
            message="Showcase EC2 Not Configured",
            last_error=config["error"],
            target_env="showcase",
            instance_id=None,
            service_state="unconfigured",
        )

    instance_id = config["instance_id"]
    region = config["region"]

    state = AlgoState(
        target_env="showcase",
        instance_id=instance_id,
    )

    try:
        ssm = _get_boto3_ssm_client(region)
    except NoCredentialsError:
        state.message = "Showcase Credentials Missing"
        state.last_error = "SHOWCASE_AWS_ACCESS_KEY_ID or SHOWCASE_AWS_SECRET_ACCESS_KEY is not set."
        state.running = False
        return state
    except Exception as e:
        state.message = "AWS Client Init Error"
        state.last_error = str(e)
        state.running = False
        return state

    # Step 1: Check if EC2 instance is Online in SSM
    is_online, ping_status = _check_ssm_instance_online(ssm, instance_id)
    state.ec2_ping_status = ping_status

    if not is_online:
        if "Authentication Failure" in ping_status:
            state.message = "AWS Authentication Failure"
            state.last_error = ping_status
        elif ping_status == "Not Registered in SSM":
            state.message = "EC2 Offline (Not in SSM)"
            state.last_error = f"Showcase instance {instance_id} is stopped or SSM Agent is not registered in {region}."
        else:
            state.message = f"EC2 SSM {ping_status}"
            state.last_error = f"SSM ping status is {ping_status} (instance may be offline or starting)."
        state.running = False
        state.starting = False
        return state

    # Step 2: Query service status via dedicated operation
    try:
        rc, output = _execute_service_operation(ssm, instance_id, "status", timeout_seconds=30)
    except Exception as e:
        state.message = "SSM Query Error"
        state.last_error = str(e)
        state.running = False
        return state

    if rc != 0:
        if "timed out" in output.lower():
            state.message = "SSM Command Timeout"
            state.last_error = output
        else:
            state.message = "SSM Query Failed"
            state.last_error = output
        state.running = False
        return state

    # Parse key-value pairs from output (ActiveState, SubState, Result, ManualStop, etc.)
    props: Dict[str, str] = {}
    for line in output.splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            props[k.strip()] = v.strip()

    active_state = props.get("ActiveState", "unknown").lower()
    sub_state = props.get("SubState", "unknown").lower()
    result = props.get("Result", "").lower()
    is_manual_stop = props.get("ManualStop", "false").lower() == "true"
    state.service_state = f"{active_state} ({sub_state})"

    # Lifecycle evaluation
    if active_state == "active" or sub_state == "running":
        # a. Running
        state.running = True
        state.starting = False
        state.message = "Showcase Algo Running (Active)"
        state.last_error = None
    elif active_state == "failed":
        # d. Failed
        state.running = False
        state.starting = False
        state.message = "Showcase Algo Stopped (Failed)"
        state.last_error = f"Service entered failed state (Result: {result})"
    elif active_state == "inactive":
        state.running = False
        state.starting = False
        if is_manual_stop:
            # c. Manually stopped
            state.message = "Showcase Algo Stopped (Manual Stop)"
            state.last_error = None
        elif result == "success":
            # b. Naturally completed
            state.message = "Showcase Algo Completed (Standby)"
            state.last_error = None
        else:
            # d. Non-success inactive state (error/aborted)
            state.message = "Showcase Algo Stopped (Abnormal)"
            state.last_error = f"Service stopped with result: {result or 'unknown'}"
    else:
        state.running = False
        state.starting = False
        state.message = f"Showcase Service: {active_state}"

    return state


def get_current_algo_status(force_refresh: bool = False) -> Dict[str, Any]:
    """
    Get current status with caching to protect against AWS SSM rate limits.
    Returns status dict matching frontend expectations.
    """
    global _last_status_fetch_time, _cached_state

    now = time.time()
    with _status_lock:
        if force_refresh or (now - _last_status_fetch_time > _STATUS_CACHE_TTL_SEC):
            try:
                _cached_state = _query_live_ec2_service_state()
                _last_status_fetch_time = now
            except Exception as e:
                _cached_state.last_error = str(e)
                _cached_state.message = f"Status Error: {str(e)[:60]}"

        return _cached_state.to_dict()


def start_showcase_service(requested_instance_ids: Optional[List[str]] = None) -> Tuple[bool, Dict[str, Any], Optional[str]]:
    """
    Trigger startup of the dedicated showcase systemd service via AWS SSM.
    Returns: (success, status_dict, error_message)
    """
    global _cached_state, _last_status_fetch_time

    config = get_showcase_config()
    if not config["configured"]:
        err = config["error"]
        with _status_lock:
            _cached_state.starting = False
            _cached_state.running = False
            _cached_state.message = "Showcase EC2 Not Configured"
            _cached_state.last_error = err
            return False, _cached_state.to_dict(), err

    target_instance = config["instance_id"]
    region = config["region"]

    # Server-side validation: if client passes an instance ID, enforce that it matches SHOWCASE_EC2_INSTANCE_ID
    if requested_instance_ids:
        for req_id in requested_instance_ids:
            if req_id and req_id != target_instance:
                return False, {}, f"Invalid instance ID '{req_id}'. Only configured Showcase instance ({target_instance}) is permitted."

    # Mark starting
    with _status_lock:
        _cached_state.starting = True
        _cached_state.message = "Starting Showcase Algo..."
        _cached_state.last_error = None

    try:
        ssm = _get_boto3_ssm_client(region)

        # Pre-flight: verify EC2 is online in SSM
        is_online, ping_status = _check_ssm_instance_online(ssm, target_instance)
        if not is_online:
            with _status_lock:
                _cached_state.starting = False
                _cached_state.running = False
                _cached_state.message = f"EC2 Offline ({ping_status})"
                _cached_state.last_error = f"Cannot start algo: Showcase instance {target_instance} is {ping_status}."
                return False, _cached_state.to_dict(), _cached_state.last_error

        # Execute start operation (clears marker and starts service)
        rc, output = _execute_service_operation(ssm, target_instance, "start", timeout_seconds=30)
        if rc != 0:
            raise RuntimeError(f"SSM Start failed (exit {rc}): {output}")

        time.sleep(2.0)
        new_state = _query_live_ec2_service_state()
        new_state.started_at = time.time()

        with _status_lock:
            _cached_state = new_state
            _last_status_fetch_time = time.time()

        return True, _cached_state.to_dict(), None

    except NoCredentialsError:
        err_msg = "SHOWCASE_AWS_ACCESS_KEY_ID or SHOWCASE_AWS_SECRET_ACCESS_KEY is not set."
        with _status_lock:
            _cached_state.starting = False
            _cached_state.running = False
            _cached_state.message = "Showcase Credentials Missing"
            _cached_state.last_error = err_msg
            return False, _cached_state.to_dict(), err_msg

    except Exception as e:
        err_msg = str(e)
        with _status_lock:
            _cached_state.starting = False
            _cached_state.running = False
            _cached_state.message = "Failed to start algo"
            _cached_state.last_error = err_msg
            _cached_state.stopped_at = time.time()
            return False, _cached_state.to_dict(), err_msg


def stop_showcase_service(requested_instance_ids: Optional[List[str]] = None) -> Tuple[bool, Dict[str, Any], Optional[str]]:
    """
    Trigger shutdown of the dedicated showcase systemd service via AWS SSM.
    Returns: (success, status_dict, error_message)
    """
    global _cached_state, _last_status_fetch_time

    config = get_showcase_config()
    if not config["configured"]:
        err = config["error"]
        with _status_lock:
            _cached_state.starting = False
            _cached_state.message = "Showcase EC2 Not Configured"
            _cached_state.last_error = err
            return False, _cached_state.to_dict(), err

    target_instance = config["instance_id"]
    region = config["region"]

    # Server-side validation: if client passes an instance ID, enforce that it matches SHOWCASE_EC2_INSTANCE_ID
    if requested_instance_ids:
        for req_id in requested_instance_ids:
            if req_id and req_id != target_instance:
                return False, {}, f"Invalid instance ID '{req_id}'. Only configured Showcase instance ({target_instance}) is permitted."

    with _status_lock:
        _cached_state.starting = True
        _cached_state.message = "Stopping Showcase Algo..."

    try:
        ssm = _get_boto3_ssm_client(region)

        # Pre-flight: verify EC2 is online in SSM
        is_online, ping_status = _check_ssm_instance_online(ssm, target_instance)
        if not is_online:
            with _status_lock:
                _cached_state.starting = False
                _cached_state.running = False
                _cached_state.message = f"EC2 Offline ({ping_status})"
                _cached_state.last_error = f"Cannot stop algo: Showcase instance {target_instance} is {ping_status}."
                return False, _cached_state.to_dict(), _cached_state.last_error

        # Execute stop operation (sets marker and stops service)
        rc, output = _execute_service_operation(ssm, target_instance, "stop", timeout_seconds=30)
        if rc != 0:
            raise RuntimeError(f"SSM Stop failed (exit {rc}): {output}")

        time.sleep(1.5)
        new_state = _query_live_ec2_service_state()
        new_state.stopped_at = time.time()

        with _status_lock:
            _cached_state = new_state
            _last_status_fetch_time = time.time()

        return True, _cached_state.to_dict(), None

    except NoCredentialsError:
        err_msg = "SHOWCASE_AWS_ACCESS_KEY_ID or SHOWCASE_AWS_SECRET_ACCESS_KEY is not set."
        with _status_lock:
            _cached_state.starting = False
            _cached_state.running = False
            _cached_state.message = "Showcase Credentials Missing"
            _cached_state.last_error = err_msg
            return False, _cached_state.to_dict(), err_msg

    except Exception as e:
        err_msg = str(e)
        with _status_lock:
            _cached_state.starting = False
            _cached_state.message = "Failed to stop algo"
            _cached_state.last_error = err_msg
            return False, _cached_state.to_dict(), err_msg
