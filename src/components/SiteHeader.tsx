import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Download,
  Home,
  Languages,
  Lock,
  Map,
  Menu,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import type { MenuItem } from '../types/cms';

export const SiteHeader: React.FC = () => {
  const { siteData, lang, setLang } = useSite();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  if (!siteData) return null;
  const { settings, menus } = siteData;

  const topMenus = menus.filter((m) => !m.parentId);
  const getChildren = (parentId: string): MenuItem[] =>
    menus.filter((m) => m.parentId === parentId).sort((a, b) => a.sortOrder - b.sortOrder);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  const renderMenuLink = (item: MenuItem, isChild = false) => {
    const label = lang === 'hi' && item.titleHi ? item.titleHi : item.titleEn;
    const isExternal = item.url.startsWith('http');
    const cls = isChild
      ? 'block px-4 py-2 text-sm text-slate-700 hover:bg-[#7C1D24] hover:text-white transition-colors whitespace-nowrap'
      : 'inline-flex items-center gap-1 px-3 py-2.5 text-[13px] font-medium text-white hover:bg-black/20 transition-colors whitespace-nowrap shrink-0';

    if (isExternal || item.openInNewTab) {
      return (
        <a
          href={item.url}
          target={item.openInNewTab ? '_blank' : undefined}
          rel="noopener noreferrer"
          className={cls}
          onClick={() => setMobileOpen(false)}
        >
          {label}
        </a>
      );
    }
    return (
      <Link to={item.url} className={cls} onClick={() => setMobileOpen(false)}>
        {label}
      </Link>
    );
  };

  return (
    <header className="w-full bg-white shadow-sm">
      {/* Top Utility Strip (Navy #0B2341) */}
      <div className="bg-[#0B2341] text-white text-[11px] border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-3 py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {settings.topBarTags.map((tag, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-white/30">|</span>}
                <Link
                  to={tag.url}
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{tag.label}</span>
                  {tag.isNew && (
                    <span className="bg-[#F59E0B] text-[#0B2341] font-bold text-[9px] px-1.5 py-0.5 rounded-sm uppercase tracking-wide">
                      NEW
                    </span>
                  )}
                </Link>
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              title="Home"
              className="p-1 rounded hover:bg-white/15 transition-colors"
              aria-label="Home"
            >
              <Home className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/documents"
              title="Prospectus & Downloads"
              className="p-1 rounded hover:bg-white/15 transition-colors"
              aria-label="Prospectus and Downloads"
            >
              <Download className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              title="Switch English / Hindi"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-semibold transition-colors whitespace-nowrap"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>
            <Link
              to="/sitemap"
              title="Sitemap"
              className="hidden sm:inline-flex p-1 rounded hover:bg-white/15 transition-colors"
              aria-label="Sitemap"
            >
              <Map className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/admin"
              title="Admin Login / CMS"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#7C1D24] hover:bg-[#991B1B] text-[11px] font-medium transition-colors whitespace-nowrap"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              title="Search Website"
              className="p-1 rounded hover:bg-white/15 transition-colors"
              aria-label="Search Website"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5">
          <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex items-center gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search law courses, notices, faculty, syllabus, or pages..."
              className="flex-1 bg-white border border-slate-300 rounded px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
              autoFocus
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#0F3A6D] text-white text-sm font-medium rounded hover:bg-[#0B2341] transition-colors whitespace-nowrap"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="p-1.5 text-slate-500 hover:text-slate-800"
              aria-label="Close Search"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Institutional Bilingual Brand Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-2 border-[#7C1D24]/20 bg-white overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.collegeNameEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              ) : (
                <Scale className="w-9 h-9 text-[#7C1D24]" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[#8A1C24] font-bold text-sm sm:text-base md:text-xl leading-snug truncate">
                {settings.collegeNameHi}
              </p>
              <p className="text-slate-600 text-[11px] md:text-xs leading-tight hidden sm:block truncate">
                {settings.affiliationHi}
              </p>
              <h1 className="font-display text-[#0F3A6D] font-bold text-base sm:text-xl md:text-2xl leading-tight mt-0.5 truncate">
                {settings.collegeNameEn}
              </h1>
              <p className="text-slate-600 text-[11px] md:text-xs leading-tight truncate">
                {settings.affiliationEn}
              </p>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <div className="text-right text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-[#0F3A6D]">College Code: {settings.collegeCode}</p>
              <p>{settings.phone.split('/')[0].trim()}</p>
              <p className="text-[#7C1D24] font-medium">{settings.email}</p>
            </div>
            <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
              <img
                src={settings.patronImageUrl}
                alt="College Patron"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Navigation Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Primary Maroon Navigation Bar */}
      <nav
        className="text-white sticky top-0 z-40 shadow-md"
        style={{ backgroundColor: settings.primaryColor || '#7C1D24' }}
        aria-label="Main College Navigation"
      >
        <div className="max-w-[1400px] mx-auto px-3">
          {/* Desktop Menu */}
          <ul className="hidden lg:flex items-center flex-wrap">
            {topMenus.map((item) => {
              const children = getChildren(item.id);
              const label = lang === 'hi' && item.titleHi ? item.titleHi : item.titleEn;

              if (children.length === 0) {
                return <li key={item.id}>{renderMenuLink(item)}</li>;
              }

              return (
                <li
                  key={item.id}
                  className="relative group"
                  onMouseEnter={() => setOpenDropdownId(item.id)}
                  onMouseLeave={() => setOpenDropdownId(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdownId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="inline-flex items-center gap-1 px-3 py-2.5 text-[13px] font-medium text-white hover:bg-black/20 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                  </button>
                  <ul
                    className={`absolute left-0 top-full min-w-[230px] bg-white border border-slate-200 shadow-xl py-1 z-50 transition-all duration-150 ${
                      openDropdownId === item.id
                        ? 'opacity-100 visible translate-y-0'
                        : 'opacity-0 invisible -translate-y-1'
                    }`}
                  >
                    {children.map((child) => {
                      const grandChildren = getChildren(child.id);
                      return (
                        <li key={child.id} className="relative group/sub">
                          {renderMenuLink(child, true)}
                          {grandChildren.length > 0 && (
                            <ul className="hidden group-hover/sub:block absolute left-full top-0 min-w-[200px] bg-white border border-slate-200 shadow-lg py-1">
                              {grandChildren.map((gc) => (
                                <li key={gc.id}>{renderMenuLink(gc, true)}</li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="lg:hidden py-2 border-t border-white/15 space-y-1">
              {topMenus.map((item) => {
                const children = getChildren(item.id);
                const label = lang === 'hi' && item.titleHi ? item.titleHi : item.titleEn;
                return (
                  <div key={item.id} className="border-b border-white/10 last:border-none pb-1">
                    <Link
                      to={item.url}
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm font-semibold text-white hover:bg-black/20 rounded"
                    >
                      {label}
                    </Link>
                    {children.length > 0 && (
                      <div className="pl-4 space-y-0.5">
                        {children.map((child) => (
                          <Link
                            key={child.id}
                            to={child.url}
                            onClick={() => setMobileOpen(false)}
                            className="block px-3 py-1.5 text-xs text-white/85 hover:bg-black/15 rounded"
                          >
                            › {lang === 'hi' && child.titleHi ? child.titleHi : child.titleEn}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};
