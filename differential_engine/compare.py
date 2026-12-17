
def compare_snapshots(before, after):
    """Compare two profiler snapshots."""

    results = {}

    all_functions = set(before.keys()) | set(after.keys())

    for function in all_functions:
        before_time = before.get(function, 0)
        after_time = after.get(function, 0)

        difference = after_time - before_time

        results[function] = {
            "before": before_time,
            "after": after_time,
            "difference": difference,
            "status": (
                "regression" if difference > 0
                else "improvement" if difference < 0
                else "unchanged"
            )
        }

    return results


if __name__ == "__main__":
    snapshot_before = {
        "database_query": 100,
        "api_request": 200,
        "data_processing": 150
    }

    snapshot_after = {
        "database_query": 180,
        "api_request": 200,
        "data_processing": 100
    }

    comparison = compare_snapshots(
        snapshot_before,
        snapshot_after
    )

    for function, details in comparison.items():
        print(function, details)
