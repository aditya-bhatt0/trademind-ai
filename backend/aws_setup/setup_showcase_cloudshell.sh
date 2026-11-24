#!/usr/bin/env bash
# ==============================================================================
# TradeMind AI — Dedicated Showcase AWS CloudShell Setup & Isolation Script
# ==============================================================================
# AWS Account ID: 707604457440
# Target Region: ap-southeast-2 (Sydney)
# Target EC2 Instance: i-0f0fa9fde93af8628
# Dedicated IAM User: trademind-render-showcase-user
# Dedicated IAM Policy: TradeMindRenderShowcasePolicy
# Dedicated SSM Document: TradeMindShowcaseServiceControl
#
# STRICT ISOLATION RULES:
# - Restricts ssm:SendCommand ONLY to TradeMindShowcaseServiceControl.
# - AWS-RunShellScript is strictly disallowed.
# - No access to production EC2 instances or ap-south-1 (Mumbai).
# - Existing IAM roles (TradeMindShowcaseSSMRole, AccountFullAccessRole) are untouched.
# - Waits for SSM Document status to become Active with timeout safety.
# - Sets LatestVersion as DefaultVersion for the custom SSM document and verifies match.
# - Audits existing IAM user permissions (attached policies, inline policies, groups) and fails safely if unexpected.
# - Clearly distinguishes Administrator CloudShell tests from Render IAM user credential tests.
# ==============================================================================

set -euo pipefail

AWS_ACCOUNT_ID="707604457440"
AWS_REGION="ap-southeast-2"
INSTANCE_ID="i-0f0fa9fde93af8628"
IAM_USER_NAME="trademind-render-showcase-user"
IAM_POLICY_NAME="TradeMindRenderShowcasePolicy"
DOCUMENT_NAME="TradeMindShowcaseServiceControl"

echo "=========================================================="
echo " TradeMind AI — Showcase AWS Configuration Setup"
echo " Account: ${AWS_ACCOUNT_ID} | Region: ${AWS_REGION}"
echo " Instance: ${INSTANCE_ID}"
echo "=========================================================="

# 1. Verify Current AWS Session
CALLER_ACCOUNT=$(aws sts get-caller-identity --query "Account" --output text)
if [ "${CALLER_ACCOUNT}" != "${AWS_ACCOUNT_ID}" ]; then
  echo "ERROR: Current AWS session is for account ${CALLER_ACCOUNT}, expected ${AWS_ACCOUNT_ID}." >&2
  exit 1
fi
echo "AWS Account verification passed: ${CALLER_ACCOUNT}"

# 2. Create or Update Custom SSM Command Document
echo ""
echo "[1/6] Configuring SSM Document: ${DOCUMENT_NAME}..."
cat << 'EOF' > /tmp/TradeMindShowcaseServiceControl.json
{
  "schemaVersion": "2.2",
  "description": "TradeMind Showcase Dedicated Service Control Document. Allows starting, stopping, and inspecting trademind-showcase.service on the showcase instance.",
  "parameters": {
    "Operation": {
      "type": "String",
      "description": "Operation to perform on trademind-showcase.service",
      "allowedValues": [
        "start",
        "stop",
        "status"
      ]
    }
  },
  "mainSteps": [
    {
      "action": "aws:runShellScript",
      "name": "ManageShowcaseService",
      "inputs": {
        "runCommand": [
          "MARKER_FILE=\"/home/ec2-user/TradeMind-Showcase/.manual_stop\"",
          "case \"{{ Operation }}\" in",
          "  start)",
          "    rm -f \"$MARKER_FILE\"",
          "    systemctl start trademind-showcase.service",
          "    ;;",
          "  stop)",
          "    touch \"$MARKER_FILE\"",
          "    systemctl stop trademind-showcase.service",
          "    ;;",
          "  status)",
          "    if [ -f \"$MARKER_FILE\" ]; then",
          "      echo \"ManualStop=true\"",
          "    else",
          "      echo \"ManualStop=false\"",
          "    fi",
          "    systemctl show trademind-showcase.service --property=ActiveState,SubState,Result,MainPID --no-pager",
          "    ;;",
          "  *)",
          "    echo \"Unauthorized operation: {{ Operation }}\" >&2",
          "    exit 1",
          "    ;;",
          "esac"
        ]
      }
    }
  ]
}
EOF

if aws ssm describe-document --name "${DOCUMENT_NAME}" --region "${AWS_REGION}" >/dev/null 2>&1; then
  echo "Document '${DOCUMENT_NAME}' exists. Updating content..."
  aws ssm update-document \
    --name "${DOCUMENT_NAME}" \
    --content file:///tmp/TradeMindShowcaseServiceControl.json \
    --document-version "\$LATEST" \
    --region "${AWS_REGION}" >/dev/null
else
  aws ssm create-document \
    --name "${DOCUMENT_NAME}" \
    --content file:///tmp/TradeMindShowcaseServiceControl.json \
    --document-type "Command" \
    --region "${AWS_REGION}" >/dev/null
fi

