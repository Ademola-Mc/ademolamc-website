// Project categories and their Supabase tables. Kept free of browser-only imports so the
// build can also read it when it generates the sitemap.
export const categories = [{
  id: 'cybersecurity',
  label: 'Cybersecurity',
  plural: 'cybersecurity work',
  table: 'cybersecurity_projects',
  fields: 'id,title,description,image_url,image_width,image_height,certificate_url,case_study_content,created_at'
}, {
  id: 'web-design',
  label: 'Web design',
  plural: 'web design work',
  table: 'website_design_projects',
  fields: 'id,title,description,image_url,image_width,image_height,github_url,live_demo_url,created_at'
}, {
  id: 'graphic-design',
  label: 'Graphic design',
  plural: 'graphic design work',
  table: 'graphic_design_projects',
  fields: 'id,title,description,image_url,image_width,image_height,category,created_at'
}, {
  id: 'youtube',
  label: 'Video',
  plural: 'videos',
  table: 'youtube_projects',
  fields: 'id,title,description,video_id,video_url,thumbnail_url,image_width,image_height,created_at'
}, {
  id: 'free-apps',
  label: 'Applications',
  plural: 'applications',
  table: 'app_projects',
  fields: 'id,title,description,image_url,image_width,image_height,video_url,github_url,live_demo_url,created_at'
}];
export const getCategory = id => categories.find(c => c.id === id);
// Work pages are titled by the nav label and the category shown, so each view has its own name in
// tabs, history and search results.
export const workMeta = category => ({
  title: `Work: ${category.label}`,
  description: `Explore ${category.plural} by Ademola McOyett.`
});
export const projectPath = (category, id) => `/projects/${category}/${encodeURIComponent(id)}`;
