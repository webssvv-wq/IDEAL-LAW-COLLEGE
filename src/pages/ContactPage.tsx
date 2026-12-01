import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const ContactPage: React.FC = () => {
  const { siteData } = useSite();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!siteData) return null;
  const { settings } = siteData;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to send message');
      }
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '', website: '' });
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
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
            <span className="text-amber-300">Contact Us</span>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Contact &amp; Campus Helpdesk</h1>
          <p className="text-sm text-slate-300 mt-1">
            Reach the Registrar Office, Admission Cell, or Grievance Redressal Desk.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#0F3A6D]">
              Institutional Contact Details
            </h2>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <MapPin className="w-5 h-5 text-[#7C1D24] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Campus Address</p>
                <p>{settings.addressEn}</p>
                {settings.addressHi && <p className="text-xs text-slate-500 mt-1">{settings.addressHi}</p>}
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <Phone className="w-5 h-5 text-[#7C1D24] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Telephone</p>
                <p className="tabular-nums">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <Mail className="w-5 h-5 text-[#7C1D24] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Official Email</p>
                <a href={`mailto:${settings.email}`} className="text-[#0F3A6D] underline">
                  {settings.email}
                </a>
              </div>
            </div>
            <a
              href={`https://wa.me/${(settings.whatsapp || '').replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp ({settings.whatsapp})</span>
            </a>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden h-[260px]">
            <iframe
              title="Campus Map"
              src={
                settings.mapEmbedUrl ||
                'https://www.openstreetmap.org/export/embed.html?bbox=82.58%2C25.56%2C82.72%2C25.66&layer=mapnik'
              }
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-[#0F3A6D] mb-1">
              Send Us a Message
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              All inquiries are routed directly to the Admin Contact Inbox.
            </p>

            {sent && (
              <div className="mb-5 p-4 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                Thank you for contacting {settings.collegeNameEn}. Your message has been received.
              </div>
            )}
            {errorMsg && (
              <div className="mb-5 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile / Phone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1D24]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#7C1D24] hover:bg-[#991B1B] disabled:opacity-60 text-white text-sm font-bold rounded transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
