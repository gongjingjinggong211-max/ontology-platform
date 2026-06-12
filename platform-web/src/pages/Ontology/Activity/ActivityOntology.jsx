import { useState, useEffect } from 'react';
import { activityApi } from '../../../services/ontology';
import useAppStore from '../../../store/useAppStore';

export default function ActivityOntology() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, id: null });
  const [form, setForm] = useState({ name: '', description: '', inputEntities: [], outputEntities: [] });
  const projectId = useAppStore((s) => s.currentProject?.id);

  const fetch = async () => {
    if (!projectId) return;
    setLoading(true);
    try { const res = await activityApi.list(projectId); setActivities(res.data?.records || []); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [projectId]);

  const openNew = () => { setForm({ name: '', description: '', inputEntities: [], outputEntities: [] }); setModal({ open: true, id: null }); };
  const openEdit = (a) => { setForm({ name: a.name, description: a.description || '', inputEntities: a.inputEntities || [], outputEntities: a.outputEntities || [] }); setModal({ open: true, id: a.id }); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (modal.id) { await activityApi.update(projectId, modal.id, form); }
    else { await activityApi.create(projectId, form); }
    setModal({ open: false, id: null });
    fetch();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>活动本体建模</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 4 }}>
            定义业务流程中的活动节点、输入输出实体和活动链关系，支持流程推理
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
          新建活动
        </button>
      </div>

      <div style={{ background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table className="data-table-expert">
          <thead>
            <tr>
              <th style={{ width: '20%' }}>活动名</th>
              <th style={{ width: '22%' }}>输入实体</th>
              <th style={{ width: '22%' }}>输出实体</th>
              <th style={{ width: '20%' }}>描述</th>
              <th style={{ width: '16%', textAlign: 'right', paddingRight: 16 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>加载中...</td></tr>}
            {!loading && activities.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无活动定义</td></tr>
            )}
            {activities.map((a) => (
              <tr key={a.id}>
                <td style={{ fontWeight: 600 }}>{a.name}</td>
                <td>{(a.inputEntities || []).map((e, i) => <span key={i} className="tag tag-success" style={{ marginRight: 4 }}>{e}</span>)}</td>
                <td>{(a.outputEntities || []).map((e, i) => <span key={i} className="tag tag-primary" style={{ marginRight: 4 }}>{e}</span>)}</td>
                <td style={{ color: 'var(--color-text-sub)', maxWidth: 200 }} className="truncate">{a.description || '-'}</td>
                <td style={{ textAlign: 'right', paddingRight: 4 }}>
                  <button className="btn btn-text btn-sm" onClick={() => openEdit(a)}>编辑</button>
                  <button className="btn btn-text btn-sm" style={{ color: 'var(--color-danger)' }}
                    onClick={async () => { await activityApi.delete(projectId, a.id); fetch(); }}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <>
          <div className="overlay is-visible" onClick={() => setModal({ open: false, id: null })} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 520,
            background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-xl)', zIndex: 'var(--z-modal)', padding: 'var(--space-3)' }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>{modal.id ? '编辑活动' : '新建活动'}</h3>
            <div className="flex flex-col gap-2">
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>活动名称 *</label>
                <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="如: 数据采集、质量校验、实体融合" autoFocus />
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>描述</label>
                <textarea className="form-input" rows={2} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setModal({ open: false, id: null })}>取消</button>
              <button className="btn btn-primary" onClick={handleSave}>保存</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
