import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home, Image as ImageIcon, PlayCircle, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import type { GalleryMediaItem } from '../types/cms';

export const GalleryPage: React.FC = () => {
  const { siteData } = useSite();
  const [tab, setTab] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('all');
  const [lightbox, setLightbox] = useState<GalleryMediaItem | null>(null);

  if (!siteData) return null;
  const { galleries, galleryImages } = siteData;

  const visibleAlbums = galleries.filter((g) => tab === 'all' || g.type === tab);
  const albumIds = new Set(visibleAlbums.map((a) => a.id));

  const visibleMedia = galleryImages.filter((m) => {
    if (selectedAlbumId !== 'all') return m.galleryId === selectedAlbumId;
    return albumIds.has(m.galleryId);
  });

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
            <span className="text-amber-300">Photo &amp; Video Gallery</span>
          </nav>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Campus Photo &amp; Video Gallery
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Moot Court competitions, legal seminars, convocation ceremonies, and campus life.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex gap-2">
            {(['all', 'photo', 'video'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setSelectedAlbumId('all');
                }}
                className={`px-4 py-2 rounded text-xs font-bold capitalize transition-colors ${
                  tab === t
                    ? 'bg-[#7C1D24] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {t === 'all' ? 'All Media' : `${t} Gallery`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedAlbumId('all')}
              className={`px-3 py-1.5 rounded text-xs font-semibold ${
                selectedAlbumId === 'all'
                  ? 'bg-[#0F3A6D] text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              All Albums
            </button>
            {visibleAlbums.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelectedAlbumId(a.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold ${
                  selectedAlbumId === a.id
                    ? 'bg-[#0F3A6D] text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {a.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleMedia.map((media) => (
            <button
              key={media.id}
              type="button"
              onClick={() => setLightbox(media)}
              className="group bg-white border border-slate-200 rounded-lg overflow-hidden text-left shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                <img
                  src={media.url}
                  alt={media.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {media.videoUrl ? (
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                    <PlayCircle className="w-12 h-12 text-white" />
                  </div>
                ) : (
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white p-1.5 rounded">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-slate-800">{media.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <p className="text-sm font-bold text-slate-800">{lightbox.caption}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center">
              {lightbox.videoUrl ? (
                <iframe
                  title={lightbox.caption}
                  src={lightbox.videoUrl}
                  className="w-full aspect-video"
                  allowFullScreen
                />
              ) : (
                <img
                  src={lightbox.url}
                  alt={lightbox.caption}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
