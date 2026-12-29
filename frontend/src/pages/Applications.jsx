import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Download, Eye, Pencil, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import JobModal from '../components/JobModal';
import JobDetailModal from '../components/JobDetailModal';

const STATUS_OPTIONS = ['All', 'Applied', 'Assessment', 'Interview', 'Selected', 'Offer Received', 'Rejected'];

export default function Applications() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [titleFilter, setTitleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getJobs({
        search,
        company: companyFilter,
        job_title: titleFilter,
        status: statusFilter,
      });
      setJobs(res.jobs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, companyFilter, titleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadJobs, 250);
    return () => clearTimeout(timer);
  }, [loadJobs]);

  const handleSave = async (formData) => {
    if (editingJob) {
      await api.updateJob(editingJob.id, formData);
    } else {
      await api.createJob(formData);
    }
    await loadJobs();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job application permanently?')) return;
    await api.deleteJob(id);
    await loadJobs();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Job Applications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search, filter, and manage all your job applications.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={api.exportCsvUrl}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </a>
          <button
            onClick={() => {
              setEditingJob(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Quick search..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <input
          type="text"
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          placeholder="Filter by company..."
          className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          value={titleFilter}
          onChange={(e) => setTitleFilter(e.target.value)}
          placeholder="Filter by job title..."
          className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Company & Role</th>
                <th className="px-5 py-3.5 font-semibold">Type & Location</th>
                <th className="px-5 py-3.5 font-semibold">Salary</th>
                <th className="px-5 py-3.5 font-semibold">Applied Date</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Loading applications...
                  </td>
                </tr>
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No job applications match your criteria.
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{job.company_name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{job.job_title}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-700 dark:text-slate-300">{job.job_type}</p>
                      <p className="text-xs text-slate-500">{job.location || '—'}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">{job.salary || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-500">{job.application_date}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={job.status} /></td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setViewingJob(job)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingJob(job);
                            setModalOpen(true);
                          }}
                          title="Edit"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-600"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(job.id)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <JobModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialData={editingJob}
      />

      <JobDetailModal job={viewingJob} onClose={() => setViewingJob(null)} />
    </div>
  );
}
