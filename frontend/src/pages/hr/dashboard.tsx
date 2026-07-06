import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { hrAPI } from '../../utils/api';
import { formatRelativeTime, getStatusLabel, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function HRDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await hrAPI.getDashboard();
        setData(res.data);
      } catch { toast.error('Failed to load dashboard'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['hr']}>
        <Layout>
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const stats = data?.statistics;

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold">HR Dashboard</h1>
                <p className="text-primary-100 mt-1">
                  {data?.company?.company_name || 'Manage your recruitment'}
                </p>
              </div>
              <Link href="/hr/post-job" className="bg-white text-primary-700 font-medium py-2.5 px-6 rounded-lg hover:bg-primary-50">
                Post a Job
              </Link>
            </div>
          </div>
        </div>

        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard label="Active Jobs" value={stats?.total_jobs || 0} color="blue" />
            <StatsCard label="Total Applications" value={stats?.total_applications || 0} color="indigo" />
            <StatsCard label="Shortlisted" value={stats?.shortlisted_candidates || 0} color="green" />
            <StatsCard label="Upcoming Interviews" value={stats?.upcoming_interviews || 0} color="purple" />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="card-title mb-0">Active Jobs</h2>
                  <Link href="/hr/jobs" className="text-sm text-primary-600 hover:underline">Manage Jobs</Link>
                </div>
                {data?.activeJobs?.length > 0 ? (
                  <div className="space-y-3">
                    {data.activeJobs.map((job: any) => (
                      <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{job.title}</p>
                          <p className="text-sm text-gray-500">{job.total_applicants || 0} applicants &bull; {job.new_applicants || 0} new</p>
                        </div>
                        <Link href={`/hr/applications?jobId=${job.id}`} className="text-sm text-primary-600 hover:underline">
                          View Applications
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No active jobs</p>
                    <Link href="/hr/post-job" className="text-primary-600 font-medium text-sm mt-2 inline-block">Post your first job</Link>
                  </div>
                )}
              </div>

              <div className="card">
                <h2 className="card-title">Recent Applications</h2>
                {data?.recentApplications?.length > 0 ? (
                  <div className="space-y-3">
                    {data.recentApplications.slice(0, 5).map((app: any) => (
                      <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{app.first_name} {app.last_name}</p>
                          <p className="text-sm text-gray-500">{app.job_title} &bull; {formatRelativeTime(app.applied_at)}</p>
                        </div>
                        <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No recent applications</p>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="card">
                <h2 className="card-title">Quick Actions</h2>
                <div className="space-y-3">
                  <Link href="/hr/post-job" className="block w-full text-center btn-primary">Post New Job</Link>
                  <Link href="/hr/jobs" className="block w-full text-center btn-secondary">Manage Jobs</Link>
                  <Link href="/hr/company" className="block w-full text-center btn-secondary">Company Profile</Link>
                </div>
              </div>

              <div className="card">
                <h2 className="card-title">AI Recruitment</h2>
                <p className="text-sm text-gray-600 mb-3">Use AI to rank and screen candidates</p>
                {data?.activeJobs?.length > 0 && (
                  <Link href={`/hr/applications?jobId=${data.activeJobs[0].id}`} className="text-sm text-primary-600 hover:underline">
                    View AI Rankings &rarr;
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}

function StatsCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
  };
  return (
    <div className={`rounded-xl border p-5 ${colors[color] || colors.blue}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}
