import { useState, useEffect } from 'react';
import { glossaryApi } from '../../../services/asset';
import useAppStore from '../../../store/useAppStore';

export default function GlossaryList() {
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, id: null });
  const [form, setForm] = useState({ term: '', definition: '', category: '', domain: '' });
  const projectId = useAppStore((s) => s.currentProject?.id);

  const fetch = async () => {
    if (!projectId) return;
    setLoading(true);
    try { const res = await glossaryApi.list(projectId); setTerms(res.data?.records || []); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [projectId]);

  const openNew = () => { setForm({ term: '', definition: '', category: '', domain: '' }); setModal({ open: true, id: null }); };
  const openEdit = (t) => { setForm({ term: t.term, definition: t.definition || '', category: t.category || '', domain: t.domain || '' }); setModal({ open: true, id: t.id }); };

  const handleSave = async () => {
    if (!form.term.trim()) return;
    if (modal.id) { await glossaryApi.update(projectId, modal.id, form); }
    else { await glossaryApi.create(projectId, form); }
    setModal({ open: false, id: null });
    fetch();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>业务术语表</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 4 }}>
            定义统一业务术语，建立业务语义与技术字段之间的映射桥梁
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
          新建术语
        </button>
      </div>

      <div style={{ background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table className="data-table-expert">
          <thead>
            <tr>
              <th style={{ width: '18%' }}>术语</th>
              <th style={{ width: '42%' }}>定义</th>
              <th style={{ width: '12%' }}>分类</th>
              <th style={{ width: '12%' }}>领域</th>
              <th style={{ width: '16%', textAlign: 'right', paddingRight: 16 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>加载中...</td></tr>}
            {!loading && terms.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无术语，点击"新建术语"添加</td></tr>
            )}
            {terms.map((t) => (
              <tr key={t.id}>
                <td style={{ fontWeight: 600 }}>{t.term}</td>
                <td style={{ color: 'var(--color-text-sub)', maxWidth: 320 }} className="truncate">{t.definition || '-'}</td>
                <td>{t.category ? <span className="tag tag-primary">{t.category}</span> : '-'}</td>
                <td>{t.domain ? <span className="tag tag-default">{t.domain}</span> : '-'}</td>
                <td style={{ textAlign: 'right', paddingRight: 4 }}>
                  <button className="btn btn-text btn-sm" onClick={() => openEdit(t)}>编辑</button>
                  <button className="btn btn-text btn-sm" style={{ color: 'var(--color-danger)' }}
                    onClick={async () => { await glossaryApi.delete(projectId, t.id); fetch(); }}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <>
          <div className="overlay is-visible" onClick={() => setModal({ open: false, id: null })} />
          <div style={{
            position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            width: 480, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-xl)', zIndex: 'var(--z-modal)', padding: 'var(--space-3)',
          }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>{modal.id ? '编辑术语' : '新建术语'}</h3>
            <div className="flex flex-col gap-2">
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>术语 *</label>
                <input className="form-input" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} placeholder="如：客户、订单、合同" autoFocus />
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>定义</label>
                <textarea className="form-input" rows={3} value={form.definition}
                  onChange={(e) => setForm({ ...form, definition: e.target.value })} placeholder="业务定义说明" />
              </div>
              <div className="flex gap-2">
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>分类</label>
                  <input className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="如：财务、客户" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>领域</label>
                  <input className="form-input" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} placeholder="如：零售、制造" />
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
    </div>
  );
}
