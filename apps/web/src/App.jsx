import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import MainLayout from '@/components/layout/MainLayout';
import HomePage from '@/pages/HomePage';
import { AuthProvider } from '@/contexts/AuthContext';
import { useAuthModal } from '@/contexts/AuthModalContext';
import ErrorBoundary from '@/components/ErrorBoundary';
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('@/pages/ProjectDetailPage'));
const BlogPage = lazy(() => import('@/pages/BlogPage'));
const BlogPostPage = lazy(() => import('@/pages/BlogPostPage'));
const AuthCallback = lazy(() => import('@/components/AuthCallback'));
const AuthModal = lazy(() => import('@/components/AuthModal'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
export default function App() {
  const {
    isOpen
  } = useAuthModal();
  return <ErrorBoundary><AuthProvider><Routes><Route element={<MainLayout />}><Route index element={<HomePage />} /><Route path="projects" element={<ProjectsPage />} /><Route path="projects/:category/:id" element={<ProjectDetailPage />} /><Route path="blog" element={<BlogPage />} /><Route path="blog/:id" element={<BlogPostPage />} /><Route path="auth/callback" element={<AuthCallback />} /><Route path="email-confirmed" element={<AuthCallback />} /><Route path="*" element={<NotFoundPage />} /></Route></Routes><Toaster />{isOpen && <Suspense fallback={<div className="auth-loading" role="status">Opening sign in…</div>}><AuthModal /></Suspense>}</AuthProvider></ErrorBoundary>;
}
