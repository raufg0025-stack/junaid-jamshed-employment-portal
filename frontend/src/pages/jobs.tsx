import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Layout from '../components/common/Layout';
import { jobsAPI } from '../utils/api';
import { formatSalary, formatRelativeTime, jobTypes } from '../utils/helpers';

export default function PublicJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [jobType, setJobType] = useState('');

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
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  return (
    <Layout>
      <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
        <div className="page-container">
          <h1 className="text-4xl font-bold mb-2">Browse Open Positions</h1>
          <p className="text-primary-100 text-lg">Find your next career opportunity at Junaid Jamshed</p>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="page-container">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input className="input-field" placeholder="Search jobs..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchJobs()} />
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field sm:w-44">
              <option value="">All Categories</option>
              <option value="Retail">Retail</option><option value="Technology">Technology</option>
              <option value="Marketing">Marketing</option><option value="Finance">Finance</option>
              <option value="HR">HR</option><option value="Operations">Operations</option>
            </select>
            <select value={jobType} onChange={(e) => setJobType(e.target.value)} className="input-field sm:w-36">
              <option value="">All Types</option>
              {jobTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <button onClick={fetchJobs} className="btn-primary">Search</button>
          </div>
        </div>
      </div>

      <div className="page-container">
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20"><p className="text-gray-500 text-lg">No jobs found</p></div>
        ) : (
          <div className="grid gap-4">
            {jobs.map((job) => (
              <div key={job.id} className="card hover:border-primary-200">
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
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {job.required_skills?.slice(0, 5).map((s: string) => (
                            <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs text-gray-400">{formatRelativeTime(job.created_at)}</span>
                    <Link href="/register" className="btn-primary text-sm">Apply Now</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
