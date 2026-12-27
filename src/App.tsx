import { useEffect, useState } from 'react';
import {
  Download,
  FileCode2,
  Loader2,
  Minus,
  Plus,
  Printer,
} from 'lucide-react';
import {
  ACCENT_PALETTES,
  COUNTRY_GUIDES,
  getCountryGuide,
  TEMPLATE_META,
} from './data/europeanGuides';
import { createBlankResume, createSampleResume } from './data/sampleResume';
import { EditorPanel, EditorTab } from './components/EditorPanel';
import { ResumePreview } from './components/ResumePreview';
import { TemplatesView } from './components/TemplatesView';
import { CountryGuidesView } from './components/CountryGuidesView';
import { SavedLibraryView } from './components/SavedLibraryView';
import { AccentPaletteId, CountryCode, CountryGuide, FontChoice, ResumeData, TemplateId } from './types/resume';
import { buildEuropassXml, makeSafeFilename, triggerFileDownload } from './utils/europassExport';

type AppView = 'builder' | 'templates' | 'guides' | 'library';

const STORAGE_ACTIVE_KEY = 'eurofolio_active_cv_v1';
const STORAGE_LIBRARY_KEY = 'eurofolio_library_v1';

function loadInitialActive(): ResumeData {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ResumeData;
      if (parsed && parsed.personal && parsed.visibility) return parsed;
    }
  } catch {
    // ignore invalid storage
  }
  return createSampleResume();
}

