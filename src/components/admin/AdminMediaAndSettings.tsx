import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCode2,
  KeyRound,
  Plus,
  Save,
  Server,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { FileUploadField } from './AdminWidgets';
import type {
  AdminRole,
  ContactMessage,
  DocumentItem,
  FooterConfig,
  FooterLink,
  GalleryAlbum,
  GalleryMediaItem,
  PublicAdminUser,
  SiteSettings,
} from '../../types/cms';

interface ModuleProps {
  raw: any;
  onReload: () => Promise<void>;
}

export const GalleryManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const albums: GalleryAlbum[] = raw.galleries || [];
  const media: GalleryMediaItem[] = raw.galleryImages || [];

  const [albumForm, setAlbumForm] = useState({
    title: '',
    category: 'Moot Court',
    type: 'photo' as 'photo' | 'video',
    coverUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
    description: '',
  });
  const [mediaForm, setMediaForm] = useState({
    galleryId: albums[0]?.id || '',
    url: '',
    videoUrl: '',
    caption: '',
  });

  const createAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    await authedFetch('/api/admin/galleries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(albumForm),
    });
    setAlbumForm({
      title: '',
      category: 'Moot Court',
      type: 'photo',
      coverUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
      description: '',
    });
    await onReload();
    await refreshSite();
  };

  const addMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaForm.galleryId || !mediaForm.url) return;
    await authedFetch('/api/admin/gallery-images', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mediaForm),
    });
    setMediaForm({ ...mediaForm, url: '', videoUrl: '', caption: '' });
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={createAlbum} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0F3A6D]">Create Photo / Video Album</h3>
          <input
            type="text"
            required
            placeholder="Album Title"
            value={albumForm.title}
            onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Category"
              value={albumForm.category}
              onChange={(e) => setAlbumForm({ ...albumForm, category: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <select
              value={albumForm.type}
              onChange={(e) => setAlbumForm({ ...albumForm, type: e.target.value as any })}
              className="border border-slate-300 rounded px-3 py-2 text-xs bg-white"
            >
              <option value="photo">Photo Album</option>
              <option value="video">Video Album</option>
            </select>
          </div>
          <FileUploadField
            label="Cover Image"
            folder="gallery"
            value={albumForm.coverUrl}
            onChange={(url) => setAlbumForm({ ...albumForm, coverUrl: url })}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Create Album
          </button>
        </form>

        <form onSubmit={addMedia} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0F3A6D]">Add Photo / Video to Album</h3>
          <select
            required
            value={mediaForm.galleryId}
            onChange={(e) => setMediaForm({ ...mediaForm, galleryId: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
          >
            <option value="">-- Select Album --</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.type})
              </option>
            ))}
          </select>
          <FileUploadField
            label="Upload Photo / Thumbnail"
            folder="gallery"
            accept="image/*"
            value={mediaForm.url}
            onChange={(url) => setMediaForm({ ...mediaForm, url })}
          />
          <input
            type="text"
            placeholder="Video Embed URL (optional, for Video Albums)"
            value={mediaForm.videoUrl}
            onChange={(e) => setMediaForm({ ...mediaForm, videoUrl: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Image / Video Caption"
            value={mediaForm.caption}
            onChange={(e) => setMediaForm({ ...mediaForm, caption: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Media Item
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {media.map((m) => (
          <div key={m.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <img src={m.url} alt={m.caption} className="w-full h-32 object-cover" />
            <div className="p-3 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-700 truncate">{m.caption}</p>
              <button
                type="button"
                onClick={async () => {
                  await authedFetch(`/api/admin/gallery-images/${m.id}`, { method: 'DELETE' });
                  await onReload();
                  await refreshSite();
                }}
                className="text-red-600 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DocumentsManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const docs: DocumentItem[] = raw.documents || [];
  const [form, setForm] = useState({
    title: '',
    category: 'Prospectus',
    fileUrl: '',
    fileType: 'PDF',
    fileSize: '500 KB',
  });

  const addDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    await authedFetch('/api/admin/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm({ title: '', category: 'Prospectus', fileUrl: '', fileType: 'PDF', fileSize: '500 KB' });
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addDoc} className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <h3 className="md:col-span-2 font-bold text-sm text-[#0F3A6D]">
          Upload Institutional Document (PDF, DOCX, Prospectus, Syllabus)
        </h3>
        <input
          type="text"
          required
          placeholder="Document Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="border border-slate-300 rounded px-3 py-2 text-xs"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="border border-slate-300 rounded px-3 py-2 text-xs bg-white"
        >
          <option value="Prospectus">Prospectus</option>
          <option value="Academic Calendar">Academic Calendar</option>
          <option value="Syllabus">Syllabus</option>
          <option value="Policies">Policies</option>
          <option value="Reports">Reports</option>
          <option value="Important Documents">Important Documents</option>
        </select>
        <div className="md:col-span-2">
          <FileUploadField
            label="Upload Document File"
            folder="documents"
            accept=".pdf,.doc,.docx,image/*"
            value={form.fileUrl}
            onChange={(url, meta) =>
              setForm({
                ...form,
                fileUrl: url,
                fileSize: meta?.fileSize || form.fileSize,
                fileType: meta?.fileType || form.fileType,
              })
            }
          />
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Publish Document
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Size</th>
              <th className="px-4 py-3 text-right">Downloads</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id} className="border-b border-slate-100">
                <td className="px-4 py-3 font-bold text-slate-800">{d.title}</td>
                <td className="px-4 py-3">{d.category}</td>
                <td className="px-4 py-3 font-mono">{d.fileType} · {d.fileSize}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{d.downloads}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/documents/${d.id}`, { method: 'DELETE' });
                      await onReload();
                      await refreshSite();
                    }}
                    className="text-red-600 font-semibold hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ContactInboxManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch } = useSite();
  const messages: ContactMessage[] = raw.contactMessages || [];

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-900">
        Contact Us Enquiries ({messages.length})
      </h2>
      <div className="space-y-3">
        {messages.map((m) => (
          <div key={m.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold text-sm text-[#0F3A6D]">{m.subject}</p>
                <p className="text-xs text-slate-600">
                  From: <strong>{m.name}</strong> ({m.email} {m.phone && `· ${m.phone}`})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.status}
                  onChange={async (e) => {
                    await authedFetch(`/api/admin/contact-messages/${m.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ status: e.target.value }),
                    });
                    await onReload();
                  }}
                  className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                >
                  <option value="New">New</option>
                  <option value="Replied">Replied</option>
                  <option value="Archived">Archived</option>
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    await authedFetch(`/api/admin/contact-messages/${m.id}`, { method: 'DELETE' });
                    await onReload();
                  }}
                  className="text-red-600 text-xs font-semibold hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded border border-slate-100">
              {m.message}
            </p>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-500">
            No contact enquiries received yet.
          </div>
        )}
      </div>
    </div>
  );
};

