import { useState, useEffect } from 'react';
import { metadataApi } from '../../../services/asset';
import useAppStore from '../../../store/useAppStore';

export default function MetadataList() {
  const [classes, setClasses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const projectId = useAppStore((s) => s.currentProject?.id);

  const fetch = async () => {
    if (!projectId) return;
    setLoading(true);
    try { const res = await metadataApi.listClasses(projectId, { keyword: search }); setClasses(res.data?.records || []); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [projectId, search]);

  const selectClass = async (c) => {
    setSelected(c);
    const res = await metadataApi.listAttributes(projectId, c.id);
    setAttributes(res.data || []);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>元数据管理</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 4 }}>
            浏览从各数据源自动探测到的表结构与字段信息，支持搜索与逐层下钻
          </p>
        </div>
        <div style={{ position: 'relative', width: 280 }}>
          <span style={{ position: 'absolute', left: 10, top: 8, color: 'var(--color-text-muted)', pointerEvents: 'none' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </span>
          <input className="form-input form-input-search" placeholder="搜索表名..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-2)', minHeight: 0 }}>
        {/* Table list */}
        <div style={{ flex: '1 1 55%', background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)', overflow: 'hidden' }}>
          <table className="data-table-expert">
            <thead>
              <tr>
                <th style={{ width: '45%' }}>表 / 集合名</th>
                <th style={{ width: '15%' }}>类型</th>
                <th style={{ width: '40%' }}>所属数据源</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={3} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>加载中...</td></tr>}
              {!loading && classes.length === 0 && (
                <tr><td colSpan={3} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂未探测到元数据，请先连接数据源</td></tr>
              )}
              {classes.map((c) => (
                <tr key={c.id} onClick={() => selectClass(c)}
                  className={selected?.id === c.id ? 'is-selected' : ''}
                  style={{ cursor: 'pointer' }}>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td><span className="tag tag-default">{c.type}</span></td>
                  <td style={{ color: 'var(--color-text-sub)' }}>{c.datasource?.name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Column list (right panel) */}
        <div style={{ flex: '1 1 45%', background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--color-border)', fontSize: 'var(--text-xs)',
            fontWeight: 600, color: 'var(--color-text-sub)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 8v8M8 12h8"/></svg>
            {selected ? `${selected.name} — 字段列表` : '← 选择左侧表查看字段'}
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            {selected && (
              <table className="data-table-expert">
                <thead>
                  <tr>
                    <th>字段名</th>
                    <th>数据类型</th>
                    <th style={{ width: 60 }}>PK</th>
                    <th style={{ width: 60 }}>可空</th>
                  </tr>
                </thead>
                <tbody>
                  {attributes.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 500 }}>{a.name}</td>
                      <td><span className="tag tag-primary">{a.dataType}</span></td>
                      <td>{a.isPrimary ? <span className="tag tag-danger">PK</span> : '-'}</td>
                      <td style={{ color: a.isNullable ? 'var(--color-text-sub)' : 'var(--color-text-main)' }}>
                        {a.isNullable ? 'YES' : 'NO'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
