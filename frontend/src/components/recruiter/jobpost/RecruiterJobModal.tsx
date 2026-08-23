import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type {
  WorkplaceType,
  JobEmploymentType,
  ExperienceLevel,
  JobPostStatus,
} from '../../../api/jobPostApi';

const WORKPLACE_OPTIONS: WorkplaceType[] = ['Remote', 'Hybrid', 'On-site'];
const EMPLOYMENT_OPTIONS: JobEmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
];
const EXPERIENCE_OPTIONS: ExperienceLevel[] = [
  'Entry Level',
  'Mid Level',
  'Senior Level',
  'Lead',
  'Executive',
];
const CURRENCY_OPTIONS = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD'];

interface RecruiterJobModalProps {
  isOpen: boolean;
  isEditing: boolean;
  companyName: string;
  title: string;
  setTitle: (val: string) => void;
  location: string;
  setLocation: (val: string) => void;
  workplaceType: WorkplaceType;
  setWorkplaceType: (val: WorkplaceType) => void;
  employmentType: JobEmploymentType;
  setEmploymentType: (val: JobEmploymentType) => void;
  experienceLevel: ExperienceLevel;
  setExperienceLevel: (val: ExperienceLevel) => void;
  salaryMin: string;
  setSalaryMin: (val: string) => void;
  salaryMax: string;
  setSalaryMax: (val: string) => void;
  salaryCurrency: string;
  setSalaryCurrency: (val: string) => void;
  skills: string[];
  skillInput: string;
  setSkillInput: (val: string) => void;
  onAddSkill: () => void;
  onRemoveSkill: (skill: string) => void;
  openings: number;
  setOpenings: (val: number) => void;
  status: JobPostStatus;
  setStatus: (val: JobPostStatus) => void;
  description: string;
  setDescription: (val: string) => void;
  saving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const RecruiterJobModal: React.FC<RecruiterJobModalProps> = ({
  isOpen,
  isEditing,
  companyName,
  title,
  setTitle,
  location,
  setLocation,
  workplaceType,
  setWorkplaceType,
  employmentType,
  setEmploymentType,
  experienceLevel,
  setExperienceLevel,
  salaryMin,
  setSalaryMin,
  salaryMax,
  setSalaryMax,
  salaryCurrency,
  setSalaryCurrency,
  skills,
  skillInput,
  setSkillInput,
  onAddSkill,
  onRemoveSkill,
  openings,
  setOpenings,
  status,
  setStatus,
  description,
  setDescription,
  saving,
  onClose,
  onSubmit,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-white/[0.12] shadow-2xl animate-card-in overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #0f172a, #030712)',
        }}
      >
        {/* Modal Header */}
        <div className="shrink-0 flex items-center justify-between p-6 sm:px-8 pb-4 border-b border-white/[0.08]">
          <div>
            <h3 className="text-lg font-bold text-white">
              {isEditing ? 'Edit Job Posting' : 'Post a New Job'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Publish a job post for <strong>{companyName || 'your company'}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={onSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Scrollable Form Body with Custom Scrollbar */}
          <div className="flex-1 overflow-y-auto p-6 sm:px-8 py-5 space-y-4 custom-scrollbar">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Job Title <span className="text-purple-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-sm text-white placeholder-slate-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Location <span className="text-purple-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Remote / New York"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Workplace Type
                </label>
                <select
                  value={workplaceType}
                  onChange={(e) => setWorkplaceType(e.target.value as WorkplaceType)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white cursor-pointer"
                >
                  {WORKPLACE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-slate-900 text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Employment Type
                </label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value as JobEmploymentType)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white cursor-pointer"
                >
                  {EMPLOYMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-slate-900 text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white cursor-pointer"
                >
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-slate-900 text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Openings
                </label>
                <input
                  type="number"
                  min={1}
                  value={openings}
                  onChange={(e) => setOpenings(Number(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white"
                />
              </div>
            </div>

            {/* Salary Range */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Min Salary
                </label>
                <input
                  type="number"
                  placeholder="e.g. 80000"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Max Salary
                </label>
                <input
                  type="number"
                  placeholder="e.g. 120000"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Currency
                </label>
                <select
                  value={salaryCurrency}
                  onChange={(e) => setSalaryCurrency(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white cursor-pointer"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c} value={c} className="bg-slate-900 text-white">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Required Skills
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      onAddSkill();
                    }
                  }}
                  placeholder="Type skill and click Add or press Enter"
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white"
                />
                <button
                  type="button"
                  onClick={onAddSkill}
                  className="px-3.5 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 border border-purple-500/40 text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-900/50 border border-white/[0.04]">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-200 border border-purple-500/40 text-xs flex items-center gap-1.5"
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveSkill(s)}
                        className="hover:text-red-400 font-bold"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Job Description <span className="text-purple-400">*</span>
              </label>
              <textarea
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline responsibilities, requirements, qualifications, and benefits..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/60 focus:border-purple-500 focus:outline-none text-xs text-white placeholder-slate-500 leading-relaxed"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Publishing Status
              </label>
              <div className="flex items-center gap-3">
                {(['active', 'draft'] as const).map((st) => (
                  <label
                    key={st}
                    className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="jobStatus"
                      value={st}
                      checked={status === st}
                      onChange={() => setStatus(st)}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="capitalize">
                      {st === 'active'
                        ? 'Active (Open for candidates)'
                        : 'Draft (Save for later)'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Modal Actions (Pinned Footer) */}
          <div className="shrink-0 flex items-center justify-end gap-3 p-4 sm:px-8 border-t border-white/[0.08] bg-slate-900/60 backdrop-blur-md">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all shadow-lg shadow-purple-600/30 disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? 'Saving Post...'
                : isEditing
                ? 'Save Changes'
                : 'Publish Job Post'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default RecruiterJobModal;

