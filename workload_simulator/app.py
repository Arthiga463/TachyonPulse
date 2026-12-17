from differential_engine.compare import compare_snapshots
from fastapi import FastAPI, BackgroundTasks, Query
from sampler_engine.async_tracker import capture_async_tasks
from blocker_detector.detector import (
    monitor_event_loop_lag,
    get_blocking_events
)
import asyncio
import time

app = FastAPI(title="TachyonPulse Workload Simulator")

@app.on_event("startup")
async def start_blocker_monitor():
    asyncio.create_task(monitor_event_loop_lag())

# Retain memory to simulate a memory leak.
memory_storage = []


@app.get("/")
def home():
    return {"message": "TachyonPulse application is running!"}


@app.get("/slow")
async def slow_task():
    await asyncio.sleep(2)
    return {"message": "Slow task completed"}


@app.get("/blocking")
async def blocking_task():
    time.sleep(0.05)
    return {"message": "Blocking task completed"}


@app.get("/cpu-spike")
def cpu_spike(seconds: int = Query(default=1, ge=1, le=3)):
    start = time.time()
    count = 0

    while time.time() - start < seconds:
        count += 1

    return {
        "message": "CPU spike simulation completed",
        "iterations": count
    }


@app.get("/memory-leak")
def memory_leak():
    if len(memory_storage) < 20:
        memory_storage.append(bytearray(256 * 1024))

    return {
        "message": "Memory retained for simulation",
        "stored_chunks": len(memory_storage),
        "approximate_memory_kb": len(memory_storage) * 256
    }


def background_job():
    time.sleep(3)
    print("TachyonPulse background task completed")


@app.get("/background")
def run_background_task(background_tasks: BackgroundTasks):
    background_tasks.add_task(background_job)
    return {"message": "Background task started"}


@app.get("/async-tasks")
async def async_tasks(include_stack: bool = Query(default=False)):
    tasks = capture_async_tasks(include_stack=include_stack)

    return {
        "total_tasks": len(tasks),
        "tasks": tasks
    }


# Store active test tasks
test_tasks = set()


async def named_test_task():
    await asyncio.sleep(30)


@app.get("/start-test-task")
async def start_test_task():
    task = asyncio.create_task(
        named_test_task(),
        name="TachyonPulse-Test-Task"
    )

    test_tasks.add(task)
    task.add_done_callback(test_tasks.discard)

    return {
        "message": "Named test task started",
        "task_name": task.get_name()
    }

@app.get("/blocking-events")
async def show_blocking_events():
    events = get_blocking_events()

    return {
        "total_events": len(events),
        "blocking_events": events
    }