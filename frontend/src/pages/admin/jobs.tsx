import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { jobsAPI } from '../../utils/api';
import { formatRelativeTime, getStatusColor, getStatusLabel } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminJobs() {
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

  const deleteJob = async (id: string) => {
    if (!confirm('Archive this job?')) return;
    try {
      await jobsAPI.delete(id);
      toast.success('Job archived');
      setJobs(jobs.filter(j => j.id !== id));
    } catch { toast.error('Failed to archive job'); }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">Manage Jobs</h1>
          </div>
        </div>
        <div className="page-container">
          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
          ) : (
            <div className="space-y-3">
              {jobs.map((job) => (
                <div key={job.id} className="card flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{job.title}</h3>
                      <span className={`badge ${getStatusColor(job.status)}`}>{getStatusLabel(job.status)}</span>
                    </div>
                    <p className="text-sm text-gray-500">{job.company_name || 'N/A'} &bull; {job.location} &bull; {formatRelativeTime(job.created_at)}</p>
                  </div>
                  <button onClick={() => deleteJob(job.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Archive</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
