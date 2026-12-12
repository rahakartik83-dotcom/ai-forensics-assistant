import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
  Cpu,
  Activity,
  Terminal,
} from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import FeatureCard from '../components/common/FeatureCard';
import { PLATFORM_STATS, FEATURES, HOW_IT_WORKS } from '../data/mockData';

export default function Home() {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 lg:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>AI-Powered Digital Forensics</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]"
            >
              Detect. Analyze.{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Verify.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Advanced forensic analysis for AI-generated and manipulated digital content.
              Uncover synthetic artifacts, deepfakes, and pixel anomalies with detailed forensic reports.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <Link to="/analyze">
                <Button size="lg" variant="primary" icon={ArrowRight} iconPosition="right" className="w-full sm:w-auto">
                  Analyze a File
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  Explore Platform
                </Button>
              </Link>
            </motion.div>

            {/* Micro badges below CTA */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-gray-400 font-mono">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-blue-400" /> Multi-modal Vision & NLP
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-purple-400" /> Non-Destructive Hashing
              </span>
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-400" /> Instant Telemetry
              </span>
            </div>
          </div>

          {/* Right Hero Column: Animated Forensic Scanning Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="w-full max-w-md relative"
            >
              {/* Outer glowing border card */}
              <div className="relative rounded-2xl bg-[#0D1117] border border-[#1F2937] p-4 shadow-2xl shadow-blue-500/10 overflow-hidden">
                
                {/* Visual Top Bar */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1F2937] text-xs font-mono text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                    <span className="ml-1 text-[11px] text-gray-300">SCANNER_NODE_01</span>
                  </div>
                  <span className="text-[10px] text-blue-400 animate-pulse">ACTIVE ANALYSIS</span>
                </div>

                {/* Simulated Digital Canvas undergoing Forensic Scan */}
                <div className="relative h-72 w-full rounded-xl bg-[#07090D] border border-gray-800 overflow-hidden flex items-center justify-center">
                  
                  {/* Grid background */}
                  <div className="absolute inset-0 cyber-grid opacity-60" />

                  {/* Synthetic Wireframe Face / Artifact representation using CSS/SVG */}
                  <div className="relative z-10 w-48 h-48 border border-blue-500/30 rounded-2xl flex flex-col items-center justify-center p-4 bg-blue-950/20">
                    <div className="w-24 h-24 rounded-full border-2 border-dashed border-blue-400/50 flex items-center justify-center relative">
                      <Cpu className="w-10 h-10 text-blue-400" />
                      {/* Bounding box marker corners */}
                      <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-blue-400" />
                      <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-blue-400" />
                      <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-blue-400" />
                      <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-blue-400" />
                    </div>

                    <div className="mt-3 text-center">
                      <span className="text-[11px] font-mono text-gray-300 block">AI GENERATIVE ARTIFACT</span>
                      <span className="text-[10px] font-mono text-red-400">Diffusion Pattern: 87.4%</span>
                    </div>
                  </div>

                  {/* Laser Scanning Line Animation */}
                  <motion.div
                    className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_12px_#3b82f6] z-20"
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  />

                  {/* Radar sweep overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

                  {/* Diagnostic telemetry HUD tags */}
                  <div className="absolute top-2 left-2 font-mono text-[9px] text-blue-400/80 bg-black/60 px-1.5 py-0.5 rounded border border-blue-500/20">
                    ELA_DEV: +18.4%
                  </div>
                  <div className="absolute top-2 right-2 font-mono text-[9px] text-purple-400/80 bg-black/60 px-1.5 py-0.5 rounded border border-purple-500/20">
                    FFT_RES: 2048x2048
                  </div>
                  <div className="absolute bottom-2 left-2 font-mono text-[9px] text-gray-400 bg-black/60 px-1.5 py-0.5 rounded border border-gray-700">
                    HASH: SHA-256 VERIFIED
                  </div>
                  <div className="absolute bottom-2 right-2 font-mono text-[9px] text-emerald-400 bg-black/60 px-1.5 py-0.5 rounded border border-emerald-500/20">
                    LATENCY: 1.20s
                  </div>
                </div>

                {/* Bottom Status Ticker */}
                <div className="mt-3 pt-3 border-t border-[#1F2937] flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-blue-400" />
                    Model: LatentEnsemble-v4
                  </span>
                  <span className="text-red-400 font-semibold">VERDICT: SUSPICIOUS</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-mono uppercase tracking-widest text-blue-400 mb-2">
            Forensic Capabilities
          </h2>
          <h3 className="text-3xl font-bold text-white tracking-tight sm:text-4xl">
            Multi-Vector Content Inspection
          </h3>
          <p className="mt-3 text-sm sm:text-base text-gray-400">
            A complete suite of forensic instruments designed to inspect deepfakes, AI imagery, synthetic text, and container metadata.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, idx) => (
            <FeatureCard key={feature.id} feature={feature} index={idx} />
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-mono uppercase tracking-widest text-blue-400 mb-2">
            Investigation Workflow
          </h2>
          <h3 className="text-3xl font-bold text-white tracking-tight sm:text-4xl">
            How It Works
          </h3>
          <p className="mt-3 text-sm text-gray-400">
            Streamlined 3-step forensic verification designed for analysts, researchers, and legal integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {HOW_IT_WORKS.map((step, idx) => (
            <div key={step.step} className="relative">
              <Card className="p-8 h-full bg-[#0D1117] border-[#1F2937] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-4xl font-extrabold font-mono text-blue-500/40">
                      {step.step}
                    </span>
                    <div className="w-10 h-10 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                      <Shield className="w-5 h-5" />
                    </div>
                  </div>

                  <h4 className="text-xl font-bold text-white mb-2">{step.title}</h4>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-800 text-[11px] font-mono text-gray-400">
                  Step {idx + 1} of 3
                </div>
              </Card>
            </div>
          ))}
        </div>
      </section>

      {/* Large CTA Section */}
      <section id="about" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl p-8 sm:p-14 bg-gradient-to-r from-blue-950/40 via-[#111827] to-purple-950/40 border border-blue-500/30 text-center overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
              <Shield className="w-3.5 h-3.5" />
              Digital Integrity Platform
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Ready to investigate?
            </h2>

            <p className="text-base text-gray-300 leading-relaxed">
              Upload any digital image, audio/video recording, or document to extract comprehensive forensic indicators and tamper signatures immediately.
            </p>

            <div className="pt-2">
              <Link to="/analyze">
                <Button size="lg" variant="primary" icon={ArrowRight} iconPosition="right" className="px-8 shadow-xl shadow-blue-600/30">
                  Start Analysis
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
