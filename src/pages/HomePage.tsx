import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Megaphone,
  Pause,
  Play,
  Scale,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { DynamicIcon } from '../components/IconMapper';
import type { DignitaryItem, GalleryMediaItem, HomepageSection } from '../types/cms';

export const HomePage: React.FC = () => {
  const { siteData, lang } = useSite();
  const [slideIdx, setSlideIdx] = useState(0);
  const [tickerPaused, setTickerPaused] = useState(false);
  const [selectedDignitary, setSelectedDignitary] = useState<DignitaryItem | null>(null);
  const [lightboxMedia, setLightboxMedia] = useState<GalleryMediaItem | null>(null);
  const [eventPage, setEventPage] = useState(0);
  const [galleryPage, setGalleryPage] = useState(0);

  const sliders = siteData?.sliders ?? [];

  useEffect(() => {
    if (sliders.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % sliders.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [sliders.length]);

  if (!siteData) return null;

  const {
    settings,
    dignitaries,
    homepageSections,
    stats,
    quickPortals,
    courses,
    notices,
    events,
    galleryImages,
    pages,
  } = siteData;

  const visibleSections = [...homepageSections]
    .filter((s) => s.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const featuredCourses = courses.filter((c) => c.featured).slice(0, 3);
  const newsNotices = notices.filter((n) => n.category === 'Notice' || n.category === 'News').slice(0, 5);
  const circulars = notices.filter((n) => n.category === 'Circular' || n.category === 'Exam').slice(0, 5);
  const aboutPage = pages.find((p) => p.slug === 'about-college');

  const eventsPerPage = 3;
  const totalEventPages = Math.max(1, Math.ceil(events.length / eventsPerPage));
  const displayedEvents = events.slice(
    eventPage * eventsPerPage,
    eventPage * eventsPerPage + eventsPerPage
  );

  const photosOnly = galleryImages.filter((g) => !g.videoUrl);
  const galleryPerPage = 3;
  const totalGalleryPages = Math.max(1, Math.ceil(photosOnly.length / galleryPerPage));
  const displayedGallery = photosOnly.slice(
    galleryPage * galleryPerPage,
    galleryPage * galleryPerPage + galleryPerPage
  );

  const activeSlide = sliders[slideIdx] || sliders[0];

  const renderSection = (section: HomepageSection) => {
    switch (section.key) {
      case 'hero_slider':
        return (
          <section key={section.id} className="bg-slate-100 border-b border-slate-200">
            <div className="max-w-[1400px] mx-auto px-3 py-3">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
                {/* Main Hero Slider */}
                <div className="lg:col-span-9 relative rounded overflow-hidden bg-slate-900 min-h-[320px] sm:min-h-[400px] lg:min-h-[430px] shadow-sm">
                  {activeSlide && (
                    <>
                      <img
                        src={activeSlide.imageUrl}
                        alt={activeSlide.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover absolute inset-0"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="max-w-2xl">
                          <h2 className="font-display text-white text-xl sm:text-2xl lg:text-3xl font-bold leading-snug">
                            {lang === 'hi' && activeSlide.titleHi
                              ? activeSlide.titleHi
                              : activeSlide.titleEn}
                          </h2>
                          <p className="text-slate-200 text-xs sm:text-sm mt-1">
                            {lang === 'hi' && activeSlide.subtitleHi
                              ? activeSlide.subtitleHi
                              : activeSlide.subtitleEn}
                          </p>
                        </div>
                        {activeSlide.buttonText && (
                          <Link
                            to={activeSlide.buttonUrl || '/admissions'}
                            className="inline-flex items-center justify-center px-4 py-2 bg-[#F59E0B] text-[#0B2341] font-bold text-xs sm:text-sm rounded hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                          >
                            {activeSlide.buttonText}
                          </Link>
                        )}
                      </div>
                    </>
                  )}

                  {sliders.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx((prev) => (prev - 1 + sliders.length) % sliders.length)
                        }
                        aria-label="Previous slide"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white hover:bg-black/75 flex items-center justify-center transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((prev) => (prev + 1) % sliders.length)}
                        aria-label="Next slide"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 text-white hover:bg-black/75 flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        {sliders.map((s, idx) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            aria-label={`Slide ${idx + 1}`}
                            className={`w-2.5 h-2.5 rounded-full transition-colors ${
                              idx === slideIdx ? 'bg-amber-400' : 'bg-white/60 hover:bg-white'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Dignitaries / Leadership Column */}
                <div className="lg:col-span-3 flex flex-col justify-between gap-2.5">
                  {dignitaries.slice(0, 4).map((dig) => (
                    <button
                      key={dig.id}
                      type="button"
                      onClick={() => setSelectedDignitary(dig)}
                      className="w-full text-left bg-white border border-slate-200 rounded p-2.5 flex items-center gap-3 hover:border-[#7C1D24] hover:shadow-sm transition-all flex-1"
                    >
                      <div className="w-16 h-16 rounded overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        <img
                          src={dig.imageUrl}
                          alt={dig.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#0F3A6D] leading-snug truncate">
                          {dig.name}
                        </p>
                        <p className="text-xs font-semibold text-slate-700 truncate">
                          {dig.designation}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {dig.roleTitle}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'whats_new':
        return (
          <section key={section.id} className="bg-white border-b border-slate-200">
            <div className="max-w-[1400px] mx-auto px-3 py-2 flex items-center gap-3">
              <div className="bg-[#9E1C24] text-white px-3 py-1.5 rounded-sm flex items-center gap-2 text-xs font-bold uppercase tracking-wider shrink-0">
                <span>WHAT&apos;S NEW</span>
                <Megaphone className="w-4 h-4" />
              </div>

              <div className="flex-1 overflow-hidden">
                <div className={`animate-marquee gap-8 items-center ${tickerPaused ? 'paused' : ''}`}>
                  {[...notices.slice(0, 6), ...notices.slice(0, 6)].map((notice, i) => (
                    <Link
                      key={`${notice.id}-${i}`}
                      to={`/notices?highlight=${notice.id}`}
                      className="text-xs sm:text-sm font-medium text-[#7C1D24] hover:underline whitespace-nowrap shrink-0 flex items-center gap-2"
                    >
                      <span>{notice.title}</span>
                      <span className="text-slate-300">|</span>
                    </Link>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTickerPaused((p) => !p)}
                aria-label={tickerPaused ? 'Play ticker' : 'Pause ticker'}
                className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition-colors"
              >
                {tickerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            </div>
          </section>
        );

      case 'featured_courses':
        return (
          <section key={section.id} className="bg-[#F8F9FB] py-6">
            <div className="max-w-[1320px] mx-auto px-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {featuredCourses.map((course) => (
                  <Link
                    key={course.id}
                    to="/courses"
                    className="bg-white border border-slate-200 rounded p-4 flex items-start gap-4 hover:border-[#7C1D24] hover:shadow-sm transition-all"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Scale className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                        {lang === 'hi' && course.nameHi ? course.nameHi : course.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#7C1D24] mt-1">
                        Duration: {course.duration} · {course.seats} Seats
                      </p>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                        {course.eligibility}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'quick_portals':
        return (
          <section key={section.id} className="bg-white py-5 border-y border-slate-200">
            <div className="max-w-[1320px] mx-auto px-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {quickPortals.map((qp) => (
                  <Link
                    key={qp.id}
                    to={qp.url}
                    className="relative rounded p-3 text-white flex flex-col items-center justify-center text-center gap-2 min-h-[82px] hover:opacity-95 hover:-translate-y-0.5 transition-all shadow-sm"
                    style={{ backgroundColor: qp.color }}
                  >
                    {qp.isNew && (
                      <span className="absolute top-1.5 right-1.5 bg-amber-300 text-[#0B2341] font-bold text-[9px] px-1 py-0.5 rounded-sm uppercase">
                        NEW
                      </span>
                    )}
                    <DynamicIcon name={qp.icon} className="w-6 h-6 opacity-95" />
                    <span className="text-[11px] font-semibold leading-tight">{qp.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'central_hub':
        return (
          <section key={section.id} className="bg-[#F8F9FB] py-8">
            <div className="max-w-[1320px] mx-auto px-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left Column: News & Announcements */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded flex flex-col">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-center gap-2 bg-slate-50">
                    <Calendar className="w-4 h-4 text-[#0F3A6D]" />
                    <h2 className="font-display text-base font-bold text-[#0F3A6D]">
                      {lang === 'hi' ? 'समाचार एवं सूचनाएं' : 'News & Announcements'}
                    </h2>
                  </div>
                  <div className="p-4 space-y-4 flex-1">
                    {newsNotices.map((n) => (
                      <div
                        key={n.id}
                        className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-none last:pb-0"
                      >
                        <div className="w-10 h-10 rounded bg-[#9E1C24] text-white flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-[#9E1C24] font-mono tabular-nums">
                            DATE : {n.date}
                          </p>
                          <Link
                            to={`/notices?highlight=${n.id}`}
                            className="text-xs font-semibold text-slate-800 hover:text-[#0F3A6D] leading-snug block mt-0.5"
                          >
                            {n.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 mt-1">
                            File Size: {n.fileSize || 'PDF'} · Language: {n.language}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link
                    to="/notices"
                    className="px-4 py-2.5 border-t border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span>VIEW ALL NOTICES</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Center Column: About the College */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded flex flex-col">
                  <div className="px-4 py-3 border-b border-slate-200 text-center bg-slate-50">
                    <h2 className="font-display text-lg font-bold text-[#0F3A6D]">
                      {lang === 'hi' ? 'महाविद्यालय परिचय' : 'About the College'}
                    </h2>
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="aspect-[16/10] rounded overflow-hidden bg-slate-100 border border-slate-200 mb-4">
                      <img
                        src={
                          aboutPage?.imageUrl ||
                          '/src/assets/images/hero_campus_building_1796112762642.jpg'
                        }
                        alt={settings.collegeNameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed flex-1">
                      {settings.collegeNameEn} is a premier legal education institution approved by
                      the Bar Council of India (BCI) and affiliated to Veer Bahadur Singh Purvanchal
                      University. Equipped with a full-scale Moot Court Hall, 22,000+ volume Law
                      Library, and Legal Aid Clinic, the college prepares jurists for the Bar,
                      Judiciary, and Corporate Law.
                    </p>
                  </div>
                  <Link
                    to="/page/about-college"
                    className="px-4 py-2.5 border-t border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span>READ MORE</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Right Column: Circulars & Exam Orders */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded flex flex-col">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-center gap-2 bg-slate-50">
                    <FileText className="w-4 h-4 text-[#0F3A6D]" />
                    <h2 className="font-display text-base font-bold text-[#0F3A6D]">
                      {lang === 'hi' ? 'परिपत्र एवं परीक्षा आदेश' : 'Circulars & Exam Orders'}
                    </h2>
                  </div>
                  <div className="p-4 space-y-4 flex-1">
                    {circulars.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-none last:pb-0"
                      >
                        <div className="w-10 h-10 rounded bg-[#0F3A6D] text-white flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-[#9E1C24] font-mono tabular-nums">
                            DATE : {c.date}
                          </p>
                          <Link
                            to={`/notices?highlight=${c.id}`}
                            className="text-xs font-semibold text-slate-800 hover:text-[#0F3A6D] leading-snug block mt-0.5"
                          >
                            {c.title}
                          </Link>
                          <p className="text-[11px] text-slate-500 mt-1">
                            File Size: {c.fileSize || 'PDF'} · Language: {c.language}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link
                    to="/notices?category=Circular"
                    className="px-4 py-2.5 border-t border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-between"
                  >
                    <span>VIEW ALL CIRCULARS</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'stats_counters':
        return (
          <section key={section.id} className="bg-white py-8 border-y border-slate-200">
            <div className="max-w-[1320px] mx-auto px-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {stats.map((st) => (
                  <div
                    key={st.id}
                    className="rounded p-4 text-white text-center flex flex-col items-center justify-center gap-1.5 shadow-sm"
                    style={{ backgroundColor: st.color }}
                  >
                    <DynamicIcon name={st.icon} className="w-7 h-7 opacity-90" />
                    <span className="text-xl font-bold font-mono tabular-nums mt-0.5">
                      {st.value}
                    </span>
                    <span className="text-[11px] font-medium leading-tight opacity-95">
                      {st.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'events_carousel':
        return (
          <section key={section.id} className="bg-[#F8F9FB] py-10">
            <div className="max-w-[1320px] mx-auto px-4">
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-200">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F3A6D]">
                  {lang === 'hi' ? section.titleHi : section.titleEn}
                </h2>
                <Link
                  to="/notices"
                  className="px-3 py-1.5 border border-slate-300 bg-white text-xs font-bold text-slate-700 rounded hover:bg-slate-100 transition-colors"
                >
                  VIEW ALL
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {displayedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-white border border-slate-200 rounded overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                      <img
                        src={ev.imageUrl}
                        alt={ev.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-sm text-slate-900 leading-snug mb-2">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 flex-1 mb-3">
                        {ev.description}
                      </p>
                      <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span>Language: {ev.language}</span>
                        <span className="font-mono tabular-nums font-semibold text-[#7C1D24]">
                          Date: {ev.date}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {totalEventPages > 1 && (
                <div className="flex justify-center gap-2 mt-5">
                  {Array.from({ length: totalEventPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEventPage(idx)}
                      aria-label={`Events page ${idx + 1}`}
                      className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        eventPage === idx ? 'bg-[#0F3A6D]' : 'bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'gallery_strip':
        return (
          <section key={section.id} className="bg-white py-10 border-t border-slate-200">
            <div className="max-w-[1320px] mx-auto px-4">
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-200">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F3A6D]">
                  {lang === 'hi' ? section.titleHi : section.titleEn}
                </h2>
                <Link
                  to="/gallery"
                  className="px-3 py-1.5 border border-slate-300 bg-white text-xs font-bold text-slate-700 rounded hover:bg-slate-100 transition-colors"
                >
                  VIEW GALLERY
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {displayedGallery.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxMedia(item)}
                    className="group bg-slate-100 border border-slate-200 rounded overflow-hidden text-left hover:shadow-md transition-shadow"
                  >
                    <div className="aspect-[16/10] overflow-hidden relative">
                      <img
                        src={item.url}
                        alt={item.caption}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3 bg-white">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {totalGalleryPages > 1 && (
                <div className="flex justify-center gap-2 mt-5">
                  {Array.from({ length: totalGalleryPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setGalleryPage(idx)}
                      aria-label={`Gallery page ${idx + 1}`}
                      className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        galleryPage === idx ? 'bg-[#7C1D24]' : 'bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'campus_map':
        return (
          <section key={section.id} className="bg-slate-100 border-t border-slate-200">
            <div className="relative w-full h-[320px] sm:h-[360px]">
              <iframe
                title="Campus Location Map"
                src={
                  settings.mapEmbedUrl ||
                  'https://www.openstreetmap.org/export/embed.html?bbox=82.58%2C25.56%2C82.72%2C25.66&layer=mapnik'
                }
                className="w-full h-full border-0"
                loading="lazy"
              />
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm border border-slate-200 rounded shadow-md p-4 max-w-xs">
                <p className="text-xs font-bold text-[#7C1D24] uppercase tracking-wider">
                  Campus Location
                </p>
                <p className="text-sm font-bold text-[#0F3A6D] mt-1">{settings.collegeNameEn}</p>
                <p className="text-xs text-slate-600 mt-1">{settings.addressEn}</p>
                <Link
                  to="/contact"
                  className="inline-block mt-2.5 text-xs font-semibold text-[#0F3A6D] underline hover:text-[#7C1D24]"
                >
                  Contact &amp; Directions →
                </Link>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      {visibleSections.map(renderSection)}

      {/* Dignitary Message Modal */}
      {selectedDignitary && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setSelectedDignitary(null)}
        >
          <div
            className="bg-white rounded-lg max-w-lg w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <img
                  src={selectedDignitary.imageUrl}
                  alt={selectedDignitary.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F3A6D]">
                    {selectedDignitary.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#7C1D24]">
                    {selectedDignitary.designation}
                  </p>
                  <p className="text-xs text-slate-500">{selectedDignitary.roleTitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDignitary(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-700 leading-relaxed">
              &ldquo;{selectedDignitary.message}&rdquo;
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDignitary(null)}
                className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-semibold rounded hover:bg-[#0B2341]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxMedia(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <p className="text-sm font-semibold text-slate-800">{lightboxMedia.caption}</p>
              <button
                type="button"
                onClick={() => setLightboxMedia(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
                aria-label="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.caption}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
