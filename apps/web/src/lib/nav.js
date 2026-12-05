// Which nav link marks where the visitor is, as an aria-current value. An in-page link (/#about) marks
// only its own section; a page link also marks everything under it, so Work stays marked on a project
// and Insights on an article ("true": the current section, rather than the page itself).
export function navCurrent(to, { pathname, hash }) {
  const [path, anchor] = to.split('#');
  if (anchor !== undefined) return pathname === (path || '/') && hash === '#' + anchor ? 'page' : undefined;
  if (pathname === to) return 'page';
  return pathname.startsWith(to + '/') ? 'true' : undefined;
}
