from fastapi import FastAPI, BackgroundTasks, Query
import asyncio
import time

app = FastAPI(title="TachyonPulse Workload Simulator")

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
