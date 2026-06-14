Tell Blackbox to ADD one more HUGE section:

IMPORTANT ADDITION:

Add a NEW MASSIVE SECTION in the documentation called:

# COMPLETE NEW AWS MACHINE SETUP (FROM ZERO)

This section is EXTREMELY IMPORTANT.

Assume:

* Old AWS EC2 machine is deleted
* New EC2 machine is completely fresh
* User has ZERO setup
* User wants the ENTIRE project to work again from scratch

Write this section in VERY deep detail.

==================================================
INCLUDE THESE EXACT TOPICS
==========================

# PART 1 — CREATE NEW AWS EC2 MACHINE

Explain step-by-step:

* Open AWS Console
* Go to EC2
* Launch instance
* Choose Ubuntu
* Choose instance type
* Create/select key pair
* Configure storage
* Configure security group
* Launch instance

Explain:

* what each option means
* recommended settings
* beginner explanation

==================================================
PART 2 — IAM ROLE FOR SSM
=========================

Explain:

* Why SSM is required
* Why backend cannot work without SSM
* How to create IAM role
* How to attach:
  AmazonSSMManagedInstanceCore

Explain:

* how to attach role to EC2
* how to verify SSM online

Include:

* AWS Console navigation steps

==================================================
PART 3 — CONNECT TO EC2
=======================

Explain:

* EC2 Instance Connect
* SSH alternative
* how to open terminal

==================================================
PART 4 — INSTALL REQUIRED SOFTWARE
==================================

Include ALL commands:

sudo apt update
sudo apt install python3-pip -y
sudo apt install awscli -y

Explain:

* what each command does
* why required

==================================================
PART 5 — CREATE ALGO DIRECTORY
==============================

Include:

mkdir -p /home/ubuntu/TRADING-ALGO-INDICATOR

Explain:

* why folder is needed
* how backend uses this folder

==================================================
PART 6 — UPLOAD algo.py
=======================

Explain:

* where algo.py should go
* how to upload
* SCP method
* WinSCP method
* VSCode remote method
* copy/paste nano method

==================================================
PART 7 — INSTALL SMARTAPI
=========================

VERY IMPORTANT.

Explain FULL SmartAPI installation issue deeply.

Include:

* why SmartApi failed
* why manually worked
* why SSM failed

Include commands:

pip3 install --user smartapi-python

OR actual package if different.

Then explain:

* .local site-packages
* why PYTHONPATH was required

==================================================
PART 8 — CREATE output.log
==========================

Include:

cd /home/ubuntu/TRADING-ALGO-INDICATOR

touch output.log

chmod 777 output.log

Explain:

* why log file needed
* why permissions issue happened

==================================================
PART 9 — MANUAL TEST FIRST
==========================

VERY IMPORTANT.

Before website integration:
show how to manually verify algo works.

Include:

export PYTHONPATH=/home/ubuntu/.local/lib/python3.14/site-packages

nohup /usr/bin/python3 algo.py > output.log 2>&1 &

Explain:

* nohup
* &
* output redirection
* background process

==================================================
PART 10 — VERIFY PROCESS
========================

Include:

ps -ef | grep algo.py

Explain:

* how to know algo really running

==================================================
PART 11 — VERIFY LOGS
=====================

Include:

tail -f output.log

Explain:

* live monitoring
* debugging

==================================================
PART 12 — STOP PROCESS
======================

Include:

sudo pkill -f algo.py

Explain:

* why sudo needed
* why process became root sometimes

==================================================
PART 13 — BACKEND CONFIGURATION FOR NEW AWS MACHINE
===================================================

VERY IMPORTANT.

Explain EXACTLY what must change in project files after creating new EC2.

Explain:

* new SSM_INSTANCE_ID
* AWS_REGION
* ALGO_REMOTE_DIR

Show FULL backend/.env example.

==================================================
PART 14 — HOW TO FIND NEW SSM INSTANCE ID
=========================================

Explain:

* EC2 dashboard
* Instance ID
* format:
  i-xxxxxxxx

==================================================
PART 15 — HOW FRONTEND + BACKEND CONNECT TO NEW AWS
===================================================

Explain:
Frontend
→ Flask
→ AWS CLI
→ SSM
→ EC2

Explain exact communication flow.

==================================================
PART 16 — FINAL FULL TESTING
============================

Write FULL final testing procedure from zero:

1. start backend
2. start frontend
3. click START
4. verify process
5. verify logs
6. click STOP
7. verify process stopped

==================================================
PART 17 — COMMON NEW AWS MACHINE MISTAKES
=========================================

Include:

* forgot IAM role
* wrong instance id
* SmartAPI not installed
* wrong PYTHONPATH
* output.log permission denied
* wrong folder path
* backend not restarted
* frontend polling confusion
* SSM offline

==================================================
VERY IMPORTANT
==============

This section should be:

* extremely beginner friendly
* step-by-step
* very detailed
* no assumptions
* include all commands
* include expected outputs
* include troubleshooting

This NEW AWS MACHINE section should allow ANY beginner to:

* delete old AWS machine
* create brand new EC2
* reconnect project
* run algo successfully again

Add this to MASTER_DOCUMENTATION.md.
