import { requireSupabase } from '@/lib/supabaseClient';
import { getCategory } from './categories';
export { categories, getCategory, projectPath, workMeta } from './categories';
export const isCredential = p => Boolean(p.certificate_url && !/lab/i.test(p.title));
export async function getProjects(id) {
  const category = getCategory(id);
  if (!category) throw new Error('Unknown project category');
  const {
    data,
    error
  } = await requireSupabase().from(category.table).select(category.fields).order('created_at', {
    ascending: false
  });
  if (error) throw error;
  return data;
}
export async function getProject(categoryId, id) {
  const category = getCategory(categoryId);
  if (!category) return null;
  const {
    data,
    error
  } = await requireSupabase().from(category.table).select(category.fields).eq('id', id).maybeSingle();
  if (error) {
    if (error.code === '22P02') return null;
    throw error;
  }
  return data;
}
export async function getPosts() {
  const {
    data,
    error
  } = await requireSupabase().from('blog_posts').select('id,title,excerpt,author,published_at,category').order('published_at', {
    ascending: false
  });
  if (error) throw error;
  return data;
}
export async function getPost(id) {
  const {
    data,
    error
  } = await requireSupabase().from('blog_posts').select('id,title,excerpt,author,published_at,category,content').eq('id', id).maybeSingle();
  if (error) {
    if (error.code === '22P02') return null;
    throw error;
  }
  return data;
}
