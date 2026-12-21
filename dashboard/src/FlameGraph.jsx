
import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

function FlameGraph() {
  const graphRef = useRef(null)

  useEffect(() => {
    const data = {
      name: 'Application',
      children: [
        {
          name: 'API Request',
          children: [
            { name: 'Database Query', value: 40 },
            { name: 'Data Processing', value: 30 }
          ]
        },
        {
          name: 'Background Task',
          children: [
            { name: 'CPU Processing', value: 20 },
            { name: 'File Handling', value: 10 }
          ]
        }
      ]
    }

    const width = 900
    const barHeight = 40
    const height = 220

    const root = d3.hierarchy(data)
      .sum(d => d.value || 0)
      .sort((a, b) => b.value - a.value)

    d3.partition()
      .size([width, 1])(root)

    const svg = d3.select(graphRef.current)
    svg.selectAll('*').remove()

    svg.attr('viewBox', `0 0 ${width} ${height}`)

    const color = d3.scaleOrdinal(d3.schemeTableau10)

    const nodes = root.descendants().filter(d => d.depth > 0)

    const groups = svg.selectAll('g')
      .data(nodes)
      .join('g')
      .attr('transform', d =>
        `translate(${d.x0}, ${height - (d.depth + 1) * barHeight})`
      )

    groups.append('rect')
      .attr('width', d => Math.max(0, d.x1 - d.x0 - 2))
      .attr('height', barHeight - 3)
      .attr('fill', d => color(d.depth))
      .attr('rx', 4)

    groups.append('text')
      .attr('x', 6)
      .attr('y', 23)
      .attr('fill', 'white')
      .style('font-size', '13px')
      .text(d => d.data.name)

    groups.append('title')
      .text(d => `${d.data.name}: ${d.value}`)

  }, [])

  return (
    <div className="flamegraph">
      <h2>D3 Performance Flamegraph</h2>
      <svg ref={graphRef} width="100%" />
    </div>
  )
}

export default FlameGraph
