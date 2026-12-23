
import os
import sys
import threading
import traceback
import asyncio

from sampler_engine.async_tracker import capture_async_tasks


def capture_thread_stacks():
    """Capture stack traces of current process threads."""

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


def capture_profiler_snapshot(include_stack=True):
    """Combine async task and thread information."""

    try:
        async_tasks = capture_async_tasks(include_stack=include_stack)
    except RuntimeError:
        async_tasks = []

    thread_stacks = capture_thread_stacks()

    return {
        "process_id": os.getpid(),
        "async_task_count": len(async_tasks),
        "thread_count": len(thread_stacks),
        "async_tasks": async_tasks,
        "thread_stacks": thread_stacks
    }


if __name__ == "__main__":
    snapshot = capture_profiler_snapshot()

    print("TachyonPulse Combined Profiler Snapshot")
    print("Process ID:", snapshot["process_id"])
    print("Async Tasks:", snapshot["async_task_count"])
    print("Threads:", snapshot["thread_count"])
