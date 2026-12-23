
import argparse
import subprocess
import sys
import threading
import traceback


def capture_thread_stacks():
    """Capture stack traces of threads in the current process."""

    thread_details = []
    frames = sys._current_frames()

    for thread in threading.enumerate():
        frame = frames.get(thread.ident)

        stack = (
            traceback.format_stack(frame)
            if frame is not None
            else []
        )

        thread_details.append({
            "thread_id": thread.ident,
            "thread_name": thread.name,
            "stack": stack
        })

    return thread_details


def attach_to_process(pid):
    print(f"Attaching TachyonPulse to process PID: {pid}")

    command = [
        sys.executable,
        "-m",
        "profiling.sampling",
        "attach",
        str(pid)
    ]

    try:
        subprocess.run(command, check=False)
    except KeyboardInterrupt:
        print("\nTachyonPulse profiling stopped.")


def main():
    parser = argparse.ArgumentParser(
        description="TachyonPulse PID Attachment Engine"
    )

    parser.add_argument(
        "pid",
        type=int,
        help="PID of the running Python process"
    )

    args = parser.parse_args()
    attach_to_process(args.pid)


if __name__ == "__main__":
    main()
