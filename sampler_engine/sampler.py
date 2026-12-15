
import argparse
import subprocess
import sys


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
