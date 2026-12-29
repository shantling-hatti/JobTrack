import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase, Send, CalendarClock, Award, XCircle, Clock, ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid,
} from 'recharts';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#06b6d4', '#10b981', '#f43f5e'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then((res) => setData(res))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading dashboard analytics...</div>;
  }

  const s = data?.summary || {};
  const kpis = [
    { label: 'Total Applications', value: s.total || 0, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-400' },
    { label: 'Applied', value: s.applied || 0, icon: Send, color: 'text-blue-600 bg-blue-50 dark:bg-blue-500/15 dark:text-blue-400' },
    { label: 'Interviews', value: s.interview || 0, icon: CalendarClock, color: 'text-violet-600 bg-violet-50 dark:bg-violet-500/15 dark:text-violet-400' },
    { label: 'Offers Received', value: s.offers || 0, icon: Award, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-400' },
    { label: 'Rejected', value: s.rejected || 0, icon: XCircle, color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-400' },
  ];

  const nonZeroBreakdown = (data?.status_breakdown || []).filter((item) => item.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time metrics across your job search pipeline.
          </p>
        </div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors self-start"
        >
          Manage Applications
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
              <div className={`p-2 rounded-lg ${color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-3">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Application Activity
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.monthly_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="month" fontSize={12} stroke="#94a3b8" />
                <YAxis allowDecimals={false} fontSize={12} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="applications" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Status Distribution
          </h2>
          <div className="h-64">
            {nonZeroBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {nonZeroBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Applications & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Applications
            </h2>
            <Link to="/applications" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <th className="pb-2.5 font-medium">Company</th>
                  <th className="pb-2.5 font-medium">Role</th>
                  <th className="pb-2.5 font-medium">Date</th>
                  <th className="pb-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(data?.recent_jobs || []).map((job) => (
                  <tr key={job.id}>
                    <td className="py-3 font-medium text-slate-900 dark:text-white">{job.company_name}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">{job.job_title}</td>
                    <td className="py-3 text-slate-500">{job.application_date}</td>
                    <td className="py-3"><StatusBadge status={job.status} /></td>
                  </tr>
                ))}
                {(data?.recent_jobs || []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No applications yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-500" />
            Upcoming Interviews
          </h2>
          <div className="space-y-3">
            {(data?.upcoming_interviews || []).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.company_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.job_title}</p>
                <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mt-1.5">
                  {new Date(item.interview_date).toLocaleString()}
                </p>
              </div>
            ))}
            {(data?.upcoming_interviews || []).length === 0 && (
              <p className="text-sm text-slate-400 py-6 text-center">
                No upcoming interviews scheduled.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
