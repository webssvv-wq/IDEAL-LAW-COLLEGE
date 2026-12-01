import React from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Facebook,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Smartphone,
  Twitter,
  Youtube,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';

export const SiteFooter: React.FC = () => {
  const { siteData } = useSite();
  if (!siteData) return null;

  const { settings, footerLinks, footerConfig } = siteData;
  const quickLinks = footerLinks.filter((l) => l.column === 'quick');
  const importantLinks = footerLinks.filter((l) => l.column === 'important');

  const renderFooterLink = (link: { id: string; label: string; url: string }) => {
    const isExt = link.url.startsWith('http');
    if (isExt) {
      return (
        <a
          key={link.id}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-300 transition-colors py-1"
        >
          <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{link.label}</span>
        </a>
      );
    }
    return (
      <Link
        key={link.id}
        to={link.url}
        className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-300 transition-colors py-1"
      >
        <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>{link.label}</span>
      </Link>
    );
  };

  return (
    <>
      <footer className="relative bg-[#0B2341] text-slate-200 pt-12 pb-8 overflow-hidden border-t-4 border-[#7C1D24]">
        <div className="max-w-[1320px] mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-white/15">
            {/* Column 1: Quick Links */}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-white/15">
                Quick Links
              </h3>
              <div className="space-y-0.5">{quickLinks.map(renderFooterLink)}</div>
            </div>

            {/* Column 2: Important Links */}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-white/15">
                Important Links
              </h3>
              <div className="space-y-0.5">{importantLinks.map(renderFooterLink)}</div>
            </div>

            {/* Column 3: College Address */}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-white/15">
                College Address
              </h3>
              <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{settings.addressEn}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="tabular-nums">{settings.phone}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Printer className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="tabular-nums">College Code: {settings.collegeCode}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <a href={`mailto:${settings.email}`} className="hover:text-amber-300 underline">
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Column 4: Connect With Us */}
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 pb-2 border-b border-white/15">
                Connect With Us
              </h3>
              <div className="flex items-center gap-2.5 mb-4">
                <a
                  href={settings.facebookUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-white text-[#0B2341] flex items-center justify-center hover:bg-amber-400 transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href={settings.twitterUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="w-8 h-8 rounded-full bg-white text-[#0B2341] flex items-center justify-center hover:bg-amber-400 transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={settings.youtubeUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-8 h-8 rounded-full bg-white text-[#0B2341] flex items-center justify-center hover:bg-amber-400 transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>

              <Link
                to={footerConfig.feedbackUrl || '/contact'}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-[#F59E0B] text-[#0B2341] font-bold text-xs hover:bg-amber-400 transition-colors mb-3"
              >
                <span>Your Feedback</span>
              </Link>

              <p className="text-xs text-slate-300 mb-3">
                Visitors :{' '}
                <strong className="font-mono tabular-nums text-white">
                  {settings.visitorCount.toLocaleString('en-IN')}
                </strong>
              </p>

              <div className="space-y-2">
                <Link
                  to={footerConfig.googleAppUrl || '/page/student-corner'}
                  className="flex items-center gap-2 px-3 py-2 rounded border border-white/30 text-xs text-white hover:bg-white/10 transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-amber-400" />
                  <span>Student &amp; Legal Aid Portal</span>
                </Link>
                <Link
                  to={footerConfig.cmsAppUrl || '/admin'}
                  className="flex items-center gap-2 px-3 py-2 rounded border border-white/30 text-xs text-white hover:bg-white/10 transition-colors"
                >
                  <span>College Management CMS</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>{footerConfig.aboutText}</p>
            <div className="text-right shrink-0">
              <p className="text-slate-200 font-medium">{footerConfig.copyrightText}</p>
              <p className="text-[11px] mt-0.5">Last Updated :- {settings.lastUpdated}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Quick-Action Dock (Right Edge) */}
      <div className="fixed right-3 bottom-20 z-30 hidden sm:flex flex-col gap-2">
        <a
          href={`https://wa.me/${(settings.whatsapp || '').replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          title="WhatsApp Admission Helpdesk"
          className="w-10 h-10 rounded-full bg-emerald-600 text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="WhatsApp Contact"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <a
          href={`tel:${settings.phone.split('/')[0].replace(/[^0-9+]/g, '')}`}
          title="Call College Office"
          className="w-10 h-10 rounded-full bg-[#0F3A6D] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="Call College Office"
        >
          <Phone className="w-5 h-5" />
        </a>
        <a
          href={settings.facebookUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          title="Facebook"
          className="w-10 h-10 rounded-full bg-[#1877F2] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="Facebook"
        >
          <Facebook className="w-5 h-5" />
        </a>
        <a
          href={settings.youtubeUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          title="YouTube"
          className="w-10 h-10 rounded-full bg-[#DC2626] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="YouTube"
        >
          <Youtube className="w-5 h-5" />
        </a>
        <Link
          to="/contact"
          title="Contact Us"
          className="w-10 h-10 rounded-full bg-[#7C1D24] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
          aria-label="Contact Us"
        >
          <Mail className="w-5 h-5" />
        </Link>
      </div>
    </>
  );
};
