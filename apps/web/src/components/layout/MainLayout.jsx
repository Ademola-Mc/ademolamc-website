import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import ShaderBackground from '@/components/ShaderBackground';
import Footer from '@/components/sections/Footer';
import ScrollToTop from '@/components/ScrollToTop';
export default function MainLayout() {
  return <><ShaderBackground /><a href="#main-content" className="skip-link">Skip to content</a><Navbar /><ScrollToTop /><main id="main-content" tabIndex={-1}><Suspense fallback={<div className="site-container page-section" role="status" data-route-loading>Loading page…</div>}><Outlet /></Suspense></main><Footer /></>;
}
