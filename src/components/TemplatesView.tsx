import React from 'react';
import { Check } from 'lucide-react';
import { ACCENT_PALETTES, TEMPLATE_META } from '../data/europeanGuides';
import { AccentPaletteId, FontChoice, ResumeData, TemplateId } from '../types/resume';
import { ResumePreview } from './ResumePreview';

interface TemplatesViewProps {
  data: ResumeData;
  onSelectTemplate: (template: TemplateId) => void;
  onSelectAccent: (accent: AccentPaletteId) => void;
  onSelectFont: (font: FontChoice) => void;
  onOpenBuilder: () => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  data,
  onSelectTemplate,
  onSelectAccent,
  onSelectFont,
  onOpenBuilder,
}) => {
  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900">
            European &amp; Europass templates
          </h1>
          <p className="text-[14px] text-slate-600 mt-1 max-w-2xl">
            Every template previews live with your current profile and exports directly to a crisp A4 vector PDF.
          </p>
        </div>

        {/* Palette & Typography controls */}
        <div className="flex flex-wrap items-center gap-6 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="text-[12px] font-medium text-slate-500">Accent</span>
            <div className="flex items-center gap-2">
              {(Object.keys(ACCENT_PALETTES) as AccentPaletteId[]).map((id) => {
                const pal = ACCENT_PALETTES[id];
                const active = data.accent === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectAccent(id)}
                    title={pal.name}
                    aria-label={pal.name}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      active ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: pal.primary }}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-slate-500">Typeface</span>
            <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-md">
              <button
                type="button"
                onClick={() => onSelectFont('sans')}
                className={`px-3 py-1 text-[12px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  data.font === 'sans' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sans
              </button>
              <button
                type="button"
                onClick={() => onSelectFont('serif')}
                className={`px-3 py-1 text-[12px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  data.font === 'serif' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Serif
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {TEMPLATE_META.map((tpl) => {
          const active = data.template === tpl.id;
          return (
            <div key={tpl.id} className="flex flex-col">
              <button
                type="button"
                onClick={() => {
                  onSelectTemplate(tpl.id);
                  onOpenBuilder();
                }}
                className={`group relative overflow-hidden rounded-lg border bg-white text-left transition-all cursor-pointer aspect-[210/297] ${
                  active
                    ? 'border-[#0e4194] ring-2 ring-[#0e4194]/20'
                    : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="origin-top-left pointer-events-none select-none w-[794px] h-[1123px]" style={{ transform: 'scale(0.46)' }}>
                  <ResumePreview data={{ ...data, template: tpl.id }} className="shadow-none border-0" />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-900/65 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                  <span className="px-3.5 py-1.5 rounded-md bg-white text-slate-900 text-[12px] font-semibold">
                    {active ? 'Open in builder' : 'Use template'}
                  </span>
                </div>
              </button>
              <div className="pt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-slate-900 flex items-center gap-2">
                    <span>{tpl.name}</span>
                    {active && <span className="text-[11.5px] font-medium text-[#0e4194]">· Active</span>}
                  </h2>
                  <p className="text-[12.5px] text-slate-600 mt-0.5">{tpl.subtitle}</p>
                  <p className="text-[12px] text-slate-500 mt-1">{tpl.bestFor}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
