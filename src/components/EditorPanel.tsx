import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  FileCheck2,
  GraduationCap,
  Languages,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import { CEFR_LEVELS, EQF_LEVELS, EUROPEAN_COUNTRIES, getCountryGuide } from '../data/europeanGuides';
import { SAMPLE_PORTRAIT_URL } from '../data/sampleResume';
import {
  CefrLevel,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ResumeData,
  SectionVisibility,
} from '../types/resume';

export type EditorTab =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'languages'
  | 'skills'
  | 'extras'
  | 'compliance';

const TABS: Array<{ id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'summary', label: 'Profile', icon: FileCheck2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'languages', label: 'Languages', icon: Languages },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'extras', label: 'Additional', icon: Plus },
  { id: 'compliance', label: 'EU Norms', icon: ShieldCheck },
];

const inputCls =
  'w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#0e4194] focus:outline-none focus:ring-2 focus:ring-[#0e4194]/15 transition-colors';
const labelCls = 'block text-[12px] font-medium text-slate-700 mb-1';

interface EditorPanelProps {
  data: ResumeData;
  onChange: (next: ResumeData) => void;
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
}

function moveItem<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
  const next = [...arr];
  const target = idx + dir;
  if (target < 0 || target >= next.length) return arr;
  [next[idx], next[target]] = [next[target], next[idx]];
  return next;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({ data, onChange, activeTab, onTabChange }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [motherInput, setMotherInput] = useState('');
  const [skillDrafts, setSkillDrafts] = useState<Record<string, string>>({});

  const updatePersonal = <K extends keyof ResumeData['personal']>(key: K, val: ResumeData['personal'][K]) => {
    onChange({
      ...data,
      updatedAt: new Date().toISOString(),
      personal: { ...data.personal, [key]: val },
    });
  };

  const toggleVisibility = (key: keyof SectionVisibility) => {
    onChange({
      ...data,
      updatedAt: new Date().toISOString(),
      visibility: { ...data.visibility, [key]: !data.visibility[key] },
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) return;
    if (file.size > 4 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePersonal('photoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const countryGuide = getCountryGuide(data.targetCountry);

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Section navigation strip */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-3 py-2 flex items-center gap-1 overflow-x-auto editor-scroll">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0e4194] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto editor-scroll p-5 space-y-6">
        {activeTab === 'personal' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-[16px] font-semibold text-slate-900">Personal information</h2>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                Fields follow {countryGuide.name} norms. Optional fields can be hidden anytime.
              </p>
            </div>

            {/* Photo control */}
            <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
              <div className="w-16 h-16 rounded-md overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
                {data.personal.photoUrl ? (
                  <img
                    src={data.personal.photoUrl}
                    alt="Profile preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <User className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload photo
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisibility('photo')}
                    className="px-3 py-1.5 rounded-md text-[12px] font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {data.visibility.photo ? 'Hide on CV' : 'Show on CV'}
                  </button>
                  {data.personal.photoUrl !== SAMPLE_PORTRAIT_URL && (
                    <button
                      type="button"
                      onClick={() => updatePersonal('photoUrl', SAMPLE_PORTRAIT_URL)}
                      className="text-[12px] text-[#0e4194] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Use sample
                    </button>
                  )}
                </div>
                <p className="text-[11.5px] text-slate-500">
                  JPG or PNG, max 4 MB · {countryGuide.name}: {countryGuide.photo}
                </p>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={handlePhotoUpload} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={labelCls}>First name</label>
                <input
                  className={inputCls}
                  value={data.personal.firstName}
                  onChange={(e) => updatePersonal('firstName', e.target.value)}
                  placeholder="Lukas"
                />
              </div>
              <div>
                <label className={labelCls}>Last name</label>
                <input
                  className={inputCls}
                  value={data.personal.lastName}
                  onChange={(e) => updatePersonal('lastName', e.target.value)}
                  placeholder="Novák"
                />
              </div>
              <div className="col-span-2">
                <label className={labelCls}>Target role / headline</label>
                <input
                  className={inputCls}
                  value={data.personal.jobTitle}
                  onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                  placeholder="Senior Software Engineer"
                />
              </div>
              <div>
                <label className={labelCls}>Email</label>
                <input
                  type="email"
                  className={inputCls}
                  value={data.personal.email}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                  placeholder="name@example.eu"
                />
              </div>
              <div>
                <label className={labelCls}>Phone (with country code)</label>
                <input
                  className={inputCls}
                  value={data.personal.phone}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                  placeholder="+43 660 000 0000"
                />
              </div>
              <div className="col-span-2">
                <label className={labelCls}>Street address</label>
                <input
                  className={inputCls}
                  value={data.personal.streetAddress}
                  onChange={(e) => updatePersonal('streetAddress', e.target.value)}
                  placeholder="Mariahilfer Straße 84/12"
                />
              </div>
              <div>
                <label className={labelCls}>Postal code</label>
                <input
                  className={inputCls}
                  value={data.personal.postalCode}
                  onChange={(e) => updatePersonal('postalCode', e.target.value)}
                  placeholder="1070"
                />
              </div>
              <div>
                <label className={labelCls}>City</label>
                <input
                  className={inputCls}
                  value={data.personal.city}
                  onChange={(e) => updatePersonal('city', e.target.value)}
                  placeholder="Vienna"
                />
              </div>
              <div className="col-span-2">
                <label className={labelCls}>Country</label>
                <input
                  list="eu-country-list"
                  className={inputCls}
                  value={data.personal.country}
                  onChange={(e) => updatePersonal('country', e.target.value)}
                  placeholder="Austria"
                />
                <datalist id="eu-country-list">
                  {EUROPEAN_COUNTRIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3.5">
              <h3 className="text-[13px] font-semibold text-slate-900">Europass optional details</h3>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] font-medium text-slate-700">Date of birth</label>
                    <input
                      type="checkbox"
                      checked={data.visibility.dateOfBirth}
                      onChange={() => toggleVisibility('dateOfBirth')}
                      className="accent-[#0e4194]"
                      title="Show date of birth on CV"
                    />
                  </div>
                  <input
                    type="date"
                    className={inputCls}
                    value={data.personal.dateOfBirth}
                    onChange={(e) => updatePersonal('dateOfBirth', e.target.value)}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] font-medium text-slate-700">Nationality / Work permit</label>
                    <input
                      type="checkbox"
                      checked={data.visibility.nationality}
                      onChange={() => toggleVisibility('nationality')}
                      className="accent-[#0e4194]"
                      title="Show nationality on CV"
                    />
                  </div>
                  <input
                    className={inputCls}
                    value={data.personal.nationality}
                    onChange={(e) => updatePersonal('nationality', e.target.value)}
                    placeholder="Austrian (EU Citizen)"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] font-medium text-slate-700">Driving licence</label>
                    <input
                      type="checkbox"
                      checked={data.visibility.drivingLicense}
                      onChange={() => toggleVisibility('drivingLicense')}
                      className="accent-[#0e4194]"
                      title="Show driving licence on CV"
                    />
                  </div>
                  <input
                    className={inputCls}
                    value={data.personal.drivingLicense}
                    onChange={(e) => updatePersonal('drivingLicense', e.target.value)}
                    placeholder="B"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[12px] font-medium text-slate-700">Gender</label>
                    <input
                      type="checkbox"
                      checked={data.visibility.gender}
                      onChange={() => toggleVisibility('gender')}
                      className="accent-[#0e4194]"
                      title="Show gender on CV"
                    />
                  </div>
                  <input
                    className={inputCls}
                    value={data.personal.gender}
                    onChange={(e) => updatePersonal('gender', e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h3 className="text-[13px] font-semibold text-slate-900">Links</h3>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className={labelCls}>LinkedIn</label>
                  <input
                    className={inputCls}
                    value={data.personal.linkedin}
                    onChange={(e) => updatePersonal('linkedin', e.target.value)}
                    placeholder="linkedin.com/in/username"
                  />
                </div>
                <div>
                  <label className={labelCls}>GitHub</label>
                  <input
                    className={inputCls}
                    value={data.personal.github}
                    onChange={(e) => updatePersonal('github', e.target.value)}
                    placeholder="github.com/username"
                  />
                </div>
                <div>
                  <label className={labelCls}>Personal website / portfolio</label>
                  <input
                    className={inputCls}
                    value={data.personal.website}
                    onChange={(e) => updatePersonal('website', e.target.value)}
                    placeholder="example.eu"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[16px] font-semibold text-slate-900">About me / Profile</h2>
                <p className="text-[12.5px] text-slate-500 mt-0.5">
                  A concise 3–4 line overview covering your expertise, European mobility, and target focus.
                </p>
              </div>
              <label className="flex items-center gap-2 text-[12px] text-slate-600 whitespace-nowrap shrink-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={data.visibility.summary}
                  onChange={() => toggleVisibility('summary')}
                  className="accent-[#0e4194]"
                />
                Visible
              </label>
            </div>
            <textarea
              rows={7}
              className={`${inputCls} leading-relaxed`}
              value={data.summary}
              onChange={(e) => onChange({ ...data, summary: e.target.value, updatedAt: new Date().toISOString() })}
              placeholder="Write a concise summary of your professional experience, technical focus, and key outcomes..."
            />
            <p className="text-[11.5px] text-slate-500 tabular-nums">
              {data.summary.trim() ? data.summary.trim().split(/\s+/).length : 0} words · Ideal length: 45–80 words
            </p>
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-slate-900">Work experience</h2>
                <p className="text-[12.5px] text-slate-500 mt-0.5">List roles in reverse-chronological order.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const item: ExperienceItem = {
                    id: `exp-${Date.now()}`,
                    role: '',
                    employer: '',
                    city: '',
                    country: '',
                    department: '',
                    startDate: '2024-01',
                    endDate: '',
                    current: true,
                    description: '',
                    highlights: [''],
                  };
                  onChange({ ...data, experience: [item, ...data.experience], updatedAt: new Date().toISOString() });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0e4194] text-white text-[12px] font-medium hover:bg-[#0a3170] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add role
              </button>
            </div>

            {data.experience.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-md text-[13px] text-slate-500">
                No experience entries yet. Click &ldquo;Add role&rdquo; to begin.
              </div>
            ) : (
              <div className="space-y-6">
                {data.experience.map((exp, idx) => {
                  const patch = (nextPartial: Partial<ExperienceItem>) => {
                    const updated = data.experience.map((e, i) => (i === idx ? { ...e, ...nextPartial } : e));
                    onChange({ ...data, experience: updated, updatedAt: new Date().toISOString() });
                  };
                  return (
                    <div key={exp.id} className="pt-4 border-t border-slate-200 first:border-t-0 first:pt-0 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-slate-900 truncate">
                          {exp.role || exp.employer || `Position ${idx + 1}`}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onChange({ ...data, experience: moveItem(data.experience, idx, -1) })}
                            disabled={idx === 0}
                            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onChange({ ...data, experience: moveItem(data.experience, idx, 1) })}
                            disabled={idx === data.experience.length - 1}
                            className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onChange({ ...data, experience: data.experience.filter((_, i) => i !== idx) })}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            title="Remove role"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <label className={labelCls}>Occupation / Position held</label>
                          <input className={inputCls} value={exp.role} onChange={(e) => patch({ role: e.target.value })} placeholder="Software Engineer" />
                        </div>
                        <div>
                          <label className={labelCls}>Employer</label>
                          <input className={inputCls} value={exp.employer} onChange={(e) => patch({ employer: e.target.value })} placeholder="Company GmbH" />
                        </div>
                        <div>
                          <label className={labelCls}>Department</label>
                          <input className={inputCls} value={exp.department} onChange={(e) => patch({ department: e.target.value })} placeholder="Platform Team" />
                        </div>
                        <div>
                          <label className={labelCls}>City</label>
                          <input className={inputCls} value={exp.city} onChange={(e) => patch({ city: e.target.value })} placeholder="Munich" />
                        </div>
                        <div>
                          <label className={labelCls}>Country</label>
                          <input className={inputCls} value={exp.country} onChange={(e) => patch({ country: e.target.value })} placeholder="Germany" />
                        </div>
                        <div>
                          <label className={labelCls}>Start month</label>
                          <input type="month" className={inputCls} value={exp.startDate} onChange={(e) => patch({ startDate: e.target.value })} />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[12px] font-medium text-slate-700">End month</label>
                            <label className="flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                              <input type="checkbox" checked={exp.current} onChange={(e) => patch({ current: e.target.checked })} className="accent-[#0e4194]" />
                              Present
                            </label>
                          </div>
                          <input
                            type="month"
                            disabled={exp.current}
                            className={`${inputCls} disabled:bg-slate-50 disabled:text-slate-400`}
                            value={exp.endDate}
                            onChange={(e) => patch({ endDate: e.target.value })}
                          />
                        </div>
                        <div className="col-span-2">
                          <label className={labelCls}>Role overview</label>
                          <textarea
                            rows={2}
                            className={inputCls}
                            value={exp.description}
                            onChange={(e) => patch({ description: e.target.value })}
                            placeholder="Brief context about scope and responsibilities..."
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-[12px] font-medium text-slate-700">Key achievements</label>
                          <button
                            type="button"
                            onClick={() => patch({ highlights: [...exp.highlights, ''] })}
                            className="text-[12px] text-[#0e4194] hover:underline cursor-pointer"
                          >
                            + Add bullet
                          </button>
                        </div>
                        {exp.highlights.map((h, hIdx) => (
                          <div key={hIdx} className="flex items-center gap-2">
                            <input
                              className={inputCls}
                              value={h}
                              onChange={(e) => {
                                const nextH = [...exp.highlights];
                                nextH[hIdx] = e.target.value;
                                patch({ highlights: nextH });
                              }}
                              placeholder="Measurable outcome or responsibility..."
                            />
                            <button
                              type="button"
                              onClick={() => patch({ highlights: exp.highlights.filter((_, i) => i !== hIdx) })}
                              className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'education' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-slate-900">Education &amp; training</h2>
                <p className="text-[12.5px] text-slate-500 mt-0.5">Include EQF level for cross-border recognition.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const item: EducationItem = {
                    id: `edu-${Date.now()}`,
                    qualification: '',
                    institution: '',
                    city: '',
                    country: '',
                    fieldOfStudy: '',
                    eqfLevel: 'EQF 6',
                    grade: '',
                    startDate: '2020-09',
                    endDate: '2023-06',
                    current: false,
                    thesis: '',
                  };
                  onChange({ ...data, education: [item, ...data.education], updatedAt: new Date().toISOString() });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0e4194] text-white text-[12px] font-medium hover:bg-[#0a3170] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add degree
              </button>
            </div>

            {data.education.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-md text-[13px] text-slate-500">
                No education entries yet.
              </div>
            ) : (
              <div className="space-y-6">
                {data.education.map((edu, idx) => {
                  const patch = (partial: Partial<EducationItem>) => {
                    onChange({
                      ...data,
                      education: data.education.map((e, i) => (i === idx ? { ...e, ...partial } : e)),
                      updatedAt: new Date().toISOString(),
                    });
                  };
                  return (
                    <div key={edu.id} className="pt-4 border-t border-slate-200 first:border-t-0 first:pt-0 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-semibold text-slate-900 truncate">
                          {edu.qualification || edu.institution || `Qualification ${idx + 1}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onChange({ ...data, education: data.education.filter((_, i) => i !== idx) })}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Remove degree"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <label className={labelCls}>Title of qualification awarded</label>
                          <input className={inputCls} value={edu.qualification} onChange={(e) => patch({ qualification: e.target.value })} placeholder="MSc in Computer Science" />
                        </div>
                        <div className="col-span-2">
                          <label className={labelCls}>Institution / University</label>
                          <input className={inputCls} value={edu.institution} onChange={(e) => patch({ institution: e.target.value })} placeholder="TU Wien" />
                        </div>
                        <div>
                          <label className={labelCls}>City</label>
                          <input className={inputCls} value={edu.city} onChange={(e) => patch({ city: e.target.value })} />
                        </div>
                        <div>
                          <label className={labelCls}>Country</label>
                          <input className={inputCls} value={edu.country} onChange={(e) => patch({ country: e.target.value })} />
                        </div>
                        <div>
                          <label className={labelCls}>Start month</label>
                          <input type="month" className={inputCls} value={edu.startDate} onChange={(e) => patch({ startDate: e.target.value })} />
                        </div>
                        <div>
                          <label className={labelCls}>End month</label>
                          <input type="month" className={inputCls} value={edu.endDate} onChange={(e) => patch({ endDate: e.target.value })} />
                        </div>
                        <div>
                          <label className={labelCls}>EQF Level (Europass)</label>
                          <select className={inputCls} value={edu.eqfLevel} onChange={(e) => patch({ eqfLevel: e.target.value })}>
                            {EQF_LEVELS.map((l) => (
                              <option key={l.value} value={l.value}>
                                {l.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Final grade</label>
                          <input className={inputCls} value={edu.grade} onChange={(e) => patch({ grade: e.target.value })} placeholder="1.2 / 110 cum laude" />
                        </div>
                        <div className="col-span-2">
                          <label className={labelCls}>Field of study</label>
                          <input className={inputCls} value={edu.fieldOfStudy} onChange={(e) => patch({ fieldOfStudy: e.target.value })} />
                        </div>
                        <div className="col-span-2">
                          <label className={labelCls}>Thesis (optional)</label>
                          <input className={inputCls} value={edu.thesis} onChange={(e) => patch({ thesis: e.target.value })} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'languages' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-[16px] font-semibold text-slate-900">Language skills (CEFR)</h2>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                Standard Europass self-assessment grid from A1 (basic) to C2 (proficient).
              </p>
            </div>

            {/* Mother tongues */}
            <div className="space-y-2 pb-4 border-b border-slate-100">
              <label className={labelCls}>Mother tongue(s)</label>
              <div className="flex gap-2">
                <input
                  className={inputCls}
                  value={motherInput}
                  onChange={(e) => setMotherInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && motherInput.trim()) {
                      e.preventDefault();
                      onChange({ ...data, motherTongues: [...data.motherTongues, motherInput.trim()] });
                      setMotherInput('');
                    }
                  }}
                  placeholder="Add native language (e.g., German)"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!motherInput.trim()) return;
                    onChange({ ...data, motherTongues: [...data.motherTongues, motherInput.trim()] });
                    setMotherInput('');
                  }}
                  className="px-3.5 py-2 rounded-md border border-slate-200 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
              {data.motherTongues.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {data.motherTongues.map((mt, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 text-[12.5px] text-slate-800">
                      {mt}
                      <button
                        type="button"
                        onClick={() => onChange({ ...data, motherTongues: data.motherTongues.filter((_, i) => i !== idx) })}
                        className="text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label={`Remove ${mt}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Foreign languages */}
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-slate-900">Other language(s)</h3>
              <button
                type="button"
                onClick={() => {
                  const item: LanguageItem = {
                    id: `lang-${Date.now()}`,
                    language: '',
                    listening: 'B2',
                    reading: 'B2',
                    spokenInteraction: 'B2',
                    spokenProduction: 'B2',
                    writing: 'B2',
                    certificate: '',
                  };
                  onChange({ ...data, languages: [...data.languages, item], updatedAt: new Date().toISOString() });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0e4194] text-white text-[12px] font-medium hover:bg-[#0a3170] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add language
              </button>
            </div>

            <div className="space-y-5">
              {data.languages.map((lang, idx) => {
                const patch = (p: Partial<LanguageItem>) => {
                  onChange({
                    ...data,
                    languages: data.languages.map((l, i) => (i === idx ? { ...l, ...p } : l)),
                    updatedAt: new Date().toISOString(),
                  });
                };
                const selectLevel = (label: string, key: 'listening' | 'reading' | 'spokenInteraction' | 'spokenProduction' | 'writing') => (
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1 truncate">{label}</label>
                    <select
                      className={`${inputCls} tabular-nums font-medium`}
                      value={lang[key]}
                      onChange={(e) => patch({ [key]: e.target.value as CefrLevel })}
                    >
                      {CEFR_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>
                );
                return (
                  <div key={lang.id} className="pt-4 border-t border-slate-200 first:border-t-0 first:pt-0 space-y-3">
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label className={labelCls}>Language</label>
                        <input
                          className={inputCls}
                          value={lang.language}
                          onChange={(e) => patch({ language: e.target.value })}
                          placeholder="English, French, Spanish..."
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => onChange({ ...data, languages: data.languages.filter((_, i) => i !== idx) })}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                        title="Remove language"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {selectLevel('Listening', 'listening')}
                      {selectLevel('Reading', 'reading')}
                      {selectLevel('Spoken int.', 'spokenInteraction')}
                      {selectLevel('Spoken prod.', 'spokenProduction')}
                      {selectLevel('Writing', 'writing')}
                    </div>
                    <div>
                      <label className={labelCls}>Official certificate (optional)</label>
                      <input
                        className={inputCls}
                        value={lang.certificate}
                        onChange={(e) => patch({ certificate: e.target.value })}
                        placeholder="e.g., IELTS 8.0, DELF B2, Goethe C1"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-slate-900">Digital &amp; technical skills</h2>
                <p className="text-[12.5px] text-slate-500 mt-0.5">Group skills by category for rapid scanning.</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    skillGroups: [...data.skillGroups, { id: `sk-${Date.now()}`, category: 'New Category', skills: [] }],
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0e4194] text-white text-[12px] font-medium hover:bg-[#0a3170] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add group
              </button>
            </div>
            <div className="space-y-5">
              {data.skillGroups.map((g, idx) => {
                const draft = skillDrafts[g.id] ?? '';
                const addSkills = () => {
                  const items = draft
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  if (!items.length) return;
                  onChange({
                    ...data,
                    skillGroups: data.skillGroups.map((grp, i) =>
                      i === idx ? { ...grp, skills: [...grp.skills, ...items] } : grp
                    ),
                  });
                  setSkillDrafts({ ...skillDrafts, [g.id]: '' });
                };
                return (
                  <div key={g.id} className="pt-4 border-t border-slate-200 first:border-t-0 first:pt-0 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        className={`${inputCls} font-semibold`}
                        value={g.category}
                        onChange={(e) =>
                          onChange({
                            ...data,
                            skillGroups: data.skillGroups.map((grp, i) =>
                              i === idx ? { ...grp, category: e.target.value } : grp
                            ),
                          })
                        }
                        placeholder="Category name"
                      />
                      <button
                        type="button"
                        onClick={() => onChange({ ...data, skillGroups: data.skillGroups.filter((_, i) => i !== idx) })}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        className={inputCls}
                        value={draft}
                        onChange={(e) => setSkillDrafts({ ...skillDrafts, [g.id]: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkills();
                          }
                        }}
                        placeholder="Add skill(s), comma-separated"
                      />
                      <button
                        type="button"
                        onClick={addSkills}
                        className="px-3 py-2 rounded-md border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                    {g.skills.length > 0 && (
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-slate-700 pt-1">
                        {g.skills.map((sk, sIdx) => (
                          <span key={sIdx} className="inline-flex items-center gap-1">
                            {sk}
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...data,
                                  skillGroups: data.skillGroups.map((grp, i) =>
                                    i === idx ? { ...grp, skills: grp.skills.filter((_, k) => k !== sIdx) } : grp
                                  ),
                                })
                              }
                              className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'extras' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-[16px] font-semibold text-slate-900">Additional sections</h2>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Toggle visibility and maintain supporting credentials.</p>
            </div>

            {/* Projects */}
            <div className="space-y-3 pb-5 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-[13px] font-semibold text-slate-900 cursor-pointer">
                  <input type="checkbox" checked={data.visibility.projects} onChange={() => toggleVisibility('projects')} className="accent-[#0e4194]" />
                  Projects ({data.projects.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      visibility: { ...data.visibility, projects: true },
                      projects: [...data.projects, { id: `proj-${Date.now()}`, name: '', role: '', date: '2026', url: '', description: '' }],
                    })
                  }
                  className="text-[12px] font-medium text-[#0e4194] hover:underline cursor-pointer"
                >
                  + Add project
                </button>
              </div>
              {data.projects.map((p, idx) => (
                <div key={p.id} className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <input
                    className={inputCls}
                    placeholder="Project title"
                    value={p.name}
                    onChange={(e) => onChange({ ...data, projects: data.projects.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)) })}
                  />
                  <div className="flex gap-1.5">
                    <input
                      className={inputCls}
                      placeholder="Year"
                      value={p.date}
                      onChange={(e) => onChange({ ...data, projects: data.projects.map((x, i) => (i === idx ? { ...x, date: e.target.value } : x)) })}
                    />
                    <button
                      type="button"
                      onClick={() => onChange({ ...data, projects: data.projects.filter((_, i) => i !== idx) })}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    className={`${inputCls} col-span-2`}
                    placeholder="Short description"
                    value={p.description}
                    onChange={(e) => onChange({ ...data, projects: data.projects.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)) })}
                  />
                </div>
              ))}
            </div>

            {/* Certifications */}
            <div className="space-y-3 pb-5 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-[13px] font-semibold text-slate-900 cursor-pointer">
                  <input type="checkbox" checked={data.visibility.certifications} onChange={() => toggleVisibility('certifications')} className="accent-[#0e4194]" />
                  Certifications ({data.certifications.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      visibility: { ...data.visibility, certifications: true },
                      certifications: [...data.certifications, { id: `cert-${Date.now()}`, name: '', issuer: '', date: '2025-01', credentialId: '' }],
                    })
                  }
                  className="text-[12px] font-medium text-[#0e4194] hover:underline cursor-pointer"
                >
                  + Add certification
                </button>
              </div>
              {data.certifications.map((c, idx) => (
                <div key={c.id} className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <input
                    className={`${inputCls} col-span-2`}
                    placeholder="Certification name"
                    value={c.name}
                    onChange={(e) => onChange({ ...data, certifications: data.certifications.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)) })}
                  />
                  <input
                    className={inputCls}
                    placeholder="Issuer"
                    value={c.issuer}
                    onChange={(e) => onChange({ ...data, certifications: data.certifications.map((x, i) => (i === idx ? { ...x, issuer: e.target.value } : x)) })}
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="month"
                      className={inputCls}
                      value={c.date}
                      onChange={(e) => onChange({ ...data, certifications: data.certifications.map((x, i) => (i === idx ? { ...x, date: e.target.value } : x)) })}
                    />
                    <button
                      type="button"
                      onClick={() => onChange({ ...data, certifications: data.certifications.filter((_, i) => i !== idx) })}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Awards */}
            <div className="space-y-3 pb-5 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-[13px] font-semibold text-slate-900 cursor-pointer">
                  <input type="checkbox" checked={data.visibility.awards} onChange={() => toggleVisibility('awards')} className="accent-[#0e4194]" />
                  Honours &amp; awards ({data.awards.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      visibility: { ...data.visibility, awards: true },
                      awards: [...data.awards, { id: `aw-${Date.now()}`, title: '', issuer: '', date: '2026', description: '' }],
                    })
                  }
                  className="text-[12px] font-medium text-[#0e4194] hover:underline cursor-pointer"
                >
                  + Add award
                </button>
              </div>
              {data.awards.map((a, idx) => (
                <div key={a.id} className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                  <input
                    className={inputCls}
                    placeholder="Award title"
                    value={a.title}
                    onChange={(e) => onChange({ ...data, awards: data.awards.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)) })}
                  />
                  <div className="flex gap-1.5">
                    <input
                      className={inputCls}
                      placeholder="Issuer"
                      value={a.issuer}
                      onChange={(e) => onChange({ ...data, awards: data.awards.map((x, i) => (i === idx ? { ...x, issuer: e.target.value } : x)) })}
                    />
                    <button
                      type="button"
                      onClick={() => onChange({ ...data, awards: data.awards.filter((_, i) => i !== idx) })}
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Volunteering & References toggles */}
            <div className="space-y-2">
              <label className="flex items-center justify-between text-[13px] text-slate-700 cursor-pointer">
                <span>Show volunteering section ({data.volunteering.length} items)</span>
                <input type="checkbox" checked={data.visibility.volunteering} onChange={() => toggleVisibility('volunteering')} className="accent-[#0e4194]" />
              </label>
              <label className="flex items-center justify-between text-[13px] text-slate-700 cursor-pointer">
                <span>Show references section ({data.references.length} items)</span>
                <input type="checkbox" checked={data.visibility.references} onChange={() => toggleVisibility('references')} className="accent-[#0e4194]" />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-[16px] font-semibold text-slate-900">European norms &amp; footer</h2>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                Configure Europass branding, German/Austrian signature blocks, and Polish/Italian GDPR clauses.
              </p>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between gap-3 py-3 border-b border-slate-100 cursor-pointer">
                <div>
                  <p className="text-[13px] font-medium text-slate-900">Show Europass emblem mark</p>
                  <p className="text-[12px] text-slate-500">Displays the 12-star circle emblem on the Europass template header.</p>
                </div>
                <input
                  type="checkbox"
                  checked={data.showEuropassMark}
                  onChange={(e) => onChange({ ...data, showEuropassMark: e.target.checked })}
                  className="accent-[#0e4194] w-4 h-4 shrink-0"
                />
              </label>

              <div className="py-3 border-b border-slate-100 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="text-[13px] font-medium text-slate-900">Location, date &amp; signature line</p>
                    <p className="text-[12px] text-slate-500">Recommended for Germany (Lebenslauf), Austria, and formal EU applications.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.visibility.signature}
                    onChange={() => toggleVisibility('signature')}
                    className="accent-[#0e4194] w-4 h-4 shrink-0"
                  />
                </label>
                {data.visibility.signature && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className={labelCls}>City</label>
                      <input
                        className={inputCls}
                        value={data.signatureCity}
                        onChange={(e) => onChange({ ...data, signatureCity: e.target.value })}
                        placeholder="Vienna"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Date</label>
                      <input
                        type="date"
                        className={inputCls}
                        value={data.signatureDate}
                        onChange={(e) => onChange({ ...data, signatureDate: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="py-3 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="text-[13px] font-medium text-slate-900">GDPR / RODO data-processing consent</p>
                    <p className="text-[12px] text-slate-500">Required for job applications in Poland and Italy.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={data.visibility.gdprConsent}
                    onChange={() => toggleVisibility('gdprConsent')}
                    className="accent-[#0e4194] w-4 h-4 shrink-0"
                  />
                </label>
                {data.visibility.gdprConsent && (
                  <div className="space-y-2">
                    <textarea
                      rows={4}
                      className={inputCls}
                      value={data.gdprClause}
                      onChange={(e) => onChange({ ...data, gdprClause: e.target.value })}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...data,
                            gdprClause:
                              'I hereby authorise the processing of my personal data included in this CV for recruitment purposes pursuant to Regulation (EU) 2016/679 (GDPR).',
                          })
                        }
                        className="text-[11.5px] text-[#0e4194] hover:underline cursor-pointer"
                      >
                        Standard EU clause
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...data,
                            gdprClause:
                              'I agree to the processing of personal data provided in this document for realising the recruitment process pursuant to the Personal Data Protection Act of 10 May 2018 and Regulation (EU) 2016/679 (GDPR).',
                          })
                        }
                        className="text-[11.5px] text-[#0e4194] hover:underline cursor-pointer"
                      >
                        Poland (RODO) clause
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...data,
                            gdprClause:
                              'I authorise the processing of my personal data pursuant to Regulation (EU) 2016/679 (GDPR) and Legislative Decree 196/2003 for recruitment purposes.',
                          })
                        }
                        className="text-[11.5px] text-[#0e4194] hover:underline cursor-pointer"
                      >
                        Italy (D.Lgs. 196) clause
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
