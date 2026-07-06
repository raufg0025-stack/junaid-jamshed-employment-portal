import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AISettings() {
  const [aiStats, setAiStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getAIStats();
        setAiStats(res.data.aiStats || []);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <Layout>
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 text-white">
          <div className="page-container">
            <h1 className="text-3xl font-bold">AI Settings</h1>
            <p className="text-primary-100 mt-1">Monitor AI system performance</p>
          </div>
        </div>
        <div className="page-container max-w-3xl mx-auto">
          <div className="card mb-6">
            <h2 className="card-title">AI Configuration</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm font-medium">Ollama Model</span>
                <span className="text-sm text-gray-600">llama3 (default)</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm font-medium">Embedding Model</span>
                <span className="text-sm text-gray-600">nomic-embed-text</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm font-medium">Temperature</span>
                <span className="text-sm text-gray-600">0.3</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm font-medium">Max Tokens</span>
                <span className="text-sm text-gray-600">2048</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">AI Usage Statistics</h2>
            {loading ? (
              <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
            ) : aiStats.length > 0 ? (
              <div className="space-y-3">
                {aiStats.map((s: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <span className="text-sm font-medium">{s.analysis_type}</span>
                    <span className="text-sm text-gray-600">{s.type_count} analyses</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No AI analysis data available yet</p>
            )}
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
