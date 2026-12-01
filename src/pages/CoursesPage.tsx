import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Clock, Download, Home, Scale, Users } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const CoursesPage: React.FC = () => {
  const { siteData, lang } = useSite();
  if (!siteData) return null;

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
            <span className="text-amber-300">Law Courses</span>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {lang === 'hi' ? 'विधि पाठ्यक्रम (Law Programmes)' : 'Academic Law Programmes'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Bar Council of India (BCI) approved undergraduate and postgraduate law degrees.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {siteData.courses.map((course) => (
            <div
              key={course.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col shadow-sm"
            >
              <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden">
                <img
                  src={course.imageUrl}
                  alt={course.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 bg-[#7C1D24] text-white px-3 py-1 rounded text-xs font-bold">
                  {course.shortName}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <h2 className="font-display text-xl font-bold text-[#0F3A6D]">
                  {lang === 'hi' && course.nameHi ? course.nameHi : course.name}
                </h2>
                {course.nameHi && lang === 'en' && (
                  <p className="text-xs font-semibold text-[#7C1D24] mt-0.5">{course.nameHi}</p>
                )}

                <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-600 pb-3 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="w-4 h-4 text-[#7C1D24]" />
                    {course.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                    <Users className="w-4 h-4 text-[#0F3A6D]" />
                    Intake: {course.seats} Seats
                  </span>
                  {course.fee && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 tabular-nums">
                      <Scale className="w-4 h-4" />
                      Fee: {course.fee}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed mt-3 flex-1">
                  {course.description}
                </p>

                <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700">
                  <span className="font-bold text-[#0F3A6D] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Eligibility:
                  </span>{' '}
                  {course.eligibility}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    to="/admissions"
                    className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded hover:bg-[#991B1B] transition-colors"
                  >
                    Apply for Admission
                  </Link>
                  {course.syllabusUrl && (
                    <a
                      href={course.syllabusUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-slate-700 text-xs font-bold rounded hover:bg-slate-100 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Syllabus PDF
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
