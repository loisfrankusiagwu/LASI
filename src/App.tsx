import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUpRight, Bell, Check, ChevronDown, CloudSun, Command, Database, Download, ExternalLink, FileCheck2, Globe2, Info, Leaf, MapPin, Menu, Plus, Search, ShieldCheck, SlidersHorizontal, Sprout, Trash2, TrendingUp, Waves, X, AlertTriangle } from 'lucide-react'

type ModuleKey = 'Overview' | 'Agricultural Twin' | 'Risk Intelligence' | 'Scenario Lab' | 'Field Records' | 'Market Intelligence' | 'Data Explorer' | 'Verification Desk' | 'Engineering Blueprint'
type FieldRecord = { id: string; name: string; crop: string; location: string; area: number; stage: string }
const modules: { label: ModuleKey; icon: typeof Leaf; tag?: string }[] = [
  { label: 'Overview', icon: Command }, { label: 'Agricultural Twin', icon: Globe2, tag: 'CORE' },
  { label: 'Risk Intelligence', icon: ShieldCheck }, { label: 'Scenario Lab', icon: SlidersHorizontal, tag: 'BETA' },
  { label: 'Field Records', icon: Sprout }, { label: 'Market Intelligence', icon: TrendingUp },
  { label: 'Data Explorer', icon: Waves }, { label: 'Verification Desk', icon: FileCheck2 }, { label: 'Engineering Blueprint', icon: Database, tag: 'NEW' },
]
const sources = [
  { name: 'NASA POWER', category: 'Weather & climate', coverage: 'Global · gridded / point queries', url: 'https://power.larc.nasa.gov/', note: 'Candidate source. Confirm parameter, temporal coverage and attribution for each use.' },
  { name: 'Open-Meteo', category: 'Weather forecasts', coverage: 'Global · model-dependent', url: 'https://open-meteo.com/', note: 'Review applicable API terms, especially before commercial use.' },
  { name: 'Copernicus ERA5', category: 'Weather reanalysis', coverage: 'Global · hourly gridded', url: 'https://cds.climate.copernicus.eu/', note: 'Account and dataset-specific terms may apply.' },
  { name: 'ISRIC SoilGrids', category: 'Soil properties', coverage: 'Global · 250 m predictions', url: 'https://soilgrids.org/', note: 'Modelled soil estimates; retain uncertainty and provenance.' },
  { name: 'FAOSTAT', category: 'Production & prices', coverage: 'Country / territory · annual series', url: 'https://www.fao.org/faostat/en/#data', note: 'Check dataset metadata and attribution before reuse.' },
  { name: 'World Bank Commodity Markets', category: 'Commodity benchmarks', coverage: 'Global · monthly series', url: 'https://www.worldbank.org/en/research/commodity-markets', note: 'Global benchmarks are not the same as local farm-gate prices.' },
  { name: 'HarvestStat Africa', category: 'Subnational production', coverage: 'Selected Sub-Saharan countries', url: 'https://www.nature.com/articles/s41597-024-04186-1', note: 'Check the article, underlying data files and individual licences.' },
]
function App() {
  const [active, setActive] = useState<ModuleKey>('Overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [fields, setFields] = useState<FieldRecord[]>([])
  const [showFieldForm, setShowFieldForm] = useState(false)
  const [fieldName, setFieldName] = useState('')
  const [crop, setCrop] = useState('Maize')
  const [location, setLocation] = useState('')
  const [area, setArea] = useState('1')
  const [stage, setStage] = useState('Not recorded')
  const [rainfall, setRainfall] = useState(0)
  const [heat, setHeat] = useState(0)
  const [moisture, setMoisture] = useState(50)
  const [rainScenario, setRainScenario] = useState(-10)
  const [plantingShift, setPlantingShift] = useState(0)
  const [fertilizer, setFertilizer] = useState(60)
  const [notice, setNotice] = useState('')
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)

  useEffect(() => {
    try { setFields(JSON.parse(localStorage.getItem('lasi-field-records') || '[]') as FieldRecord[]) } catch { setFields([]) }
  }, [])
  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', updateConnection)
    window.addEventListener('offline', updateConnection)
    return () => { window.removeEventListener('online', updateConnection); window.removeEventListener('offline', updateConnection) }
  }, [])
  useEffect(() => {
    try { localStorage.setItem('lasi-field-records', JSON.stringify(fields)) } catch { /* storage unavailable */ }
  }, [fields])

  const descriptions: Record<ModuleKey, string> = {
    Overview: 'A transparent workspace for agricultural records, research and decision support.',
    'Agricultural Twin': 'Create a structured digital representation of a farm or field. Live feeds are not connected.',
    'Risk Intelligence': 'Review transparent screening indicators. These are not calibrated forecasts or agronomic advice.',
    'Scenario Lab': 'Explore hypothetical changes and possible directions of impact, not yield predictions.',
    'Field Records': 'Create and manage local farm and crop-cycle records.',
    'Market Intelligence': 'A workspace for traceable commodity and farm-gate price information.',
    'Data Explorer': 'Review candidate datasets, coverage and licence checks before integration.',
    'Verification Desk': 'Track the evidence, provenance and review status behind LASI information.',
    'Engineering Blueprint': 'The proposed offline-first technical architecture and phased implementation plan for LASI.',
  }
  const riskScore = Math.min(100, Math.round(rainfall * 0.38 + heat * 0.27 + (100 - moisture) * 0.35))
  const riskClass = riskScore >= 70 ? 'Elevated' : riskScore >= 40 ? 'Watch' : 'Lower screening signal'
  const filteredModules = modules.filter(m => m.label.toLowerCase().includes(query.toLowerCase()))
  const scenarioSummary = useMemo(() => {
    const effects: string[] = []
    if (rainScenario <= -20) effects.push('Lower rainfall may increase water-stress pressure, depending on soil and crop stage.')
    else if (rainScenario >= 20) effects.push('Higher rainfall may increase waterlogging or erosion pressure in poorly drained fields.')
    else effects.push('Rainfall change is relatively small in this illustrative scenario.')
    if (plantingShift > 0) effects.push('A later planting date may shift crop development into a different rainfall and temperature window.')
    if (plantingShift < 0) effects.push('An earlier planting date may change exposure to early-season conditions.')
    if (fertilizer < 60) effects.push('The selected nutrient input is below the reference setting; actual response depends on soil tests and local advice.')
    if (fertilizer > 120) effects.push('The selected nutrient input is high; more fertilizer does not automatically mean higher yield.')
    return effects
  }, [rainScenario, plantingShift, fertilizer])

  function navigate(label: ModuleKey) { setActive(label); setMenuOpen(false) }
  function addField(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const parsedArea = Number(area)
    if (!fieldName.trim() || !location.trim() || !Number.isFinite(parsedArea) || parsedArea <= 0) return
    const record: FieldRecord = { id: String(Date.now()), name: fieldName.trim(), crop, location: location.trim(), area: parsedArea, stage }
    setFields(current => [record, ...current])
    setFieldName(''); setLocation(''); setArea('1'); setStage('Not recorded'); setShowFieldForm(false)
    setNotice('Field record saved on this device.')
    window.setTimeout(() => setNotice(''), 3500)
  }
  function deleteField(id: string) { setFields(current => current.filter(field => field.id !== id)) }
  function exportFields() {
    const blob = new Blob([JSON.stringify(fields, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const link = document.createElement('a')
    link.href = url; link.download = 'lasi-field-records.json'; link.click(); URL.revokeObjectURL(url)
  }

  return <div className="app-shell">
    <aside className={'sidebar ' + (menuOpen ? 'sidebar-open' : '')}>
      <div className="brand"><div className="brand-mark"><Leaf size={21}/></div><div><strong>LASI</strong><span>LOIVORA INTELLIGENCE</span></div><button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="workspace-switch"><div className="workspace-avatar">L</div><span><strong>Loivora Research</strong><small>Local prototype workspace</small></span><ChevronDown size={16}/></div>
      <div className="nav-label">PLATFORM</div>
      <nav className="nav-list" aria-label="Main navigation">{modules.map(({label,icon:Icon,tag}) => <button key={label} className={'nav-item ' + (active===label?'active':'')} onClick={() => navigate(label)}><Icon size={18}/><span>{label}</span>{tag && <small>{tag}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="connection-card"><div className="connection-icon"><ShieldCheck size={17}/></div><div><strong>Responsible intelligence</strong><span>Human oversight by design</span></div></div><div className="user-profile"><div className="user-avatar">LF</div><div><strong>Workspace owner</strong><span>Loivora</span></div><ChevronDown size={15}/></div></div>
    </aside>
    {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21}/></button><div className="breadcrumb">Platform <span>/</span> <strong>{active}</strong></div></div><div className="topbar-actions"><button className="icon-button search-toggle" aria-label="Search modules" onClick={() => setSearchOpen(!searchOpen)}><Search size={18}/></button><div className="topbar-divider"/><div className={'connection-status ' + (isOnline ? 'online' : 'offline')}><span/>{isOnline ? 'ONLINE' : 'OFFLINE'}</div><div className="language-select"><Globe2 size={16}/><span>EN</span></div></div></header>
      {searchOpen && <div className="search-panel"><Search size={17}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search platform modules..."/><button onClick={()=>{setSearchOpen(false);setQuery('')}} aria-label="Close search"><X size={17}/></button><div className="search-results">{filteredModules.map(m=><button key={m.label} onClick={()=>{navigate(m.label);setSearchOpen(false);setQuery('')}}>{m.label}<ArrowUpRight size={13}/></button>)}</div></div>}
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> AGRICULTURAL INTELLIGENCE INFRASTRUCTURE</div><h1>{active==='Overview'?'Welcome to LASI.':active}</h1><p>{descriptions[active]}</p></div><div className="date-chip"><CloudSun size={17}/><span>Prototype workspace</span></div></section>
        {notice && <div className="notice"><Check size={16}/>{notice}</div>}

        {active==='Overview' && <>
          <section className="hero-panel"><div className="hero-copy"><div className="hero-kicker"><span/> THE LOIVORA AGRICULTURAL SUPER INTELLIGENCE</div><h2>Turning agricultural data into <em>grounded decisions.</em></h2><p>A connected foundation for farm records, risk awareness and agricultural systems research — designed for traceability, uncertainty and human oversight.</p><button className="primary-button" onClick={()=>navigate('Agricultural Twin')}>Create your first field <ArrowUpRight size={16}/></button></div><div className="hero-visual" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="globe"><Globe2 size={76}/></div><div className="orbit-node node-one"><Sprout size={18}/></div><div className="orbit-node node-two"><Waves size={18}/></div><div className="orbit-node node-three"><Activity size={18}/></div><div className="visual-caption">CONNECTED SYSTEMS<br/><strong>ONE INTELLIGENCE LAYER</strong></div></div></section>
          <section className="section-heading"><div><h2>Workspace overview</h2><p>Only records entered into this prototype are counted.</p></div><span className="status-pill"><span/> LOCAL PROTOTYPE</span></section>
          <section className="metric-grid">{[{label:'Field records',value:String(fields.length),note:'Saved in this browser',icon:Sprout},{label:'Crop types',value:String(new Set(fields.map(f=>f.crop)).size),note:'Across saved field records',icon:Leaf},{label:'Risk assessments',value:'0',note:'No validated model connected',icon:ShieldCheck},{label:'Live data feeds',value:'0',note:'External services not connected',icon:Database}].map(({label,value,note,icon:Icon})=><article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={18}/></div></div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></article>)}</section>
          <section className="lower-grid"><article className="panel data-panel"><div className="panel-heading"><div><h3>Recent field records</h3><p>Locally saved farm information</p></div><button className="text-button" onClick={()=>navigate('Field Records')}>View records <ArrowUpRight size={14}/></button></div>{fields.length===0?<div className="empty-state"><div className="empty-icon"><Activity size={22}/></div><strong>No field records yet</strong><span>Create a field record to start organising agricultural information.</span></div>:<div className="compact-records">{fields.slice(0,3).map(f=><div key={f.id}><Sprout size={16}/><span><strong>{f.name}</strong><small>{f.crop} · {f.location}</small></span><b>{f.area} ha</b></div>)}</div>}</article>
          <article className="panel readiness-panel"><div className="panel-heading"><div><h3>Platform readiness</h3><p>Current integration status</p></div><div className="readiness-icon"><ShieldCheck size={19}/></div></div><div className="readiness-list"><div><span className="readiness-bullet done"><Check size={13}/></span><span><strong>Frontend workspace</strong><small>Navigation and local records available</small></span><b>READY</b></div><div><span className="readiness-bullet"><Database size={13}/></span><span><strong>External datasets</strong><small>Not connected or ingested</small></span><b className="muted">PENDING</b></div><div><span className="readiness-bullet"><Activity size={13}/></span><span><strong>Validated AI models</strong><small>Not implemented</small></span><b className="muted">PENDING</b></div></div><div className="readiness-foot"><ShieldCheck size={14}/> No live or predicted agricultural data is being presented.</div></article></section>
        </>}

        {active==='Agricultural Twin' && <section className="module-grid"><article className="panel module-main"><div className="panel-heading"><div><h3>Field digital representation</h3><p>Start with a field profile. Sensor and satellite feeds are not connected.</p></div><button className="primary-button" onClick={()=>setShowFieldForm(v=>!v)}><Plus size={15}/> Add field</button></div>
          {showFieldForm && <form className="field-form" onSubmit={addField}><label>Field name<input required value={fieldName} onChange={e=>setFieldName(e.target.value)} placeholder="e.g. North maize plot"/></label><div className="form-row"><label>Crop<select value={crop} onChange={e=>setCrop(e.target.value)}>{['Maize','Rice','Cassava','Tomato'].map(c=><option key={c}>{c}</option>)}</select></label><label>Area (hectares)<input required type="number" min="0.01" step="0.01" value={area} onChange={e=>setArea(e.target.value)}/></label></div><label>Location<input required value={location} onChange={e=>setLocation(e.target.value)} placeholder="Community, LGA, State"/></label><label>Growth stage<select value={stage} onChange={e=>setStage(e.target.value)}>{['Not recorded','Land preparation','Planting','Vegetative','Flowering','Grain / fruit development','Maturity','Harvested'].map(s=><option key={s}>{s}</option>)}</select></label><div className="form-actions"><button type="button" className="secondary-button" onClick={()=>setShowFieldForm(false)}>Cancel</button><button className="primary-button" type="submit">Save field record</button></div></form>}
          {fields.length===0?<div className="empty-state large-empty"><div className="empty-icon"><Globe2 size={24}/></div><strong>Your digital twin starts with a field record</strong><span>Add crop, location, area and growth-stage information. This is a structured record, not yet a live simulation of a real farm.</span><button className="text-button" onClick={()=>setShowFieldForm(true)}>Add the first field <ArrowUpRight size={14}/></button></div>:<div className="field-list">{fields.map(f=><article className="field-card" key={f.id}><div className="field-card-icon"><Sprout size={20}/></div><div className="field-card-body"><strong>{f.name}</strong><span><MapPin size={12}/> {f.location}</span><small>{f.crop} · {f.area} ha · {f.stage}</small></div><button className="icon-button danger-button" onClick={()=>deleteField(f.id)} aria-label={'Delete '+f.name}><Trash2 size={16}/></button></article>)}</div>}</article>
          <aside className="panel side-note"><h3>Twin state checklist</h3><p>A useful field twin needs verified observations and model metadata.</p>{['Field boundary / location','Crop and variety','Planting date and growth stage','Soil observations and uncertainty','Weather observations','Source and timestamp for each input'].map((item,i)=><div className="check-row" key={item}><span>{i+1}</span>{item}</div>)}<div className="info-note"><Info size={15}/> Gridded estimates are not lab or on-farm measurements.</div></aside></section>}

        {active==='Field Records' && <section className="panel module-main"><div className="panel-heading"><div><h3>Field register</h3><p>{fields.length} locally saved record(s)</p></div><div className="button-row"><button className="secondary-button" onClick={exportFields} disabled={!fields.length}><Download size={14}/> Export JSON</button><button className="primary-button" onClick={()=>{setShowFieldForm(true);setActive('Agricultural Twin')}}><Plus size={15}/> Add field</button></div></div>{fields.length===0?<div className="empty-state large-empty"><div className="empty-icon"><Database size={23}/></div><strong>No records have been added</strong><span>Records are saved in this browser only. They are not synced to a server or shared with teammates.</span></div>:<div className="table-wrap"><table><thead><tr><th>Field</th><th>Crop</th><th>Location</th><th>Area</th><th>Growth stage</th><th></th></tr></thead><tbody>{fields.map(f=><tr key={f.id}><td>{f.name}</td><td>{f.crop}</td><td>{f.location}</td><td>{f.area} ha</td><td>{f.stage}</td><td><button className="icon-button danger-button" onClick={()=>deleteField(f.id)} aria-label={'Delete '+f.name}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div>}</section>}

        {active==='Risk Intelligence' && <section className="risk-layout"><article className="panel module-main"><div className="panel-heading"><div><h3>Risk screening worksheet</h3><p>Adjust inputs to see how a transparent illustrative score changes.</p></div><span className="status-pill"><span/> RULE-BASED DEMO</span></div><div className="warning-note"><AlertTriangle size={16}/> Demonstration heuristic only — not a validated model, forecast, probability or recommendation. Do not use for farm decisions.</div>
          {[{label:'Rainfall deficit indicator',value:rainfall,set:setRainfall,help:'0 = no deficit signal · 100 = strongest deficit signal'},{label:'Heat stress indicator',value:heat,set:setHeat,help:'Illustrative input only; not measured temperature.'},{label:'Soil moisture indicator',value:moisture,set:setMoisture,help:'0 = very low indicator · 100 = high indicator. Not a sensor reading.'}].map(item=><div className="slider-group" key={item.label}><label>{item.label}<strong>{item.value}%</strong></label><input type="range" min="0" max="100" value={item.value} onChange={e=>item.set(Number(e.target.value))}/><small>{item.help}</small></div>)}
          <div className="risk-result"><div><span>Illustrative screening score</span><strong>{riskScore}<small>/100</small></strong><b className={riskScore>=70?'risk-high':riskScore>=40?'risk-watch':'risk-low'}>{riskClass}</b></div><p>Formula: rainfall deficit × 0.38 + heat indicator × 0.27 + (100 − moisture indicator) × 0.35.</p></div></article>
          <aside className="panel side-note"><h3>Production risk engine needs</h3>{['Crop and variety-specific calibration','Verified growth stage and planting date','Local weather and soil observations','Historical event and yield data','Validation against field outcomes','Uncertainty and model-version reporting'].map((s,i)=><div className="check-row" key={s}><span>{i+1}</span>{s}</div>)}</aside></section>}

        {active==='Scenario Lab' && <section className="risk-layout"><article className="panel module-main"><div className="panel-heading"><div><h3>What-if scenario builder</h3><p>Explore input changes without claiming a predicted yield.</p></div><span className="status-pill"><span/> ILLUSTRATIVE</span></div><div className="warning-note"><Info size={16}/> No calibrated crop model is connected. These outputs describe possible directions, not measured effects or yield forecasts.</div>
          <div className="slider-group"><label>Rainfall change<strong>{rainScenario>0?'+':''}{rainScenario}%</strong></label><input type="range" min="-50" max="50" step="5" value={rainScenario} onChange={e=>setRainScenario(Number(e.target.value))}/><small>Relative change from a hypothetical baseline.</small></div>
          <div className="slider-group"><label>Planting date shift<strong>{plantingShift>0?'+':''}{plantingShift} days</strong></label><input type="range" min="-30" max="30" step="7" value={plantingShift} onChange={e=>setPlantingShift(Number(e.target.value))}/><small>Negative = earlier · positive = later.</small></div>
          <div className="slider-group"><label>Nitrogen input setting<strong>{fertilizer} kg N/ha</strong></label><input type="range" min="0" max="180" step="10" value={fertilizer} onChange={e=>setFertilizer(Number(e.target.value))}/><small>Scenario input only; not a fertilizer recommendation.</small></div>
          <div className="scenario-output"><h4>Possible considerations</h4>{scenarioSummary.map((s,i)=><p key={i}><Check size={15}/>{s}</p>)}</div></article>
          <aside className="panel side-note"><h3>Before trusting a simulation</h3><p>Scenarios require crop-specific, locally calibrated models and validation.</p>{['Verified baseline data','Suitable crop model and cultivar parameters','Soil and management inputs','Local calibration and field validation','Uncertainty range and assumptions'].map((s,i)=><div className="check-row" key={s}><span>{i+1}</span>{s}</div>)}</aside></section>}

        {active==='Data Explorer' && <section className="panel module-main"><div className="panel-heading"><div><h3>Candidate dataset catalogue</h3><p>Sources to evaluate. None is connected or ingested by this prototype.</p></div><span className="status-pill"><span/> LICENCE REVIEW REQUIRED</span></div><div className="table-wrap"><table><thead><tr><th>Dataset</th><th>Category</th><th>Coverage</th><th>Review status</th><th>Source</th></tr></thead><tbody>{sources.map(s=><tr key={s.name}><td><strong>{s.name}</strong><small className="table-note">{s.note}</small></td><td>{s.category}</td><td>{s.coverage}</td><td><span className="review-pill">Not reviewed</span></td><td><a href={s.url} target="_blank" rel="noreferrer" className="source-link">Open <ExternalLink size={12}/></a></td></tr>)}</tbody></table></div><div className="info-note"><Info size={15}/> Verify the exact dataset licence, version, attribution and commercial-use terms before ingestion or model training.</div></section>}

        {active==='Verification Desk' && <section className="module-grid"><article className="panel module-main"><div className="panel-heading"><div><h3>LASI claim verification standard</h3><p>Use the six-step review before a claim enters farmer-facing outputs.</p></div><span className="status-pill"><span/> GOVERNANCE</span></div><div className="verification-steps">{['Isolate the exact claim','Trace it to the primary source','Compare 2–3 credible independent sources','Check date, method and geographic coverage','Assign a verdict: Verified / Mostly true / Misleading / False / Unverified','Archive source URL, access date, evidence and verifier'].map((s,i)=><div key={s}><b>{String(i+1).padStart(2,'0')}</b><span>{s}</span></div>)}</div></article>
          <aside className="panel side-note"><h3>Output labels</h3><div className="label-explainer"><b>FACT</b><span>Directly supported by an identified source.</span></div><div className="label-explainer"><b>MODEL OUTPUT</b><span>Produced by a named model with version and uncertainty.</span></div><div className="label-explainer"><b>ASSUMPTION</b><span>A proposal or working hypothesis not yet verified.</span></div><div className="info-note"><ShieldCheck size={15}/> Keep source provenance and licence details with every dataset.</div></aside></section>}

        {active==='Market Intelligence' && <section className="panel module-main"><div className="panel-heading"><div><h3>Market data workspace</h3><p>No live market feed is connected. This page does not show current prices.</p></div><span className="status-pill"><span/> NO LIVE FEED</span></div><div className="market-explainer"><div className="metric-icon"><TrendingUp size={20}/></div><h3>Separate benchmark prices from farm-gate prices</h3><p>Global commodity benchmarks, national producer prices and local market prices describe different parts of the market. Retain geography, market level, unit, currency, date and source for every observation.</p><button className="text-button" onClick={()=>navigate('Data Explorer')}>Review candidate sources <ArrowUpRight size={14}/></button></div></section>}

        {active==='Engineering Blueprint' && <section className="engineering-page">
          <div className="engineering-intro panel"><div className="engineering-intro-copy"><span className="eyebrow">ENGINEERING DEPARTMENT · PROPOSED TARGET ARCHITECTURE</span><h2>Built for the realities of the field.</h2><p>Keep the current React + TypeScript prototype. Expand it through clear service boundaries so offline capture, secure data storage and agricultural AI can be added without a costly rewrite.</p></div><div className="architecture-status"><span className="status-pill"><span/> BLUEPRINT · NOT ALL CONNECTED</span><strong>{isOnline ? 'Connection available' : 'You are offline'}</strong><small>{isOnline ? 'The browser can reach the internet. LASI backend services are not yet connected.' : 'The current prototype can still show its cached app shell when installed and previously loaded.'}</small></div></div>
          <div className="section-heading"><div><h2>Target system architecture</h2><p>Modular components with explicit integration boundaries.</p></div></div>
          <div className="architecture-grid">
            <article className="architecture-card"><span className="architecture-index">01 · FARMER EXPERIENCE</span><h3>React Native + Expo</h3><p>Future Android-first farmer app for crop photos, voice notes, field observations and local-language guidance.</p><b>PLANNED</b></article>
            <article className="architecture-card"><span className="architecture-index">02 · OFFICER WORKSPACE</span><h3>React / Next.js</h3><p>Extend the existing web workspace into an officer dashboard for farm records, reviewed reports and outbreak monitoring.</p><b>EXISTING WEB BASE · NEXT.JS LATER</b></article>
            <article className="architecture-card"><span className="architecture-index">03 · API SERVICES</span><h3>Python + FastAPI</h3><p>Authentication, field records, observation intake, media metadata, weather adapters and controlled alert workflows.</p><b>BACKEND SCAFFOLD NEXT</b></article>
            <article className="architecture-card"><span className="architecture-index">04 · DATA FOUNDATION</span><h3>PostgreSQL + PostGIS</h3><p>Structured farm and observation records with geospatial queries. Object storage holds photos and audio; the database stores references and metadata.</p><b>PLANNED · NOT CONNECTED</b></article>
            <article className="architecture-card"><span className="architecture-index">05 · MODEL SERVICES</span><h3>PyTorch → ONNX / LiteRT</h3><p>Train and evaluate models centrally, then export suitable models for supported devices. Every model needs crop- and region-specific validation.</p><b>RESEARCH STAGE</b></article>
            <article className="architecture-card"><span className="architecture-index">06 · COMMUNICATION</span><h3>WhatsApp + SMS</h3><p>Low-bandwidth alerts and farmer interaction through approved providers, consent, rate limits and clear opt-out controls.</p><b>PLANNED</b></article>
          </div>
          <div className="section-heading"><div><h2>How an offline observation should move</h2><p>Capture locally first; upload only after connectivity returns.</p></div></div>
          <div className="sync-flow"><div><b>1</b><strong>Capture</strong><small>Photo, voice note, crop, location and time</small></div><span>→</span><div><b>2</b><strong>Local queue</strong><small>Encrypted device storage and pending status</small></div><span>→</span><div><b>3</b><strong>Sync API</strong><small>Retry safely when connection returns</small></div><span>→</span><div><b>4</b><strong>Review + analysis</strong><small>Validate input before model or expert review</small></div></div>
          <div className="engineering-columns"><article className="panel"><h3>Outbreak alert safeguards</h3><ul><li>Group reports by crop, symptom, time window and geographic area.</li><li>Require a minimum number of distinct farms and source-quality checks.</li><li>Mark alerts as suspected until an agronomist or trusted source confirms them.</li><li>Prevent duplicate alerts and provide correction / closure records.</li></ul></article><article className="panel"><h3>Build sequence</h3><ol><li><b>Now:</b> retain this web prototype, add offline-aware interface and define API contracts.</li><li><b>Next:</b> FastAPI health service, PostgreSQL/PostGIS schema and secure media upload.</li><li><b>After:</b> sync queue, authentication, officer review and weather connectors.</li><li><b>Later:</b> validated crop models, ONNX/LiteRT deployment, WhatsApp/SMS and regional alerting.</li></ol></article></div>
          <div className="warning-note"><Info size={16}/> This page is an engineering plan, not proof that the backend, AI models, database, messaging or offline media synchronisation are already operational. The current field register remains browser-local.</div>
        </section>}
        <footer className="footer"><span>LASI <b>·</b> A Loivora Innovation Program</span><span>RESPONSIBLE AGRICULTURAL INTELLIGENCE</span></footer>
      </div>
    </main>
  </div>
}
export default App
