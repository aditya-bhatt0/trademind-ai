"""Test Suite for TradeMind Showcase EC2 Integration

Verifies:
- Showcase-only instance targeting (i-0f0fa9fde93af8628 in ap-southeast-2)
- Production isolation (zero fallback to EC2_INSTANCE_ID or ap-south-1)
- Dedicated Showcase credential selection over production credentials
- Custom-document-only execution (TradeMindShowcaseServiceControl; AWS-RunShellScript strictly blocked)
- Unauthorized operation rejection (only 'start', 'stop', 'status' allowed)
- Fixed service name (trademind-showcase.service cannot be overridden)
- Start, Stop and Status functionality
- Missing credentials and offline EC2 handling
- Server-side validation of instance IDs
"""

import os
import sys
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app
import ssm_service


class TestShowcaseIntegration(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_showcase_config_loading_when_configured(self):
        """Verify showcase configuration correctly reads SHOWCASE_EC2_INSTANCE_ID, region, and dir, with immutable service_name."""
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_REGION": "ap-southeast-2",
            "SHOWCASE_ALGO_DIR": "/home/ec2-user/TradeMind-Showcase",
            "SHOWCASE_SERVICE_NAME": "unauthorized-custom-service.service",
        }):
            config = ssm_service.get_showcase_config()
            self.assertTrue(config["configured"])
            self.assertIsNone(config["error"])
            self.assertEqual(config["target_env"], "showcase")
            self.assertEqual(config["instance_id"], "i-0f0fa9fde93af8628")
            self.assertEqual(config["region"], "ap-southeast-2")
            self.assertEqual(config["algo_dir"], "/home/ec2-user/TradeMind-Showcase")
            # Service name and document name must remain permanently fixed constants
            self.assertEqual(config["service_name"], "trademind-showcase.service")
            self.assertEqual(config["document_name"], "TradeMindShowcaseServiceControl")
            self.assertEqual(ssm_service.SHOWCASE_SERVICE_NAME, "trademind-showcase.service")

    def test_missing_showcase_instance_id_fails_safely(self):
        """Verify that missing or empty SHOWCASE_EC2_INSTANCE_ID fails safely with clear error."""
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "",
            "EC2_INSTANCE_ID": "i-production-instance",
            "SSM_INSTANCE_ID": "i-production-ssm",
        }, clear=False):
            config = ssm_service.get_showcase_config()
            self.assertFalse(config["configured"])
            self.assertIsNotNone(config["error"])
            self.assertIn("SHOWCASE_EC2_INSTANCE_ID is not configured", config["error"])
            self.assertIsNone(config["instance_id"])
            self.assertEqual(config["target_env"], "showcase")

    def test_no_automatic_production_fallback(self):
        """
        Verify that website endpoints NEVER fall back to production instance variables
        even if production variables (EC2_INSTANCE_ID, AWS_REGION, ALGO_REMOTE_DIR) are present.
        """
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "",
            "EC2_INSTANCE_ID": "i-prod12345",
            "AWS_REGION": "ap-south-1",
            "ALGO_REMOTE_DIR": "/home/ubuntu/TRADING-ALGO-INDICATOR",
        }, clear=False):
            config = ssm_service.get_showcase_config()
            self.assertFalse(config["configured"])
            self.assertNotEqual(config["instance_id"], "i-prod12345")
            self.assertIsNone(config["instance_id"])
            self.assertEqual(config["target_env"], "showcase")

    def test_status_when_showcase_unconfigured(self):
        """Verify GET /status reports unconfigured state without crashing or falling back to production."""
        with patch.dict(os.environ, {"SHOWCASE_EC2_INSTANCE_ID": ""}):
            status_data = ssm_service.get_current_algo_status(force_refresh=True)
            self.assertFalse(status_data["running"])
            self.assertFalse(status_data["starting"])
            self.assertIn("Showcase EC2 Not Configured", status_data["message"])
            self.assertIsNone(status_data["instance_id"])
            self.assertEqual(status_data["target_env"], "showcase")

    def test_start_algo_fails_safely_when_unconfigured(self):
        """Verify start_algo fails cleanly when SHOWCASE_EC2_INSTANCE_ID is missing."""
        with patch.dict(os.environ, {"SHOWCASE_EC2_INSTANCE_ID": ""}):
            success, status_dict, err = ssm_service.start_showcase_service()
            self.assertFalse(success)
            self.assertIn("SHOWCASE_EC2_INSTANCE_ID is not configured", err)
            self.assertFalse(status_dict["running"])

    def test_stop_algo_fails_safely_when_unconfigured(self):
        """Verify stop_algo fails cleanly when SHOWCASE_EC2_INSTANCE_ID is missing."""
        with patch.dict(os.environ, {"SHOWCASE_EC2_INSTANCE_ID": ""}):
            success, status_dict, err = ssm_service.stop_showcase_service()
            self.assertFalse(success)
            self.assertIn("SHOWCASE_EC2_INSTANCE_ID is not configured", err)

    def test_start_showcase_service_custom_document_targeting(self):
        """Verify start_showcase_service targets TradeMindShowcaseServiceControl with Operation=['start']."""
        mock_ssm = MagicMock()
        mock_ssm.describe_instance_information.return_value = {
            "InstanceInformationList": [{"PingStatus": "Online"}]
        }
        mock_ssm.send_command.return_value = {
            "Command": {"CommandId": "cmd-test-123"}
        }
        mock_ssm.get_command_invocation.return_value = {
            "Status": "Success",
            "ResponseCode": 0,
            "StandardOutputContent": "ActiveState=active\nSubState=running\nResult=success\n",
            "StandardErrorContent": "",
        }

        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_REGION": "ap-southeast-2",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "TEST_KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "TEST_SECRET",
        }), \
             patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):

            success, status_dict, err = ssm_service.start_showcase_service()
            self.assertTrue(success)
            self.assertIsNone(err)

            mock_ssm.send_command.assert_called()
            operations_called = [
                call[1]["Parameters"]["Operation"][0]
                for call in mock_ssm.send_command.call_args_list
                if "Operation" in call[1]["Parameters"]
            ]
            self.assertIn("start", operations_called)
            doc_names = [call[1]["DocumentName"] for call in mock_ssm.send_command.call_args_list]
            self.assertTrue(all(name == "TradeMindShowcaseServiceControl" for name in doc_names))

    def test_stop_showcase_service_custom_document_targeting(self):
        """Verify stop_showcase_service targets TradeMindShowcaseServiceControl with Operation=['stop']."""
        mock_ssm = MagicMock()
        mock_ssm.describe_instance_information.return_value = {
            "InstanceInformationList": [{"PingStatus": "Online"}]
        }
        mock_ssm.send_command.return_value = {
            "Command": {"CommandId": "cmd-test-456"}
        }
        mock_ssm.get_command_invocation.return_value = {
            "Status": "Success",
            "ResponseCode": 0,
            "StandardOutputContent": "ActiveState=inactive\nSubState=dead\nResult=success\n",
            "StandardErrorContent": "",
        }

        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_REGION": "ap-southeast-2",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "TEST_KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "TEST_SECRET",
        }), \
             patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):

            success, status_dict, err = ssm_service.stop_showcase_service()
            self.assertTrue(success)
            self.assertIsNone(err)

            mock_ssm.send_command.assert_called()
            operations_called = [
                call[1]["Parameters"]["Operation"][0]
                for call in mock_ssm.send_command.call_args_list
                if "Operation" in call[1]["Parameters"]
            ]
            self.assertIn("stop", operations_called)
            doc_names = [call[1]["DocumentName"] for call in mock_ssm.send_command.call_args_list]
            self.assertTrue(all(name == "TradeMindShowcaseServiceControl" for name in doc_names))

    def test_unauthorized_ssm_operation_rejected(self):
        """Verify _execute_service_operation rejects any operation not in ('start', 'stop', 'status')."""
        mock_ssm = MagicMock()
        with self.assertRaises(ValueError) as ctx:
            ssm_service._execute_service_operation(mock_ssm, "i-0f0fa9fde93af8628", "reboot_host")
        self.assertIn("Unauthorized SSM operation", str(ctx.exception))

    def test_dedicated_showcase_credentials_isolation(self):
        """Verify boto3 SSM client strictly requires SHOWCASE_AWS_ACCESS_KEY_ID and never uses production keys."""
        # Case 1: When Showcase keys are provided
        with patch.dict(os.environ, {
            "SHOWCASE_AWS_ACCESS_KEY_ID": "AKIA_SHOWCASE_KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "SECRET_SHOWCASE_KEY",
            "AWS_ACCESS_KEY_ID": "AKIA_PRODUCTION_KEY",
            "AWS_SECRET_ACCESS_KEY": "SECRET_PRODUCTION_KEY",
        }), patch("ssm_service.boto3.client") as mock_boto:
            ssm_service._get_boto3_ssm_client("ap-southeast-2")
            mock_boto.assert_called_once_with(
                "ssm",
                region_name="ap-southeast-2",
                aws_access_key_id="AKIA_SHOWCASE_KEY",
                aws_secret_access_key="SECRET_SHOWCASE_KEY",
            )

        # Case 2: When Showcase keys are missing, it MUST raise NoCredentialsError even if AWS_ACCESS_KEY_ID is present
        with patch.dict(os.environ, {
            "SHOWCASE_AWS_ACCESS_KEY_ID": "",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "",
            "AWS_ACCESS_KEY_ID": "AKIA_PRODUCTION_KEY",
            "AWS_SECRET_ACCESS_KEY": "SECRET_PRODUCTION_KEY",
        }):
            from botocore.exceptions import NoCredentialsError
            with self.assertRaises(NoCredentialsError):
                ssm_service._get_boto3_ssm_client("ap-southeast-2")

    def test_lifecycle_distinguishes_completed_vs_manually_stopped(self):
        """Verify query_live_ec2_service_state accurately distinguishes running, naturally completed, manual stop, and failed."""
        mock_ssm = MagicMock()
        mock_ssm.describe_instance_information.return_value = {
            "InstanceInformationList": [{"PingStatus": "Online"}]
        }

        # Subtest 1: Naturally completed (inactive, Result=success, ManualStop=false)
        mock_ssm.send_command.return_value = {"Command": {"CommandId": "cmd-1"}}
        mock_ssm.get_command_invocation.return_value = {
            "Status": "Success",
            "ResponseCode": 0,
            "StandardOutputContent": "ManualStop=false\nActiveState=inactive\nSubState=dead\nResult=success\n",
            "StandardErrorContent": "",
        }
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "SEC",
        }), patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):
            state = ssm_service._query_live_ec2_service_state()
            self.assertFalse(state.running)
            self.assertEqual(state.message, "Showcase Algo Completed (Standby)")

        # Subtest 2: Manually stopped (inactive, Result=success, ManualStop=true)
        mock_ssm.get_command_invocation.return_value = {
            "Status": "Success",
            "ResponseCode": 0,
            "StandardOutputContent": "ManualStop=true\nActiveState=inactive\nSubState=dead\nResult=success\n",
            "StandardErrorContent": "",
        }
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "SEC",
        }), patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):
            state = ssm_service._query_live_ec2_service_state()
            self.assertFalse(state.running)
            self.assertEqual(state.message, "Showcase Algo Stopped (Manual Stop)")

        # Subtest 3: Running (active, SubState=running)
        mock_ssm.get_command_invocation.return_value = {
            "Status": "Success",
            "ResponseCode": 0,
            "StandardOutputContent": "ManualStop=false\nActiveState=active\nSubState=running\nResult=success\n",
            "StandardErrorContent": "",
        }
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "SEC",
        }), patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):
            state = ssm_service._query_live_ec2_service_state()
            self.assertTrue(state.running)
            self.assertEqual(state.message, "Showcase Algo Running (Active)")

        # Subtest 4: Failed (failed state)
        mock_ssm.get_command_invocation.return_value = {
            "Status": "Success",
            "ResponseCode": 0,
            "StandardOutputContent": "ManualStop=false\nActiveState=failed\nSubState=failed\nResult=exit-code\n",
            "StandardErrorContent": "",
        }
        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "SEC",
        }), patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):
            state = ssm_service._query_live_ec2_service_state()
            self.assertFalse(state.running)
            self.assertEqual(state.message, "Showcase Algo Stopped (Failed)")

    def test_offline_ec2_handling(self):
        """Verify graceful error reporting when Showcase EC2 is offline in SSM."""
        mock_ssm = MagicMock()
        mock_ssm.describe_instance_information.return_value = {
            "InstanceInformationList": [{"PingStatus": "ConnectionLost"}]
        }

        with patch.dict(os.environ, {
            "SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628",
            "SHOWCASE_AWS_REGION": "ap-southeast-2",
            "SHOWCASE_AWS_ACCESS_KEY_ID": "TEST_KEY",
            "SHOWCASE_AWS_SECRET_ACCESS_KEY": "TEST_SECRET",
        }), patch.object(ssm_service, "_get_boto3_ssm_client", return_value=mock_ssm):

            success, status_dict, err = ssm_service.start_showcase_service()
            self.assertFalse(success)
            self.assertIn("ConnectionLost", err)
            self.assertFalse(status_dict["running"])

    def test_start_algo_rejects_unauthorized_instance_id(self):
        """Verify POST /start-algo enforces server-side validation against unauthorized instance IDs."""
        with patch.dict(os.environ, {"SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628"}):
            res = self.client.post("/start-algo", json={"instanceIds": ["i-attacker-ec2-id"]})
            self.assertEqual(res.status_code, 500)
            data = res.get_json()
            self.assertFalse(data.get("ok"))
            self.assertIn("Invalid instance ID", data.get("error", ""))

    def test_stop_algo_rejects_unauthorized_instance_id(self):
        """Verify POST /stop-algo enforces server-side validation against unauthorized instance IDs."""
        with patch.dict(os.environ, {"SHOWCASE_EC2_INSTANCE_ID": "i-0f0fa9fde93af8628"}):
            res = self.client.post("/stop-algo", json={"instanceIds": ["i-attacker-ec2-id"]})
            self.assertEqual(res.status_code, 500)
            data = res.get_json()
            self.assertFalse(data.get("ok"))
            self.assertIn("Invalid instance ID", data.get("error", ""))

    def test_get_status_response_schema(self):
        """Verify GET /status response schema matches existing frontend expectations."""
        res = self.client.get("/status")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("running", data)
        self.assertIn("starting", data)
        self.assertIn("message", data)
        self.assertIn("target_env", data)
        self.assertIn("instance_id", data)
        self.assertIsInstance(data["running"], bool)
        self.assertIsInstance(data["starting"], bool)


if __name__ == "__main__":
    unittest.main()
