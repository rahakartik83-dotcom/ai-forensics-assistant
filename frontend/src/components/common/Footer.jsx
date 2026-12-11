import React from 'react';
import { Shield, Scan, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#07090D] border-t border-[#1F2937] text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-8 border-b border-[#1F2937]/80">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">AI Forensics Assistant</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700">
                DEMO
              </span>
            </div>
            <p className="text-sm text-gray-400">
              Digital forensics powered by AI. Detect. Analyze. Verify.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <Link to="/dashboard" className="hover:text-white transition-colors">Platform</Link>
            <a href="/#features" className="hover:text-white transition-colors">Features</a>
            <a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <Link to="/report" className="hover:text-white transition-colors">Documentation</Link>
            <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer transition-colors">Contact</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <p>© {new Date().getFullYear()} AI Forensics Assistant (AFA). Academic Diploma Major Project Prototype.</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Prototype Environment Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
