import { useState, useEffect, useRef, useCallback } from 'react';
import { graphApi } from '../../services/graph';
import { entityApi } from '../../services/ontology';
import useAppStore from '../../store/useAppStore';
import * as d3 from 'd3';

export default function GraphExplorer() {
  const [entities, setEntities] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('visual');
  const [sparqlQuery, setSparqlQuery] = useState('SELECT ?s ?p ?o WHERE { ?s ?p ?o } LIMIT 50');
  const [sparqlResult, setSparqlResult] = useState(null);
  const [zoom, setZoom] = useState(1);
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const projectId = useAppStore((s) => s.currentProject?.id);

  useEffect(() => {
    if (projectId) { entityApi.list(projectId).then((res) => setEntities(res.data?.records || [])); }
  }, [projectId]);

  const handleExplore = async (id) => {
    setSelectedEntity(id);
    setLoading(true);
    try { const res = await graphApi.getEntityGraph(projectId, id, 3); setGraphData(res.data); }
    finally { setLoading(false); }
  };

  const renderGraph = useCallback(() => {
    if (!graphData || !svgRef.current || !containerRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const rect = containerRef.current.getBoundingClientRect();
    const w = rect.width, h = rect.height || 560;
    svg.attr('viewBox', [0, 0, w, h]);

    const nodes = graphData.nodes?.map((n) => ({ ...n })) || [];
    const links = graphData.edges?.map((l) => ({ ...l })) || [];
    if (!nodes.length) return;

    const color = (t) => ({ Entity: 'var(--color-node-class)', Attribute: 'var(--color-node-prop)', Activity: 'var(--color-node-activity)' }[t] || 'var(--color-text-muted)');
    const gZoom = svg.append('g');

    const sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d) => d.id).distance(160))
      .force('charge', d3.forceManyBody().strength(-450))
      .force('center', d3.forceCenter(w / 2, h / 2))
      .force('collision', d3.forceCollide().radius(28));

    const zoomBehavior = d3.zoom().scaleExtent([0.3, 3])
      .on('zoom', (e) => { gZoom.attr('transform', e.transform); setZoom(Math.round(e.transform.k * 100) / 100); });
    svg.call(zoomBehavior);

    // Links
    const link = gZoom.append('g').selectAll('line').data(links).join('line')
      .attr('stroke', 'var(--color-border)').attr('stroke-width', 1.5);

    // Link labels
    gZoom.append('g').selectAll('text').data(links).join('text')
      .text((d) => d.label || '').attr('font-size', 9).attr('fill', 'var(--color-text-muted)')
      .attr('text-anchor', 'middle');

    // Nodes
    const nodeG = gZoom.append('g').selectAll('g').data(nodes).join('g')
      .call(d3.drag().on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; }));

    nodeG.append('circle')
      .attr('r', (d) => d.type === 'Entity' ? 22 : 13)
      .attr('fill', (d) => color(d.type))
      .attr('stroke', 'var(--color-bg-white)').attr('stroke-width', 2)
      .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))');

    nodeG.append('text')
      .text((d) => d.label || d.name).attr('dy', (d) => d.type === 'Entity' ? 34 : 24)
      .attr('text-anchor', 'middle').attr('font-size', 10)
      .attr('font-family', 'var(--font-family)').attr('fill', 'var(--color-text-main)');

    sim.on('tick', () => {
      link.attr('x1', (d) => d.source.x).attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x).attr('y2', (d) => d.target.y);
      gZoom.selectAll('g text').filter((d, i) => i < links.length)
        .attr('x', (d) => (d.source.x + d.target.x) / 2).attr('y', (d) => (d.source.y + d.target.y) / 2 - 6);
      nodeG.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });
  }, [graphData]);

  useEffect(() => { if (graphData && tab === 'visual') setTimeout(renderGraph, 100); }, [graphData, tab, renderGraph]);

  const handleSparql = async () => {
    setLoading(true);
    try { const res = await graphApi.sparql(projectId, sparqlQuery); setSparqlResult(res.data); }
    catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const handleExport = async (fmt) => { await graphApi.exportRdf(projectId, fmt); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--topnav-height) - 120px)' }}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>知识图谱</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 2 }}>
            浏览本体知识图谱，支持图遍历、SPARQL 语义查询和多种格式导出
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Tab switcher */}
          <div style={{ display: 'flex', background: 'var(--color-bg-light)', borderRadius: 'var(--radius-sm)', padding: 2 }}>
            {['visual', 'sparql'].map((t) => (
              <button key={t} className={`btn btn-sm ${t === 'visual' ? 'btn-text' : 'btn-text'}`}
                style={{ background: tab === t ? 'var(--color-bg-white)' : 'transparent',
                  boxShadow: tab === t ? 'var(--shadow-xs)' : 'none', fontWeight: tab === t ? 600 : 400,
                  textTransform: 'uppercase', fontSize: 11 }}
                onClick={() => setTab(t)}>
                {t === 'visual' ? '可视化' : 'SPARQL'}
              </button>
            ))}
          </div>
          <select className="form-select" style={{ width: 220 }} value={selectedEntity || ''}
            onChange={(e) => handleExplore(e.target.value ? Number(e.target.value) : null)}>
            <option value="">选择实体浏览图谱...</option>
            {entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('jsonld')}>JSON-LD</button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('turtle')}>Turtle</button>
        </div>
      </div>

      <div ref={containerRef} style={{
        flex: 1, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)', position: 'relative', overflow: 'hidden',
      }}>
        {tab === 'visual' && (
          <>
            {loading && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, background: 'rgba(255,255,255,0.7)', color: 'var(--color-text-sub)' }}>加载图谱中...</div>}
            {graphData && <svg ref={svgRef} style={{ width: '100%', height: '100%' }} />}
            {!graphData && !loading && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
                ← 选择实体以加载知识图谱
              </div>
            )}
            {graphData && (
              <div className="canvas-controls">
                <button className="btn btn-icon btn-sm" onClick={() => { const s = d3.select(svgRef.current); s.transition().duration(300).call(d3.zoom().transform, d3.zoomIdentity); setZoom(1); }}>⊡</button>
                <span style={{ fontSize: 11, color: 'var(--color-text-sub)', padding: '0 8px', minWidth: 48, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
              </div>
            )}
          </>
        )}
        {tab === 'sparql' && (
          <div style={{ padding: 'var(--space-3)' }}>
            <div style={{ marginBottom: 'var(--space-2)' }}>
              <textarea className="form-input" rows={6} value={sparqlQuery}
                onChange={(e) => setSparqlQuery(e.target.value)}
                style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', lineHeight: 1.6 }} />
            </div>
            <button className="btn btn-primary" onClick={handleSparql} disabled={loading}>
              {loading ? '查询中...' : '执行 SPARQL'}
            </button>
            {sparqlResult && (
              <pre style={{ marginTop: 'var(--space-2)', background: 'var(--color-bg-light)', padding: 'var(--space-2)',
                borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)',
                lineHeight: 1.6, maxHeight: 400, overflow: 'auto', border: '1px solid var(--color-border)' }}>
                {JSON.stringify(sparqlResult, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
