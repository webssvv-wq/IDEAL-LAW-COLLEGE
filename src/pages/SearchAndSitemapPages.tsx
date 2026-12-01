import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Home, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [input, setInput] = useState(q);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInput(q);
    if (!q.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((data) => setResults(data))
      .finally(() => setLoading(false));
  }, [q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: input });
  };

  return (
    <div className="bg-[#F8F9FB] min-h-[70vh] py-10">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="font-display text-3xl font-bold text-[#0F3A6D] mb-4">
          Search College Portal
        </h1>
        <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search courses, notices, faculty, pages, or documents..."
            className="flex-1 bg-white border border-slate-300 rounded px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#7C1D24] text-white text-sm font-bold rounded inline-flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>

        {loading && <p className="text-sm text-slate-500">Searching...</p>}

        {results && !loading && (
          <div className="space-y-6">
            {results.courses?.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">Courses</h2>
                <ul className="space-y-2 text-sm">
                  {results.courses.map((c: any) => (
                    <li key={c.id}>
                      <Link to="/courses" className="font-semibold text-[#0F3A6D] hover:underline">
                        {c.name} ({c.duration})
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {results.pages?.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">Pages</h2>
                <ul className="space-y-2 text-sm">
                  {results.pages.map((p: any) => (
                    <li key={p.id}>
                      <Link
                        to={`/page/${p.slug}`}
                        className="font-semibold text-[#0F3A6D] hover:underline"
                      >
                        {p.titleEn}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {results.notices?.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">
                  Notices &amp; Circulars
                </h2>
                <ul className="space-y-2 text-sm">
                  {results.notices.map((n: any) => (
                    <li key={n.id}>
                      <Link
                        to={`/notices?highlight=${n.id}`}
                        className="font-semibold text-[#0F3A6D] hover:underline"
                      >
                        [{n.date}] {n.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {results.faculty?.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">Faculty</h2>
                <ul className="space-y-2 text-sm">
                  {results.faculty.map((f: any) => (
                    <li key={f.id}>
                      <Link to="/faculty" className="font-semibold text-[#0F3A6D] hover:underline">
                        {f.name} — {f.designation}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {results.documents?.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-lg p-5">
                <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">Documents</h2>
                <ul className="space-y-2 text-sm">
                  {results.documents.map((d: any) => (
                    <li key={d.id}>
                      <Link to="/documents" className="font-semibold text-[#0F3A6D] hover:underline">
                        {d.title} ({d.category})
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {results.courses?.length === 0 &&
              results.pages?.length === 0 &&
              results.notices?.length === 0 &&
              results.faculty?.length === 0 &&
              results.documents?.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
                  No results found for &ldquo;{q}&rdquo;.
                </div>
              )}
          </div>
        )}
      </div>
    </div>
  );
};

export const SitemapPage: React.FC = () => {
  const { siteData } = useSite();
  if (!siteData) return null;

  return (
    <div className="bg-[#F8F9FB] min-h-[70vh] py-10">
      <div className="max-w-[1100px] mx-auto px-4">
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
          <Link to="/" className="hover:text-[#0F3A6D] inline-flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#7C1D24] font-semibold">Sitemap</span>
        </nav>

        <h1 className="font-display text-3xl font-bold text-[#0F3A6D] mb-6">Website Sitemap</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">Core Sections</h2>
            <ul className="space-y-2 text-sm text-[#0F3A6D]">
              <li><Link to="/" className="hover:underline">Homepage</Link></li>
              <li><Link to="/courses" className="hover:underline">Law Courses</Link></li>
              <li><Link to="/faculty" className="hover:underline">Faculty Directory</Link></li>
              <li><Link to="/admissions" className="hover:underline">Admissions 2026-27</Link></li>
              <li><Link to="/notices" className="hover:underline">Notice Board &amp; Circulars</Link></li>
              <li><Link to="/gallery" className="hover:underline">Photo &amp; Video Gallery</Link></li>
              <li><Link to="/documents" className="hover:underline">Prospectus &amp; Syllabus</Link></li>
              <li><Link to="/contact" className="hover:underline">Contact Us</Link></li>
              <li><Link to="/admin" className="hover:underline">Admin CMS Portal</Link></li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 md:col-span-2">
            <h2 className="font-bold text-sm text-[#7C1D24] uppercase mb-3">Dynamic CMS Pages</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#0F3A6D]">
              {siteData.pages.map((p) => (
                <li key={p.id}>
                  <Link to={`/page/${p.slug}`} className="hover:underline">
                    {p.titleEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
