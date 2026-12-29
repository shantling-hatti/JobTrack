import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM = {
  company_name: '',
  job_title: '',
  location: '',
  job_type: 'Full-time',
  salary: '',
  application_date: new Date().toISOString().split('T')[0],
  interview_date: '',
  status: 'Applied',
  company_website: '',
  job_description: '',
  notes: '',
};

const JOB_TYPES = ['Full-time', 'Internship', 'Part-time'];
const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Offer Received', 'Rejected'];

export default function JobModal({ isOpen, onClose, onSave, initialData }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        ...INITIAL_FORM,
        ...initialData,
        interview_date: initialData.interview_date
          ? initialData.interview_date.replace(' ', 'T').slice(0, 16)
          : '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {initialData ? 'Edit Job Application' : 'Add Job Application'}
          </h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Company Name *
              </label>
              <input name="company_name" required value={form.company_name} onChange={handleChange} className={inputClass} placeholder="e.g. Stripe" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Job Title *
              </label>
              <input name="job_title" required value={form.job_title} onChange={handleChange} className={inputClass} placeholder="e.g. Frontend Engineer" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Location
              </label>
              <input name="location" value={form.location} onChange={handleChange} className={inputClass} placeholder="e.g. Remote / San Francisco" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Job Type
              </label>
              <select name="job_type" value={form.job_type} onChange={handleChange} className={inputClass}>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Salary
              </label>
              <input name="salary" value={form.salary} onChange={handleChange} className={inputClass} placeholder="e.g. $140,000" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Application Status
              </label>
              <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Application Date *
              </label>
              <input type="date" name="application_date" required value={form.application_date} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Interview Date & Time (Optional)
              </label>
              <input type="datetime-local" name="interview_date" value={form.interview_date} onChange={handleChange} className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Company Website
            </label>
            <input type="url" name="company_website" value={form.company_website} onChange={handleChange} className={inputClass} placeholder="https://company.com" />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Job Description
            </label>
            <textarea name="job_description" rows={3} value={form.job_description} onChange={handleChange} className={inputClass} placeholder="Key responsibilities and requirements..." />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Personal Notes
            </label>
            <textarea name="notes" rows={2} value={form.notes} onChange={handleChange} className={inputClass} placeholder="Referral contact, interview prep notes..." />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50">
              {saving ? 'Saving...' : initialData ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
