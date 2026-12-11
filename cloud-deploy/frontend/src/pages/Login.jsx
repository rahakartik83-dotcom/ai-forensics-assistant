import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Scan, Lock, Mail, ArrowRight } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useForensics } from '../context/ForensicsContext';

export default function Login() {
  const navigate = useNavigate();
  const { user } = useForensics();
  const [email, setEmail] = useState(user.email || 'kartikey@example.com');
  const [password, setPassword] = useState('••••••••••••');
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Frontend demo authentication: immediately routes to dashboard
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Logo & Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="relative w-11 h-11 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:border-blue-400 group-hover:shadow-lg group-hover:shadow-blue-500/20 transition-all">
              <Shield className="w-6 h-6" />
              <Scan className="w-4 h-4 absolute text-blue-300 animate-pulse" />
            </div>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-white">Welcome back</h2>
          <p className="text-xs text-gray-400">
            Enter your credentials to access the forensic investigation suite
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="p-8 bg-[#0D1117]/90 border-[#1F2937] shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@forensics.lab"
                  className="w-full bg-[#07090D] border border-[#1F2937] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-gray-400">
                  Password
                </label>
                <span className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">
                  Forgot password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#07090D] border border-[#1F2937] rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between py-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-400">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 bg-gray-900 border-gray-700 focus:ring-blue-500"
                />
                <span>Remember me</span>
              </label>

              <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                2FA Active
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full justify-center mt-2 shadow-lg shadow-blue-600/20"
              icon={ArrowRight}
              iconPosition="right"
            >
              Login
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#1F2937] text-center text-xs text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-2">
              Create account
            </Link>
          </div>
        </Card>

        {/* Demo footnote */}
        <div className="text-center font-mono text-[11px] text-gray-500">
          Demo Prototype Mode • Any test credentials grant instant entry
        </div>
      </div>
    </div>
  );
}
