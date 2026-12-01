import React, { useRef, useState } from 'react';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Table, Upload } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string, meta?: { fileSize: string; fileType: string }) => void;
  folder: 'logos' | 'slider' | 'pages' | 'faculty' | 'gallery' | 'notices' | 'documents' | 'courses';
  accept?: string;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  value,
  onChange,
  folder,
  accept = 'image/*,.pdf,.doc,.docx',
}) => {
  const { authedFetch } = useSite();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await authedFetch(`/api/admin/upload?folder=${folder}`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange(data.url, { fileSize: data.fileSize, fileType: data.fileType });
    } catch (error: any) {
      setErr(error.message || 'Upload error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste path or upload file..."
          className="flex-1 border border-slate-300 rounded px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F3A6D]"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded shrink-0 transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
        </button>
      </div>
      {err && <p className="text-[11px] text-red-600 mt-1">{err}</p>}
    </div>
  );
};

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  const insertSnippet = (before: string, after = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(value + '\n' + before + after);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || 'Text';
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
  };

  const insertTable = () => {
    const tableHtml = `\n<table>\n  <thead>\n    <tr><th>Column 1</th><th>Column 2</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Detail A</td><td>Detail B</td></tr>\n  </tbody>\n</table>\n`;
    onChange(value + tableHtml);
  };

  return (
    <div className="border border-slate-300 rounded overflow-hidden bg-white">
      <div className="bg-slate-50 border-b border-slate-200 px-2 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => insertSnippet('<h2>', '</h2>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<h3>', '</h3>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<strong>', '</strong>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<em>', '</em>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<ul>\n  <li>', '</li>\n</ul>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<ol>\n  <li>', '</li>\n</ol>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<a href="/courses">', '</a>')}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Insert Link"
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={insertTable}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
            title="Insert Table"
          >
            <Table className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="px-2.5 py-1 text-xs font-semibold rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
        >
          {preview ? 'Edit HTML' : 'Preview Page'}
        </button>
      </div>

      {preview ? (
        <div
          className="p-4 min-h-[220px] max-h-[360px] overflow-y-auto cms-prose"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      ) : (
        <textarea
          ref={textareaRef}
          rows={10}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-3 text-xs font-mono text-slate-800 focus:outline-none"
          placeholder="<p>Enter formatted HTML content...</p>"
        />
      )}
    </div>
  );
};
