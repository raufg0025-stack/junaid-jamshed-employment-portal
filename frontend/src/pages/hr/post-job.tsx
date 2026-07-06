import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { jobsAPI, hrAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function PostJob() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', requirements: '', responsibilities: '',
    required_skills: '', preferred_skills: '', education_required: '',
    experience_required: '', job_type: 'full-time', location: '',
    salary_min: '', salary_max: '', category: '', department: '',
    vacancies: 1, application_deadline: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data: any = { ...form };
      data.requirements = form.requirements.split('\n').filter(Boolean);
      data.responsibilities = form.responsibilities.split('\n').filter(Boolean);
      data.required_skills = form.required_skills.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.preferred_skills = form.preferred_skills.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.salary_min = form.salary_min ? parseInt(form.salary_min) : null;
      data.salary_max = form.salary_max ? parseInt(form.salary_max) : null;
      data.vacancies = parseInt(form.vacancies as any) || 1;

      // Get company ID
      const companyRes = await hrAPI.getCompany();
      if (companyRes.data.company) {
        data.company_id = companyRes.data.company.id;
      }

      await jobsAPI.create(data);
      toast.success('Job posted successfully!');
      router.push('/hr/jobs');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to post job');
    } finally { setSaving(false); }
  };

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">Post a New Job</h1>
            <p className="text-primary-100 mt-1">Create a new job posting</p>
          </div>
        </div>

        <div className="page-container max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="card space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                <input required className="input-field" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g., Senior Retail Associate" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Description *</label>
                <textarea required className="input-field" rows={5} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Describe the role..." />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Requirements (one per line)</label>
                <textarea className="input-field" rows={3} value={form.requirements} onChange={(e) => setForm({...form, requirements: e.target.value})} placeholder="Bachelor's degree in relevant field..." />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsibilities (one per line)</label>
                <textarea className="input-field" rows={3} value={form.responsibilities} onChange={(e) => setForm({...form, responsibilities: e.target.value})} placeholder="Manage daily operations..." />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Required Skills (comma separated)</label>
                <input className="input-field" value={form.required_skills} onChange={(e) => setForm({...form, required_skills: e.target.value})} placeholder="customer service, inventory management, sales" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Skills (comma separated)</label>
                <input className="input-field" value={form.preferred_skills} onChange={(e) => setForm({...form, preferred_skills: e.target.value})} placeholder="retail management, POS systems" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type *</label>
                <select required className="input-field" value={form.job_type} onChange={(e) => setForm({...form, job_type: e.target.value})}>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="remote">Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select className="input-field" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
                  <option value="">Select category</option>
                  <option value="Retail">Retail</option>
                  <option value="Technology">Technology</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Finance">Finance</option>
                  <option value="HR">Human Resources</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input className="input-field" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} placeholder="Karachi, Lahore, etc." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input className="input-field" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} placeholder="e.g., Sales" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Education Required</label>
                <input className="input-field" value={form.education_required} onChange={(e) => setForm({...form, education_required: e.target.value})} placeholder="Bachelor's degree" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience Required</label>
                <input className="input-field" value={form.experience_required} onChange={(e) => setForm({...form, experience_required: e.target.value})} placeholder="2-3 years" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Salary (PKR)</label>
                <input type="number" className="input-field" value={form.salary_min} onChange={(e) => setForm({...form, salary_min: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Salary (PKR)</label>
                <input type="number" className="input-field" value={form.salary_max} onChange={(e) => setForm({...form, salary_max: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vacancies</label>
                <input type="number" min={1} className="input-field" value={form.vacancies} onChange={(e) => setForm({...form, vacancies: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Application Deadline</label>
                <input type="date" className="input-field" value={form.application_deadline} onChange={(e) => setForm({...form, application_deadline: e.target.value})} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Posting...' : 'Post Job'}
              </button>
            </div>
          </form>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
