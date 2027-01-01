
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
  const [loading, setLoading] = useState(false)

  async function loadDashboard() {
    setLoading(true)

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

      setTasks(taskData.tasks || [])
      setBlockingEvents(blockingData.blocking_events || [])
      setComparison(comparisonData.comparison || {})
      setSnapshot(snapshotData)
      setProfileResults(profileData)
      setError('')
    } catch (err) {
      setError('Cannot connect to FastAPI or load profiling results.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  return (
    <div className="dashboard">

      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="brand-label">PYTHON OBSERVABILITY PLATFORM</div>
          <h1>TachyonPulse</h1>
          <p>Real-Time Python Performance Monitoring</p>
        </div>

        <button
          className="refresh-button"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : '↻ Refresh Data'}
        </button>
      </header>

      {/* Error message */}
      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {/* Overview cards */}
      <section className="cards">

        <div className="card metric-card">
          <div className="metric-icon purple">A</div>
          <h2>Async Tasks</h2>
          <h3>{tasks.length}</h3>
          <p>Running asyncio tasks</p>
          <span className="metric-label">ASYNC MONITORING</span>
        </div>

        <div className="card metric-card">
          <div className="metric-icon cyan">B</div>
          <h2>Blocking Events</h2>
          <h3>{blockingEvents.length}</h3>
          <p>Detected event-loop delays</p>
          <span className="metric-label">EVENT LOOP MONITORING</span>
        </div>

        <div className="card metric-card">
          <div className="metric-icon blue">P</div>
          <h2>Performance Analysis</h2>
          <h3>{Object.keys(comparison).length}</h3>
          <p>Functions compared</p>
          <span className="metric-label">PERFORMANCE INSIGHTS</span>
        </div>

      </section>

      {/* Snapshot and CPU information */}
      <div className="content-grid">

        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="section-tag">SYSTEM MONITORING</span>
              <h2>Combined Profiler Snapshot</h2>
            </div>
            <span className="live-indicator">● LIVE DATA</span>
          </div>

          {snapshot ? (
            <div className="snapshot-grid">
              <div className="snapshot-item">
                <span>Process ID</span>
                <strong>{snapshot.process_id}</strong>
              </div>

              <div className="snapshot-item">
                <span>Async Tasks</span>
                <strong>{snapshot.async_task_count}</strong>
              </div>

              <div className="snapshot-item">
                <span>Threads</span>
                <strong>{snapshot.thread_count}</strong>
              </div>
            </div>
          ) : (
            <p>Loading profiler snapshot...</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <span className="section-tag">CPU MONITORING</span>
              <h2>CPU Profiling Results</h2>
            </div>
          </div>

          {profileResults ? (
            <div className="snapshot-grid">
              <div className="snapshot-item">
                <span>Process ID</span>
                <strong>{profileResults.process_id}</strong>
              </div>

              <div className="snapshot-item">
                <span>Duration</span>
                <strong>{profileResults.duration}s</strong>
              </div>

              <div className="snapshot-item">
                <span>Functions</span>
                <strong>{profileResults.total_functions}</strong>
              </div>
            </div>
          ) : (
            <p>Loading CPU profiling results...</p>
          )}
        </section>

      </div>

      {/* CPU profiling table */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-tag">FUNCTION ANALYTICS</span>
            <h2>Top CPU Functions</h2>
          </div>
        </div>

        {profileResults?.functions?.length > 0 ? (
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
        ) : (
          <p>CPU function data is not available.</p>
        )}
      </section>

      {/* Async task details */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-tag">ASYNCIO MONITORING</span>
            <h2>Async Task Details</h2>
          </div>
          <span className="count-badge">{tasks.length} Tasks</span>
        </div>

        <div className="detail-list">
          {tasks.length > 0 ? tasks.map((task, index) => (
            <div className="detail-item" key={index}>
              <div className="detail-main">
                <strong>{task.task_name}</strong>
                <span>{task.coroutine}</span>
              </div>
              <span className="status-badge">{task.status}</span>
            </div>
          )) : (
            <p>No async tasks available.</p>
          )}
        </div>
      </section>

      {/* Thread details */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-tag">THREAD MONITORING</span>
            <h2>Thread Details</h2>
          </div>
          <span className="count-badge">
            {snapshot?.thread_stacks?.length || 0} Threads
          </span>
        </div>

        <div className="detail-list">
          {snapshot?.thread_stacks?.length > 0 ? (
            snapshot.thread_stacks.map((thread, index) => (
              <div className="detail-item" key={index}>
                <div className="detail-main">
                  <strong>{thread.thread_name}</strong>
                  <span>Thread ID: {thread.thread_id}</span>
                </div>
                <span className="status-badge">ACTIVE</span>
              </div>
            ))
          ) : (
            <p>No thread information available.</p>
          )}
        </div>
      </section>

      {/* Blocking events */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-tag">EVENT LOOP ANALYSIS</span>
            <h2>Blocking Events</h2>
          </div>
          <span className="count-badge">
            {blockingEvents.length} Events
          </span>
        </div>

        <div className="detail-list">
          {blockingEvents.length === 0 ? (
            <p>No blocking events recorded.</p>
          ) : (
            blockingEvents.map((event, index) => (
              <div className="detail-item" key={index}>
                <div className="detail-main">
                  <strong>Event Loop Blocking</strong>
                  <span>Detected delay</span>
                </div>
                <span className="warning-badge">
                  {event.delay_ms} ms
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Snapshot comparison */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-tag">PERFORMANCE INSIGHTS</span>
            <h2>Snapshot Comparison</h2>
          </div>
        </div>

        <div className="detail-list">
          {Object.entries(comparison).map(([name, details]) => (
            <div className="detail-item" key={name}>
              <div className="detail-main">
                <strong>{name}</strong>
                <span>Performance difference: {details.difference}</span>
              </div>

              <span className={`comparison-badge ${details.status}`}>
                {details.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* CPU chart */}
      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <span className="section-tag">VISUAL ANALYTICS</span>
            <h2>CPU Performance Function Analysis</h2>
          </div>
        </div>

        <FlameGraph />
      </section>

      <footer>
        <strong>TachyonPulse</strong>
        <p>Python Performance Monitoring Platform</p>
        <span>Async • Threads • CPU Profiling</span>
      </footer>

    </div>
  )
}

export default App
