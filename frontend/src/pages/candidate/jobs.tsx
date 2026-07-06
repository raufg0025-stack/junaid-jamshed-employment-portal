import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { jobsAPI, applicationsAPI } from '../../utils/api';
import { formatSalary, formatRelativeTime, getStatusColor, getStatusLabel, jobTypes } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function CandidateJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [jobType, setJobType] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);

  useEffect(() => {
    fetchJobs();
  }, [category, jobType]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (category) params.category = category;
      if (jobType) params.job_type = jobType;
      if (search) params.search = search;
      const res = await jobsAPI.getAll(params);
      setJobs(res.data.data || []);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!selectedJob) return;
    try {
      await applicationsAPI.apply({ job_id: selectedJob.id });
      toast.success('Application submitted!');
      setShowApplyModal(false);
      setSelectedJob(null);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to apply');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['candidate']}>
      <Layout>
        <div className="bg-white border-b">
          <div className="page-container">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Jobs</h1>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search jobs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchJobs()}
                  className="input-field"
                />
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field sm:w-48">
                <option value="">All Categories</option>
                <option value="Retail">Retail</option>
                <option value="Technology">Technology</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="HR">Human Resources</option>
                <option value="Operations">Operations</option>
              </select>
              <select value={jobType} onChange={(e) => setJobType(e.target.value)} className="input-field sm:w-40">
                <option value="">All Types</option>
                {jobTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <button onClick={fetchJobs} className="btn-primary">Search</button>
            </div>
          </div>
        </div>

        <div className="page-container">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No jobs found</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job) => (
                <div key={job.id} className="card hover:border-primary-200 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-700 font-bold text-lg">{job.company_name?.[0] || 'J'}</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                          <p className="text-sm text-gray-600">{job.company_name || 'Junaid Jamshed'} &bull; {job.location || 'Pakistan'}</p>
                          <div className="flex flex-wrap gap-2 mt-2">
                            <span className="badge-neutral">{job.job_type}</span>
                            {job.category && <span className="badge-info">{job.category}</span>}
                            {job.salary_min && <span className="badge-neutral">{formatSalary(job.salary_min, job.salary_max)}</span>}
                          </div>
                          <p className="text-sm text-gray-500 mt-2 line-clamp-2">{job.description?.substring(0, 200)}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {job.required_skills?.slice(0, 5).map((skill: string) => (
                              <span key={skill} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{skill}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs text-gray-400">{formatRelativeTime(job.created_at)}</span>
                      <button
                        onClick={() => { setSelectedJob(job); setShowApplyModal(true); }}
                        className="btn-primary text-sm whitespace-nowrap"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showApplyModal && selectedJob && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Apply for {selectedJob.title}</h3>
              <p className="text-gray-600 text-sm mb-4">Submit your application for this position. Your primary resume will be used.</p>
              <div className="flex gap-3 justify-end">
                <button onClick={() => { setShowApplyModal(false); setSelectedJob(null); }} className="btn-secondary">Cancel</button>
                <button onClick={handleApply} className="btn-primary">Submit Application</button>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </ProtectedRoute>
  );
}
