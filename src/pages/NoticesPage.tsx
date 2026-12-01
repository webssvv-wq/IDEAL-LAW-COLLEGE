import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Download, FileText, Home, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const NoticesPage: React.FC = () => {
  const { siteData } = useSite();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const highlightId = searchParams.get('highlight') || '';

  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const filtered = useMemo(() => {
    if (!siteData) return [];
    return siteData.notices.filter((n) => {
      const catOk = category === 'All' || n.category === category;
      const qOk =
        !query.trim() ||
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.description.toLowerCase().includes(query.toLowerCase());
      return catOk && qOk;
    });
  }, [siteData, category, query]);

  if (!siteData) return null;

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="bg-[#F8F9FB] min-h-[70vh]">
      <div className="bg-[#0B2341] text-white py-10">
        <div className="max-w-[1320px] mx-auto px-4">
          <nav className="flex items-center gap-1.5 text-xs text-slate-300 mb-3">
            <Link to="/" className="hover:text-white inline-flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-amber-300">Notice Board &amp; Circulars</span>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Official Notice Board &amp; Circulars
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Examination schedules, admission notifications, circulars, and academic announcements.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10">
        <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'Notice', 'Circular', 'Exam', 'News'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3.5 py-2 rounded text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-[#7C1D24] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search notices or keywords..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
            />
          </div>
        </div>

        <div className="space-y-4">
          {paginated.map((n) => (
            <div
              key={n.id}
              className={`bg-white border rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                n.id === highlightId || n.important
                  ? 'border-[#7C1D24] shadow-sm'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-11 h-11 rounded bg-[#9E1C24] text-white flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-mono tabular-nums font-bold text-[#9E1C24]">
                      {n.date}
                    </span>
                    <span>·</span>
                    <span className="font-semibold text-[#0F3A6D]">{n.category}</span>
                    <span>·</span>
                    <span>{n.language}</span>
                    {n.important && (
                      <>
                        <span>·</span>
                        <span className="text-amber-700 font-bold">Important</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">{n.title}</h2>
                  <p className="text-sm text-slate-600 mt-1">{n.description}</p>
                </div>
              </div>

              {n.pdfUrl && (
                <a
                  href={n.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded hover:bg-[#0B2341] transition-colors shrink-0 whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Download ({n.fileSize || 'PDF'})</span>
                </a>
              )}
            </div>
          ))}

          {paginated.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
              No notices matched your filter criteria.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i + 1)}
                className={`px-3 py-1.5 rounded text-xs font-bold tabular-nums ${
                  page === i + 1
                    ? 'bg-[#0F3A6D] text-white'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
