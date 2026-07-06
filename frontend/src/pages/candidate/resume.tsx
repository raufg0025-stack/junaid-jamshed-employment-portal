import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { candidateAPI, aiAPI } from '../../utils/api';
import { formatFileSize, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ResumePage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [atsInsights, setAtsInsights] = useState<any[]>([]);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [res, ats] = await Promise.all([
          candidateAPI.getResumes(),
          aiAPI.getATSInsights().catch(() => ({ data: { resumes: [] } })),
        ]);
        setResumes(res.data.resumes || []);
        setAtsInsights(ats.data.resumes || []);
      } catch { toast.error('Failed to load data'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleUpload = useCallback(async (file: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      await candidateAPI.uploadResume(formData);
      toast.success('Resume uploaded!');
      const res = await candidateAPI.getResumes();
      setResumes(res.data.resumes || []);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Upload failed');
    } finally { setUploading(false); }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }, [handleUpload]);

  const setPrimary = async (id: string) => {
    try {
      await candidateAPI.setPrimaryResume(id);
      toast.success('Primary resume updated');
      const res = await candidateAPI.getResumes();
      setResumes(res.data.resumes || []);
    } catch { toast.error('Failed to update'); }
  };

  return (
    <ProtectedRoute allowedRoles={['candidate']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">Resume Management</h1>
            <p className="text-primary-100 mt-1">Upload and manage your resumes</p>
          </div>
        </div>

        <div className="page-container max-w-3xl mx-auto">
          <div className="card mb-6">
            <h2 className="card-title">Upload Resume</h2>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-10 text-center transition-all ${
                dragOver ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'
              }`}
            >
              <svg className="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-gray-600 mb-2">Drag and drop your resume here, or click to browse</p>
              <p className="text-xs text-gray-400 mb-4">Supports PDF, DOCX (Max 10MB)</p>
              <label className="btn-primary cursor-pointer inline-block">
                Browse Files
                <input type="file" accept=".pdf,.docx,.doc,.txt" hidden onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
              </label>
              {uploading && <p className="text-sm text-primary-600 mt-2">Uploading...</p>}
            </div>
          </div>

          {resumes.length > 0 && (
            <div className="card mb-6">
              <h2 className="card-title">Your Resumes</h2>
              <div className="space-y-3">
                {resumes.map((r) => (
                  <div key={r.id} className={`p-4 rounded-lg border ${r.is_primary ? 'border-primary-300 bg-primary-50' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{r.original_filename}</p>
                        <div className="flex gap-3 text-sm text-gray-500 mt-1">
                          <span>{r.file_type?.toUpperCase()}</span>
                          <span>{formatFileSize(r.file_size)}</span>
                          <span>ATS Score: <strong>{r.ats_score || 'N/A'}</strong></span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!r.is_primary && (
                          <button onClick={() => setPrimary(r.id)} className="btn-outline text-xs py-1.5 px-3">
                            Set Primary
                          </button>
                        )}
                        {r.is_primary && <span className="badge-success">Primary</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {atsInsights.length > 0 && (
            <div className="card">
              <h2 className="card-title">ATS Insights</h2>
              <div className="space-y-3">
                {atsInsights.map((r: any) => (
                  <div key={r.id} className="p-4 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{r.original_filename}</p>
                    <p className="text-sm text-gray-500">ATS Score: {r.ats_score}/100</p>
                    {r.extracted_skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {r.extracted_skills.map((s: string) => <span key={s} className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">{s}</span>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
