import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="home-page">
      {/* Subtle background accent */}
      <div className="home-bg-accent" />

      <div className="home-container">
        {/* Header */}
        <header className="home-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div className="home-logo-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/baust-logo.png" alt="BAUST Logo" width={48} height={48} className="home-logo-img" />
            <span className="home-logo-text">BAUST Cover Page Generator</span>
          </div>
          <Link href="/manage" className="navbar-manage" style={{ marginLeft: 0 }}>
            ⚙️ Manage Presets &amp; Database
          </Link>
        </header>

        {/* Hero */}
        <section className="home-hero-minimal">
          <h1 className="home-heading">
            Generate Professional<br />
            Cover Pages in Seconds
          </h1>
          <p className="home-description">
            Create perfectly formatted front pages for your BAUST lab reports, assignments, proposals, and more. Fill in your details, preview, and download.
          </p>
        </section>

        {/* Generator Cards */}
        <section className="home-cards">
          <Link href="/generator" className="home-card">
            <div className="home-card-icon" style={{ background: '#eef2ff', color: '#4338ca' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <div className="home-card-content">
              <h3>Lab Report</h3>
              <p>Generate lab report cover pages with experiment details, course info, and submission fields.</p>
            </div>
            <span className="home-card-arrow">&rarr;</span>
          </Link>

          <Link href="/assignment-generator" className="home-card">
            <div className="home-card-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <div className="home-card-content">
              <h3>Assignment</h3>
              <p>Create assignment cover pages with topic, course details, and teacher information.</p>
            </div>
            <span className="home-card-arrow">&rarr;</span>
          </Link>

          <Link href="/proposal-generator" className="home-card">
            <div className="home-card-icon" style={{ background: '#f5f3ff', color: '#6d28d9' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div className="home-card-content">
              <h3>Project Proposal</h3>
              <p>Build project proposal covers with group members, supervisor, and semester details.</p>
            </div>
            <span className="home-card-arrow">&rarr;</span>
          </Link>

          <Link href="/project-report-generator" className="home-card">
            <div className="home-card-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </div>
            <div className="home-card-content">
              <h3>Project Report</h3>
              <p>Create project report covers with project title, group members, supervisor, and semester details.</p>
            </div>
            <span className="home-card-arrow">&rarr;</span>
          </Link>

          <Link href="/index-generator" className="home-card">
            <div className="home-card-icon" style={{ background: '#fef3c7', color: '#92400e' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            </div>
            <div className="home-card-content">
              <h3>Index Page</h3>
              <p>Generate an index or table of contents page for your reports and submissions.</p>
            </div>
            <span className="home-card-arrow">&rarr;</span>
          </Link>
        </section>

        {/* Info bar */}
        <section className="home-info-bar">
          <div className="home-info-item">
            <span className="home-info-number">PDF</span>
            <span className="home-info-label">Download</span>
          </div>
          <div className="home-info-divider" />
          <div className="home-info-item">
            <span className="home-info-number">DOCX</span>
            <span className="home-info-label">Download</span>
          </div>
          <div className="home-info-divider" />
          <div className="home-info-item">
            <span className="home-info-number">PNG</span>
            <span className="home-info-label">Download</span>
          </div>
          <div className="home-info-divider" />
          <div className="home-info-item">
            <span className="home-info-number">Print</span>
            <span className="home-info-label">Directly</span>
          </div>
        </section>
      </div>
    </div>
  );
}
