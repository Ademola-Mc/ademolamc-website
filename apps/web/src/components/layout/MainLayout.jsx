import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import ShaderBackground from '@/components/ShaderBackground';
import Footer from '@/components/sections/Footer';
import ScrollToTop from '@/components/ScrollToTop';
export default function MainLayout() {
  // The skip link comes first, so it is the first stop for keyboard users; the background and its
  // pause button follow.
  return <><a href="#main-content" className="skip-link">Skip to content</a><ShaderBackground /><Navbar /><ScrollToTop /><main id="main-content" tabIndex={-1}><Suspense fallback={<div className="site-container page-section" role="status" data-route-loading>Loading page…</div>}><Outlet /></Suspense></main><Footer /></>;
}
