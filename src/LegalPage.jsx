import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Github } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { AnalyticsBanner, useConsent } from './Consent';
import { siteRoot } from './siteRoot';
import terms from './terms-of-use.md?raw';
import privacy from './privacy-policy.md?raw';

export function SiteFooter({ page }) {
  const root = siteRoot(page);
  const { enabled, open, openSettings, analyticsError, settingsRef } = useConsent();
  return <footer className="site-footer">
    <span>© 2026 RockinChord. All rights reserved.</span>
    <nav aria-label="Legal, contact, and source">
      <a href={`${root}terms`}>Terms of Use</a>
      <a href={`${root}privacy`}>Privacy Policy</a>
      <a href="mailto:support@rockinchord.com">Contact</a>
      <a className="source-link" href="https://github.com/rywalsh/rockinchord"><Github size={15} aria-hidden="true" /> Source on GitHub</a>
      {enabled && <button type="button" className="consent-settings-link" ref={settingsRef} aria-expanded={open} aria-controls={open ? 'analytics-consent' : undefined} onClick={openSettings}>Analytics settings</button>}
    </nav>
    {analyticsError && <span role="status">{analyticsError}</span>}
    <AnalyticsBanner page={page} />
  </footer>;
}

export default function LegalPage({ page }) {
  return <div className="legal-layout">
    <header className="legal-header"><a href={siteRoot(page)} className="legal-brand"><BrandLogo /></a><a href={siteRoot(page)}>Back to editor</a></header>
    <main className="legal-main"><article className="legal-document"><ReactMarkdown>{page === 'terms' ? terms : privacy}</ReactMarkdown></article></main>
    <SiteFooter page={page} />
  </div>;
}
