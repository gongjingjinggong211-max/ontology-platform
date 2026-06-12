import { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import useAppStore from '../store/useAppStore';

/* ---- SVG Icons (inline for crisp rendering) ---- */
const IconProject   = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>);
const IconDb      = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>);
const IconAsset   = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/></svg>);
const IconOnto    = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4m10-10h-4M6 12H2m15.07-7.07-2.83 2.83M9.76 14.24l-2.83 2.83m12.14 0-2.83-2.83M9.76 9.76 6.93 6.93"/></svg>);
const IconGraph   = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>);
const IconChevron = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>);
const IconSearch  = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>);
const IconUser    = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>);
const IconLogout  = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>);
const IconSun     = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>);
const IconMoon    = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>);

/* ---- Menu config ---- */
const TOP_MENU = [
  { key: '/projects',       label: '项目',       icon: <IconProject /> },
  { key: '/datasource',    label: '数据源',     icon: <IconDb /> },
  { key: 'asset',           label: '数据资产',   icon: <IconAsset />,
    children: [
      { key: '/asset/metadata',  label: '元数据' },
      { key: '/asset/lineage',   label: '数据血缘' },
      { key: '/asset/glossary',  label: '业务术语' },
    ] },
  { key: 'ontology',        label: '本体建模',   icon: <IconOnto />,
    children: [
      { key: '/ontology/entity',   label: '实体本体' },
      { key: '/ontology/activity', label: '活动本体' },
    ] },
  { key: '/graph',          label: '知识图谱',   icon: <IconGraph /> },
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme]       = useState(() => localStorage.getItem('theme') || 'light');
  const [expandedMenu, setExpandedMenu] = useState(new Set(['asset', 'ontology']));
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const currentProject = useAppStore((s) => s.currentProject);
  const userMenuRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handler = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleMenu = (key) => {
    setExpandedMenu((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

      {/* ======== Top Navigation (56px) ======== */}
      <header style={{
        height: 'var(--topnav-height)', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 var(--space-3)', background: 'var(--color-bg-white)',
        borderBottom: '1px solid var(--color-border)', zIndex: 'var(--z-drawer)',
        flexShrink: 0,
      }}>
        {/* Left: Logo + search */}
        <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 32 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--radius-md)',
              background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: 16,
            }}>O</div>
            <span style={{ fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--color-text-main)', whiteSpace: 'nowrap' }}>
              本体数据平台
            </span>
          </div>
          {/* Search */}
          <div style={{ position: 'relative', width: 280 }}>
            <span style={{ position: 'absolute', left: 10, top: 8, color: 'var(--color-text-muted)', pointerEvents: 'none' }}>
              <IconSearch />
            </span>
            <input className="form-input form-input-search" placeholder="搜索数据源、实体、术语..."
              onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
              style={{ borderColor: searchFocused ? 'var(--color-primary)' : 'var(--color-border)' }}
            />
          </div>
        </div>

        {/* Right: project + theme + user */}
        <div className="flex items-center gap-2">
          {currentProject && (
            <span className="tag tag-primary" style={{ marginRight: 8 }}>
              {currentProject.name}
            </span>
          )}
          <button className="btn btn-icon" title={theme === 'light' ? '深色模式' : '浅色模式'}
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? <IconMoon /> : <IconSun />}
          </button>
          <div style={{ position: 'relative' }} ref={userMenuRef}>
            <button className="btn btn-text" style={{ padding: '4px 8px' }}
              onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <IconUser />
            </button>
            {userMenuOpen && (
              <div style={{
                position: 'absolute', right: 0, top: 40, minWidth: 160,
                background: 'var(--color-bg-white)', border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', zIndex: 'var(--z-tooltip)',
                padding: 4,
              }}>
                <button className="btn btn-text" style={{ width: '100%', justifyContent: 'flex-start' }}
                  onClick={() => setUserMenuOpen(false)}>
                  <IconUser /><span style={{ marginLeft: 8 }}>个人信息</span>
                </button>
                <button className="btn btn-text" style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--color-danger)' }}
                  onClick={handleLogout}>
                  <IconLogout /><span style={{ marginLeft: 8 }}>退出登录</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ======== Body: Sidebar + Canvas + Drawer ======== */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>

        {/* ======== Left Sidebar (260px / 64px) ======== */}
        <aside style={{
          width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
          background: 'var(--color-bg-white)', borderRight: '1px solid var(--color-border)',
          display: 'flex', flexDirection: 'column', flexShrink: 0,
          transition: `width var(--duration-slow) var(--ease-standard)`,
          overflow: 'hidden',
        }}>
          {/* Collapse toggle */}
          <div style={{ padding: 'var(--space-1) var(--space-2)', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-icon btn-sm" onClick={() => setCollapsed(!collapsed)}
              style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform var(--duration-normal) var(--ease-standard)' }}>
              <IconChevron />
            </button>
          </div>

          {/* Nav items */}
          <nav style={{ flex: 1, overflowY: 'auto', padding: '0 var(--space-1)' }}>
            {TOP_MENU.map((item) => {
              const active = item.children
                ? item.children.some((c) => isActive(c.key))
                : isActive(item.key);
              const expanded = expandedMenu.has(item.key);

              return (
                <div key={item.key} style={{ marginBottom: 2 }}>
                  {/* Top-level */}
                  <button
                    className={`btn btn-text`}
                    style={{
                      width: '100%', justifyContent: collapsed ? 'center' : 'flex-start',
                      padding: collapsed ? '8px 0' : '8px 12px',
                      height: 36,
                      color: active ? 'var(--color-primary)' : 'var(--color-text-main)',
                      background: active ? 'var(--color-primary-light)' : 'transparent',
                      fontWeight: active ? 600 : 400,
                      borderRadius: 'var(--radius-sm)',
                    }}
                    onClick={() => {
                      if (item.children) {
                        if (collapsed) setCollapsed(false);
                        toggleMenu(item.key);
                      } else {
                        navigate(item.key);
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 10 }}>
                      {item.icon}
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {!collapsed && item.children && (
                      <span style={{
                        marginLeft: 'auto', transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        transition: 'transform var(--duration-fast) var(--ease-standard)',
                        display: 'flex', color: 'var(--color-text-muted)',
                      }}><IconChevron /></span>
                    )}
                  </button>

                  {/* Children */}
                  {!collapsed && item.children && expanded && (
                    <div style={{ paddingLeft: 32, marginTop: 2 }}>
                      {item.children.map((child) => (
                        <button key={child.key}
                          className={`btn btn-text`}
                          style={{
                            width: '100%', justifyContent: 'flex-start',
                            padding: '6px 12px', height: 32, fontSize: 'var(--text-xs)',
                            color: isActive(child.key) ? 'var(--color-primary)' : 'var(--color-text-sub)',
                            background: isActive(child.key) ? 'var(--color-primary-light)' : 'transparent',
                            fontWeight: isActive(child.key) ? 500 : 400,
                            borderRadius: 'var(--radius-sm)',
                          }}
                          onClick={() => navigate(child.key)}
                        >
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Bottom: version */}
          {!collapsed && (
            <div style={{ padding: 'var(--space-2)', borderTop: '1px solid var(--color-border-light)',
              fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              v1.0.0 · Enterprise
            </div>
          )}
        </aside>

        {/* ======== Center Canvas (Flex: 1) ======== */}
        <main style={{
          flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
          background: 'var(--color-bg-light)', position: 'relative',
        }}>
          <div style={{ flex: 1, overflow: 'auto', padding: 'var(--space-3)' }}>
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}
