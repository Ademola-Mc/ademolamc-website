// How the site introduces itself. index.html repeats these as static tags for link-preview crawlers,
// which do not run JavaScript (tests/core.test.mjs keeps the two copies in step); PageMeta uses them once
// the app is running.
export const SITE_NAME = 'Ademola McOyett';
export const SITE_URL = 'https://ademolamc.com';
export const HOME_TITLE = 'Ademola McOyett — Cybersecurity & creative technology';
export const HOME_DESCRIPTION = 'Explore the cybersecurity, web and creative work of Ademola McOyett.';
export const SHARE_IMAGE = {
  url: SITE_URL + '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Ademola McOyett: Creative thinking. Security minded.',
};
