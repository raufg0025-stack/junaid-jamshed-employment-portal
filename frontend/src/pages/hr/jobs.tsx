import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { jobsAPI } from '../../utils/api';
import { formatRelativeTime, getStatusColor, getStatusLabel } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function HRJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await jobsAPI.getAll({ status: 'all', limit: 100 });
        setJobs(res.data.data || []);
      } catch { toast.error('Failed to load jobs'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const toggleStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'closed' : 'active';
      await jobsAPI.update(id, { status: newStatus });
      toast.success(`Job ${newStatus === 'active' ? 'activated' : 'closed'}`);
      setJobs(jobs.map(j => j.id === id ? { ...j, status: newStatus } : j));
    } catch { toast.error('Failed to update job'); }
  };

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">My Jobs</h1>
                <p className="text-primary-100 mt-1">Manage your job postings</p>
              </div>
              <Link href="/hr/post-job" className="bg-white text-primary-700 font-medium py-2.5 px-6 rounded-lg">+ Post Job</Link>
            </div>
          </div>
        </div>

        <div className="page-container">
          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No jobs posted yet</p>
              <Link href="/hr/post-job" className="btn-primary mt-4 inline-block">Post Your First Job</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="card">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                        <span className={`badge ${getStatusColor(job.status)}`}>{getStatusLabel(job.status)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{job.location} &bull; {job.job_type} &bull; {job.vacancies} vacancy(ies)</p>
                      <p className="text-sm text-gray-400 mt-1">Posted {formatRelativeTime(job.created_at)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/hr/applications?jobId=${job.id}`} className="btn-primary text-sm">
                        Applications ({job.total_applicants || 0})
                      </Link>
                      <Link href={`/hr/edit-job?id=${job.id}`} className="btn-secondary text-sm">Edit</Link>
                      <button onClick={() => toggleStatus(job.id, job.status)} className={`text-sm px-4 py-2 rounded-lg border ${
                        job.status === 'active' ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' : 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100'
                      }`}>
                        {job.status === 'active' ? 'Close' : 'Activate'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
