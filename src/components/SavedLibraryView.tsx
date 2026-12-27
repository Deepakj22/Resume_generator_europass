import React, { useRef } from 'react';
import { Copy, Download, FileCode2, FilePlus2, FolderOpen, RotateCcw, Trash2, Upload } from 'lucide-react';
import { getCountryGuide, TEMPLATE_META } from '../data/europeanGuides';
import { ResumeData } from '../types/resume';

interface SavedLibraryViewProps {
  library: ResumeData[];
  activeId: string;
  onLoad: (cv: ResumeData) => void;
  onSaveCurrentCopy: () => void;
  onCreateBlank: () => void;
  onResetSample: () => void;
  onDuplicate: (cv: ResumeData) => void;
  onDelete: (id: string) => void;
  onExportJson: (cv: ResumeData) => void;
  onExportXml: (cv: ResumeData) => void;
  onImportJson: (raw: string) => void;
}

export const SavedLibraryView: React.FC<SavedLibraryViewProps> = ({
  library,
  activeId,
  onLoad,
  onSaveCurrentCopy,
  onCreateBlank,
  onResetSample,
  onDuplicate,
  onDelete,
  onExportJson,
  onExportXml,
  onImportJson,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900">Saved CVs &amp; portability</h1>
          <p className="text-[14px] text-slate-600 mt-1 max-w-2xl">
            Manage country-specific versions in your browser, back them up as JSON, or export Europass XML for European portals.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSaveCurrentCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0e4194] text-white text-[12.5px] font-medium hover:bg-[#0a3170] whitespace-nowrap cursor-pointer"
          >
            Save snapshot
          </button>
          <button
            type="button"
            onClick={onCreateBlank}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 bg-white text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            New blank
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 bg-white text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={onResetSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 bg-white text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Load sample
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleFile} />
        </div>
      </div>

      {library.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg py-16 text-center space-y-3">
          <p className="text-[14px] text-slate-600">No saved CV snapshots yet.</p>
          <button
            type="button"
            onClick={onSaveCurrentCopy}
            className="px-4 py-2 rounded-md bg-[#0e4194] text-white text-[13px] font-medium hover:bg-[#0a3170] cursor-pointer"
          >
            Save current CV
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {library.map((cv) => {
            const isCurrent = cv.id === activeId;
            const tplName = TEMPLATE_META.find((t) => t.id === cv.template)?.name ?? cv.template;
            const guide = getCountryGuide(cv.targetCountry);
            const dateStr = cv.updatedAt ? new Date(cv.updatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
            const fullName = [cv.personal.firstName, cv.personal.lastName].filter(Boolean).join(' ') || 'Untitled candidate';

            return (
              <div key={cv.id} className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14.5px] font-semibold text-slate-900 truncate">{cv.title || fullName}</h2>
                    {isCurrent && <span className="text-[12px] font-medium text-[#0e4194]">· Editing</span>}
                  </div>
                  <p className="text-[12.5px] text-slate-500 mt-0.5 tabular-nums">
                    {[fullName, tplName, guide.name, dateStr].filter(Boolean).join('  ·  ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoad(cv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-900 text-white text-[12px] font-medium hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportXml(cv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                    title="Export Europass XML"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    Europass XML
                  </button>
                  <button
                    type="button"
                    onClick={() => onExportJson(cv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                    title="Export JSON backup"
                  >
                    <Download className="w-3.5 h-3.5" />
                    JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(cv)}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title="Duplicate CV"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(cv.id)}
                    className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                    title="Delete CV"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
