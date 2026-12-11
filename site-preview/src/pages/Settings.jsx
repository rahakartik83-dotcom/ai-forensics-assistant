import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Moon,
  Bell,
  Lock,
  LogOut,
  Shield,
  Key,
  Check,
  Save,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useForensics } from '../context/ForensicsContext';

export default function Settings() {
  const { user, setUser } = useForensics();
  const navigate = useNavigate();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    analysisComplete: true,
    highRiskAlert: true,
    weeklyReport: false,
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setUser((prev) => ({ ...prev, name, email }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <PageHeader
        badge="CONFIGURATION"
        title="Settings"
        subtitle="Manage analyst identity, system appearance, notification preferences, and security credentials."
      />

      {/* Profile Section */}
      <Card className="p-6">
        <div className="flex items-center gap-3 pb-4 mb-6 border-b border-[#1F2937]">
          <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Investigator Profile</h3>
            <p className="text-xs text-gray-400">Your official forensic identity attached to generated dossiers</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#1F2937] rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0D1117] border border-[#1F2937] rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            {saved ? (
              <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-mono">
                <Check className="w-4 h-4" /> Profile updated successfully
              </span>
            ) : (
              <span className="text-xs text-gray-500 font-mono">Role: Lead Forensic Investigator</span>
            )}
            <Button type="submit" variant="primary" size="sm" icon={Save}>
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Appearance Section */}
      <Card className="p-6">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#1F2937]">
          <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Appearance</h3>
            <p className="text-xs text-gray-400">System color mode and UI visual configuration</p>
          </div>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-white">Dark Mode</p>
            <p className="text-xs text-gray-400">High-contrast cybersecurity dark palette (#07090D)</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-mono">
            Active (Locked)
          </div>
        </div>
      </Card>

      {/* Notifications Section */}
      <Card className="p-6">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#1F2937]">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Notifications</h3>
            <p className="text-xs text-gray-400">Configure alerts for automated anomaly flags and report exports</p>
          </div>
        </div>

        <div className="space-y-4 divide-y divide-[#1F2937]/60">
          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-sm font-medium text-white">Analysis Completion Alerts</p>
              <p className="text-xs text-gray-400">Notify when heavy video deepfake batches finish rendering</p>
            </div>
            <input
              type="checkbox"
              checked={notifications.analysisComplete}
              onChange={(e) => setNotifications({ ...notifications, analysisComplete: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 bg-gray-900 border-gray-700 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <div>
              <p className="text-sm font-medium text-white">High AI Confidence Threshold Alert</p>
              <p className="text-xs text-gray-400">Trigger immediate warning if content exceeds 85% synthetic probability</p>
            </div>
            <input
              type="checkbox"
              checked={notifications.highRiskAlert}
              onChange={(e) => setNotifications({ ...notifications, highRiskAlert: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 bg-gray-900 border-gray-700 focus:ring-blue-500"
            />
          </div>
        </div>
      </Card>

      {/* Security & Authentication */}
      <Card className="p-6">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#1F2937]">
          <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Security & Access</h3>
            <p className="text-xs text-gray-400">API keys, 2-factor authentication, and session keys</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#07090D] border border-[#1F2937] text-xs font-mono">
            <span className="text-gray-400">Two-Factor Authentication (2FA)</span>
            <span className="text-emerald-400 font-semibold">ENABLED</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[#07090D] border border-[#1F2937] text-xs font-mono">
            <span className="text-gray-400">Active API Signing Key</span>
            <span className="text-blue-400 truncate max-w-xs">afa_live_sec_9941829...</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#1F2937] flex justify-end">
          <Button variant="danger" size="sm" icon={LogOut} onClick={handleLogout}>
            Logout of Session
          </Button>
        </div>
      </Card>
    </div>
  );
}
