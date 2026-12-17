
import asyncio
import traceback


def capture_async_tasks(include_stack=False):
    """Capture information about running asyncio tasks."""

    try:
        tasks = asyncio.all_tasks()
    except RuntimeError:
        return []

    task_details = []

    for task in tasks:
        coroutine = task.get_coro()

        details = {
            "task_name": task.get_name(),
            "status": "completed" if task.done() else "pending",
            "coroutine": getattr(
                coroutine,
                "__qualname__",
                type(coroutine).__name__
            ),
            "stack_frame_count": len(task.get_stack())
        }

        if include_stack:
            stack = []

            for frame in task.get_stack():
                stack.extend(traceback.format_stack(frame))

            details["stack"] = stack

        task_details.append(details)

    return task_details
