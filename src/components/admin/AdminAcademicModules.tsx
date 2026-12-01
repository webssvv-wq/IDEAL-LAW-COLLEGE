import React, { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { FileUploadField } from './AdminWidgets';
import type {
  AdmissionEnquiry,
  AdmissionInfo,
  CourseItem,
  EventItem,
  FacultyItem,
  NoticeItem,
} from '../../types/cms';

interface ModuleProps {
  raw: any;
  onReload: () => Promise<void>;
}

export const CoursesManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const courses: CourseItem[] = raw.courses || [];
  const [form, setForm] = useState<Partial<CourseItem> | null>(null);

  const saveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const isNew = !form.id;
    await authedFetch(isNew ? '/api/admin/courses' : `/api/admin/courses/${form.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(null);
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Law Courses Management</h2>
          <p className="text-xs text-slate-500">
            Manage LL.B., B.A. LL.B., B.B.A. LL.B., LL.M., seats, eligibility, and syllabus PDFs.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              name: '',
              nameHi: '',
              shortName: '',
              duration: '3 Years',
              description: '',
              eligibility: '',
              seats: 60,
              fee: '',
              imageUrl: '/src/assets/images/hero_moot_court_1796112762284.jpg',
              syllabusUrl: '',
              status: 'published',
              featured: false,
            })
          }
          className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Course
        </button>
      </div>

      {form && (
        <form
          onSubmit={saveCourse}
          className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            required
            placeholder="Course Full Name (e.g. Bachelor of Laws)"
            value={form.name || ''}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Course Name in Hindi"
            value={form.nameHi || ''}
            onChange={(e) => setForm({ ...form, nameHi: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Short Name (e.g. LL.B.)"
            value={form.shortName || ''}
            onChange={(e) => setForm({ ...form, shortName: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Duration (e.g. 3 Years / 6 Semesters)"
            value={form.duration || ''}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Seats"
            value={form.seats || 60}
            onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Annual Fee (optional)"
            value={form.fee || ''}
            onChange={(e) => setForm({ ...form, fee: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Eligibility Criteria"
            value={form.eligibility || ''}
            onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <textarea
            rows={3}
            required
            placeholder="Course Description"
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <FileUploadField
            label="Course Thumbnail Image"
            folder="courses"
            value={form.imageUrl || ''}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />
          <FileUploadField
            label="Course Syllabus PDF"
            folder="documents"
            accept=".pdf,.doc,.docx"
            value={form.syllabusUrl || ''}
            onChange={(url) => setForm({ ...form, syllabusUrl: url })}
          />
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.status !== 'draft'}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.checked ? 'published' : 'draft' })
                }
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              Feature on Homepage
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-3 py-1.5 border border-slate-300 rounded text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 bg-[#0F3A6D] text-white rounded text-xs font-bold">
              Save Course
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-3 text-left">Course</th>
              <th className="px-4 py-3 text-left">Duration</th>
              <th className="px-4 py-3 text-right">Seats</th>
              <th className="px-4 py-3 text-left">Fee</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <span className="font-bold text-slate-800">{c.shortName}</span> — {c.name}
                </td>
                <td className="px-4 py-3 text-slate-600">{c.duration}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{c.seats}</td>
                <td className="px-4 py-3 font-mono tabular-nums">{c.fee || '—'}</td>
                <td className="px-4 py-3 capitalize font-semibold text-emerald-700">{c.status}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setForm(c)}
                    className="text-[#0F3A6D] font-semibold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/courses/${c.id}`, { method: 'DELETE' });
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

export const FacultyManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const faculty: FacultyItem[] = raw.faculty || [];
  const [form, setForm] = useState<Partial<FacultyItem> | null>(null);

  const saveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const isNew = !form.id;
    await authedFetch(isNew ? '/api/admin/faculty' : `/api/admin/faculty/${form.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(null);
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Faculty Directory Management</h2>
          <p className="text-xs text-slate-500">
            Manage faculty portraits, designations, qualifications, and legal specializations.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              name: '',
              photoUrl: '/src/assets/images/faculty_portrait_principal_1796112764654.jpg',
              designation: 'Assistant Professor',
              qualification: 'LL.M., UGC-NET',
              specialization: '',
              experience: '',
              email: '',
              department: 'Department of Law',
              bio: '',
              sortOrder: faculty.length + 1,
              active: true,
            })
          }
          className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Faculty Member
        </button>
      </div>

      {form && (
        <form
          onSubmit={saveFaculty}
          className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            required
            placeholder="Full Name"
            value={form.name || ''}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Designation"
            value={form.designation || ''}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Qualification (e.g. LL.M., Ph.D.)"
            value={form.qualification || ''}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Specialization"
            value={form.specialization || ''}
            onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Department"
            value={form.department || ''}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Experience (e.g. 12 Years)"
            value={form.experience || ''}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="email"
            placeholder="Email Address"
            value={form.email || ''}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Display Order"
            value={form.sortOrder || 1}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <div className="md:col-span-2">
            <FileUploadField
              label="Faculty Photograph"
              folder="faculty"
              value={form.photoUrl || ''}
              onChange={(url) => setForm({ ...form, photoUrl: url })}
            />
          </div>
          <textarea
            rows={3}
            placeholder="Profile Bio / Publications"
            value={form.bio || ''}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <div className="flex items-center">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.active !== false}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active Profile
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-3 py-1.5 border border-slate-300 rounded text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 bg-[#0F3A6D] text-white rounded text-xs font-bold">
              Save Faculty
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-3 text-left">Faculty Name</th>
              <th className="px-4 py-3 text-left">Designation</th>
              <th className="px-4 py-3 text-left">Department</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {faculty.map((f) => (
              <tr key={f.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 flex items-center gap-2.5">
                  <img src={f.photoUrl} alt={f.name} className="w-8 h-8 rounded object-cover" />
                  <span className="font-bold text-slate-800">{f.name}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{f.designation}</td>
                <td className="px-4 py-3 text-slate-600">{f.department}</td>
                <td className="px-4 py-3 font-semibold">
                  {f.active ? (
                    <span className="text-emerald-700">Active</span>
                  ) : (
                    <span className="text-slate-400">Inactive</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => setForm(f)}
                    className="text-[#0F3A6D] font-semibold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/faculty/${f.id}`, { method: 'DELETE' });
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

export const NoticesManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const notices: NoticeItem[] = raw.notices || [];
  const [form, setForm] = useState<Partial<NoticeItem> | null>(null);

  const saveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const isNew = !form.id;
    await authedFetch(isNew ? '/api/admin/notices' : `/api/admin/notices/${form.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(null);
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Notices, Circulars &amp; Exam Board</h2>
          <p className="text-xs text-slate-500">
            Publish PDF circulars, exam schedules, and highlighted homepage marquee notices.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              date: new Date().toISOString().slice(0, 10),
              category: 'Notice',
              language: 'English',
              description: '',
              pdfUrl: '',
              imageUrl: '',
              fileSize: 'PDF',
              important: false,
              published: true,
            })
          }
          className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Notice
        </button>
      </div>

      {form && (
        <form
          onSubmit={saveNotice}
          className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            required
            placeholder="Notice Title"
            value={form.title || ''}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="date"
            required
            value={form.date || ''}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.category || 'Notice'}
              onChange={(e) => setForm({ ...form, category: e.target.value as any })}
              className="border border-slate-300 rounded px-3 py-2 text-xs bg-white"
            >
              <option value="Notice">Notice</option>
              <option value="Circular">Circular</option>
              <option value="Exam">Exam</option>
              <option value="News">News</option>
            </select>
            <select
              value={form.language || 'English'}
              onChange={(e) => setForm({ ...form, language: e.target.value as any })}
              className="border border-slate-300 rounded px-3 py-2 text-xs bg-white"
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
              <option value="Bilingual">Bilingual</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            placeholder="Notice Details"
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <FileUploadField
            label="Upload Notice PDF"
            folder="notices"
            accept=".pdf,.doc,.docx"
            value={form.pdfUrl || ''}
            onChange={(url, meta) =>
              setForm({ ...form, pdfUrl: url, fileSize: meta?.fileSize || form.fileSize })
            }
          />
          <FileUploadField
            label="Upload Notice Image (Optional)"
            folder="notices"
            accept="image/*"
            value={form.imageUrl || ''}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={Boolean(form.important)}
                onChange={(e) => setForm({ ...form, important: e.target.checked })}
              />
              Highlight as Important
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.published !== false}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              Published
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-3 py-1.5 border border-slate-300 rounded text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 bg-[#0F3A6D] text-white rounded text-xs font-bold">
              Save Notice
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {notices.map((n) => (
              <tr key={n.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-mono tabular-nums whitespace-nowrap">{n.date}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">{n.title}</td>
                <td className="px-4 py-3">{n.category}</td>
                <td className="px-4 py-3">
                  {n.published ? (
                    <span className="text-emerald-700 font-semibold">Published</span>
                  ) : (
                    <span className="text-slate-400">Draft</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setForm(n)}
                    className="text-[#0F3A6D] font-semibold hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/notices/${n.id}`, { method: 'DELETE' });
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

export const EventsManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const events: EventItem[] = raw.events || [];
  const [form, setForm] = useState<Partial<EventItem> | null>(null);

  const saveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const isNew = !form.id;
    await authedFetch(isNew ? '/api/admin/events' : `/api/admin/events/${form.id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm(null);
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">College Events &amp; Seminars</h2>
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              date: new Date().toISOString().slice(0, 10),
              location: 'College Auditorium',
              language: 'English',
              description: '',
              imageUrl: '/src/assets/images/campus_convocation_event_1796112763560.jpg',
              published: true,
            })
          }
          className="px-4 py-2 bg-[#7C1D24] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

      {form && (
        <form
          onSubmit={saveEvent}
          className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            required
            placeholder="Event Title"
            value={form.title || ''}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="date"
            required
            value={form.date || ''}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Venue / Location"
            value={form.location || ''}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <textarea
            rows={3}
            placeholder="Event Description"
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="md:col-span-2 border border-slate-300 rounded px-3 py-2 text-xs"
          />
          <div className="md:col-span-2">
            <FileUploadField
              label="Event Photograph"
              folder="gallery"
              value={form.imageUrl || ''}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />
          </div>
          <div className="md:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-3 py-1.5 border border-slate-300 rounded text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-1.5 bg-[#0F3A6D] text-white rounded text-xs font-bold">
              Save Event
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {events.map((ev) => (
          <div key={ev.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <img src={ev.imageUrl} alt={ev.title} className="w-full h-36 object-cover" />
            <div className="p-4">
              <p className="text-[11px] font-mono text-[#7C1D24] font-bold">{ev.date}</p>
              <p className="font-bold text-xs text-slate-900 mt-1">{ev.title}</p>
              <div className="flex justify-end gap-2 mt-3 text-xs">
                <button type="button" onClick={() => setForm(ev)} className="text-[#0F3A6D] font-semibold">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await authedFetch(`/api/admin/events/${ev.id}`, { method: 'DELETE' });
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
  );
};

export const AdmissionsManager: React.FC<ModuleProps> = ({ raw, onReload }) => {
  const { authedFetch, refreshSite } = useSite();
  const [info, setInfo] = useState<AdmissionInfo>(raw.admissions);
  const enquiries: AdmissionEnquiry[] = raw.admissionEnquiries || [];
  const [savedMsg, setSavedMsg] = useState('');

  const saveAdmissions = async (e: React.FormEvent) => {
    e.preventDefault();
    await authedFetch('/api/admin/admissions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(info),
    });
    setSavedMsg('Admission information updated.');
    await onReload();
    await refreshSite();
  };

  return (
    <div className="space-y-8">
      <form onSubmit={saveAdmissions} className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Admission Information &amp; Brochure</h2>
          <button
            type="submit"
            className="px-4 py-2 bg-[#0F3A6D] text-white text-xs font-bold rounded inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Admission Settings
          </button>
        </div>
        {savedMsg && <p className="text-xs text-emerald-700 font-semibold">{savedMsg}</p>}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Overview</label>
          <textarea
            rows={2}
            value={info.overview}
            onChange={(e) => setInfo({ ...info, overview: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Procedure Steps</label>
          <textarea
            rows={4}
            value={info.procedure}
            onChange={(e) => setInfo({ ...info, procedure: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Eligibility</label>
          <textarea
            rows={2}
            value={info.eligibility}
            onChange={(e) => setInfo({ ...info, eligibility: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
          />
        </div>
        <FileUploadField
          label="Admission Brochure PDF"
          folder="documents"
          accept=".pdf"
          value={info.brochureUrl}
          onChange={(url) => setInfo({ ...info, brochureUrl: url })}
        />
      </form>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="font-bold text-sm text-[#0F3A6D]">
            Applicant Admission Enquiries ({enquiries.length})
          </h3>
        </div>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-600 uppercase">
              <th className="px-4 py-2.5 text-left">Applicant</th>
              <th className="px-4 py-2.5 text-left">Programme</th>
              <th className="px-4 py-2.5 text-left">Contact</th>
              <th className="px-4 py-2.5 text-left">Status</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enq) => (
              <tr key={enq.id} className="border-b border-slate-100">
                <td className="px-4 py-3">
                  <p className="font-bold text-slate-800">{enq.fullName}</p>
                  <p className="text-slate-500">
                    {enq.category} · {enq.percentage}
                  </p>
                </td>
                <td className="px-4 py-3 font-semibold">{enq.program}</td>
                <td className="px-4 py-3">
                  <p>{enq.phone}</p>
                  <p className="text-slate-500">{enq.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={enq.status}
                    onChange={async (e) => {
                      await authedFetch(`/api/admin/admission-enquiries/${enq.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      await onReload();
                    }}
                    className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                  >
                    <option value="New">New</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Contacted">Contacted</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      await authedFetch(`/api/admin/admission-enquiries/${enq.id}`, {
                        method: 'DELETE',
                      });
                      await onReload();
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
