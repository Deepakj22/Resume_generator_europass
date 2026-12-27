import React from 'react';
import { ArrowRight } from 'lucide-react';
import { COUNTRY_GUIDES, TEMPLATE_META } from '../data/europeanGuides';
import { CountryCode, CountryGuide } from '../types/resume';

interface CountryGuidesViewProps {
  activeCountry: CountryCode;
  onApplyGuide: (guide: CountryGuide) => void;
}

export const CountryGuidesView: React.FC<CountryGuidesViewProps> = ({ activeCountry, onApplyGuide }) => {
  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-8">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-[26px] font-bold tracking-tight text-slate-900">
          European CV norms by country
        </h1>
        <p className="text-[14px] text-slate-600 mt-1 max-w-2xl">
          Hiring conventions differ sharply across Europe. Apply a country preset to update your template, photo visibility, date format, signature block, and GDPR clause in one click.
        </p>
      </div>

      {/* Quick comparison matrix */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[12px] font-semibold text-slate-600">
              <th className="py-3 px-4">Country / Standard</th>
              <th className="py-3 px-3">Photo</th>
              <th className="py-3 px-3">Date of birth</th>
              <th className="py-3 px-3">Signature</th>
              <th className="py-3 px-3">GDPR clause</th>
              <th className="py-3 px-3">Length</th>
              <th className="py-3 px-3">Recommended</th>
              <th className="py-3 px-4 text-right">Preset</th>
            </tr>
          </thead>
          <tbody>
            {COUNTRY_GUIDES.map((g) => {
              const active = activeCountry === g.code;
              const tplName = TEMPLATE_META.find((t) => t.id === g.recommendedTemplate)?.name ?? g.recommendedTemplate;
              return (
                <tr key={g.code} className={`border-b border-slate-100 last:border-b-0 ${active ? 'bg-[#eef3fb]/60' : 'hover:bg-slate-50/70'}`}>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{g.name}</div>
                    <div className="text-[11.5px] text-slate-500">{g.localCvName} · {g.dateFormat}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{g.photo}</td>
                  <td className="py-3 px-3 text-slate-700">{g.dateOfBirth}</td>
                  <td className="py-3 px-3 text-slate-700">{g.signature}</td>
                  <td className={`py-3 px-3 ${g.gdpr === 'Required' ? 'font-semibold text-[#0e4194]' : 'text-slate-700'}`}>
                    {g.gdpr}
                  </td>
                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap tabular-nums">{g.idealLength}</td>
                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{tplName}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onApplyGuide(g)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0e4194] text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span>{active ? 'Applied' : 'Apply preset'}</span>
                      {!active && <ArrowRight className="w-3 h-3" />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Detailed editorial notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 pt-2">
        {COUNTRY_GUIDES.map((g) => (
          <article key={g.code} className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-slate-900">{g.name}</h2>
              <span className="text-[12px] font-mono text-slate-400">{g.code}</span>
            </div>
            <p className="text-[13px] text-slate-600 leading-relaxed">{g.summary}</p>
            <ul className="space-y-1 text-[12.5px] text-slate-700 list-disc pl-4 leading-relaxed">
              {g.tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
};
