import { useState, useEffect } from 'react';
import api from '../../services/api';

const STATUS_MAP = { DRAFT: 'idle', ACTIVE: 'active', ARCHIVED: 'error' };
const STATUS_LABEL = { DRAFT: '草稿', ACTIVE: '运行中', ARCHIVED: '已归档' };

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, id: null });
  const [form, setForm] = useState({ name: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try { const res = await api.get('/projects'); setProjects(res.data?.records || []); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const openNew = () => { setForm({ name: '', description: '' }); setModal({ open: true, id: null }); };
  const openEdit = (p) => { setForm({ name: p.name, description: p.description || '' }); setModal({ open: true, id: p.id }); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (modal.id) { await api.put(`/projects/${modal.id}`, form); }
    else { await api.post('/projects', form); }
    setModal({ open: false, id: null });
    fetch();
  };

  const handleDelete = async () => {
    await api.delete(`/projects/${deleteTarget.id}`);
    setDeleteTarget(null);
    fetch();
  };

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--color-text-main)' }}>项目管理</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 4 }}>
            创建和管理本体建模项目，每个项目独立隔离数据资产与本体定义
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
          新建项目
        </button>
      </div>

      {/* Table card */}
      <div style={{ background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table className="data-table-expert">
          <thead>
            <tr>
              <th style={{ width: '30%' }}>项目名称</th>
              <th style={{ width: '40%' }}>描述</th>
              <th style={{ width: '12%' }}>状态</th>
              <th style={{ width: '18%', textAlign: 'right', paddingRight: 16 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>加载中...</td></tr>
            )}
            {!loading && projects.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无项目，点击"新建项目"开始</td></tr>
            )}
            {projects.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td style={{ color: 'var(--color-text-sub)', maxWidth: 320 }} className="truncate">{p.description || '-'}</td>
                <td>
                  <span className="status-dot" data-status={STATUS_MAP[p.status] || 'idle'} />
                  <span className={`tag tag-${p.status === 'ACTIVE' ? 'success' : p.status === 'ARCHIVED' ? 'danger' : 'default'}`}>
                    {STATUS_LABEL[p.status] || p.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right', paddingRight: 8 }}>
                  <button className="btn btn-text btn-sm" onClick={() => openEdit(p)}>编辑</button>
                  <button className="btn btn-text btn-sm" style={{ color: 'var(--color-danger)' }}
                    onClick={() => setDeleteTarget(p)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {modal.open && (
        <>
          <div className="overlay is-visible" onClick={() => setModal({ open: false, id: null })} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 480, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-xl)',
            zIndex: 'var(--z-modal)', padding: 'var(--space-3)',
          }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
              {modal.id ? '编辑项目' : '新建项目'}
            </h3>
            <div className="flex flex-col gap-2">
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>
                  项目名称 <span style={{ color: 'var(--color-danger)' }}>*</span>
                </label>
                <input className="form-input" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="输入项目名称" autoFocus />
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>
                  描述
                </label>
                <textarea className="form-input" rows={3} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="项目描述（可选）" />
              </div>
            </div>
            <div className="flex items-center justify-between mt-3" style={{ justifyContent: 'flex-end', gap: 'var(--space-1)' }}>
              <button className="btn btn-secondary" onClick={() => setModal({ open: false, id: null })}>取消</button>
              <button className="btn btn-primary" onClick={handleSave}>保存</button>
            </div>
          </div>
        </>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <>
          <div className="overlay is-visible" onClick={() => setDeleteTarget(null)} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 400, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-xl)',
            zIndex: 'var(--z-modal)', padding: 'var(--space-3)',
          }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 8 }}>确认删除</h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)' }}>
              删除项目 <strong>{deleteTarget.name}</strong> 将同时删除所有关联数据，不可恢复。
            </p>
            <div className="flex items-center gap-1 mt-3" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>取消</button>
              <button className="btn btn-danger" style={{ background: 'var(--color-danger)', color: '#fff', borderColor: 'var(--color-danger)' }}
                onClick={handleDelete}>确认删除</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
