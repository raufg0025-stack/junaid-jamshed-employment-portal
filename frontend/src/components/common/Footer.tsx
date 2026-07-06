import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">JJ</span>
              </div>
              <span className="text-lg font-bold text-gray-900">Junaid Jamshed Careers</span>
            </div>
            <p className="text-sm text-gray-600">
              AI-Powered Employment Portal connecting talent with opportunities.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">For Candidates</h3>
            <ul className="space-y-2">
              <li><Link href="/jobs" className="text-sm text-gray-600 hover:text-primary-600">Browse Jobs</Link></li>
              <li><Link href="/register" className="text-sm text-gray-600 hover:text-primary-600">Create Account</Link></li>
              <li><Link href="/candidate/dashboard" className="text-sm text-gray-600 hover:text-primary-600">Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">For HR</h3>
            <ul className="space-y-2">
              <li><Link href="/register" className="text-sm text-gray-600 hover:text-primary-600">Post a Job</Link></li>
              <li><Link href="/hr/dashboard" className="text-sm text-gray-600 hover:text-primary-600">HR Dashboard</Link></li>
              <li><Link href="/login" className="text-sm text-gray-600 hover:text-primary-600">Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Legal</h3>
            <ul className="space-y-2">
              <li><span className="text-sm text-gray-600">Privacy Policy</span></li>
              <li><span className="text-sm text-gray-600">Terms of Service</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500">
            &copy; {new Date().getFullYear()} Junaid Jamshed Employment Portal. This is a conceptual academic project.
          </p>
        </div>
      </div>
    </footer>
  );
}
