
import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

function FlameGraph() {
  const graphRef = useRef(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function fetchProfile() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          'http://127.0.0.1:8000/profile-results',
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error('Unable to load profiling results.')
        }

        const result = await response.json()

        if (result.error) throw new Error(result.error)

        if (!Array.isArray(result.functions)) {
          throw new Error('Invalid profiling data.')
        }

        setProfile(result)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProfile()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!profile || !graphRef.current) return
    console.log("Profile data:", profile)
    console.log("SVG element:", graphRef.current)

    const functions = profile.functions
      .filter(item => Number(item.cumulative_time) >= 0)
      .sort(
        (a, b) =>
          Number(b.cumulative_time) - Number(a.cumulative_time)
      )

    const margin = { top: 20, right: 35, bottom: 45, left: 250 }
    const width = 1000
    const rowHeight = 55
    const height = Math.max(180, functions.length * rowHeight + 70)

    const svg = d3.select(graphRef.current)
    svg.selectAll('*').remove()

    svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMinYMin meet')

    const maxTime = d3.max(
      functions,
      d => Number(d.cumulative_time) || 0
    ) || 1

    const x = d3.scaleLinear()
      .domain([0, maxTime * 1.1])
      .range([margin.left, width - margin.right])

    const y = d3.scaleBand()
      .domain(functions.map((d, i) => i))
      .range([margin.top, margin.top + functions.length * rowHeight])
      .padding(0.25)

    const color = d3.scaleOrdinal(d3.schemeTableau10)

    const chart = svg.append('g')

    chart.append('g')
      .attr('transform', `translate(0, ${margin.top + functions.length * rowHeight})`)
      .call(
        d3.axisBottom(x).ticks(6).tickFormat(d => `${d.toFixed(2)}s`)
      )

    chart.append('g')
      .selectAll('text.function-name')
      .data(functions)
      .join('text')
      .attr('class', 'function-name')
      .attr('x', margin.left - 12)
      .attr('y', (d, i) => y(i) + y.bandwidth() / 2)
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'middle')
      .style('font-size', '12px')
      .text(d => d.function)

    chart.selectAll('rect.function-bar')
      
      .data(functions)
      .join('rect')
      .attr('class', 'function-bar')
      .attr('x', margin.left)
      .attr('y', (d, i) => y(i))
      .attr('width', d =>
        Math.max(2, x(Number(d.cumulative_time) || 0) - margin.left)
      )
      .attr('height', y.bandwidth())
      .attr('fill', d => color(d.function))
      .attr('rx', 5)
      .append('title')
      .text(d =>
        `${d.function}\n` +
        `Calls: ${d.calls}\n` +
        `Total time: ${d.total_time}s\n` +
        `Cumulative time: ${d.cumulative_time}s`
      )

    chart.selectAll('text.time-label')
      .data(functions)
      .join('text')
      .attr('class', 'time-label')
      .attr('x', d =>
        Math.min(
          x(Number(d.cumulative_time) || 0) + 8,
          width - margin.right
        )
      )
      .attr('y', (d, i) => y(i) + y.bandwidth() / 2)
      .attr('dominant-baseline', 'middle')
      .style('font-size', '11px')
      .text(d => `${Number(d.cumulative_time).toFixed(4)}s`)

  }, [profile])

  return (
    <div className="flamegraph">
      <h2>CPU Performance Function Analysis</h2>

      {loading && <p>Loading CPU profiling data...</p>}
      {error && <p>{error}</p>}

      {profile && (
        <>
          <p>
            Process ID: {profile.process_id} |
            Profiling Duration: {profile.duration} seconds
          </p>

          <p>Total Functions: {profile.total_functions}</p>
          <p>Chart drawing area loaded</p>
          <svg
            ref={graphRef}
            width="100%"
            height="400"
            role="img"
            aria-label="CPU function execution time chart"
          >
            <rect
              x="20"
              y="30"
              width="400"
              height="50"
              fill="steelblue"
            />
          </svg>
        </>
      )}
    </div>
  )
}

export default FlameGraph
