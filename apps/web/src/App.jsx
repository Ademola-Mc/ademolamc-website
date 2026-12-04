import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import MainLayout from '@/components/layout/MainLayout';
import HomePage from '@/pages/HomePage';
import BlogPage from '@/pages/BlogPage';
import { AuthProvider } from '@/contexts/AuthContext';
import AuthModal from '@/components/AuthModal';
import BlogPostPage from '@/pages/BlogPostPage';
import ProjectsPage from '@/pages/ProjectsPage';
import EmailConfirmationPage from '@/pages/EmailConfirmationPage';
import AuthCallback from '@/components/AuthCallback';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:id" element={<BlogPostPage />} />
        </Route>
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/email-confirmed" element={<EmailConfirmationPage />} />
      </Routes>
      <Toaster />
      <AuthModal />
    </AuthProvider>
  );
}

export default App;