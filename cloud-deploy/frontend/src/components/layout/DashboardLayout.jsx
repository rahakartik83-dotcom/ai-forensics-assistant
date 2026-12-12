import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../common/Sidebar';
import {
  Menu,
  Bell,
  LogOut,
} from 'lucide-react';
import { useForensics } from '../../context/ForensicsContext';

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useForensics();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active breadcrumb name
  const pathName = location.pathname.replace('/', '') || 'dashboard';
  const formattedTitle = pathName.charAt(0).toUpperCase() + pathName.slice(1);

  return (
    <div className="min-h-screen bg-[#07090D] text-[#F9FAFB] flex flex-col">
      {/* Sidebar component */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex-1 flex flex-col">
        {/* Top bar */}
        <header className="h-16 bg-[#0D1117]/80 backdrop-blur-md border-b border-[#1F2937] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline text-gray-600">/</span>
              <span className="text-white font-medium">{formattedTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Inspection Node: Online</span>
            </div>

            <Link
              to="/settings"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
            </Link>

            <Link
              to="/settings"
              className="flex items-center gap-2 pl-2 border-l border-[#1F2937]"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:block text-xs font-medium text-gray-200">
                {user?.name || 'Analyst'}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign out"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Dynamic page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
