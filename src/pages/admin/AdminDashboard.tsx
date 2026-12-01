import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Menu as MenuIcon,
  MessageSquare,
  PanelBottom,
  Scale,
  Server,
  Settings,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import {
  HomepageManager,
  MenusManager,
  PagesManager,
  SlidersManager,
} from '../../components/admin/AdminContentModules';
import {
  AdmissionsManager,
  CoursesManager,
  EventsManager,
  FacultyManager,
  NoticesManager,
} from '../../components/admin/AdminAcademicModules';
import {
  ContactInboxManager,
  DocumentsManager,
  FooterManager,
  GalleryManager,
  InstallGuidePanel,
  SettingsManager,
  UsersSecurityManager,
} from '../../components/admin/AdminMediaAndSettings';
import type { ActivityLog } from '../../types/cms';

type AdminTab =
  | 'dashboard'
  | 'install'
  | 'settings'
  | 'menus'
  | 'pages'
  | 'sliders'
  | 'homepage'
  | 'courses'
  | 'faculty'
  | 'notices'
  | 'events'
  | 'admissions'
  | 'gallery'
  | 'documents'
  | 'contacts'
  | 'footer'
  | 'users';

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'install', label: 'Install Guide & SQL', icon: Server },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'menus', label: 'Menu Management', icon: MenuIcon },
  { id: 'pages', label: 'Page Management (CMS)', icon: FileText },
  { id: 'sliders', label: 'Sliders & Dignitaries', icon: SlidersHorizontal },
  { id: 'homepage', label: 'Homepage Sections', icon: LayoutList },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'faculty', label: 'Faculty', icon: GraduationCap },
  { id: 'notices', label: 'Notices & Circulars', icon: FileCheck2 },
  { id: 'events', label: 'News & Events', icon: Calendar },
  { id: 'admissions', label: 'Admissions & Enquiries', icon: Inbox },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'contacts', label: 'Contact Enquiries', icon: MessageSquare },
  { id: 'footer', label: 'Footer Management', icon: PanelBottom },
  { id: 'users', label: 'Admin Users & Security', icon: Users },
];

export const AdminDashboard: React.FC = () => {
  const { auth, authedFetch, clearSession } = useSite();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashData, setDashData] = useState<{
    counts: Record<string, number>;
    recentActivity: ActivityLog[];
    raw: any;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    if (!auth.token) return;
    setLoading(true);
    try {
      const res = await authedFetch('/api/admin/dashboard');
      if (res.status === 401) {
        await clearSession();
        navigate('/admin/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setDashData(data);
      }
    } finally {
      setLoading(false);
    }
  }, [auth.token, authedFetch, clearSession, navigate]);

  useEffect(() => {
    if (auth.checked && !auth.token) {
      navigate('/admin/login');
      return;
    }
    if (auth.token) {
      loadDashboard();
    }
  }, [auth.checked, auth.token, loadDashboard, navigate]);

  if (!auth.checked || !auth.token) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  const handleLogout = async () => {
    await clearSession();
    navigate('/admin/login');
  };

  const renderTabContent = () => {
    if (loading || !dashData) {
      return (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-500">
          Loading CMS workspace...
        </div>
      );
    }

    const { counts, recentActivity, raw } = dashData;

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total CMS Pages', val: counts.pages },
                { label: 'Dynamic Menus', val: counts.menus },
                { label: 'Published Notices', val: counts.notices },
                { label: 'Law Courses', val: counts.courses },
                { label: 'Faculty Members', val: counts.faculty },
                { label: 'Gallery Media', val: counts.galleryImages },
                { label: 'Contact Enquiries', val: counts.contactEnquiries },
                { label: 'Admission Enquiries', val: counts.admissionEnquiries },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between"
                >
                  <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                  <span className="text-2xl font-bold text-[#0F3A6D] font-mono tabular-nums mt-2">
                    {stat.val ?? 0}
                  </span>
                </div>
              ))}
            </div>

            <InstallGuidePanel />

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#0F3A6D]">Recent Admin Activity Log</h3>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  Total Website Visitors: {counts.visitorCount?.toLocaleString('en-IN')}
                </span>
              </div>
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 uppercase">
                    <th className="px-4 py-2.5 text-left">Administrator</th>
                    <th className="px-4 py-2.5 text-left">Module</th>
                    <th className="px-4 py-2.5 text-left">Action</th>
                    <th className="px-4 py-2.5 text-left">Details</th>
                    <th className="px-4 py-2.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.map((log) => (
                    <tr key={log.id} className="border-b border-slate-100">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{log.adminName}</td>
                      <td className="px-4 py-2.5 text-[#7C1D24] font-semibold">{log.module}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-600">{log.action}</td>
                      <td className="px-4 py-2.5 text-slate-600">{log.details}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'install':
        return <InstallGuidePanel />;
      case 'settings':
        return <SettingsManager raw={raw} onReload={loadDashboard} />;
      case 'menus':
        return <MenusManager raw={raw} onReload={loadDashboard} />;
      case 'pages':
        return <PagesManager raw={raw} onReload={loadDashboard} />;
      case 'sliders':
        return <SlidersManager raw={raw} onReload={loadDashboard} />;
      case 'homepage':
        return <HomepageManager raw={raw} onReload={loadDashboard} />;
      case 'courses':
        return <CoursesManager raw={raw} onReload={loadDashboard} />;
      case 'faculty':
        return <FacultyManager raw={raw} onReload={loadDashboard} />;
      case 'notices':
        return <NoticesManager raw={raw} onReload={loadDashboard} />;
      case 'events':
        return <EventsManager raw={raw} onReload={loadDashboard} />;
      case 'admissions':
        return <AdmissionsManager raw={raw} onReload={loadDashboard} />;
      case 'gallery':
        return <GalleryManager raw={raw} onReload={loadDashboard} />;
      case 'documents':
        return <DocumentsManager raw={raw} onReload={loadDashboard} />;
      case 'contacts':
        return <ContactInboxManager raw={raw} onReload={loadDashboard} />;
      case 'footer':
        return <FooterManager raw={raw} onReload={loadDashboard} />;
      case 'users':
        return <UsersSecurityManager raw={raw} onReload={loadDashboard} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[255px] bg-[#0B2341] text-slate-200 flex flex-col transition-transform lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-4 py-4 border-b border-white/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <Scale className="w-6 h-6 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">Law College CMS</p>
              <p className="text-[11px] text-slate-400 truncate">{auth.admin?.roleName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-medium transition-colors text-left ${
                  active
                    ? 'bg-[#7C1D24] text-white font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/15">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-white/10 hover:bg-red-700 text-xs font-semibold text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded border border-slate-300 text-slate-700"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="text-xs text-slate-500">
              <span>Admin Panel</span>
              <span className="mx-1.5">/</span>
              <span className="font-bold text-[#0F3A6D]">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-600">
              Signed in as <strong>{auth.admin?.name}</strong>
            </span>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              <span>View Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1320px] w-full mx-auto">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
};
