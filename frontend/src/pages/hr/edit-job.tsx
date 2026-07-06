import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { jobsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function EditJob() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({
    title: '', description: '', requirements: '', responsibilities: '',
    required_skills: '', preferred_skills: '', education_required: '',
    experience_required: '', job_type: 'full-time', location: '',
    salary_min: '', salary_max: '', category: '', vacancies: 1, status: 'active',
  });

  useEffect(() => {
    if (id) fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await jobsAPI.getById(id as string);
      const j = res.data.job;
      setForm({
        title: j.title || '',
        description: j.description || '',
        requirements: (j.requirements || []).join('\n'),
        responsibilities: (j.responsibilities || []).join('\n'),
        required_skills: (j.required_skills || []).join(', '),
        preferred_skills: (j.preferred_skills || []).join(', '),
        education_required: j.education_required || '',
        experience_required: j.experience_required || '',
        job_type: j.job_type || 'full-time',
        location: j.location || '',
        salary_min: j.salary_min || '',
        salary_max: j.salary_max || '',
        category: j.category || '',
        vacancies: j.vacancies || 1,
        status: j.status || 'active',
      });
    } catch { toast.error('Failed to load job'); }
    finally { setLoading(false); }
  };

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
      data.vacancies = parseInt(form.vacancies) || 1;
      await jobsAPI.update(id as string, data);
      toast.success('Job updated!');
      router.push('/hr/jobs');
    } catch { toast.error('Failed to update job'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <ProtectedRoute allowedRoles={['hr']}><Layout>
      <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
    </Layout></ProtectedRoute>
  );

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">Edit Job</h1>
          </div>
        </div>
        <div className="page-container max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="card space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                <input required className="input-field" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea required className="input-field" rows={5} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input className="input-field" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select className="input-field" value={form.status} onChange={(e) => setForm({...form, status: e.target.value})}>
                  <option value="active">Active</option>
                  <option value="closed">Closed</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </form>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
