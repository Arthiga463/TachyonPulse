
import cProfile
import pstats
import time
import os
import json
import io


def profile_application(duration=10):
    """Profile CPU workload and export results."""

    profiler = cProfile.Profile()

    print("TachyonPulse Python Profiler Started")
    print(f"Process ID: {os.getpid()}")
    print(f"Profiling duration: {duration} seconds")

    profiler.enable()

    try:
        end_time = time.time() + duration

        while time.time() < end_time:
            sum(range(10000))
    finally:
        profiler.disable()

    os.makedirs("sampler_engine", exist_ok=True)

    stats_file = "sampler_engine/profile_stats.prof"
    json_file = "sampler_engine/profile_results.json"

    profiler.dump_stats(stats_file)

    stats = pstats.Stats(profiler)
    results = []

    for (filename, line_number, function_name), data in stats.stats.items():
        primitive_calls, total_calls, total_time, cumulative_time, callers = data

        results.append({
            "function": function_name,
            "filename": filename,
            "line_number": line_number,
            "calls": total_calls,
            "total_time": round(total_time, 6),
            "cumulative_time": round(cumulative_time, 6)
        })

    results.sort(
        key=lambda item: item["cumulative_time"],
        reverse=True
    )

    output = {
        "process_id": os.getpid(),
        "duration": duration,
        "total_functions": len(results),
        "functions": results[:10]
    }

    with open(json_file, "w", encoding="utf-8") as file:
        json.dump(output, file, indent=4)

    print("\nProfiling completed!")
    print(f"Profile data saved: {stats_file}")
    print(f"JSON results saved: {json_file}")

    print("\nTop 10 functions:")

    stats.strip_dirs()
    stats.sort_stats("cumulative")
    stats.print_stats(10)


if __name__ == "__main__":
    profile_application()
