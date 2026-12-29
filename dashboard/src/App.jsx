
import { useEffect, useState } from 'react'
import './App.css'
import FlameGraph from './FlameGraph'

function App() {
  const [tasks, setTasks] = useState([])
  const [blockingEvents, setBlockingEvents] = useState([])
  const [comparison, setComparison] = useState({})
  const [snapshot, setSnapshot] = useState(null)
  const [profileResults, setProfileResults] = useState(null)
  const [error, setError] = useState('')

  async function loadDashboard() {
    try {
      const [
        taskResponse,
        blockingResponse,
        comparisonResponse,
        snapshotResponse,
        profileResponse
      ] = await Promise.all([
        fetch('http://127.0.0.1:8000/async-tasks'),
        fetch('http://127.0.0.1:8000/blocking-events'),
        fetch('http://127.0.0.1:8000/compare-snapshots'),
        fetch('http://127.0.0.1:8000/profiler-snapshot'),
        fetch('http://127.0.0.1:8000/profile-results')
      ])

      if (
        !taskResponse.ok ||
        !blockingResponse.ok ||
        !comparisonResponse.ok ||
        !snapshotResponse.ok ||
        !profileResponse.ok
      ) {
        throw new Error('Could not load monitoring data')
      }

      const taskData = await taskResponse.json()
      const blockingData = await blockingResponse.json()
      const comparisonData = await comparisonResponse.json()
      const snapshotData = await snapshotResponse.json()
      const profileData = await profileResponse.json()

      setTasks(taskData.tasks)
      setBlockingEvents(blockingData.blocking_events)
      setComparison(comparisonData.comparison)
      setSnapshot(snapshotData)
      setProfileResults(profileData)
      setError('')
    } catch (err) {
      setError('Cannot connect to FastAPI or load profiling results.')
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  return (
    <div className="dashboard">
      <header>
        <h1>TachyonPulse</h1>
        <p>Python Performance Monitoring Dashboard</p>
        <button onClick={loadDashboard}>Refresh Data</button>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="cards">
        <div className="card">
          <h2>Async Tasks</h2>
          <h3>{tasks.length}</h3>
          <p>Running asyncio tasks</p>
        </div>

        <div className="card">
          <h2>Blocking Events</h2>
          <h3>{blockingEvents.length}</h3>
          <p>Detected event-loop delays</p>
        </div>

        <div className="card">
          <h2>Performance Analysis</h2>
          <h3>{Object.keys(comparison).length}</h3>
          <p>Functions compared</p>
        </div>
      </section>

      <section className="panel">
        <h2>Combined Profiler Snapshot</h2>

        {snapshot ? (
          <>
            <p>Process ID: {snapshot.process_id}</p>
            <p>Async Task Count: {snapshot.async_task_count}</p>
            <p>Thread Count: {snapshot.thread_count}</p>
          </>
        ) : (
          <p>Loading profiler snapshot...</p>
        )}
      </section>

      <section className="panel">
        <h2>CPU Profiling Results</h2>

        {profileResults ? (
          <>
            <p>Profiled Process ID: {profileResults.process_id}</p>
            <p>Profiling Duration: {profileResults.duration} seconds</p>
            <p>Total Functions: {profileResults.total_functions}</p>

            <h3>Top CPU Functions</h3>

            <div className="profile-table">
              <table>
                <thead>
                  <tr>
                    <th>Function</th>
                    <th>Calls</th>
                    <th>Total Time (s)</th>
                    <th>Cumulative Time (s)</th>
                  </tr>
                </thead>

                <tbody>
                  {profileResults.functions.map((item, index) => (
                    <tr key={index}>
                      <td>{item.function}</td>
                      <td>{item.calls}</td>
                      <td>{item.total_time}</td>
                      <td>{item.cumulative_time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p>Loading CPU profiling results...</p>
        )}
      </section>

      <section className="panel">
        <h2>Async Task Details</h2>
        {tasks.map((task, index) => (
          <p key={index}>
            {task.task_name} — {task.coroutine} — {task.status}
          </p>
        ))}
      </section>

      <section className="panel">
        <h2>Thread Details</h2>
        {snapshot?.thread_stacks?.map((thread, index) => (
          <p key={index}>
            {thread.thread_name} — Thread ID: {thread.thread_id}
          </p>
        ))}
      </section>

      <section className="panel">
        <h2>Blocking Events</h2>
        {blockingEvents.length === 0
          ? <p>No blocking events recorded.</p>
          : blockingEvents.map((event, index) => (
              <p key={index}>
                Delay: {event.delay_ms} ms
              </p>
            ))}
      </section>

      <section className="panel">
        <h2>Snapshot Comparison</h2>
        {Object.entries(comparison).map(([name, details]) => (
          <p key={name}>
            {name}: {details.status} ({details.difference})
          </p>
        ))}
      </section>

      <section className="panel">
        <FlameGraph />
      </section>

      <footer>TachyonPulse | Performance Monitoring</footer>
    </div>
  )
}

export default App
