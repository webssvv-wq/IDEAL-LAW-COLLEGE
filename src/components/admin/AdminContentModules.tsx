import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { FileUploadField, RichTextEditor } from './AdminWidgets';
import type {
  CmsPage,
  DignitaryItem,
  HomepageSection,
  MenuItem,
  QuickPortalLink,
  SliderItem,
  StatCounter,
} from '../../types/cms';

interface ModuleProps {
  raw: any;
  onReload: () => Promise<void>;
}

export const MenusManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const menus: MenuItem[] = [...(raw.menus || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const pages: CmsPage[] = raw.pages || [];

  const [editing, setEditing] = useState<Partial<MenuItem> | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  const saveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const isNew = !editing.id;
    const res = await authedFetch(isNew ? '/api/admin/menus' : `/api/admin/menus/${editing.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      setStatus('Menu saved successfully.');
      await onReload();
      await refreshSite();
    }
  };

  const deleteMenu = async (id: string) => {
    const res = await authedFetch(`/api/admin/menus/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onReload();
      await refreshSite();
    }
  };

  const handleReorder = async (orderedIds: string[]) => {
    await authedFetch('/api/admin/menus/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds }),
    });
    await onReload();
    await refreshSite();
  };

  const moveItem = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= menus.length) return;
    const arr = [...menus];
    const [removed] = arr.splice(idx, 1);
    arr.splice(target, 0, removed);
    await handleReorder(arr.map((m) => m.id));
  };

  const handleDrop = async (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const arr = [...menus];
    const fromIdx = arr.findIndex((m) => m.id === dragId);
    const toIdx = arr.findIndex((m) => m.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [removed] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, removed);
    setDragId(null);
    await handleReorder(arr.map((m) => m.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Dynamic Navigation Menu Manager</h2>
          <p className="text-xs text-slate-500">
            Drag and drop rows to reorder, assign parent menus for multi-level dropdowns, or link
            internal CMS pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              titleEn: '',
              titleHi: '',
              url: '/',
              parentId: null,
              active: true,
              openInNewTab: false,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded hover:bg-[#991B1B]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Menu Item</span>
        </button>
      </div>

      {status && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          {status}
        </div>
      )}

      {editing && (
        <form
          onSubmit={saveMenu}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-sm"
        >
          <h3 className="font-bold text-sm text-[#0F3A6D]">
            {editing.id ? 'Edit Menu Item' : 'Create Menu Item'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Menu Title (English) *
              </label>
              <input
                type="text"
                required
                value={editing.titleEn || ''}
                onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Menu Title (Hindi)
              </label>
              <input
                type="text"
                value={editing.titleHi || ''}
                onChange={(e) => setEditing({ ...editing, titleHi: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Link to Internal CMS Page (Optional)
              </label>
              <select
                value={editing.pageId || ''}
                onChange={(e) => {
                  const p = pages.find((pg) => pg.id === e.target.value);
                  setEditing({
                    ...editing,
                    pageId: e.target.value || undefined,
                    url: p ? `/page/${p.slug}` : editing.url || '/',
                  });
                }}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
              >
                <option value="">-- Custom / Module URL --</option>
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.titleEn} (/page/{p.slug})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Menu URL *
              </label>
              <input
                type="text"
                required
                value={editing.url || ''}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Parent Menu (for Dropdown / Submenu)
              </label>
              <select
                value={editing.parentId || ''}
                onChange={(e) => setEditing({ ...editing, parentId: e.target.value || null })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
              >
                <option value="">Top-Level Menu</option>
                {menus
                  .filter((m) => m.id !== editing.id)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.titleEn}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex items-center gap-6 pt-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.active !== false}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                Enabled
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.openInNewTab)}
                  onChange={(e) => setEditing({ ...editing, openInNewTab: e.target.checked })}
                />
                Open in New Tab
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-slate-300 rounded text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0F3A6D] text-white rounded text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Save Menu
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-3 py-2.5 text-left">Order</th>
              <th className="px-3 py-2.5 text-left">Title (EN / HI)</th>
              <th className="px-3 py-2.5 text-left">Parent</th>
              <th className="px-3 py-2.5 text-left">URL</th>
              <th className="px-3 py-2.5 text-center">Status</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {menus.map((m, idx) => {
              const parent = menus.find((p) => p.id === m.parentId);
              return (
                <tr
                  key={m.id}
                  draggable
                  onDragStart={() => setDragId(m.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(m.id)}
                  className="border-b border-slate-100 hover:bg-slate-50 cursor-grab"
                >
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <GripVertical className="w-4 h-4 text-slate-400" />
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        className="p-0.5 hover:bg-slate-200 rounded"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        className="p-0.5 hover:bg-slate-200 rounded"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="font-bold text-slate-800">{m.titleEn}</span>
                    {m.titleHi && <span className="block text-slate-500">{m.titleHi}</span>}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    {parent ? parent.titleEn : '— Top Level'}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-slate-600">{m.url}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`font-semibold ${m.active ? 'text-emerald-700' : 'text-slate-400'}`}
                    >
                      {m.active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditing(m)}
                      className="text-[#0F3A6D] hover:underline font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMenu(m.id)}
                      className="text-red-600 hover:underline font-semibold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const PagesManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const pages: CmsPage[] = raw.pages || [];
  const menus: MenuItem[] = raw.menus || [];
  const [editing, setEditing] = useState<(Partial<CmsPage> & { addToMenu?: boolean; menuParentId?: string }) | null>(
    null
  );
  const [err, setErr] = useState('');

  const savePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setErr('');
    const isNew = !editing.id;
    const res = await authedFetch(isNew ? '/api/admin/pages' : `/api/admin/pages/${editing.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (!res.ok) {
      const d = await res.json();
      setErr(d.error || 'Failed to save page');
      return;
    }
    setEditing(null);
    await onReload();
    await refreshSite();
  };

  const deletePage = async (id: string) => {
    await authedFetch(`/api/admin/pages/${id}`, { method: 'DELETE' });
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Dynamic CMS Pages</h2>
          <p className="text-xs text-slate-500">
            Create unlimited bilingual pages with rich tables, SEO metadata, banners, and automatic
            menu linking.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              titleEn: '',
              titleHi: '',
              slug: '',
              bannerUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
              imageUrl: '',
              content: '<h2>Section Heading</h2>\n<p>Enter page content here...</p>',
              seoTitle: '',
              seoDescription: '',
              seoKeywords: '',
              status: 'published',
              layout: 'sidebar',
              addToMenu: false,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Page</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={savePage}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-sm"
        >
          {err && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
              {err}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Page Title (English) *
              </label>
              <input
                type="text"
                required
                value={editing.titleEn || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditing({
                    ...editing,
                    titleEn: val,
                    slug: editing.id
                      ? editing.slug
                      : val
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, ''),
                  });
                }}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Page Title (Hindi)
              </label>
              <input
                type="text"
                value={editing.titleHi || ''}
                onChange={(e) => setEditing({ ...editing, titleHi: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SEO Slug (/page/slug) *
              </label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={editing.status || 'published'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })
                  }
                  className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Layout</label>
                <select
                  value={editing.layout || 'standard'}
                  onChange={(e) => setEditing({ ...editing, layout: e.target.value as any })}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
                >
                  <option value="sidebar">With Sidebar</option>
                  <option value="standard">Centered Standard</option>
                  <option value="fullwidth">Full Width</option>
                </select>
              </div>
            </div>
            <FileUploadField
              label="Page Banner Image"
              folder="pages"
              value={editing.bannerUrl || ''}
              onChange={(url) => setEditing({ ...editing, bannerUrl: url })}
            />
            <FileUploadField
              label="Featured Content Image (Optional)"
              folder="pages"
              value={editing.imageUrl || ''}
              onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rich Page Content
            </label>
            <RichTextEditor
              value={editing.content || ''}
              onChange={(html) => setEditing({ ...editing, content: html })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title</label>
              <input
                type="text"
                value={editing.seoTitle || ''}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SEO Description
              </label>
              <input
                type="text"
                value={editing.seoDescription || ''}
                onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SEO Keywords
              </label>
              <input
                type="text"
                value={editing.seoKeywords || ''}
                onChange={(e) => setEditing({ ...editing, seoKeywords: e.target.value })}
                className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          {!editing.id && (
            <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-3 rounded border border-slate-200">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.addToMenu)}
                  onChange={(e) => setEditing({ ...editing, addToMenu: e.target.checked })}
                />
                Automatically add this page to Navigation Menu
              </label>
              {editing.addToMenu && (
                <select
                  value={editing.menuParentId || ''}
                  onChange={(e) => setEditing({ ...editing, menuParentId: e.target.value })}
                  className="border border-slate-300 rounded px-2.5 py-1 text-xs bg-white"
                >
                  <option value="">Top-Level Menu</option>
                  {menus
                    .filter((m) => !m.parentId)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        Under: {m.titleEn}
                      </option>
                    ))}
                </select>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-slate-300 rounded text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0F3A6D] text-white rounded text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Save Page
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-3 text-left">Title (EN / HI)</th>
              <th className="px-4 py-3 text-left">Slug URL</th>
              <th className="px-4 py-3 text-left">Layout</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <span className="font-bold text-slate-800">{p.titleEn}</span>
                  {p.titleHi && <span className="block text-slate-500">{p.titleHi}</span>}
                </td>
                <td className="px-4 py-3 font-mono text-[#0F3A6D]">/page/{p.slug}</td>
                <td className="px-4 py-3 capitalize text-slate-600">{p.layout}</td>
                <td className="px-4 py-3">
                  <span
                    className={`font-semibold capitalize ${
                      p.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <a
                    href={`/page/${p.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-600 hover:underline font-semibold"
                  >
                    View
                  </a>
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="text-[#0F3A6D] hover:underline font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePage(p.id)}
                    className="text-red-600 hover:underline font-semibold"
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

export const SlidersManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const sliders: SliderItem[] = raw.sliders || [];
  const dignitaries: DignitaryItem[] = raw.dignitaries || [];

  const [slideForm, setSlideForm] = useState<Partial<SliderItem> | null>(null);
  const [digForm, setDigForm] = useState<Partial<DignitaryItem> | null>(null);

  const saveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slideForm) return;
    const isNew = !slideForm.id;
    await authedFetch(isNew ? '/api/admin/sliders' : `/api/admin/sliders/${slideForm.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slideForm),
    });
    setSlideForm(null);
    await onReload();
    await refreshSite();
  };

  const saveDig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!digForm) return;
    const isNew = !digForm.id;
    await authedFetch(isNew ? '/api/admin/dignitaries' : `/api/admin/dignitaries/${digForm.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(digForm),
    });
    setDigForm(null);
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-8">
      {/* Sliders */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Homepage Hero Sliders</h2>
          <button
            type="button"
            onClick={() =>
              setSlideForm({
                titleEn: '',
                titleHi: '',
                subtitleEn: '',
                buttonText: 'Apply Now',
                buttonUrl: '/admissions',
                imageUrl: '/src/assets/images/hero_campus_building_1796112762642.jpg',
                active: true,
              })
            }
            className="px-3.5 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Slide
          </button>
        </div>

        {slideForm && (
          <form
            onSubmit={saveSlide}
            className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              placeholder="Heading (English)"
              value={slideForm.titleEn || ''}
              onChange={(e) => setSlideForm({ ...slideForm, titleEn: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Heading (Hindi)"
              value={slideForm.titleHi || ''}
              onChange={(e) => setSlideForm({ ...slideForm, titleHi: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Subtitle (English)"
              value={slideForm.subtitleEn || ''}
              onChange={(e) => setSlideForm({ ...slideForm, subtitleEn: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Button Text"
                value={slideForm.buttonText || ''}
                onChange={(e) => setSlideForm({ ...slideForm, buttonText: e.target.value })}
                className="border border-slate-300 rounded px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Button URL"
                value={slideForm.buttonUrl || ''}
                onChange={(e) => setSlideForm({ ...slideForm, buttonUrl: e.target.value })}
                className="border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <FileUploadField
                label="Slide Banner Image"
                folder="slider"
                value={slideForm.imageUrl || ''}
                onChange={(url) => setSlideForm({ ...slideForm, imageUrl: url })}
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlideForm(null)}
                className="px-3 py-1.5 border border-slate-300 rounded text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#0F3A6D] text-white rounded text-xs font-bold">
                Save Slide
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sliders.map((s) => (
            <div key={s.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <img src={s.imageUrl} alt={s.titleEn} className="w-full h-36 object-cover" />
              <div className="p-3">
                <p className="font-bold text-xs text-slate-900 truncate">{s.titleEn}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{s.subtitleEn}</p>
                <div className="flex justify-end gap-2 mt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSlideForm(s)}
                    className="text-[#0F3A6D] font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/sliders/${s.id}`, { method: 'DELETE' });
                      await onReload();
                      await refreshSite();
                    }}
                    className="text-red-600 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dignitaries */}
      <div className="space-y-4 pt-6 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Hero Leadership &amp; Dignitary Cards</h2>
          <button
            type="button"
            onClick={() =>
              setDigForm({
                name: '',
                designation: '',
                roleTitle: '',
                imageUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
                message: '',
                active: true,
              })
            }
            className="px-3.5 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Dignitary
          </button>
        </div>

        {digForm && (
          <form
            onSubmit={saveDig}
            className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              placeholder="Name"
              value={digForm.name || ''}
              onChange={(e) => setDigForm({ ...digForm, name: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Designation"
              value={digForm.designation || ''}
              onChange={(e) => setDigForm({ ...digForm, designation: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Sub-title / Institution Role"
              value={digForm.roleTitle || ''}
              onChange={(e) => setDigForm({ ...digForm, roleTitle: e.target.value })}
              className="border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <FileUploadField
              label="Portrait Photo"
              folder="faculty"
              value={digForm.imageUrl || ''}
              onChange={(url) => setDigForm({ ...digForm, imageUrl: url })}
            />
            <textarea
              rows={3}
              placeholder="Dignitary Message"
              value={digForm.message || ''}
              onChange={(e) => setDigForm({ ...digForm, message: e.target.value })}
              className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
            />
            <div className="md:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDigForm(null)}
                className="px-3 py-1.5 border border-slate-300 rounded text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#0F3A6D] text-white rounded text-xs font-bold">
                Save Dignitary
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dignitaries.map((d) => (
            <div
              key={d.id}
              className="bg-white border border-slate-200 rounded p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img src={d.imageUrl} alt={d.name} className="w-12 h-12 rounded object-cover" />
                <div className="min-w-0">
                  <p className="font-bold text-xs text-slate-900 truncate">{d.name}</p>
                  <p className="text-[11px] text-slate-600 truncate">{d.designation}</p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0 text-xs">
                <button type="button" onClick={() => setDigForm(d)} className="text-[#0F3A6D]">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await authedFetch(`/api/admin/dignitaries/${d.id}`, { method: 'DELETE' });
                    await onReload();
                    await refreshSite();
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const HomepageManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const [sections, setSections] = useState<HomepageSection[]>(
    [...(raw.homepageSections || [])].sort((a, b) => a.sortOrder - b.sortOrder)
  );
  const [stats, setStats] = useState<StatCounter[]>(raw.stats || []);
  const [portals, setPortals] = useState<QuickPortalLink[]>(raw.quickPortals || []);
  const [msg, setMsg] = useState('');

  const saveAll = async () => {
    await authedFetch('/api/admin/homepage-sections', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sections }),
    });
    await authedFetch('/api/admin/stats', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stats }),
    });
    await authedFetch('/api/admin/quick-portals', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quickPortals: portals }),
    });
    setMsg('Homepage layout, stats counters, and quick portals saved!');
    await onReload();
    await refreshSite();
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const arr = [...sections];
    const [rem] = arr.splice(idx, 1);
    arr.splice(target, 0, rem);
    setSections(arr);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Homepage Sections, Stats &amp; Quick Portals
          </h2>
          <p className="text-xs text-slate-500">
            Show/hide or reorder homepage sections and edit institutional counter tiles.
          </p>
        </div>
        <button
          type="button"
          onClick={saveAll}
          className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" />
          Save Homepage Configuration
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          {msg}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h3 className="font-bold text-sm text-[#0F3A6D] mb-3">Section Visibility &amp; Order</h3>
        <div className="space-y-2">
          {sections.map((s, idx) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 p-2.5 border border-slate-200 rounded bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  className="p-1 hover:bg-slate-200 rounded"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  className="p-1 hover:bg-slate-200 rounded"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <input
                  type="text"
                  value={s.titleEn}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...next[idx], titleEn: e.target.value };
                    setSections(next);
                  }}
                  className="border border-slate-300 bg-white rounded px-2.5 py-1 text-xs font-semibold"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = [...sections];
                  next[idx] = { ...next[idx], visible: !next[idx].visible };
                  setSections(next);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold ${
                  s.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {s.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {s.visible ? 'Visible' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h3 className="font-bold text-sm text-[#0F3A6D] mb-3">Institutional Statistics Counters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {stats.map((st, idx) => (
            <div key={st.id} className="p-3 border border-slate-200 rounded space-y-2">
              <input
                type="text"
                value={st.label}
                onChange={(e) => {
                  const next = [...stats];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setStats(next);
                }}
                className="w-full border border-slate-300 rounded px-2 py-1 text-xs font-semibold"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={st.value}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setStats(next);
                  }}
                  className="flex-1 border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                />
                <input
                  type="color"
                  value={st.color}
                  onChange={(e) => {
                    const next = [...stats];
                    next[idx] = { ...next[idx], color: e.target.value };
                    setStats(next);
                  }}
                  className="w-8 h-7 border border-slate-300 rounded cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h3 className="font-bold text-sm text-[#0F3A6D] mb-3">Quick Portal Tiles</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {portals.map((qp, idx) => (
            <div key={qp.id} className="p-3 border border-slate-200 rounded space-y-2">
              <input
                type="text"
                value={qp.label}
                onChange={(e) => {
                  const next = [...portals];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setPortals(next);
                }}
                className="w-full border border-slate-300 rounded px-2 py-1 text-xs font-semibold"
              />
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={qp.url}
                  onChange={(e) => {
                    const next = [...portals];
                    next[idx] = { ...next[idx], url: e.target.value };
                    setPortals(next);
                  }}
                  className="flex-1 border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                />
                <input
                  type="color"
                  value={qp.color}
                  onChange={(e) => {
                    const next = [...portals];
                    next[idx] = { ...next[idx], color: e.target.value };
                    setPortals(next);
                  }}
                  className="w-8 h-7 border border-slate-300 rounded cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
