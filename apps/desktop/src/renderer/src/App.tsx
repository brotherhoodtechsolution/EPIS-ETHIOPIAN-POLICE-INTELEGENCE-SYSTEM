import { useState } from "react";

const navigation = [
  { group: "WORKSPACE", items: ["Overview", "Cases", "Investigations", "Persons & witnesses", "Evidence", "Crime scenes"] },
  { group: "INTELLIGENCE", items: ["Investigation timeline", "Digital forensics", "Analytics", "Reports"] },
  { group: "ADMINISTRATION", items: ["Users & access", "Organizations", "Audit & security", "Backup & recovery", "Settings"] },
];

const modules = [
  { name: "Cases", description: "Case registration and lifecycle", icon: "CA" },
  { name: "Investigations", description: "Tasks, leads and case activity", icon: "IN" },
  { name: "Persons & witnesses", description: "Controlled person records", icon: "PW" },
  { name: "Evidence", description: "Evidence register and custody", icon: "EV" },
  { name: "Crime scenes", description: "Scene records and observations", icon: "CS" },
  { name: "Reports", description: "Reviewed operational reports", icon: "RP" },
];

export default function App() {
  const [active, setActive] = useState("Overview");
  const [language, setLanguage] = useState("EN");
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">E</div><div><strong>EPIS</strong><small>INTELLIGENCE SYSTEM</small></div></div>
        <div className="workspace-label">INSTITUTIONAL WORKSPACE</div>
        <nav>{navigation.map(section => <div className="nav-section" key={section.group}><div className="nav-heading">{section.group}</div>{section.items.map(item => <button key={item} className={active === item ? "nav-item active" : "nav-item"} onClick={() => setActive(item)}><span className="nav-dot" />{item}</button>)}</div>)}</nav>
        <div className="sidebar-bottom"><div className="secure-indicator"><span /> Secure workspace</div><small>Development preview · Synthetic data only</small></div>
      </aside>
      <main className="main">
        <header className="topbar"><div className="breadcrumb">EPIS <span>/</span> {active}</div><div className="top-actions"><span className="environment">DEVELOPMENT</span><button className="language" onClick={() => setLanguage(language === "EN" ? "አማ" : "EN")}>{language}</button><div className="avatar">AD</div></div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow">INSTITUTIONAL OPERATIONS</div><h1>{active === "Overview" ? "Command overview" : active}</h1><p>Situational awareness and coordinated operational information.</p></div><div className="date-chip">LOCAL WORKSPACE <b>●</b></div></div>
          <div className="notice"><span className="notice-icon">i</span><div><strong>Development environment</strong><p>This preview contains no operational records. Use synthetic data only. No live police, identity, biometric or external systems are connected.</p></div></div>
          <section className="stats"><article className="stat-card"><div className="stat-label">REGISTERED CASES</div><div className="stat-value">—</div><div className="stat-foot">Awaiting approved data setup</div></article><article className="stat-card"><div className="stat-label">ACTIVE INVESTIGATIONS</div><div className="stat-value">—</div><div className="stat-foot">No operational data loaded</div></article><article className="stat-card"><div className="stat-label">EVIDENCE ITEMS</div><div className="stat-value">—</div><div className="stat-foot">Evidence register not initialized</div></article><article className="stat-card"><div className="stat-label">PENDING REVIEWS</div><div className="stat-value">—</div><div className="stat-foot">Workflow configuration pending</div></article></section>
          <section className="section-head"><div><div className="eyebrow">APPLICATION MODULES</div><h2>Workspace modules</h2></div><span className="module-count">15 MODULE AREAS</span></section>
          <section className="module-grid">{modules.map(module => <button className="module-card" key={module.name} onClick={() => setActive(module.name)}><span className="module-icon">{module.icon}</span><span className="module-copy"><strong>{module.name}</strong><small>{module.description}</small></span><span className="arrow">↗</span></button>)}</section>
          <section className="bottom-grid"><article className="panel"><div className="panel-title"><div><div className="eyebrow">SYSTEM FOUNDATION</div><h2>Readiness checklist</h2></div><span className="status-pill">IN PROGRESS</span></div><div className="check-row"><span className="check pending">•</span><span>Workspace and desktop shell</span><b>Foundation</b></div><div className="check-row"><span className="check pending">•</span><span>Identity and access controls</span><b>Pending</b></div><div className="check-row"><span className="check pending">•</span><span>Encrypted local data layer</span><b>Pending</b></div><div className="check-row"><span className="check pending">•</span><span>Audit and evidence integrity</span><b>Pending</b></div></article><article className="panel"><div className="eyebrow">SECURITY POSTURE</div><h2>Security by design</h2><p className="panel-description">Privileged capabilities remain disabled until authentication, authorization, audit and institutional approval controls are implemented and verified.</p><div className="security-line"><span className="security-dot" /> Renderer isolation configured</div><div className="security-line"><span className="security-dot" /> No unrestricted preload APIs</div><div className="security-line"><span className="security-dot muted" /> Database encryption not yet implemented</div></article></section>
          <footer>EPIS · Ethiopian Police Intelligence System <span>Prototype foundation · Not approved for operational use</span></footer>
        </div>
      </main>
    </div>
  );
}
