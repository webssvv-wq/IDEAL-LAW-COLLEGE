import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Download, FileText, Home } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const CATEGORIES = [
  'All',
  'Prospectus',
  'Academic Calendar',
  'Syllabus',
  'Policies',
  'Reports',
  'Important Documents',
];

export const DocumentsPage: React.FC = () => {
  const { siteData, refreshSite } = useSite();
  const [cat, setCat] = useState('All');

  if (!siteData) return null;

  const docs =
    cat === 'All'
      ? siteData.documents
      : siteData.documents.filter((d) => d.category === cat);

  const handleDownload = async (id: string, url: string) => {
    try {
      await fetch(`/api/documents/${id}/download`, { method: 'POST' });
      refreshSite();
    } catch {
      // continue opening
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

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
            <span className="text-amber-300">Documents &amp; Syllabus</span>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Official Documents, Prospectus &amp; Syllabus
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Download verified college prospectus, academic calendar, ordinances, and policies.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10">
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-2 rounded text-xs font-semibold transition-colors ${
                cat === c
                  ? 'bg-[#7C1D24] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <th className="text-left px-5 py-3">Document Title</th>
                <th className="text-left px-5 py-3 hidden sm:table-cell">Category</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">Format &amp; Size</th>
                <th className="text-right px-5 py-3 hidden md:table-cell">Downloads</th>
                <th className="text-right px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id} className="border-b border-slate-100 last:border-none hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-[#7C1D24] shrink-0" />
                      <span className="font-semibold text-slate-800">{d.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 hidden sm:table-cell">
                    {d.category}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 font-mono tabular-nums hidden md:table-cell">
                    {d.fileType} · {d.fileSize}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 font-mono tabular-nums text-right hidden md:table-cell">
                    {d.downloads.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDownload(d.id, d.fileUrl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0F3A6D] text-white text-xs font-bold rounded hover:bg-[#0B2341] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
