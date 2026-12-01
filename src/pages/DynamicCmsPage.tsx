import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const DynamicCmsPage: React.FC<{ forcedSlug?: string }> = ({ forcedSlug }) => {
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const slug = forcedSlug || paramSlug;
  const { siteData, lang } = useSite();

  if (!siteData) return null;

  const page = siteData.pages.find((p) => p.slug === slug);

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0F3A6D]">Page Not Found</h1>
        <p className="text-slate-600 mt-2">
          The requested page ({slug}) is unavailable or unpublished.
        </p>
        <Link
          to="/"
          className="inline-block mt-6 px-5 py-2.5 bg-[#7C1D24] text-white text-sm font-semibold rounded hover:bg-[#991B1B]"
        >
          Return to Homepage
        </Link>
      </div>
    );
  }

  const title = lang === 'hi' && page.titleHi ? page.titleHi : page.titleEn;

  return (
    <div className="bg-[#F8F9FB] min-h-[70vh]">
      {/* Banner Header */}
      <div className="relative bg-[#0B2341] text-white py-10 overflow-hidden">
        {page.bannerUrl && (
          <img
            src={page.bannerUrl}
            alt={title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
        )}
        <div className="relative max-w-[1320px] mx-auto px-4">
          <nav className="flex items-center gap-1.5 text-xs text-slate-300 mb-3" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white inline-flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-amber-300 font-medium">{title}</span>
          </nav>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">{title}</h1>
          {page.titleHi && lang === 'en' && (
            <p className="text-sm text-amber-200 mt-1">{page.titleHi}</p>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-[1320px] mx-auto px-4 py-10">
        <div
          className={`grid gap-8 ${
            page.layout === 'sidebar' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          <div className={page.layout === 'sidebar' ? 'lg:col-span-8' : 'max-w-4xl mx-auto w-full'}>
            <article className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
              {page.imageUrl && (
                <div className="mb-6 rounded overflow-hidden border border-slate-200 max-h-[380px]">
                  <img
                    src={page.imageUrl}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div
                className="cms-prose"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            </article>
          </div>

          {page.layout === 'sidebar' && (
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <h3 className="font-display text-lg font-bold text-[#0F3A6D] pb-2 border-b border-slate-200 mb-3">
                  Institutional Pages
                </h3>
                <ul className="space-y-1.5">
                  {siteData.pages.map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/page/${p.slug}`}
                        className={`block px-3 py-2 rounded text-sm transition-colors ${
                          p.slug === page.slug
                            ? 'bg-[#7C1D24] text-white font-semibold'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {lang === 'hi' && p.titleHi ? p.titleHi : p.titleEn}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#0B2341] text-white rounded-lg p-5">
                <h3 className="font-display text-lg font-bold mb-2">Admissions 2026-27</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Applications open for LL.B. (3 Yr), B.A. LL.B. (5 Yr), B.B.A. LL.B. &amp; LL.M.
                </p>
                <Link
                  to="/admissions"
                  className="block text-center py-2 px-4 bg-[#F59E0B] text-[#0B2341] text-xs font-bold rounded hover:bg-amber-400 transition-colors"
                >
                  Apply Now
                </Link>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
