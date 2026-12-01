import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const FacultyPage: React.FC = () => {
  const { siteData } = useSite();
  const [deptFilter, setDeptFilter] = useState('All');

  if (!siteData) return null;

  const departments = ['All', ...Array.from(new Set(siteData.faculty.map((f) => f.department)))];
  const filtered =
    deptFilter === 'All'
      ? siteData.faculty
      : siteData.faculty.filter((f) => f.department === deptFilter);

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
            <span className="text-amber-300">Faculty Directory</span>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Distinguished Law Faculty</h1>
          <p className="text-sm text-slate-300 mt-1">
            Experienced jurists, constitutional scholars, and legal practitioners mentoring our students.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => setDeptFilter(dept)}
              className={`px-3.5 py-2 rounded text-xs font-semibold transition-colors ${
                deptFilter === dept
                  ? 'bg-[#7C1D24] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((member) => (
            <div
              key={member.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col"
            >
              <div className="p-5 flex items-start gap-4 border-b border-slate-100">
                <div className="w-20 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-[#0F3A6D] leading-snug">
                    {member.name}
                  </h2>
                  <p className="text-xs font-bold text-[#7C1D24] mt-0.5">{member.designation}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{member.department}</p>
                </div>
              </div>

              <div className="p-5 text-xs text-slate-700 space-y-2 flex-1">
                <p>
                  <strong className="text-slate-900">Qualification:</strong> {member.qualification}
                </p>
                <p>
                  <strong className="text-slate-900">Specialization:</strong> {member.specialization}
                </p>
                <p>
                  <strong className="text-slate-900">Teaching Experience:</strong> {member.experience}
                </p>
                {member.bio && <p className="text-slate-600 pt-1 leading-relaxed">{member.bio}</p>}
              </div>

              {member.email && (
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3A6D] hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{member.email}</span>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