export const FooterManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const [config, setConfig] = useState<FooterConfig>(raw.footerConfig);
  const [links, setLinks] = useState<FooterLink[]>(raw.footerLinks || []);
  const [saved, setSaved] = useState(false);

  const saveFooter = async (e: React.FormEvent) => {
    e.preventDefault();
    await authedFetch('/api/admin/footer', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ footerConfig: config, footerLinks: links }),
    });
    setSaved(true);
    await onReload();
    await refreshSite();
  };

  return (
    <form onSubmit={saveFooter} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Dynamic Footer Management</h2>
        <button
          type="submit"
          className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Footer
        </button>
      </div>
      {saved && <p className="text-xs text-emerald-700 font-semibold">Footer updated.</p>}

      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Footer Institutional Summary
          </label>
          <textarea
            rows={2}
            value={config.aboutText}
            onChange={(e) => setConfig({ ...config, aboutText: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Copyright Text
          </label>
          <input
            type="text"
            value={config.copyrightText}
            onChange={(e) => setConfig({ ...config, copyrightText: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-[#0F3A6D]">Footer Links</h3>
          <button
            type="button"
            onClick={() =>
              setLinks([
                ...links,
                {
                  id: `fl-${Date.now()}`,
                  column: 'quick',
                  label: 'New Link',
                  url: '/',
                  sortOrder: links.length + 1,
                  active: true,
                },
              ])
            }
            className="px-3 py-1 bg-slate-800 text-white text-xs rounded"
          >
            + Add Link
          </button>
        </div>
        <div className="space-y-2">
          {links.map((l, idx) => (
            <div key={l.id} className="grid grid-cols-12 gap-2 items-center">
              <select
                value={l.column}
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...next[idx], column: e.target.value as 'quick' | 'important' };
                  setLinks(next);
                }}
                className="col-span-3 border border-slate-300 rounded px-2 py-1.5 text-xs bg-white"
              >
                <option value="quick">Quick Links</option>
                <option value="important">Important Links</option>
              </select>
              <input
                type="text"
                value={l.label}
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setLinks(next);
                }}
                className="col-span-4 border border-slate-300 rounded px-2 py-1.5 text-xs"
              />
              <input
                type="text"
                value={l.url}
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...next[idx], url: e.target.value };
                  setLinks(next);
                }}
                className="col-span-4 border border-slate-300 rounded px-2 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() => setLinks(links.filter((x) => x.id !== l.id))}
                className="col-span-1 text-red-600 flex justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};

export const SettingsManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const [settings, setSettings] = useState<SiteSettings>(raw.settings);
  const [msg, setMsg] = useState('');

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authedFetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setMsg('Website settings saved and applied live!');
      await onReload();
      await refreshSite();
    }
  };

  return (
    <form onSubmit={saveSettings} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Website &amp; SEO Settings</h2>
          <p className="text-xs text-slate-500">
            Configure bilingual college branding, logo, contacts, colors, Google Map, and maintenance
            mode.
          </p>
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          {msg}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            College Name (English)
          </label>
          <input
            type="text"
            value={settings.collegeNameEn}
            onChange={(e) => setSettings({ ...settings, collegeNameEn: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            College Name (Hindi)
          </label>
          <input
            type="text"
            value={settings.collegeNameHi}
            onChange={(e) => setSettings({ ...settings, collegeNameHi: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Affiliation (English)
          </label>
          <input
            type="text"
            value={settings.affiliationEn}
            onChange={(e) => setSettings({ ...settings, affiliationEn: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Affiliation (Hindi)
          </label>
          <input
            type="text"
            value={settings.affiliationHi}
            onChange={(e) => setSettings({ ...settings, affiliationHi: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <FileUploadField
          label="College Logo / Crest"
          folder="logos"
          accept="image/*"
          value={settings.logoUrl}
          onChange={(url) => setSettings({ ...settings, logoUrl: url })}
        />
        <FileUploadField
          label="Header Patron Portrait"
          folder="logos"
          accept="image/*"
          value={settings.patronImageUrl}
          onChange={(url) => setSettings({ ...settings, patronImageUrl: url })}
        />
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
          <input
            type="email"
            value={settings.email}
            onChange={(e) => setSettings({ ...settings, email: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Numbers</label>
          <input
            type="text"
            value={settings.phone}
            onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number</label>
          <input
            type="text"
            value={settings.whatsapp}
            onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">College Code</label>
          <input
            type="text"
            value={settings.collegeCode}
            onChange={(e) => setSettings({ ...settings, collegeCode: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Address (English)
          </label>
          <input
            type="text"
            value={settings.addressEn}
            onChange={(e) => setSettings({ ...settings, addressEn: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Google / OpenStreetMap Embed URL
          </label>
          <input
            type="text"
            value={settings.mapEmbedUrl}
            onChange={(e) => setSettings({ ...settings, mapEmbedUrl: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Navigation Bar Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={settings.primaryColor}
              onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
              className="w-10 h-8 border border-slate-300 rounded"
            />
            <span className="text-xs font-mono">{settings.primaryColor}</span>
          </div>
        </div>
        <div className="flex items-center pt-5">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-red-700">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
            />
            Enable Website Maintenance Mode (Public sees Maintenance Banner)
          </label>
        </div>
        <div className="md:col-span-2 pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Homepage SEO Title
            </label>
            <input
              type="text"
              value={settings.websiteTitle}
              onChange={(e) => setSettings({ ...settings, websiteTitle: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              SEO Keywords
            </label>
            <input
              type="text"
              value={settings.seoKeywords}
              onChange={(e) => setSettings({ ...settings, seoKeywords: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export const UsersSecurityManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, auth } = useSite();
  const admins: PublicAdminUser[] = raw.admins || [];
  const roles: AdminRole[] = raw.adminRoles || [];

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    roleId: 'role-editor',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const addAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const res = await authedFetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not create admin user');
      return;
    }
    setNewUser({ name: '', email: '', password: '', roleId: 'role-editor' });
    setMsg('New administrator user created.');
    await onReload();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    const res = await authedFetch('/api/admin/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pwForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Failed to update password');
      return;
    }
    setPwForm({ currentPassword: '', newPassword: '' });
    setMsg('Your password has been updated.');
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={addAdmin} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0F3A6D] flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Add Admin User (RBAC)
          </h3>
          <input
            type="text"
            required
            placeholder="Full Name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8 chars)"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <select
            value={newUser.roleId}
            onChange={(e) => setNewUser({ ...newUser, roleId: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded"
          >
            Create Admin Account
          </button>
        </form>

        <form onSubmit={changePassword} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h3 className="font-bold text-sm text-[#0F3A6D] flex items-center gap-2">
            <KeyRound className="w-4 h-4" /> Change Your Password ({auth.admin?.email})
          </h3>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New Password (min 8 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded"
          >
            Update Password
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-3 text-left">Administrator</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id} className="border-b border-slate-100">
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-800">{a.name}</p>
                  <p className="text-slate-500">{a.email}</p>
                </td>
                <td className="px-4 py-3 font-semibold text-[#0F3A6D]">{a.roleName}</td>
                <td className="px-4 py-3">
                  {a.active ? (
                    <span className="text-emerald-700 font-semibold">Active</span>
                  ) : (
                    <span className="text-red-600 font-semibold">Disabled</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/users/${a.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ active: !a.active }),
                      });
                      await onReload();
                    }}
                    className="text-[#0F3A6D] font-semibold hover:underline"
                  >
                    {a.active ? 'Disable' : 'Activate'}
                  </button>
                  {a.id !== auth.admin?.id && (
                    <button
                      type="button"
                      onClick={async () => {
                        await authedFetch(`/api/admin/users/${a.id}`, { method: 'DELETE' });
                        await onReload();
                      }}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const InstallGuidePanel: React.FC = () => {
  const { authedFetch } = useSite();

  const downloadExport = async (endpoint: string, filename: string) => {
    const res = await authedFetch(endpoint);
    if (!res.ok) return;
    const text = await res.text();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-[#0F3A6D] flex items-center gap-2">
              <Server className="w-5 h-5 text-[#7C1D24]" />
              Installation Guide &amp; MySQL Database Export
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Complete deployment instructions for Localhost (XAMPP), Shared Linux Hosting (cPanel),
              and downloadable <code>law_college.sql</code> schema.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadExport('/api/admin/export/sql', 'law_college.sql')}
              className="px-3.5 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5 hover:bg-[#991B1B]"
            >
              <Download className="w-4 h-4" /> Download law_college.sql
            </button>
            <button
              type="button"
              onClick={() => downloadExport('/api/admin/export/readme', 'README.md')}
              className="px-3.5 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5 hover:bg-[#0B2341]"
            >
              <FileCode2 className="w-4 h-4" /> Download README.md
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
          <div className="border border-slate-200 rounded p-4 bg-slate-50 space-y-2.5">
            <h3 className="font-bold text-sm text-[#0F3A6D]">
              1. Localhost Installation (XAMPP / WAMP)
            </h3>
            <ol className="list-decimal pl-4 text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <li>
                Start <strong>Apache</strong> and <strong>MySQL</strong> in XAMPP Control Panel.
              </li>
              <li>
                Open <code>http://localhost/phpmyadmin</code>, create database{' '}
                <code>law_college</code> (<code>utf8mb4_unicode_ci</code>), and import{' '}
                <strong>law_college.sql</strong>.
              </li>
              <li>
                Place files inside <code>C:\xampp\htdocs\law-college\</code> and ensure{' '}
                <code>/uploads/</code> folders (<code>logos</code>, <code>slider</code>,{' '}
                <code>pages</code>, <code>faculty</code>, <code>gallery</code>, <code>notices</code>
                , <code>documents</code>) are writable.
              </li>
              <li>
                Configure database credentials in <code>includes/db.php</code> (PDO prepared
                statements enabled) or run <code>npm run dev</code> for Node/Express runtime.
              </li>
            </ol>
          </div>

          <div className="border border-slate-200 rounded p-4 bg-slate-50 space-y-2.5">
            <h3 className="font-bold text-sm text-[#0F3A6D]">
              2. Shared Linux Hosting (cPanel Deployment)
            </h3>
            <ol className="list-decimal pl-4 text-xs text-slate-700 space-y-1.5 leading-relaxed">
              <li>
                Compress project build and upload via cPanel <strong>File Manager</strong> into{' '}
                <code>public_html/</code>.
              </li>
              <li>
                Create a MySQL Database &amp; User in <strong>MySQL Databases</strong>, assign{' '}
                <strong>ALL PRIVILEGES</strong>, and import <code>law_college.sql</code> via
                phpMyAdmin.
              </li>
              <li>
                Set <code>uploads/</code> directory permissions to <code>755</code> and config
                files to <code>640</code>.
              </li>
              <li>
                Enable <strong>AutoSSL (HTTPS)</strong> and verify SEO-friendly routing via{' '}
                <code>.htaccess</code> / reverse proxy.
              </li>
            </ol>
          </div>
        </div>

        <div className="mt-5 p-4 border border-emerald-200 bg-emerald-50 rounded text-xs text-emerald-900 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-700" />
            Verified Security Architecture
          </p>
          <p className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            scrypt Password Hashing · CSRF Token Validation · Rate-Limited Login · Role-Based Access
            Control · Strict MIME &amp; Extension Upload Validation
          </p>
        </div>
      </div>
    </div>
  );
};
