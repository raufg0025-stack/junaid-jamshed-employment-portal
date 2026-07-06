import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { applicationsAPI } from '../../utils/api';
import { formatDate, getStatusLabel, getStatusColor, formatRelativeTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const statuses = ['all', 'applied', 'under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'];

export default function CandidateApplications() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState<any>(null);

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filter !== 'all') params.status = filter;
      const res = await applicationsAPI.getMyApplications(params);
      setApplications(res.data.data || []);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['candidate']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">My Applications</h1>
            <p className="text-primary-100 mt-1">Track your job applications</p>
          </div>
        </div>

        <div className="page-container">
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  filter === s ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'
                }`}
              >
                {s === 'all' ? 'All' : getStatusLabel(s)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl">
              <p className="text-gray-500 text-lg">No applications found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app: any) => (
                <div
                  key={app.id}
                  className="card cursor-pointer hover:border-primary-200"
                  onClick={() => setSelectedApp(selectedApp?.id === app.id ? null : app)}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-gray-900">{app.job_title}</h3>
                        <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{app.company_name} &bull; {app.job_location}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-primary-600">{app.ai_match_score}% Match</p>
                      <p className="text-xs text-gray-400">{formatRelativeTime(app.applied_at)}</p>
                    </div>
                  </div>

                  {selectedApp?.id === app.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="grid sm:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wider">Applied</p>
                          <p className="text-sm font-medium">{formatDate(app.applied_at)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wider">AI Match Score</p>
                          <p className="text-sm font-medium">{app.ai_match_score}%</p>
                        </div>
                        {app.skill_match_percentage != null && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Skills Match</p>
                            <p className="text-sm font-medium">{app.skill_match_percentage}%</p>
                          </div>
                        )}
                        {app.interview_date && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Interview</p>
                            <p className="text-sm font-medium">{formatDate(app.interview_date)}</p>
                          </div>
                        )}
                      </div>

                      {app.status_history && (
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Timeline</p>
                          <div className="space-y-2">
                            {Array.isArray(app.status_history) ? app.status_history.map((sh: any, i: number) => (
                              <div key={i} className="flex items-center gap-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-primary-400"></div>
                                <span className="text-gray-600">{getStatusLabel(sh.new_status)}</span>
                                <span className="text-gray-400 text-xs">{formatRelativeTime(sh.created_at)}</span>
                              </div>
                            )) : (
                              <div className="flex items-center gap-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                                <span className="text-gray-600">{getStatusLabel(app.status)}</span>
                                <span className="text-gray-400 text-xs">{formatRelativeTime(app.applied_at)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {app.status === 'rejected' && app.rejection_reason && (
                        <div className="mt-3 p-3 bg-red-50 rounded-lg">
                          <p className="text-sm text-red-700">{app.rejection_reason}</p>
                        </div>
                      )}

                      {app.interview_link && (
                        <a href={app.interview_link} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm mt-3 inline-block">
                          Join Interview
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
