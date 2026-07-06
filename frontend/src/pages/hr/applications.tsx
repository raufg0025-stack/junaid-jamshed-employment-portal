import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { hrAPI } from '../../utils/api';
import { formatRelativeTime, getStatusLabel, getStatusColor, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function HRApplications() {
  const router = useRouter();
  const { jobId } = router.query;
  const [applications, setApplications] = useState<any[]>([]);
  const [rankedCandidates, setRankedCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [statusUpdate, setStatusUpdate] = useState<any>({});
  const [showRanking, setShowRanking] = useState(false);

  useEffect(() => {
    if (jobId) fetchApplications();
  }, [jobId, filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filter !== 'all') params.status = filter;
      const res = await hrAPI.getJobApplications(jobId as string, params);
      setApplications(res.data.data || []);
    } catch { toast.error('Failed to load applications'); }
    finally { setLoading(false); }
  };

  const fetchRanking = async () => {
    try {
      const res = await hrAPI.getAIRankedCandidates(jobId as string);
      setRankedCandidates(res.data.candidates || []);
      setShowRanking(true);
    } catch { toast.error('Failed to load AI rankings'); }
  };

  const updateStatus = async (appId: string) => {
    const data = statusUpdate[appId];
    if (!data?.status) return;
    try {
      await hrAPI.updateApplicationStatus(appId, data);
      toast.success('Status updated');
      setSelectedApp(null);
      setStatusUpdate({});
      fetchApplications();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Applications</h1>
                <p className="text-primary-100 mt-1">Review and manage applications</p>
              </div>
              <button onClick={fetchRanking} className="bg-white text-primary-700 font-medium py-2.5 px-6 rounded-lg hover:bg-primary-50">
                AI Ranking
              </button>
            </div>
          </div>
        </div>

        <div className="page-container">
          {showRanking && rankedCandidates.length > 0 && (
            <div className="card mb-6 border-primary-200 bg-primary-50">
              <div className="flex justify-between items-center mb-4">
                <h2 className="card-title mb-0">AI Candidate Rankings</h2>
                <button onClick={() => setShowRanking(false)} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
              </div>
              <div className="space-y-2">
                {rankedCandidates.map((c: any, i: number) => (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-primary-100">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        i === 0 ? 'bg-yellow-400 text-yellow-900' : i === 1 ? 'bg-gray-300 text-gray-700' : i === 2 ? 'bg-orange-300 text-orange-800' : 'bg-gray-100 text-gray-600'
                      }`}>{i + 1}</span>
                      <div>
                        <p className="font-medium text-gray-900">{c.first_name} {c.last_name}</p>
                        <p className="text-xs text-gray-500">{c.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary-600">{Math.round(c.ai_ranking_score || c.ai_match_score || 0)}%</p>
                      <p className="text-xs text-gray-500">Score</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['all', 'applied', 'under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'].map((s) => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                  filter === s ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border hover:bg-gray-50'
                }`}
              >{s === 'all' ? 'All' : getStatusLabel(s)}</button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
          ) : applications.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl"><p className="text-gray-500 text-lg">No applications found</p></div>
          ) : (
            <div className="space-y-4">
              {applications.map((app: any) => (
                <div key={app.id} className="card">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                          {app.first_name?.[0]}{app.last_name?.[0]}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{app.first_name} {app.last_name}</h3>
                          <p className="text-sm text-gray-500">{app.email} &bull; {app.experience_years || 0} years exp.</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                        <span className="badge-info">{app.ai_match_score || 0}% AI Match</span>
                        {app.ats_score && <span className="badge-neutral">ATS: {app.ats_score}</span>}
                      </div>
                      {app.skills?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {app.skills.slice(0, 8).map((s: string) => (
                            <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className="text-xs text-gray-400">{formatRelativeTime(app.applied_at)}</p>
                      <button onClick={() => setSelectedApp(selectedApp?.id === app.id ? null : app)} className="btn-outline text-sm">
                        {selectedApp?.id === app.id ? 'Close' : 'Review'}
                      </button>
                    </div>
                  </div>

                  {selectedApp?.id === app.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="grid sm:grid-cols-2 gap-4 mb-4">
                        {app.ai_match_score != null && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase">AI Match Score</p>
                            <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                              <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${app.ai_match_score}%` }}></div>
                            </div>
                            <p className="text-sm font-medium mt-1">{app.ai_match_score}%</p>
                          </div>
                        )}
                        {app.skill_match_percentage != null && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase">Skills Match</p>
                            <p className="text-sm font-medium">{app.skill_match_percentage}%</p>
                          </div>
                        )}
                      </div>

                      <div className="border-t pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Update Status</p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <select
                            value={statusUpdate[app.id]?.status || app.status}
                            onChange={(e) => setStatusUpdate({ ...statusUpdate, [app.id]: { ...statusUpdate[app.id], status: e.target.value } })}
                            className="input-field sm:w-48"
                          >
                            <option value="applied">Applied</option>
                            <option value="under_review">Under Review</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="interview_scheduled">Interview Scheduled</option>
                            <option value="selected">Selected</option>
                            <option value="rejected">Rejected</option>
                          </select>

                          {(statusUpdate[app.id]?.status || app.status) === 'interview_scheduled' && (
                            <input
                              type="datetime-local"
                              value={statusUpdate[app.id]?.interview_date || ''}
                              onChange={(e) => setStatusUpdate({ ...statusUpdate, [app.id]: { ...statusUpdate[app.id], interview_date: e.target.value } })}
                              className="input-field sm:w-48"
                              placeholder="Interview date"
                            />
                          )}

                          {(statusUpdate[app.id]?.status || app.status) === 'rejected' && (
                            <input
                              value={statusUpdate[app.id]?.rejection_reason || ''}
                              onChange={(e) => setStatusUpdate({ ...statusUpdate, [app.id]: { ...statusUpdate[app.id], rejection_reason: e.target.value } })}
                              className="input-field sm:w-48"
                              placeholder="Rejection reason"
                            />
                          )}

                          <button onClick={() => updateStatus(app.id)} className="btn-primary text-sm">
                            Update
                          </button>
                        </div>
                      </div>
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
