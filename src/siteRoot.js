export function siteRoot(page) {
  const path = window.location.pathname;
  return page ? path.replace(/(?:terms|privacy)(?:\/index\.html)?\/?$/, '') : path.replace(/index\.html$/, '');
}
