import React from 'react';
import { X, MapPin, Briefcase, DollarSign, Calendar, Globe, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function JobDetailModal({ job, onClose }) {
  if (!job) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{job.job_title}</h2>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mt-1">
              {job.company_name}
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{job.location || 'Not specified'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>{job.job_type}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <DollarSign className="w-4 h-4 text-slate-400" />
              <span>{job.salary || 'Not disclosed'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Applied: {job.application_date}</span>
            </div>
            {job.interview_date && (
              <div className="col-span-2 flex items-center gap-2 text-violet-600 dark:text-violet-400 font-medium">
                <Clock className="w-4 h-4" />
                <span>Interview: {new Date(job.interview_date).toLocaleString()}</span>
              </div>
            )}
            {job.company_website && (
              <div className="col-span-2 flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400" />
                <a
                  href={job.company_website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline truncate"
                >
                  {job.company_website}
                </a>
              </div>
            )}
          </div>

          {job.job_description && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Job Description
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg">
                {job.job_description}
              </p>
            </div>
          )}

          {job.notes && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Notes
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed bg-amber-50/60 dark:bg-amber-500/10 p-3.5 rounded-lg border border-amber-200/60 dark:border-amber-500/20">
                {job.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