function loadInitialLibrary(initialActive: ResumeData): ResumeData[] {
  try {
    const raw = localStorage.getItem(STORAGE_LIBRARY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ResumeData[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore invalid storage
  }
  return [initialActive];
}

export default function App() {
  const [resume, setResume] = useState<ResumeData>(() => loadInitialActive());
  const [library, setLibrary] = useState<ResumeData[]>(() => loadInitialLibrary(loadInitialActive()));
  const [view, setView] = useState<AppView>('builder');
  const [editorTab, setEditorTab] = useState<EditorTab>('personal');
  const [zoom, setZoom] = useState<number>(0.78);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(resume));
    } catch {
      // ignore quota errors
    }
  }, [resume]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIBRARY_KEY, JSON.stringify(library));
    } catch {
      // ignore quota errors
    }
  }, [library]);

  const handleApplyCountry = (guide: CountryGuide) => {
    const next: ResumeData = {
      ...resume,
      targetCountry: guide.code,
      template: guide.recommendedTemplate,
      showEuropassMark: guide.defaults.showEuropassMark,
      visibility: {
        ...resume.visibility,
        ...guide.defaults,
      },
      gdprClause: guide.defaults.gdprClause ?? resume.gdprClause,
      updatedAt: new Date().toISOString(),
    };
    setResume(next);
    notify(`Applied ${guide.name} preset (${guide.localCvName})`);
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const response = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resume),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `Export failed (${response.status})`);
      }

      const blob = await response.blob();
      triggerFileDownload(blob, makeSafeFilename(resume, 'pdf'));
      notify('PDF downloaded');
    } catch (err) {
      console.error(err);
      notify('Server PDF export failed — opening browser print dialog');
      window.print();
    } finally {
      setExporting(false);
    }
  };

  const handleExportJson = (cv: ResumeData) => {
    const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
    triggerFileDownload(blob, makeSafeFilename(cv, 'json'));
    notify('JSON backup exported');
  };

  const handleExportXml = (cv: ResumeData) => {
    const xml = buildEuropassXml(cv);
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    triggerFileDownload(blob, makeSafeFilename(cv, 'xml'));
    notify('Europass XML exported');
  };

  const handleImportJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as ResumeData;
      if (!parsed || typeof parsed !== 'object' || !parsed.personal) {
        throw new Error('Invalid format');
      }
      const imported: ResumeData = {
        ...createBlankResume(parsed.title || 'Imported European CV'),
        ...parsed,
        id: `cv-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      setResume(imported);
      setLibrary((prev) => [imported, ...prev]);
      setView('builder');
      notify('Imported resume JSON');
    } catch {
      notify('Could not import file — invalid EuroFolio JSON');
    }
  };

  const handleSaveSnapshot = () => {
    const snapshot: ResumeData = {
      ...resume,
      id: `cv-${Date.now()}`,
      title: `${[resume.personal.firstName, resume.personal.lastName].filter(Boolean).join(' ') || 'Draft'} — ${getCountryGuide(resume.targetCountry).code} (${resume.template})`,
      updatedAt: new Date().toISOString(),
    };
    setLibrary((prev) => [snapshot, ...prev]);
    notify('Snapshot saved to library');
  };

  const activeGuide = getCountryGuide(resume.targetCountry);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9] text-slate-900">
      {/* Three-Zone Top Bar Contract */}
      <header className="no-print h-16 px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-8 sticky top-0 z-30">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => setView('builder')}
          className="text-[19px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          EuroFolio
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav className="flex items-center gap-6 text-[13.5px] font-medium overflow-x-auto">
          {(
            [
              ['builder', 'Builder'],
              ['templates', 'Templates'],
              ['guides', 'Country Guides'],
              ['library', 'Saved CVs'],
            ] as Array<[AppView, string]>
          ).map(([id, label]) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0e4194] border-[#0e4194]'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0e4194] text-white text-[13px] font-semibold hover:bg-[#0a3170] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>{exporting ? 'Generating…' : 'Export PDF'}</span>
        </button>
      </header>

      {/* Main content */}
      {view === 'builder' && (
        <div className="flex-1 flex flex-col lg:grid lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr] lg:h-[calc(100vh-4rem)] overflow-hidden">
          {/* Left editor panel */}
          <div className="no-print h-full overflow-hidden">
            <EditorPanel
              data={resume}
              onChange={setResume}
              activeTab={editorTab}
              onTabChange={setEditorTab}
            />
          </div>

          {/* Right live A4 preview pane */}
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Workspace toolbar below top bar */}
            <div className="no-print px-5 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-[12px] text-slate-600 whitespace-nowrap">
                  <span>Country</span>
                  <select
                    value={resume.targetCountry}
                    onChange={(e) => {
                      const code = e.target.value as CountryCode;
                      const g = getCountryGuide(code);
                      handleApplyCountry(g);
                    }}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12.5px] font-medium text-slate-900 focus:border-[#0e4194] focus:outline-none cursor-pointer"
                  >
                    {COUNTRY_GUIDES.map((g) => (
                      <option key={g.code} value={g.code}>
                        {g.code} · {g.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 text-[12px] text-slate-600 whitespace-nowrap">
                  <span>Template</span>
                  <select
                    value={resume.template}
                    onChange={(e) =>
                      setResume({
                        ...resume,
                        template: e.target.value as TemplateId,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12.5px] font-medium text-slate-900 focus:border-[#0e4194] focus:outline-none cursor-pointer"
                  >
                    {TEMPLATE_META.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="hidden sm:flex items-center gap-1.5 pl-1">
                  {(Object.keys(ACCENT_PALETTES) as AccentPaletteId[]).map((id) => {
                    const p = ACCENT_PALETTES[id];
                    const active = resume.accent === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        title={p.name}
                        aria-label={`Use ${p.name} palette`}
                        onClick={() => setResume({ ...resume, accent: id })}
                        className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                          active ? 'ring-2 ring-offset-1 ring-slate-800 scale-110' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: p.primary }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportXml(resume)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  title="Download Europass XML"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>XML</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  title="Print A4"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <div className="flex items-center gap-1 border border-slate-200 rounded-md px-1 py-0.5 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                    className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                    aria-label="Zoom out"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11.5px] font-mono tabular-nums text-slate-700 w-10 text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                    className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
                    aria-label="Zoom in"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Subtle inline country norm note */}
            <div className="no-print px-5 py-2 bg-[#eef3fb]/70 border-b border-slate-200/80 flex items-center justify-between gap-4 text-[12px] text-slate-700">
              <p className="truncate">
                <strong className="font-semibold text-[#0e4194]">{activeGuide.name}:</strong>{' '}
                Photo {activeGuide.photo.toLowerCase()} · DOB {activeGuide.dateOfBirth.toLowerCase()} · GDPR {activeGuide.gdpr.toLowerCase()} · {activeGuide.idealLength}
              </p>
              <button
                type="button"
                onClick={() => setView('guides')}
                className="text-[#0e4194] font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All guides
              </button>
            </div>

            {/* Centered scrollable A4 canvas */}
            <div className="flex-1 overflow-auto editor-scroll p-6 sm:p-8 flex justify-center items-start bg-[#e9edf3]">
              <div
                className="print-area origin-top transition-transform duration-150"
                style={{
                  transform: `scale(${zoom})`,
                  marginBottom: `${Math.round((zoom - 1) * 1123)}px`,
                }}
              >
                <ResumePreview data={resume} id="resume-preview-a4" />
              </div>
            </div>
          </div>
        </div>
      )}

      {view === 'templates' && (
        <main className="no-print flex-1">
          <TemplatesView
            data={resume}
            onSelectTemplate={(template: TemplateId) => setResume({ ...resume, template, updatedAt: new Date().toISOString() })}
            onSelectAccent={(accent: AccentPaletteId) => setResume({ ...resume, accent, updatedAt: new Date().toISOString() })}
            onSelectFont={(font: FontChoice) => setResume({ ...resume, font, updatedAt: new Date().toISOString() })}
            onOpenBuilder={() => setView('builder')}
          />
        </main>
      )}

      {view === 'guides' && (
        <main className="no-print flex-1">
          <CountryGuidesView
            activeCountry={resume.targetCountry}
            onApplyGuide={(guide) => {
              handleApplyCountry(guide);
              setView('builder');
            }}
          />
        </main>
      )}

      {view === 'library' && (
        <main className="no-print flex-1">
          <SavedLibraryView
            library={library}
            activeId={resume.id}
            onLoad={(cv) => {
              setResume(cv);
              setView('builder');
              notify(`Loaded "${cv.title}"`);
            }}
            onSaveCurrentCopy={handleSaveSnapshot}
            onCreateBlank={() => {
              const blank = createBlankResume('New European CV');
              setResume(blank);
              setLibrary((prev) => [blank, ...prev]);
              setView('builder');
              notify('Created blank CV');
            }}
            onResetSample={() => {
              const sample = createSampleResume();
              setResume(sample);
              setView('builder');
              notify('Loaded sample Europass profile');
            }}
            onDuplicate={(cv) => {
              const dup: ResumeData = {
                ...cv,
                id: `cv-${Date.now()}`,
                title: `${cv.title} (copy)`,
                updatedAt: new Date().toISOString(),
              };
              setLibrary((prev) => [dup, ...prev]);
              notify('Duplicated CV');
            }}
            onDelete={(id) => {
              setLibrary((prev) => prev.filter((item) => item.id !== id));
              notify('Deleted saved snapshot');
            }}
            onExportJson={handleExportJson}
            onExportXml={handleExportXml}
            onImportJson={handleImportJson}
          />
        </main>
      )}

      {/* Lightweight toast notification */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-slate-900 text-white text-[13px] font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
