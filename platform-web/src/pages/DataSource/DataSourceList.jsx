import { useState, useEffect } from 'react';
import { datasourceApi } from '../../services/datasource';
import useAppStore from '../../store/useAppStore';

const TYPE_TAGS = {
  MYSQL: 'primary', POSTGRESQL: 'primary', ORACLE: 'primary',
  HTTP_API: 'warning', FILE_CSV: 'default', MQTT: 'default',
};

export default function DataSourceList() {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, id: null });
  const [schemaModal, setSchemaModal] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [testing, setTesting] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'MYSQL', connectionConfig: { url: '', username: '', password: '' } });
  const projectId = useAppStore((s) => s.currentProject?.id);

  const fetch = async () => {
    if (!projectId) return;
    setLoading(true);
    try { const res = await datasourceApi.list(projectId); setSources(res.data?.records || []); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [projectId]);

  const openNew = () => { setForm({ name: '', type: 'MYSQL', connectionConfig: { url: '', username: '', password: '' } }); setModal({ open: true, id: null }); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.connectionConfig.url.trim()) return;
    await datasourceApi.create(projectId, form);
    setModal({ open: false, id: null });
    fetch();
  };

  const handleTest = async (id) => {
    setTesting(id);
    try {
      await datasourceApi.testConnection(projectId, id);
      fetch();
    } finally { setTesting(null); }
  };

  const handleSchema = async (id) => {
    try {
      const res = await datasourceApi.previewSchema(projectId, id);
      setSchemaModal(res.data);
    } catch { /* ignore */ }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>数据源管理</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 4 }}>
            连接关系型数据库、API、文件等多模态数据源，支持连接测试与 Schema 自动探测
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
          新建数据源
        </button>
      </div>

      <div style={{ background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table className="data-table-expert">
          <thead>
            <tr>
              <th style={{ width: '22%' }}>名称</th>
              <th style={{ width: '10%' }}>类型</th>
              <th style={{ width: '28%' }}>连接地址</th>
              <th style={{ width: '12%' }}>状态</th>
              <th style={{ width: '28%', textAlign: 'right', paddingRight: 16 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>加载中...</td></tr>}
            {!loading && sources.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无数据源</td></tr>
            )}
            {sources.map((s) => (
              <tr key={s.id}>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td><span className={`tag tag-${TYPE_TAGS[s.type] || 'default'}`}>{s.type}</span></td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)' }} className="truncate">
                  {s.connectionConfig?.url || '-'}
                </td>
                <td>
                  <span className={`status-dot ${s.status === 'CONNECTED' ? 'active' : s.status === 'ERROR' ? 'error' : 'idle'}`} />
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)' }}>
                    {s.status === 'CONNECTED' ? '已连接' : s.status === 'ERROR' ? '异常' : '未连接'}
                  </span>
                </td>
                <td style={{ textAlign: 'right', paddingRight: 4 }}>
                  <button className="btn btn-text btn-sm" onClick={() => handleTest(s.id)} disabled={testing === s.id}>
                    {testing === s.id ? '测试中...' : '测试'}
                  </button>
                  <button className="btn btn-text btn-sm" onClick={() => handleSchema(s.id)}>Schema</button>
                  <button className="btn btn-text btn-sm" style={{ color: 'var(--color-danger)' }}
                    onClick={async () => { await datasourceApi.delete(projectId, s.id); fetch(); }}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {modal.open && (
        <>
          <div className="overlay is-visible" onClick={() => setModal({ open: false, id: null })} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 520, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-xl)', zIndex: 'var(--z-modal)', padding: 'var(--space-3)',
          }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>新建数据源</h3>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>名称 *</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="My Database" autoFocus />
                </div>
                <div style={{ width: 160 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>类型 *</label>
                  <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="MYSQL">MySQL</option>
                    <option value="POSTGRESQL">PostgreSQL</option>
                    <option value="ORACLE">Oracle</option>
                    <option value="HTTP_API">HTTP API</option>
                    <option value="FILE_CSV">CSV File</option>
                    <option value="MQTT">MQTT</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>连接 URL *</label>
                <input className="form-input" value={form.connectionConfig.url} placeholder="jdbc:mysql://localhost:3306/mydb"
                  onChange={(e) => setForm({ ...form, connectionConfig: { ...form.connectionConfig, url: e.target.value } })} />
              </div>
              <div className="flex gap-2">
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>用户名</label>
                  <input className="form-input" value={form.connectionConfig.username}
                    onChange={(e) => setForm({ ...form, connectionConfig: { ...form.connectionConfig, username: e.target.value } })} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>密码</label>
                  <input className="form-input" type="password" value={form.connectionConfig.password}
                    onChange={(e) => setForm({ ...form, connectionConfig: { ...form.connectionConfig, password: e.target.value } })} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setModal({ open: false, id: null })}>取消</button>
              <button className="btn btn-primary" onClick={handleSave}>保存</button>
            </div>
          </div>
        </>
      )}

      {/* Schema Modal */}
      {schemaModal && (
        <>
          <div className="overlay is-visible" onClick={() => setSchemaModal(null)} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 720, maxHeight: '80vh', background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-xl)', zIndex: 'var(--z-modal)',
            display: 'flex', flexDirection: 'column',
          }}>
            <div className="drawer-header">
              <h3>Schema 探测结果</h3>
              <button className="btn btn-icon btn-sm" onClick={() => setSchemaModal(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-2)' }}>
              <pre style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', lineHeight: 1.6,
                background: 'var(--color-bg-light)', padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)' }}>
                {JSON.stringify(schemaModal, null, 2)}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
