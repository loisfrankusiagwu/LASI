import { useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, ChevronDown,
  CloudSun, Command, Database, Globe2, Leaf, Menu, Search,
  ShieldCheck, Sprout, TrendingUp, Users, Waves, X,
} from 'lucide-react'

type ModuleKey = 'Overview' | 'Agricultural Twin' | 'Risk Intelligence' | 'Field Records' | 'Market Intelligence' | 'Harvest & Loss' | 'Data Explorer'

const modules: { label: ModuleKey; icon: typeof Leaf; tag?: string }[] = [
  { label: 'Overview', icon: Command },
  { label: 'Agricultural Twin', icon: Globe2, tag: 'CORE' },
  { label: 'Risk Intelligence', icon: ShieldCheck },
  { label: 'Field Records', icon: Sprout },
  { label: 'Market Intelligence', icon: TrendingUp },
  { label: 'Harvest & Loss', icon: Database },
  { label: 'Data Explorer', icon: Waves },
]

const metrics = [
  { label: 'Farms in workspace', value: '—', note: 'Connect a data source to begin', icon: Sprout },
  { label: 'Active field records', value: '—', note: 'No field records added yet', icon: Database },
  { label: 'Risk alerts', value: '0', note: 'No verified alerts yet', icon: ShieldCheck },
  { label: 'Data coverage', value: '—', note: 'Coverage will appear as data is added', icon: Activity },
]

function App() {
  const [active, setActive] = useState<ModuleKey>('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const activeDescription: Record<ModuleKey, string> = {
    Overview: 'A clear view of your agricultural intelligence workspace.',
    'Agricultural Twin': 'Build a structured digital representation of farms, fields and crop cycles.',
    'Risk Intelligence': 'Review evidence-backed environmental and agricultural risk signals.',
    'Field Records': 'Organise farm profiles, field observations and crop-cycle records.',
    'Market Intelligence': 'Bring together traceable commodity and market information.',
    'Harvest & Loss': 'Record harvest outcomes, post-harvest events and losses.',
    'Data Explorer': 'Explore datasets, sources, coverage and data quality.',
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Leaf size={21} strokeWidth={2.4} /></div>
          <div><strong>LASI</strong><span>LOIVORA INTELLIGENCE</span></div>
          <button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch">
          <div className="workspace-avatar">L</div>
          <span><strong>Loivora Research</strong><small>Personal workspace</small></span>
          <ChevronDown size={16} />
        </button>

        <div className="nav-label">PLATFORM</div>
        <nav className="nav-list" aria-label="Main navigation">
          {modules.map(({ label, icon: Icon, tag }) => (
            <button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => { setActive(label); setMenuOpen(false) }}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {tag && <small>{tag}</small>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-icon"><ShieldCheck size={17} /></div>
            <div><strong>Responsible intelligence</strong><span>Human oversight by design</span></div>
          </div>
          <div className="user-profile">
            <div className="user-avatar">LF</div>
            <div><strong>Workspace owner</strong><span>Loivora</span></div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
            <div className="breadcrumb">Platform <span>/</span> <strong>{active}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="icon-button search-toggle" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="topbar-divider" />
            <div className="language-select"><Globe2 size={16} /><span>EN</span><ChevronDown size={14} /></div>
          </div>
        </header>

        {searchOpen && <div className="search-panel"><Search size={17} /><input autoFocus placeholder="Search modules and records..." /><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={17} /></button></div>}

        <div className="content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> AGRICULTURAL INTELLIGENCE INFRASTRUCTURE</div>
              <h1>{active === 'Overview' ? 'Good day. Welcome to LASI.' : active}</h1>
              <p>{activeDescription[active]}</p>
            </div>
            <div className="date-chip"><CloudSun size={17} /><span>Workspace overview</span></div>
          </section>

          <section className="hero-panel">
            <div className="hero-copy">
              <div className="hero-kicker"><span /> THE LOIVORA AGRICULTURAL SUPER INTELLIGENCE</div>
              <h2>Turning agricultural data into <em>grounded decisions.</em></h2>
              <p>One connected foundation for farm intelligence, risk awareness and agricultural systems research — designed to work across different devices and connectivity conditions.</p>
              <button className="primary-button" onClick={() => setActive('Agricultural Twin')}>Explore Agricultural Twin <ArrowUpRight size={16} /></button>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <div className="globe"><Globe2 size={76} strokeWidth={0.8} /></div>
              <div className="orbit-node node-one"><Sprout size={18} /></div>
              <div className="orbit-node node-two"><Waves size={18} /></div>
              <div className="orbit-node node-three"><Activity size={18} /></div>
              <div className="visual-caption">CONNECTED SYSTEMS<br /><strong>ONE INTELLIGENCE LAYER</strong></div>
            </div>
          </section>

          <section className="section-heading">
            <div><h2>Workspace signals</h2><p>Live indicators will appear as verified data sources are connected.</p></div>
            <span className="status-pill"><span /> AWAITING DATA</span>
          </section>

          <section className="metric-grid">
            {metrics.map(({ label, value, note, icon: Icon }) => (
              <article className="metric-card" key={label}>
                <div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={18} /></div></div>
                <div className="metric-value">{value}</div>
                <div className="metric-note">{note}</div>
              </article>
            ))}
          </section>

          <section className="lower-grid">
            <article className="panel data-panel">
              <div className="panel-heading"><div><h3>Intelligence activity</h3><p>Recent workspace events</p></div><button className="text-button">View all <ArrowUpRight size={14} /></button></div>
              <div className="empty-state">
                <div className="empty-icon"><Activity size={22} /></div>
                <strong>Your activity feed starts here</strong>
                <span>When records, datasets or verified signals are added, they will appear in this space.</span>
              </div>
            </article>
            <article className="panel readiness-panel">
              <div className="panel-heading"><div><h3>Platform readiness</h3><p>Initial development workspace</p></div><div className="readiness-icon"><ShieldCheck size={19} /></div></div>
              <div className="readiness-list">
                <div><span className="readiness-bullet done"><ShieldCheck size={13} /></span><span><strong>Project workspace</strong><small>Repository connected</small></span><b>READY</b></div>
                <div><span className="readiness-bullet"><Database size={13} /></span><span><strong>Data foundation</strong><small>Not configured yet</small></span><b className="muted">PENDING</b></div>
                <div><span className="readiness-bullet"><Activity size={13} /></span><span><strong>Intelligence services</strong><small>Not configured yet</small></span><b className="muted">PENDING</b></div>
              </div>
              <div className="readiness-foot"><ShieldCheck size={14} /> Outputs will be labelled by source and confidence.</div>
            </article>
          </section>

          <footer className="footer"><span>LASI <b>·</b> A Loivora Innovation Program</span><span>BUILDING RESPONSIBLE AGRICULTURAL INTELLIGENCE</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App