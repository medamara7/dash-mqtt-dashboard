import threading
import subprocess
import time
import os
from backend.config import Config
from backend.feature_pipeline import pipeline_instance

class LogTailerWorker(threading.Thread):
    def __init__(self, container_name=None, log_path=None):
        super().__init__()
        self.daemon = True
        self.container_name = container_name or Config.DOCKER_CONTAINER_NAME
        self.log_path = log_path or Config.LOG_FILE_PATH
        self.running = True

        # Internal service client IDs to filter out
        self.internal_client_ids = [
            'http-server',
            'sensor-simulator',
            'LiveMLMonitor',
            'talan_soc_listener'
        ]

        # Ignore standard socket drops, idle timeouts, and clean disconnects
        self.noise_patterns = [
            'bad socket read/write',
            'closed connection',
            'timeout',
            'socket error'
        ]

        # Match explicit authentication & authorization failures only
        self.auth_fail_patterns = [
            'failed authentication',
            'invalid credentials',
            'bad username or password',
            'not authorised',
            'denied'
        ]

        self.auth_attempt_patterns = [
            'new client connected',
            'new connection from'
        ]

    def run(self):
        print(f"[LogTailerWorker] Starting log stream for container: {self.container_name}")
        cmd = ["docker", "exec", self.container_name, "tail", "-f", "-n", "0", self.log_path]

        process = None
        try:
            process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                bufsize=1
            )
        except Exception as e:
            print(f"[LogTailerWorker] Could not launch docker exec command: {e}. Switching to fallback mode.")
            process = None

        if process and process.stdout:
            while self.running and process.poll() is None:
                line = process.stdout.readline()
                if not line:
                    time.sleep(0.1)
                    continue
                self.process_log_line(line)

        print("[LogTailerWorker] Operating in background monitoring fallback mode.")
        while self.running:
            time.sleep(1.0)

    def process_log_line(self, line):
        line_lower = line.lower().strip()
        if not line_lower:
            return

        # Ignore internal service client connection/retry activity
        if any(internal_id in line_lower for internal_id in self.internal_client_ids):
            return

        # Filter standard socket drops, idle timeouts, and clean disconnects
        if any(noise in line_lower for noise in self.noise_patterns):
            return

        # Check for authentication failures
        if any(fail_pattern in line_lower for fail_pattern in self.auth_fail_patterns):
            print(f"[LogTailerWorker] Auth failure detected in logs: {line_lower}")
            pipeline_instance.record_auth_failure()
            return

        # Check for authentication / connection attempts
        if any(att_pattern in line_lower for att_pattern in self.auth_attempt_patterns):
            pipeline_instance.record_auth_attempt()

    def stop(self):
        self.running = False

def start_log_tailer(container_name=None, log_path=None):
    tailer = LogTailerWorker(container_name=container_name, log_path=log_path)
    tailer.start()
    return tailer
