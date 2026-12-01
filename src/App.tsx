import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteProvider, useSite } from './context/SiteContext';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { DynamicCmsPage } from './pages/DynamicCmsPage';
import { CoursesPage } from './pages/CoursesPage';
import { FacultyPage } from './pages/FacultyPage';
import { NoticesPage } from './pages/NoticesPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { GalleryPage } from './pages/GalleryPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { ContactPage } from './pages/ContactPage';
import { SearchPage, SitemapPage } from './pages/SearchAndSitemapPages';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { Scale } from 'lucide-react';

const AppShell: React.FC = () => {
  const { siteData, loading, error } = useSite();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col items-center justify-center gap-3 text-slate-600">
        <Scale className="w-10 h-10 text-[#7C1D24] animate-pulse" />
        <p className="text-sm font-semibold">Loading Bharat Institute of Law Portal...</p>
      </div>
    );
  }

  if (error || !siteData) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col items-center justify-center p-4 text-center">
        <h1 className="font-display text-2xl font-bold text-[#7C1D24]">Unable to Load Portal</h1>
        <p className="text-sm text-slate-600 mt-2">{error || 'Please refresh the page.'}</p>
      </div>
    );
  }

  if (siteData.settings.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#0B2341] text-white flex flex-col items-center justify-center p-6 text-center">
        <Scale className="w-12 h-12 text-amber-400 mb-4" />
        <h1 className="font-display text-3xl font-bold">{siteData.settings.collegeNameEn}</h1>
        <p className="text-slate-300 mt-3 max-w-md text-sm">
          Our college portal is currently undergoing scheduled academic maintenance. Please check
          back shortly.
        </p>
        <a
          href="/admin/login"
          className="mt-6 px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded hover:bg-[#991B1B]"
        >
          Administrator Login
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB]">
      <SiteHeader />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<DynamicCmsPage forcedSlug="about-college" />} />
          <Route path="/page/:slug" element={<DynamicCmsPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/notices" element={<NoticesPage />} />
          <Route path="/admissions" element={<AdmissionsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/sitemap" element={<SitemapPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
};

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </SiteProvider>
  );
}
