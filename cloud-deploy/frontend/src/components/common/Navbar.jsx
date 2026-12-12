import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Scan, Menu, X, ArrowRight, LogOut } from 'lucide-react';
import Button from './Button';
import { useForensics } from '../../context/ForensicsContext';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useForensics();
  const location = useLocation();

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Features', href: '/#features' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'About', href: '/#about' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#07090D]/80 backdrop-blur-md border-b border-[#1F2937]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 rounded-lg bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:border-blue-400 group-hover:shadow-lg group-hover:shadow-blue-500/20 transition-all">
              <Shield className="w-5 h-5 transition-transform group-hover:scale-105" />
              <Scan className="w-3 h-3 absolute text-blue-300 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-white group-hover:text-blue-200 transition-colors">
                  AI Forensics Assistant
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  AFA
                </span>
              </div>
              <span className="text-[10px] text-gray-400 tracking-wider">Detect. Analyze. Verify.</span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3.5 py-2 text-sm text-gray-300 hover:text-white rounded-md hover:bg-white/5 transition-colors font-medium"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right side actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <Button variant="primary" size="sm" icon={ArrowRight} iconPosition="right">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="outline" size="sm" icon={LogOut} onClick={logout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" icon={ArrowRight} iconPosition="right">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 focus:outline-none"
              aria-label="Toggle Navigation"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-[#1F2937] bg-[#0D1117] px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-white hover:bg-gray-800/60 rounded-md"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-4 border-t border-gray-800 flex flex-col gap-2">
            <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
              <Button variant="secondary" size="md" className="w-full justify-center">
                Dashboard
              </Button>
            </Link>
            <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
              <Button variant="outline" size="md" className="w-full justify-center">
                Login
              </Button>
            </Link>
            <Link to="/analyze" onClick={() => setIsMobileMenuOpen(false)}>
              <Button variant="primary" size="md" className="w-full justify-center">
                Start Analysis
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
