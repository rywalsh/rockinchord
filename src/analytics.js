export const CONSENT_KEY = 'rockinchord-analytics-consent-v1';
export const ANALYTICS_SCRIPT_ID = 'rockinchord-gtm';

export function validateGtmId(id) {
  if (id && !/^GTM-[A-Z0-9]+$/.test(id)) {
    throw new Error('VITE_GTM_ID must be empty or a valid Google Tag Manager ID (for example, GTM-XXXXXXX).');
  }
  return id;
}

export function readConsent(storage) {
  const choice = storage.getItem(CONSENT_KEY);
  return choice === 'accepted' || choice === 'rejected' ? choice : null;
}

export function loadAnalytics(browser, document, onError, containerId) {
  validateGtmId(containerId);
  if (!containerId) return;
  if (document.getElementById(ANALYTICS_SCRIPT_ID)) return;
  browser.dataLayer = browser.dataLayer || [];
  browser.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  browser.gtag = function () { browser.dataLayer.push(arguments); };
  browser.gtag('js', new Date());
  const script = document.createElement('script');
  script.id = ANALYTICS_SCRIPT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  script.onerror = onError;
  document.head.appendChild(script);
}
