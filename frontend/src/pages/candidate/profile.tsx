import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { candidateAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function CandidateProfile() {
  const [form, setForm] = useState<any>({
    headline: '', bio: '', location: '', phone: '', linkedin_url: '',
    portfolio_url: '', skills: '', experience_years: 0, education: '',
    certifications: '', preferred_job_types: '', preferred_locations: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await candidateAPI.getDashboard();
        const p = res.data.profile;
        if (p) {
          setForm({
            headline: p.headline || '',
            bio: p.bio || '',
            location: p.location || '',
            phone: p.phone || '',
            linkedin_url: p.linkedin_url || '',
            portfolio_url: p.portfolio_url || '',
            skills: (p.skills || []).join(', '),
            experience_years: p.experience_years || 0,
            education: (p.education || []).join(', '),
            certifications: (p.certifications || []).join(', '),
            preferred_job_types: (p.preferred_job_types || []).join(', '),
            preferred_locations: (p.preferred_locations || []).join(', '),
          });
        }
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: any = { ...form };
      data.skills = form.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.education = form.education.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.certifications = form.certifications.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.preferred_job_types = form.preferred_job_types.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.preferred_locations = form.preferred_locations.split(',').map((s: string) => s.trim()).filter(Boolean);
      data.experience_years = parseInt(form.experience_years) || 0;
      await candidateAPI.updateProfile(data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['candidate']}>
        <Layout>
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['candidate']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-primary-100 mt-1">Manage your candidate profile</p>
          </div>
        </div>

        <div className="page-container max-w-3xl mx-auto">
          <div className="card space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Professional Headline</label>
                <input className="input-field" value={form.headline} onChange={(e) => setForm({...form, headline: e.target.value})} placeholder="e.g., Senior Software Engineer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input className="input-field" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} placeholder="City, Country" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input className="input-field" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} placeholder="+92 300 1234567" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
                <input type="number" className="input-field" value={form.experience_years} onChange={(e) => setForm({...form, experience_years: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL</label>
                <input className="input-field" value={form.linkedin_url} onChange={(e) => setForm({...form, linkedin_url: e.target.value})} placeholder="https://linkedin.com/in/..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio URL</label>
                <input className="input-field" value={form.portfolio_url} onChange={(e) => setForm({...form, portfolio_url: e.target.value})} placeholder="https://..." />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea className="input-field" rows={3} value={form.bio} onChange={(e) => setForm({...form, bio: e.target.value})} placeholder="Tell us about yourself..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
              <input className="input-field" value={form.skills} onChange={(e) => setForm({...form, skills: e.target.value})} placeholder="JavaScript, React, Node.js, ..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Education (comma separated)</label>
              <input className="input-field" value={form.education} onChange={(e) => setForm({...form, education: e.target.value})} placeholder="BS Computer Science, ..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Certifications (comma separated)</label>
              <input className="input-field" value={form.certifications} onChange={(e) => setForm({...form, certifications: e.target.value})} placeholder="AWS Certified, ..." />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Job Types (comma separated)</label>
                <input className="input-field" value={form.preferred_job_types} onChange={(e) => setForm({...form, preferred_job_types: e.target.value})} placeholder="full-time, remote" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Locations (comma separated)</label>
                <input className="input-field" value={form.preferred_locations} onChange={(e) => setForm({...form, preferred_locations: e.target.value})} placeholder="Karachi, Lahore, Remote" />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