# Wait until document status is Active (with 60-second timeout safety)
echo "Waiting for SSM Document '${DOCUMENT_NAME}' to reach 'Active' status..."
TIMEOUT_SECONDS=60
ELAPSED=0
STATUS=""
while [ $ELAPSED -lt $TIMEOUT_SECONDS ]; do
  STATUS=$(aws ssm describe-document --name "${DOCUMENT_NAME}" --region "${AWS_REGION}" --query "Document.Status" --output text 2>/dev/null || echo "Pending")
  if [ "${STATUS}" = "Active" ]; then
    echo "Document '${DOCUMENT_NAME}' is Active."
    break
  elif [ "${STATUS}" = "Failed" ]; then
    echo "ERROR: Document '${DOCUMENT_NAME}' entered Failed status." >&2
    exit 1
  fi
  sleep 2
  ELAPSED=$((ELAPSED + 2))
done

if [ "${STATUS}" != "Active" ]; then
  echo "ERROR: Document '${DOCUMENT_NAME}' did not become Active within ${TIMEOUT_SECONDS}s (Status: ${STATUS})." >&2
  exit 1
fi

# Retrieve LatestVersion and explicitly set as DefaultVersion
LATEST_VERSION=$(aws ssm describe-document --name "${DOCUMENT_NAME}" --region "${AWS_REGION}" --query "Document.LatestVersion" --output text)
echo "Setting DefaultVersion to LatestVersion (${LATEST_VERSION})..."
aws ssm update-document-default-version \
  --name "${DOCUMENT_NAME}" \
  --document-version "${LATEST_VERSION}" \
  --region "${AWS_REGION}" >/dev/null

DEFAULT_VERSION=$(aws ssm describe-document --name "${DOCUMENT_NAME}" --region "${AWS_REGION}" --query "Document.DefaultVersion" --output text)
if [ "${DEFAULT_VERSION}" != "${LATEST_VERSION}" ]; then
  echo "ERROR: DefaultVersion (${DEFAULT_VERSION}) does not match LatestVersion (${LATEST_VERSION})." >&2
  exit 1
fi
echo "SSM Document ready: ${DOCUMENT_NAME} (DefaultVersion: ${DEFAULT_VERSION}, LatestVersion: ${LATEST_VERSION})"

# 3. Create or Update Least-Privilege IAM Policy
echo ""
echo "[2/6] Configuring IAM Policy: ${IAM_POLICY_NAME}..."
POLICY_ARN="arn:aws:iam::${AWS_ACCOUNT_ID}:policy/${IAM_POLICY_NAME}"

cat << EOF > /tmp/TradeMindRenderShowcasePolicy.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowShowcaseSSMExecuteCustomDocumentOnly",
      "Effect": "Allow",
      "Action": [
        "ssm:SendCommand"
      ],
      "Resource": [
        "arn:aws:ssm:${AWS_REGION}:${AWS_ACCOUNT_ID}:document/${DOCUMENT_NAME}",
        "arn:aws:ec2:${AWS_REGION}:${AWS_ACCOUNT_ID}:instance/${INSTANCE_ID}"
      ]
    },
    {
      "Sid": "AllowShowcaseSSMCommandTracking",
      "Effect": "Allow",
      "Action": [
        "ssm:GetCommandInvocation",
        "ssm:ListCommands"
      ],
      "Resource": "*"
    },
    {
      "Sid": "AllowShowcaseSSMInstanceDiscovery",
      "Effect": "Allow",
      "Action": [
        "ssm:DescribeInstanceInformation"
      ],
      "Resource": "*"
    }
  ]
}
EOF

if aws iam get-policy --policy-arn "${POLICY_ARN}" >/dev/null 2>&1; then
  echo "Policy '${IAM_POLICY_NAME}' exists. Setting latest version..."
  NON_DEFAULTS=$(aws iam list-policy-versions --policy-arn "${POLICY_ARN}" --query "Versions[?!IsDefaultVersion].VersionId" --output text)
  for v in $NON_DEFAULTS; do
    aws iam delete-policy-version --policy-arn "${POLICY_ARN}" --version-id "$v" || true
    break
  done
  aws iam create-policy-version \
    --policy-arn "${POLICY_ARN}" \
    --policy-document file:///tmp/TradeMindRenderShowcasePolicy.json \
    --set-as-default >/dev/null
else
  aws iam create-policy \
    --policy-name "${IAM_POLICY_NAME}" \
    --policy-document file:///tmp/TradeMindRenderShowcasePolicy.json \
    --description "Least-privilege policy for TradeMind Render backend controlling Showcase EC2" >/dev/null
fi
echo "IAM Policy ready: ${POLICY_ARN}"

# 4. Create or Audit Dedicated IAM User
echo ""
echo "[3/6] Auditing and Configuring Dedicated IAM User: ${IAM_USER_NAME}..."
if ! aws iam get-user --user-name "${IAM_USER_NAME}" >/dev/null 2>&1; then
  aws iam create-user --user-name "${IAM_USER_NAME}" >/dev/null
  echo "Created IAM user: ${IAM_USER_NAME}"
