import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { adminAPI } from '../../utils/api';
import { formatDate, getStatusLabel } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getDashboard();
        setData(res.data);
      } catch { toast.error('Failed to load dashboard'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return (
    <ProtectedRoute allowedRoles={['admin']}><Layout>
      <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
    </Layout></ProtectedRoute>
  );

  const stats = data?.statistics;

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-primary-100 mt-1">System overview and management</p>
          </div>
        </div>

        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
            {[
              { label: 'Total Users', value: stats?.total_users || 0, color: 'bg-blue-50 text-blue-700' },
              { label: 'Candidates', value: stats?.total_candidates || 0, color: 'bg-green-50 text-green-700' },
              { label: 'HR Accounts', value: stats?.total_hr || 0, color: 'bg-purple-50 text-purple-700' },
              { label: 'Total Jobs', value: stats?.total_jobs || 0, color: 'bg-yellow-50 text-yellow-700' },
              { label: 'Applications', value: stats?.total_applications || 0, color: 'bg-indigo-50 text-indigo-700' },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
                <p className="text-xs font-medium opacity-80">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="card">
              <h2 className="card-title">Recent Users</h2>
              <div className="space-y-2">
                {data?.recentUsers?.rows?.slice(0, 5).map((u: any) => (
                  <div key={u.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <p className="text-sm font-medium">{u.first_name} {u.last_name}</p>
                      <p className="text-xs text-gray-500">{u.email} &bull; {u.role}</p>
                    </div>
                    <span className="text-xs text-gray-400">{formatDate(u.created_at)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h2 className="card-title">Recent Jobs</h2>
              <div className="space-y-2">
                {data?.recentJobs?.rows?.slice(0, 5).map((j: any) => (
                  <div key={j.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <p className="text-sm font-medium">{j.title}</p>
                      <p className="text-xs text-gray-500">{j.applicants || 0} applicants</p>
                    </div>
                    <span className="text-xs text-gray-400">{formatDate(j.created_at)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mt-8">
            <div className="card">
              <h2 className="card-title">Applications by Status</h2>
              <div className="space-y-2">
                {data?.applicationsByStatus?.map((a: any) => (
                  <div key={a.status} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">{getStatusLabel(a.status)}</span>
                    <span className="text-sm font-bold">{a.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h2 className="card-title">Jobs by Status</h2>
              <div className="space-y-2">
                {data?.jobsByStatus?.map((j: any) => (
                  <div key={j.status} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">{j.status}</span>
                    <span className="text-sm font-bold">{j.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
