import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, ChevronRight, Download, Home, Send } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const AdmissionsPage: React.FC = () => {
  const { siteData } = useSite();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    program: 'LL.B. (3-Year)',
    category: 'General',
    percentage: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!siteData) return null;
  const { admissions, courses } = siteData;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admissions/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Submission failed');
      }
      setSubmitted(true);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        program: courses[0]?.name || 'LL.B. (3-Year)',
        category: 'General',
        percentage: '',
        message: '',
        website: '',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F9FB] min-h-[70vh]">
      <div className="bg-[#0B2341] text-white py-10">
        <div className="max-w-[1320px] mx-auto px-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-slate-300 mb-3">
              <Link to="/" className="hover:text-white inline-flex items-center gap-1">
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-amber-300">Admissions 2026-27</span>
            </nav>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              Admissions &amp; Counselling 2026-27
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Eligibility, procedure, fee structure, important dates, and online admission enquiry.
            </p>
          </div>

          {admissions.brochureUrl && (
            <a
              href={admissions.brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F59E0B] text-[#0B2341] text-xs font-bold rounded hover:bg-amber-400 transition-colors shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download Admission Brochure</span>
            </a>
          )}
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="font-display text-xl font-bold text-[#0F3A6D] mb-2">
              Admission Overview &amp; Eligibility
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{admissions.overview}</p>
            <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded text-sm text-slate-700">
              <strong className="text-[#7C1D24]">Eligibility Criteria:</strong>{' '}
              {admissions.eligibility}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="font-display text-xl font-bold text-[#0F3A6D] mb-3">
              Admission Procedure
            </h2>
            <div className="space-y-2 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {admissions.procedure}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="font-display text-xl font-bold text-[#0F3A6D] mb-4">
              Fee Structure &amp; Intake
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#0F3A6D] text-white">
                    <th className="text-left px-4 py-2.5 font-semibold">Programme</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Annual Fee</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Approved Intake</th>
                  </tr>
                </thead>
                <tbody>
                  {admissions.feeStructure.map((row) => (
                    <tr key={row.id} className="border-b border-slate-200 odd:bg-slate-50">
                      <td className="px-4 py-2.5 font-semibold text-slate-800">{row.program}</td>
                      <td className="px-4 py-2.5 font-mono tabular-nums text-emerald-700 font-semibold">
                        {row.annualFee}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-slate-700">{row.seats}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-lg font-bold text-[#0F3A6D] mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#7C1D24]" />
                Important Dates
              </h3>
              <ul className="space-y-2.5 text-xs">
                {admissions.importantDates.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 last:border-none"
                  >
                    <span className="text-slate-700 font-medium">{d.label}</span>
                    <span className="font-mono tabular-nums font-bold text-[#7C1D24] shrink-0">
                      {d.date}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="font-display text-lg font-bold text-[#0F3A6D] mb-3">
                Documents Required
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {admissions.documentsRequired.map((doc, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Online Admission Enquiry Form */}
        <div className="lg:col-span-5" id="enquiry-form">
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm sticky top-16">
            <h2 className="font-display text-xl font-bold text-[#0F3A6D]">
              Online Admission Enquiry
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              Submit your academic details and our Admission Cell will contact you for counselling.
            </p>

            {submitted && (
              <div className="mb-4 p-4 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                Thank you! Your admission enquiry has been recorded. Our Admission Desk will reach
                out shortly.
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Applicant Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Law Programme *
                </label>
                <select
                  value={form.program}
                  onChange={(e) => setForm({ ...form, program: e.target.value })}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  >
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC/ST">SC/ST</option>
                    <option value="EWS">EWS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Last Exam %
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 76%"
                    value={form.percentage}
                    onChange={(e) => setForm({ ...form, percentage: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message / Query
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#7C1D24] hover:bg-[#991B1B] disabled:opacity-60 text-white text-sm font-bold rounded inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Admission Enquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
