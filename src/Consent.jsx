import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { ANALYTICS_SCRIPT_ID, CONSENT_KEY, loadAnalytics, readConsent } from './analytics';
import { siteRoot } from './siteRoot';

const ConsentContext = createContext(null);
const containerId = import.meta.env.VITE_GTM_ID || '';
const enabled = Boolean(containerId);

function initialConsent() {
  if (!enabled) return { choice: null, error: '' };
  try {
    return { choice: readConsent(localStorage), error: '' };
  } catch {
    return { choice: null, error: 'Could not access browser storage. Analytics is off; enable storage to save your choice.' };
  }
}

export function useConsent() {
  return useContext(ConsentContext);
}

export default function Consent({ children }) {
  const [initial] = useState(initialConsent);
  const [choice, setChoice] = useState(initial.choice);
  const [open, setOpen] = useState(initial.choice === null);
  const [error, setError] = useState(initial.error);
  const [analyticsError, setAnalyticsError] = useState('');
  const bannerRef = useRef(null);
  const settingsRef = useRef(null);

  useEffect(() => {
    if (enabled && (choice === 'accepted' || (choice === null && !initial.error))) {
      loadAnalytics(window, document, () => setAnalyticsError('Analytics could not load.'), containerId);
    }
  }, [choice, initial.error]);

  useEffect(() => {
    if (!enabled) return;
    function syncConsent(event) {
      if (event.key !== CONSENT_KEY && event.key !== null) return;
      const next = event.newValue === 'accepted' || event.newValue === 'rejected' ? event.newValue : null;
      if (next === 'rejected' && document.getElementById(ANALYTICS_SCRIPT_ID)) {
        window.location.reload();
        return;
      }
      setChoice(next);
      setOpen(next === null);
      setError('');
    }
    window.addEventListener('storage', syncConsent);
    return () => window.removeEventListener('storage', syncConsent);
  }, []);

  function choose(next) {
    try {
      localStorage.setItem(CONSENT_KEY, next);
    } catch {
      setError('Could not save your choice. If analytics is active, block it in your browser or enable storage and try again.');
      return;
    }
    if (next === 'rejected' && document.getElementById(ANALYTICS_SCRIPT_ID)) {
      window.location.reload();
      return;
    }
    setChoice(next);
    setOpen(false);
    setError('');
    requestAnimationFrame(() => settingsRef.current?.focus());
  }

  function openSettings() {
    setOpen(true);
    requestAnimationFrame(() => bannerRef.current?.focus());
  }

  return <ConsentContext.Provider value={{ enabled, open, openSettings, analyticsError, choice, error, choose, bannerRef, settingsRef, storageError: initial.error }}>
    {children}
  </ConsentContext.Provider>;
}

export function AnalyticsBanner({ page }) {
  const { enabled, open, choice, error, choose, bannerRef, storageError } = useConsent();
  if (!enabled || !open) return null;
  return <section className="consent-banner" id="analytics-consent" aria-labelledby="consent-title" ref={bannerRef} tabIndex={-1}>
      <div>
        <h2 id="consent-title">Your analytics choice</h2>
        <p>We use Google Tag Manager for analytics by default. It may use cookies and collect usage data. You can turn analytics off here or later in the footer. Your draft stays in your browser. <a href={`${siteRoot(page)}privacy`}>Privacy Policy</a></p>
        {choice !== 'rejected' && !storageError && <p>Turning off analytics reloads this page. Export your draft first if it is not saved.</p>}
        {error && <p className="consent-error" role="alert">{error}</p>}
      </div>
      <div className="consent-actions">
        <button type="button" className="button button-outline" onClick={() => choose('rejected')}>Turn off analytics</button>
        <button type="button" className="button button-outline" onClick={() => choose('accepted')}>Keep analytics on</button>
      </div>
    </section>;
}
