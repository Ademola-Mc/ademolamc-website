import { categories, projectPath } from '../src/lib/categories.js';

const SITE = 'https://ademolamc.com';

async function fetchIds(url, key, table) {
	const response = await fetch(`${url}/rest/v1/${table}?select=id`, {
		headers: { apikey: key, Authorization: `Bearer ${key}` },
		signal: AbortSignal.timeout(8000),
	});

	if (!response.ok) {
		throw new Error(`${table} returned HTTP ${response.status}`);
	}

	return (await response.json()).map((row) => row.id);
}

const escapeXml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function toSitemapXml(paths) {
	const urls = [...new Set(paths)].map((p) => `<url><loc>${escapeXml(SITE + p)}</loc></url>`).join('');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`;
}

// Writes sitemap.xml at build time with every published project and article. When Supabase
// can't be reached (for example in CI, which builds with placeholder settings) it lists the
// main pages only, and the build still succeeds.
export default function sitemapPlugin() {
	let env = {};
	let logger;

	return {
		name: 'site-sitemap',
		apply: 'build',
		configResolved(config) {
			env = config.env;
			logger = config.logger;
		},
		async generateBundle() {
			const paths = ['/', '/projects', ...categories.map((c) => `/projects?category=${c.id}`), '/blog'];
			const url = env.VITE_SUPABASE_URL;
			const key = env.VITE_SUPABASE_ANON_KEY;

			if (url && key) {
				try {
					const [projects, posts] = await Promise.all([
						Promise.all(categories.map(async (c) => (await fetchIds(url, key, c.table)).map((id) => projectPath(c.id, id)))),
						fetchIds(url, key, 'blog_posts'),
					]);

					paths.push(...projects.flat(), ...posts.map((id) => `/blog/${encodeURIComponent(id)}`));
				} catch (error) {
					logger.warn(`sitemap.xml lists the main pages only: content could not be loaded (${error.message}).`);
				}
			}

			this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: toSitemapXml(paths) });
		},
	};
}
