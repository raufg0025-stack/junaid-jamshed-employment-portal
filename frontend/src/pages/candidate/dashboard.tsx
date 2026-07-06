import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { candidateAPI, aiAPI } from '../../utils/api';
import { formatRelativeTime, getStatusLabel, getStatusColor, cn, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface DashboardData {
  profile: any;
  statistics: any;
  upcomingInterviews: any[];
  recentApplications: any[];
  resume: any;
}

export default function CandidateDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, recRes] = await Promise.all([
          candidateAPI.getDashboard(),
          aiAPI.getRecommendations().catch(() => ({ data: { recommendations: [] } })),
        ]);
        setData(dashRes.data);
        setRecommendations(recRes.data.recommendations || []);
      } catch (error) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  const stats = data?.statistics;
  const profile = data?.profile;

  return (
    <ProtectedRoute allowedRoles={['candidate']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold">Candidate Dashboard</h1>
                <p className="text-primary-100 mt-1">Track your applications and discover opportunities</p>
              </div>
              <Link href="/candidate/jobs" className="bg-white text-primary-700 font-medium py-2.5 px-6 rounded-lg hover:bg-primary-50 transition-colors">
                Browse Jobs
              </Link>
            </div>
          </div>
        </div>

        <div className="page-container">
          {profile && profile.profile_completion < 100 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-8 flex items-center justify-between">
              <div>
                <p className="text-yellow-800 font-medium">Complete Your Profile</p>
                <p className="text-yellow-600 text-sm">Profile is {profile.profile_completion}% complete</p>
              </div>
              <Link href="/candidate/profile" className="text-yellow-700 font-medium text-sm hover:underline">
                Complete Now
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard label="Applied Jobs" value={stats?.total || 0} color="blue" />
            <StatsCard label="Under Review" value={stats?.under_review || 0} color="yellow" />
            <StatsCard label="Interviews" value={stats?.interview_scheduled || 0} color="purple" />
            <StatsCard label="Resume Score" value={data?.resume?.ats_score || 0} color="green" suffix="/100" />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="card">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="card-title mb-0">Recent Applications</h2>
                  <Link href="/candidate/applications" className="text-sm text-primary-600 hover:underline">View All</Link>
                </div>
                {data?.recentApplications?.length > 0 ? (
                  <div className="space-y-3">
                    {data.recentApplications.map((app: any) => (
                      <div key={app.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{app.job_title}</p>
                          <p className="text-sm text-gray-500">{app.company_name} &bull; {formatRelativeTime(app.applied_at)}</p>
                        </div>
                        <span className={`badge ${getStatusColor(app.status)}`}>{getStatusLabel(app.status)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No applications yet</p>
                    <Link href="/candidate/jobs" className="text-primary-600 font-medium text-sm mt-2 inline-block">Browse Jobs</Link>
                  </div>
                )}
              </div>

              {recommendations.length > 0 && (
                <div className="card">
                  <h2 className="card-title">AI Recommended Jobs</h2>
                  <div className="space-y-3">
                    {recommendations.slice(0, 3).map((rec: any) => (
                      <div key={rec.jobid || rec.job_id} className="flex items-center justify-between p-3 bg-primary-50 rounded-lg border border-primary-100">
                        <div>
                          <p className="font-medium text-gray-900">{rec.title}</p>
                          <p className="text-sm text-gray-500">{rec.company_name}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-primary-600">{rec.match_score || rec.matchScore}% Match</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="card">
                <h2 className="card-title">Upcoming Interviews</h2>
                {data?.upcomingInterviews?.length > 0 ? (
                  <div className="space-y-3">
                    {data.upcomingInterviews.map((interview: any) => (
                      <div key={interview.id} className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                        <p className="font-medium text-gray-900">{interview.job_title}</p>
                        <p className="text-sm text-purple-600">{formatDate(interview.scheduled_at)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No upcoming interviews</p>
                )}
              </div>

              <div className="card">
                <h2 className="card-title">Resume</h2>
                {data?.resume ? (
                  <div>
                    <p className="text-sm font-medium text-gray-900">{data.resume.original_filename}</p>
                    <p className="text-sm text-gray-500">ATS Score: {data.resume.ats_score}/100</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-500 text-sm mb-3">No resume uploaded yet</p>
                    <Link href="/candidate/resume" className="btn-primary text-sm">Upload Resume</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}

function StatsCard({ label, value, color, suffix }: { label: string; value: number; color: string; suffix?: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    green: 'bg-green-50 border-green-200 text-green-700',
  };

  return (
    <div className={`rounded-xl border p-5 ${colors[color] || colors.blue}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}{suffix || ''}</p>
    </div>
  );
}
