import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { getInitials } from '../../utils/helpers';
import { useRouter } from 'next/router';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">JJ</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">
                Junaid Jamshed
              </span>
              <span className="text-sm text-primary-600 font-medium">Careers</span>
            </Link>
          </div>

          <div className="hidden md:flex md:items-center md:space-x-4">
            {!isAuthenticated ? (
              <>
                <Link href="/jobs" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                  Browse Jobs
                </Link>
                <Link href="/login" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                  Login
                </Link>
                <Link href="/register" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                {user?.role === 'candidate' && (
                  <>
                    <Link href="/candidate/jobs" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                      Browse Jobs
                    </Link>
                    <Link href="/candidate/applications" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                      My Applications
                    </Link>
                  </>
                )}
                {user?.role === 'hr' && (
                  <Link href="/hr/jobs" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                    My Jobs
                  </Link>
                )}
                {user?.role === 'admin' && (
                  <Link href="/admin/users" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                    Manage Users
                  </Link>
                )}
                <div className="relative group">
                  <button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {getInitials(user?.first_name, user?.last_name)}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user?.first_name}</span>
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="py-1">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user?.first_name} {user?.last_name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                      <Link
                        href={`/${user?.role}/dashboard`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        Dashboard
                      </Link>
                      <Link
                        href={`/${user?.role}/profile`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-2">
            {!isAuthenticated ? (
              <>
                <Link href="/jobs" className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">Browse Jobs</Link>
                <Link href="/login" className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">Login</Link>
                <Link href="/register" className="block px-3 py-2 text-sm text-white bg-primary-600 hover:bg-primary-700 rounded-lg">Sign Up</Link>
              </>
            ) : (
              <>
                <div className="px-3 py-2 border-b border-gray-100">
                  <p className="text-sm font-medium">{user?.first_name} {user?.last_name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                <Link href={`/${user?.role}/dashboard`} className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">Dashboard</Link>
                <Link href={`/${user?.role}/profile`} className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">Profile</Link>
                <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">Sign Out</button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