else
  echo "IAM user '${IAM_USER_NAME}' already exists. Auditing existing permissions..."
  
  # Audit attached managed policies
  ATTACHED_POLICIES=$(aws iam list-attached-user-policies --user-name "${IAM_USER_NAME}" --query "AttachedPolicies[*].PolicyArn" --output text)
  for p in $ATTACHED_POLICIES; do
    if [ "${p}" != "${POLICY_ARN}" ]; then
      echo "SECURITY ALERT: Unexpected policy attached to ${IAM_USER_NAME}: ${p}" >&2
      echo "Failing safely. Please detach unauthorized policies manually before proceeding." >&2
      exit 1
    fi
  done

  # Audit inline user policies
  INLINE_POLICIES=$(aws iam list-user-policies --user-name "${IAM_USER_NAME}" --query "PolicyNames" --output text)
  if [ -n "${INLINE_POLICIES}" ] && [ "${INLINE_POLICIES}" != "None" ]; then
    echo "SECURITY ALERT: Unexpected inline policies found on ${IAM_USER_NAME}: ${INLINE_POLICIES}" >&2
    echo "Failing safely. Please review and remove unauthorized inline policies." >&2
    exit 1
  fi

  # Audit group memberships
  USER_GROUPS=$(aws iam list-groups-for-user --user-name "${IAM_USER_NAME}" --query "Groups[*].GroupName" --output text)
  if [ -n "${USER_GROUPS}" ] && [ "${USER_GROUPS}" != "None" ]; then
    echo "SECURITY ALERT: User ${IAM_USER_NAME} is a member of unexpected groups: ${USER_GROUPS}" >&2
    echo "Failing safely. This dedicated Render user must not inherit group permissions." >&2
    exit 1
  fi
  echo "Audit passed: No unexpected policies or group memberships found."
fi

# Attach Showcase policy to user
aws iam attach-user-policy --user-name "${IAM_USER_NAME}" --policy-arn "${POLICY_ARN}"
echo "Attached policy ${POLICY_ARN} to ${IAM_USER_NAME}"

# 5. Manage Programmatic Credentials Safely
echo ""
echo "[4/6] Checking Access Keys for ${IAM_USER_NAME}..."
KEY_COUNT=$(aws iam list-access-keys --user-name "${IAM_USER_NAME}" --query "length(AccessKeyMetadata)" --output text)

NEW_KEY_CREATED=0
if [ "${KEY_COUNT}" -eq 0 ]; then
  echo "Creating new programmatic access key..."
  echo "----------------------------------------------------------------------------------"
  echo "SAVE THESE CREDENTIALS FOR RENDER (DISPLAYED ONCE):"
  aws iam create-access-key --user-name "${IAM_USER_NAME}" --output table
  echo "----------------------------------------------------------------------------------"
  NEW_KEY_CREATED=1
else
  echo "User ${IAM_USER_NAME} already has ${KEY_COUNT} access key(s)."
  echo "Existing keys:"
  aws iam list-access-keys --user-name "${IAM_USER_NAME}" --query "AccessKeyMetadata[*].[AccessKeyId,Status,CreateDate]" --output table
  echo "Note: Never print existing secret keys (AWS does not store them retrievably)."
  echo "If credentials are lost, delete an old key and rerun this script to generate a new pair."
fi

# 6. Verification
echo ""
echo "[5/6] Administrator CloudShell Verification Checks..."
echo "A. Verifying Showcase EC2 SSM Registration in ${AWS_REGION}:"
aws ssm describe-instance-information \
  --filters "Key=InstanceIds,Values=${INSTANCE_ID}" \
  --region "${AWS_REGION}" \
  --query "InstanceInformationList[*].[InstanceId,PingStatus,PlatformName,AgentVersion]" \
  --output table

echo ""
echo "B. Executing Test 'status' via Custom Document '${DOCUMENT_NAME}' as Admin:"
CMD_ID=$(aws ssm send-command \
  --instance-ids "${INSTANCE_ID}" \
  --document-name "${DOCUMENT_NAME}" \
  --parameters '{"Operation":["status"]}' \
  --region "${AWS_REGION}" \
  --query "Command.CommandId" \
  --output text)

echo "Dispatched SSM Command ID: ${CMD_ID}. Awaiting invocation..."
sleep 3
aws ssm get-command-invocation \
  --command-id "${CMD_ID}" \
  --instance-id "${INSTANCE_ID}" \
  --region "${AWS_REGION}" \
  --query "[Status,StandardOutputContent]" \
  --output table

echo ""
echo "[6/6] Render User Permission Verification Guidelines..."
echo "----------------------------------------------------------------------------------"
echo "Notice on Role Distinction:"
echo "1. The command above ran under your current CloudShell Administrator session."
echo "2. The IAM user '${IAM_USER_NAME}' is restricted strictly to:"
echo "   - ssm:SendCommand on document/${DOCUMENT_NAME} and instance/${INSTANCE_ID}"
echo "   - ssm:GetCommandInvocation and ssm:DescribeInstanceInformation"
echo "3. It possesses ZERO access to AWS-RunShellScript, production EC2s, or ap-south-1."
echo "----------------------------------------------------------------------------------"
echo " Setup and Audit Completed Successfully."
echo "=========================================================="
