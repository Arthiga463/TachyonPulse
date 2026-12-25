
import argparse
import subprocess
import sys
import threading
import traceback
import shutil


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
    """Attach py-spy to an external Python process."""

    print(f"Attaching TachyonPulse to process PID: {pid}")

    py_spy_path = shutil.which("py-spy")

    if py_spy_path is None:
        print("Error: py-spy is not installed or not available in PATH.")
        return

    command = [
        py_spy_path,
        "dump",
        "--pid",
        str(pid)
    ]

    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            check=False
        )

        if result.returncode == 0:
            print("\nTachyonPulse Stack Trace")
            print("=======================")
            print(result.stdout)

            output_file = f"stack_snapshot_{pid}.txt"

            with open(output_file, "w", encoding="utf-8") as file:
                file.write(result.stdout)

                print(f"\nStack trace saved to: {output_file}")
        else:
            print("Error capturing process stack:")
            print(result.stderr)

    except KeyboardInterrupt:
        print("\nTachyonPulse profiling stopped.")

    except FileNotFoundError:
        print("Error: Could not find py-spy executable.")


def main():
    parser = argparse.ArgumentParser(
        description="TachyonPulse External PID Attachment Engine"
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
