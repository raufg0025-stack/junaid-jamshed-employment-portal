import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { authAPI } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function HRProfile() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm: '' });

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (pwForm.new_password !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    try {
      await authAPI.changePassword({ current_password: pwForm.current_password, new_password: pwForm.new_password });
      toast.success('Password changed');
      setPwForm({ current_password: '', new_password: '', confirm: '' });
    } catch { toast.error('Failed to change password'); }
  };

  return (
    <ProtectedRoute allowedRoles={['hr']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container"><h1 className="text-3xl font-bold">My Profile</h1></div>
        </div>
        <div className="page-container max-w-2xl mx-auto">
          <div className="card mb-6">
            <h2 className="card-title">Personal Information</h2>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input className="input-field" value={form.first_name} onChange={(e) => setForm({...form, first_name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input className="input-field" value={form.last_name} onChange={(e) => setForm({...form, last_name: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input className="input-field" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
              </div>
              <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Change Password</h2>
            <div className="space-y-4">
              <input type="password" className="input-field" placeholder="Current password" value={pwForm.current_password}
                onChange={(e) => setPwForm({...pwForm, current_password: e.target.value})} />
              <input type="password" className="input-field" placeholder="New password" value={pwForm.new_password}
                onChange={(e) => setPwForm({...pwForm, new_password: e.target.value})} />
              <input type="password" className="input-field" placeholder="Confirm new password" value={pwForm.confirm}
                onChange={(e) => setPwForm({...pwForm, confirm: e.target.value})} />
              <button onClick={handleChangePassword} className="btn-primary">Change Password</button>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
