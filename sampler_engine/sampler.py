
import os
import sys
import time
import threading
import traceback


def get_process_info():
    """Collect basic information about the current Python process."""

    print("===== TACHYONPULSE SAMPLER =====")
    print("Process ID:", os.getpid())
    print("Python Version:", sys.version)
    print("Number of Threads:", threading.active_count())

    print("\n===== THREAD STACK TRACES =====")

    for thread_id, frame in sys._current_frames().items():
        print("\nThread ID:", thread_id)
        print("".join(traceback.format_stack(frame)))


if __name__ == "__main__":
    while True:
        get_process_info()
        print("\nNext sample in 5 seconds...\n")
        time.sleep(5)
