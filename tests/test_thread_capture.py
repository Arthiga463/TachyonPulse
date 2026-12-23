
import sys
import os

sys.path.insert(
    0,
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)

from sampler_engine.sampler import capture_thread_stacks


def main():
    threads = capture_thread_stacks()

    print("Total threads captured:", len(threads))

    for thread in threads:
        print("\nThread ID:", thread["thread_id"])
        print("Thread Name:", thread["thread_name"])
        print("Stack Trace:")

        for line in thread["stack"]:
            print(line, end="")


if __name__ == "__main__":
    main()
