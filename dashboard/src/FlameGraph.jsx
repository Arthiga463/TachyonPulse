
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

    const functions = profile.functions
      .filter(item => Number(item.cumulative_time) >= 0)
      .sort(
        (a, b) =>
          Number(b.cumulative_time) - Number(a.cumulative_time)
      )

    const margin = { top: 25, right: 100, bottom: 65, left: 270 }
    const width = 1100
    const rowHeight = 60
    const height = Math.max(180, functions.length * rowHeight + 100)

    const svg = d3.select(graphRef.current)
    svg.selectAll('*').remove()

    svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'xMinYMin meet')

    if (functions.length === 0) return

    const maxTime = d3.max(
      functions,
      d => Number(d.cumulative_time) || 0
    ) || 1

    const x = d3.scaleLinear()
      .domain([0, maxTime * 1.15])
      .range([margin.left, width - margin.right])

    const y = d3.scaleBand()
      .domain(functions.map((d, i) => i))
      .range([margin.top, margin.top + functions.length * rowHeight])
      .padding(0.3)

    const color = d3.scaleOrdinal(d3.schemeTableau10)

    const chart = svg.append('g')

    // Horizontal grid lines
    chart.append('g')
      .attr(
        'transform',
        `translate(0, ${margin.top + functions.length * rowHeight})`
      )
      .call(
        d3.axisBottom(x)
          .ticks(6)
          .tickSize(-functions.length * rowHeight)
          .tickFormat(d => `${d.toFixed(2)}s`)
      )
      .call(g => g.select('.domain').attr('stroke', '#64748b'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#334155'))
      .call(g => g.selectAll('.tick text')
        .attr('fill', '#cbd5e1')
        .style('font-size', '13px')
        .style('font-weight', '500')
      )

    // X axis title
    chart.append('text')
      .attr('x', (margin.left + width - margin.right) / 2)
      .attr('y', height - 12)
      .attr('text-anchor', 'middle')
      .attr('fill', '#67e8f9')
      .style('font-size', '14px')
      .style('font-weight', '600')
      .text('Cumulative Execution Time (seconds)')

    // Function names
    chart.selectAll('text.function-name')
      .data(functions)
      .join('text')
      .attr('class', 'function-name')
      .attr('x', margin.left - 15)
      .attr('y', (d, i) => y(i) + y.bandwidth() / 2)
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#f1f5f9')
      .style('font-size', '13px')
      .style('font-weight', '500')
      .text(d => d.function)

    // Animated CPU bars
    chart.selectAll('rect.function-bar')
      .data(functions)
      .join('rect')
      .attr('class', 'function-bar')
      .attr('x', margin.left)
      .attr('y', (d, i) => y(i))
      .attr('width', 0)
      .attr('height', y.bandwidth())
      .attr('fill', d => color(d.function))
      .attr('rx', 7)
      .style('filter', 'drop-shadow(0 2px 5px rgba(0,0,0,0.3))')
      .transition()
      .duration(900)
      .ease(d3.easeCubicOut)
      .attr('width', d =>
        Math.max(2, x(Number(d.cumulative_time) || 0) - margin.left)
      )

    // Bar tooltip
    chart.selectAll('rect.function-bar')
      .append('title')
      .text(d =>
        `${d.function}\n` +
        `Calls: ${d.calls}\n` +
        `Total time: ${d.total_time}s\n` +
        `Cumulative time: ${d.cumulative_time}s`
      )

    // Execution time labels
    chart.selectAll('text.time-label')
      .data(functions)
      .join('text')
      .attr('class', 'time-label')
      .attr('x', d =>
        Math.min(
          x(Number(d.cumulative_time) || 0) + 9,
          width - margin.right + 5
        )
      )
      .attr('y', (d, i) => y(i) + y.bandwidth() / 2)
      .attr('dominant-baseline', 'middle')
      .attr('fill', '#67e8f9')
      .style('font-size', '12px')
      .style('font-weight', '700')
      .text(d => `${Number(d.cumulative_time).toFixed(4)}s`)

  }, [profile])

  return (
    <div className="flamegraph">

      {loading && <p>Loading CPU profiling data...</p>}

      {error && <p className="error">{error}</p>}

      {profile && (
        <>
          <div className="graph-info">
            <span>Process ID: {profile.process_id}</span>
            <span>Duration: {profile.duration} seconds</span>
            <span>Functions: {profile.total_functions}</span>
          </div>

          {profile.functions.length > 0 ? (
            <div className="graph-scroll">
              <svg
                ref={graphRef}
                width="100%"
                height="400"
                role="img"
                aria-label="CPU function execution time chart"
              />
            </div>
          ) : (
            <p>No CPU profiling functions available.</p>
          )}
        </>
      )}

    </div>
  )
}

export default FlameGraph
