
import asyncio
import traceback


def capture_await_chain(coroutine):
    """Capture the chain of coroutines being awaited."""

    await_chain = []
    visited = set()
    current = coroutine

    while current is not None and id(current) not in visited:
        visited.add(id(current))

        code = (
            getattr(current, "cr_code", None)
            or getattr(current, "gi_code", None)
        )

        frame = (
            getattr(current, "cr_frame", None)
            or getattr(current, "gi_frame", None)
        )

        name = (
            code.co_qualname
            if code is not None
            else type(current).__name__
        )

        details = {
            "coroutine": name,
            "file": frame.f_code.co_filename if frame else None,
            "line": frame.f_lineno if frame else None
        }

        await_chain.append(details)

        current = (
            getattr(current, "cr_await", None)
            or getattr(current, "gi_yieldfrom", None)
            or getattr(current, "ag_await", None)
        )

    return await_chain


def capture_async_tasks(include_stack=False):
    """Capture asyncio tasks and their coroutine await chains."""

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
            "stack_frame_count": len(task.get_stack()),
            "await_chain": capture_await_chain(coroutine)
        }

        if include_stack:
            stack = []

            for frame in task.get_stack():
                stack.extend(traceback.format_stack(frame))

            details["stack"] = stack

        task_details.append(details)

    return task_details
