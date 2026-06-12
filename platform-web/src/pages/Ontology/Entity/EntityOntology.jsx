import { useState, useEffect } from 'react';
import { entityApi, attributeApi } from '../../../services/ontology';
import { metadataApi } from '../../../services/asset';
import useAppStore from '../../../store/useAppStore';

export default function EntityOntology() {
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ open: false, id: null });
  const [form, setForm] = useState({ name: '', category: 'CONCEPT', parentId: null, owlIri: '', description: '' });

  const [drawer, setDrawer] = useState({ open: false, entity: null });
  const [attributes, setAttributes] = useState([]);
  const [attrForm, setAttrForm] = useState({ name: '', dataType: 'STRING', owlIri: '', editingId: null });

  const [mapModal, setMapModal] = useState(null);
  const [metaAttrs, setMetaAttrs] = useState([]);
  const [mapForm, setMapForm] = useState({ attributeId: null, metaAttributeId: null, transformRule: '' });

  const projectId = useAppStore((s) => s.currentProject?.id);

  const fetch = async () => {
    if (!projectId) return;
    setLoading(true);
    try { const res = await entityApi.list(projectId); setEntities(res.data?.records || []); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [projectId]);

  const openNew = () => { setForm({ name: '', category: 'CONCEPT', parentId: null, owlIri: '', description: '' }); setModal({ open: true, id: null }); };
  const openEdit = (e) => { setForm({ name: e.name, category: e.category || 'CONCEPT', parentId: e.parentId, owlIri: e.owlIri || '', description: e.description || '' }); setModal({ open: true, id: e.id }); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (modal.id) { await entityApi.update(projectId, modal.id, form); }
    else { await entityApi.create(projectId, form); }
    setModal({ open: false, id: null });
    fetch();
  };

  const openDrawer = async (entity) => {
    setDrawer({ open: true, entity });
    const res = await attributeApi.listByEntity(projectId, entity.id);
    setAttributes(res.data || []);
  };

  const handleSaveAttr = async () => {
    if (!attrForm.name.trim()) return;
    if (attrForm.editingId) {
      await attributeApi.update(projectId, drawer.entity.id, attrForm.editingId, attrForm);
    } else {
      await attributeApi.create(projectId, drawer.entity.id, attrForm);
    }
    setAttrForm({ name: '', dataType: 'STRING', owlIri: '', editingId: null });
    const res = await attributeApi.listByEntity(projectId, drawer.entity.id);
    setAttributes(res.data || []);
  };

  const handleMap = async () => {
    await attributeApi.mapToField(projectId, drawer.entity.id, mapForm.attributeId, mapForm.metaAttributeId, mapForm.transformRule);
    setMapModal(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>实体本体建模</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginTop: 4 }}>
            定义领域实体类型、层次结构和本体属性，构建语义模型的骨架
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
          新建实体
        </button>
      </div>

      <div style={{ background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table className="data-table-expert">
          <thead>
            <tr>
              <th style={{ width: '22%' }}>实体名</th>
              <th style={{ width: '14%' }}>分类</th>
              <th style={{ width: '16%' }}>父实体</th>
              <th style={{ width: '28%' }}>OWL IRI</th>
              <th style={{ width: '20%', textAlign: 'right', paddingRight: 16 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>加载中...</td></tr>}
            {!loading && entities.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无实体，点击"新建实体"开始本体建模</td></tr>
            )}
            {entities.map((e) => (
              <tr key={e.id}>
                <td style={{ fontWeight: 600 }}>{e.name}</td>
                <td><span className={`tag ${e.category === 'CONCEPT' ? 'tag-primary' : 'tag-default'}`}>{e.category || 'CONCEPT'}</span></td>
                <td style={{ color: 'var(--color-text-sub)' }}>{e.parent?.name || '-'}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }} className="truncate">{e.owlIri || '-'}</td>
                <td style={{ textAlign: 'right', paddingRight: 4 }}>
                  <button className="btn btn-text btn-sm" onClick={() => openDrawer(e)}>属性</button>
                  <button className="btn btn-text btn-sm" onClick={() => openEdit(e)}>编辑</button>
                  <button className="btn btn-text btn-sm" style={{ color: 'var(--color-danger)' }}
                    onClick={async () => { await entityApi.delete(projectId, e.id); fetch(); }}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Entity Modal */}
      {modal.open && (
        <>
          <div className="overlay is-visible" onClick={() => setModal({ open: false, id: null })} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 520,
            background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-xl)', zIndex: 'var(--z-modal)', padding: 'var(--space-3)' }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>{modal.id ? '编辑实体' : '新建实体'}</h3>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>实体名称 *</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如: Person, Organization" autoFocus />
                </div>
                <div style={{ width: 150 }}>
                  <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>分类</label>
                  <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option value="CONCEPT">概念</option><option value="PHYSICAL">物理实体</option>
                    <option value="ROLE">角色</option><option value="EVENT">事件</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>OWL IRI</label>
                <input className="form-input" value={form.owlIri} onChange={(e) => setForm({ ...form, owlIri: e.target.value })} placeholder="http://ontology.example.com/ns#EntityName" />
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>描述</label>
                <textarea className="form-input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setModal({ open: false, id: null })}>取消</button>
              <button className="btn btn-primary" onClick={handleSave}>保存</button>
            </div>
          </div>
        </>
      )}

      {/* Attributes Drawer */}
      <div className={`drawer-property-panel ${drawer.open ? 'is-open' : ''}`}>
        <div className="drawer-header">
          <div>
            <h3>{drawer.entity?.name || ''} — 属性</h3>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>本体属性定义与管理</span>
          </div>
          <button className="btn btn-icon btn-sm" onClick={() => setDrawer({ open: false, entity: null })}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="drawer-body">
          {/* Add attribute form */}
          <div className="drawer-section" style={{ padding: 'var(--space-1)', background: 'var(--color-bg-light)', borderRadius: 'var(--radius-sm)' }}>
            <input className="form-input" style={{ marginBottom: 8 }} value={attrForm.name}
              onChange={(e) => setAttrForm({ ...attrForm, name: e.target.value })}
              placeholder="属性名 (如: name, age, birthDate)" />
            <div className="flex gap-1" style={{ marginBottom: 8 }}>
              <select className="form-select" value={attrForm.dataType}
                onChange={(e) => setAttrForm({ ...attrForm, dataType: e.target.value })}>
                <option value="STRING">STRING</option><option value="INTEGER">INTEGER</option>
                <option value="DECIMAL">DECIMAL</option><option value="DATE">DATE</option>
                <option value="DATETIME">DATETIME</option><option value="BOOLEAN">BOOLEAN</option>
                <option value="TEXT">TEXT</option>
              </select>
              <input className="form-input" style={{ flex: 1 }} value={attrForm.owlIri}
                onChange={(e) => setAttrForm({ ...attrForm, owlIri: e.target.value })} placeholder="OWL IRI" />
            </div>
            <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={handleSaveAttr}>
              {attrForm.editingId ? '更新属性' : '添加属性'}
            </button>
          </div>

          {/* Existing attributes */}
          <div className="drawer-section">
            <h4>已定义属性 ({attributes.length})</h4>
            {attributes.map((a) => (
              <div key={a.id} style={{
                padding: '8px 12px', marginBottom: 6, background: 'var(--color-bg-white)',
                border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--text-xs)',
              }}>
                <div className="flex items-center justify-between">
                  <span style={{ fontWeight: 600 }}>{a.name}</span>
                  <span className={`tag ${a.dataType === 'STRING' ? 'tag-primary' : 'tag-default'}`}>{a.dataType}</span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <button className="btn btn-text btn-sm" onClick={() => setAttrForm({ name: a.name, dataType: a.dataType, owlIri: a.owlIri || '', editingId: a.id })}>编辑</button>
                  <button className="btn btn-text btn-sm" onClick={async () => {
                    const res = await metadataApi.listAttributes(projectId, drawer.entity?.metaClassId);
                    setMetaAttrs(res.data || []);
                    setMapForm({ attributeId: a.id, metaAttributeId: null, transformRule: '' });
                    setMapModal(true);
                  }}>映射</button>
                  <button className="btn btn-text btn-sm" style={{ color: 'var(--color-danger)' }}
                    onClick={async () => { await attributeApi.delete(projectId, drawer.entity.id, a.id); const r = await attributeApi.listByEntity(projectId, drawer.entity.id); setAttributes(r.data || []); }}>删除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {drawer.open && <div className="overlay is-visible" onClick={() => setDrawer({ open: false, entity: null })} />}

      {/* Map Modal */}
      {mapModal && (
        <>
          <div className="overlay is-visible" onClick={() => setMapModal(null)} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 440,
            background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-xl)', zIndex: 'var(--z-modal)', padding: 'var(--space-3)' }}>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>属性映射</h3>
            <div className="flex flex-col gap-2">
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>数据字段</label>
                <select className="form-select" value={mapForm.metaAttributeId || ''}
                  onChange={(e) => setMapForm({ ...mapForm, metaAttributeId: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">选择要映射的数据字段...</option>
                  {metaAttrs.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.dataType})</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--color-text-sub)', display: 'block', marginBottom: 4 }}>转换规则</label>
                <input className="form-input" value={mapForm.transformRule}
                  onChange={(e) => setMapForm({ ...mapForm, transformRule: e.target.value })}
                  placeholder="可选的转换表达式，如: UPPER(name)" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3" style={{ justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setMapModal(null)}>取消</button>
              <button className="btn btn-primary" onClick={handleMap}>确认映射</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
