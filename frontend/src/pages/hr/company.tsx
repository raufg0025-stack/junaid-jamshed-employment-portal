import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { hrAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function CompanyProfile() {
  const [form, setForm] = useState({
    company_name: '', company_description: '', industry: '',
    company_size: '', website: '', location: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await hrAPI.getCompany();
        const c = res.data.company;
        if (c) {
          setForm({
            company_name: c.company_name || '',
            company_description: c.company_description || '',
            industry: c.industry || '',
            company_size: c.company_size || '',
            website: c.website || '',
            location: c.location || '',
          });
        }
      } catch { toast.error('Failed to load company'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await hrAPI.updateCompany(form);
      toast.success('Company profile updated!');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">Company Profile</h1>
          </div>
        </div>
        <div className="page-container max-w-2xl mx-auto">
          <div className="card space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input className="input-field" value={form.company_name} onChange={(e) => setForm({...form, company_name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea className="input-field" rows={4} value={form.company_description} onChange={(e) => setForm({...form, company_description: e.target.value})} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                <input className="input-field" value={form.industry} onChange={(e) => setForm({...form, industry: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Size</label>
                <select className="input-field" value={form.company_size} onChange={(e) => setForm({...form, company_size: e.target.value})}>
                  <option value="">Select size</option>
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-1000">201-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input className="input-field" value={form.website} onChange={(e) => setForm({...form, website: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input className="input-field" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} />
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
