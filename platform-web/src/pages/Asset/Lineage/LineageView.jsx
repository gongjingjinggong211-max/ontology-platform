import { useState, useEffect, useRef, useCallback } from 'react';
import { lineageApi } from '../../../services/asset';
import useAppStore from '../../../store/useAppStore';
import * as d3 from 'd3';

export default function LineageView() {
  const [attributes, setAttributes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState(1);
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const projectId = useAppStore((s) => s.currentProject?.id);

  useEffect(() => {
    if (projectId) { lineageApi.list(projectId).then((res) => setAttributes(res.data?.records || [])); }
  }, [projectId]);

  useEffect(() => {
    if (selectedId && projectId) {
      setLoading(true);
      lineageApi.getGraph(projectId, selectedId).then((res) => { setGraphData(res.data); setLoading(false); });
    }
  }, [selectedId, projectId]);

  const renderGraph = useCallback(() => {
    if (!graphData || !svgRef.current || !containerRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const rect = containerRef.current.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    svg.attr('viewBox', [0, 0, w, h]);

    const nodes = graphData.nodes?.map((n) => ({ ...n })) || [];
    const links = graphData.edges?.map((l) => ({ ...l })) || [];
    if (!nodes.length) return;

    const gRoot = svg.append('g');
    const gZoom = svg.append('g');

    const sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d) => d.id).distance(140))
      .force('charge', d3.forceManyBody().strength(-350))
      .force('center', d3.forceCenter(w / 2, h / 2))
      .force('collision', d3.forceCollide().radius(40));

    const zoomBehavior = d3.zoom()
      .scaleExtent([0.3, 3])
      .on('zoom', (e) => { gZoom.attr('transform', e.transform); setZoom(Math.round(e.transform.k * 100) / 100); });

    svg.call(zoomBehavior);

    // Arrow def
    gZoom.append('defs').append('marker')
      .attr('id', 'arrow').attr('viewBox', '0 -5 10 10').attr('refX', 22).attr('refY', 0)
      .attr('markerWidth', 5).attr('markerHeight', 5).attr('orient', 'auto')
      .append('path').attr('d', 'M0,-5L10,0L0,5').attr('fill', 'var(--color-text-muted)');

    // Links
    const link = gZoom.append('g').selectAll('line').data(links).join('line')
      .attr('stroke', 'var(--color-border)').attr('stroke-width', 1.5).attr('marker-end', 'url(#arrow)');

    // Nodes
    const nodeG = gZoom.append('g').selectAll('g').data(nodes).join('g')
      .call(d3.drag().on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));

    nodeG.append('rect')
      .attr('width', 150).attr('height', 36).attr('x', -75).attr('y', -18)
      .attr('rx', 4)
      .attr('fill', 'var(--color-bg-white)')
      .attr('stroke', 'var(--color-border)').attr('stroke-width', 1)
      .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.04))');

    nodeG.append('rect')
      .attr('width', 3).attr('height', 36).attr('x', -75).attr('y', -18)
      .attr('rx', 2).attr('fill', (d) => d.type === 'column' ? 'var(--color-primary)' : 'var(--color-node-prop)');

    nodeG.append('text')
      .text((d) => d.label || d.name).attr('text-anchor', 'middle').attr('dy', 4)
      .attr('font-size', '11px').attr('font-family', 'var(--font-family)').attr('fill', 'var(--color-text-main)');

    sim.on('tick', () => {
      link.attr('x1', (d) => d.source.x).attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x).attr('y2', (d) => d.target.y);
      nodeG.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });
  }, [graphData]);

  useEffect(() => { if (graphData) renderGraph(); }, [graphData, renderGraph]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--topnav-height) - 120px)' }}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>数据血缘</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 2 }}>
            字段级血缘追踪，选中字段后查看来源 → 转换 → 目标的完整数据流向
          </p>
        </div>
        <select className="form-select" style={{ width: 320 }} value={selectedId || ''}
          onChange={(e) => setSelectedId(e.target.value ? Number(e.target.value) : null)}>
          <option value="">选择字段追踪血缘...</option>
          {attributes.map((a) => (
            <option key={a.id} value={a.id}>{a.metaClassName}.{a.name}</option>
          ))}
        </select>
      </div>

      <div ref={containerRef} style={{
        flex: 1, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)', position: 'relative', overflow: 'hidden',
      }}>
        {loading && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10,
            background: 'rgba(255,255,255,0.7)', color: 'var(--color-text-sub)', fontSize: 'var(--text-sm)' }}>加载中...</div>
        )}
        {graphData && (
          <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />
        )}
        {!graphData && !loading && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
            ← 选择一个字段以查看其血缘关系图
          </div>
        )}

        {/* Canvas control bar */}
        {graphData && (
          <div className="canvas-controls">
            <button className="btn btn-icon btn-sm" onClick={() => { const s = d3.select(svgRef.current); s.transition().duration(300).call(d3.zoom().transform, d3.zoomIdentity); setZoom(1); }} title="自适应">⊡</button>
            <span style={{ fontSize: 11, color: 'var(--color-text-sub)', padding: '0 8px', minWidth: 48, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}
