# Flask Backend - Algo Controller

Routes:
- `POST /start-algo`
- `POST /stop-algo`
- `GET /status`

## Required env vars
- `SERVER_IP` (or `SSH_HOST`)
- `SSH_KEY_PATH` (path to `key.pem`)

Optional:
- `SSH_USER` (default: ubuntu)
- `ALGO_ENTRYPOINT` (default: algo.py)
- `ALGO_OUTPUT_LOG` (default: output.log)
- `PORT` (default: 5000)

## SSH commands used
- Start:
  `ssh -i key.pem ubuntu@SERVER_IP 'nohup python3 algo.py > output.log 2>&1 &'`
- Stop:
  `ssh ubuntu@SERVER_IP 'pkill -f algo.py'`

