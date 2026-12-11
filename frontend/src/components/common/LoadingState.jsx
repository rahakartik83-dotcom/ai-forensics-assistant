import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Cpu, Binary, Search } from 'lucide-react';

export default function LoadingState({
  message = 'Initiating Deep Forensic Inspection...',
  step = 2,
  totalSteps = 4,
}) {
  const steps = [
    { label: 'File Ingestion & Cryptographic Checksum', icon: Binary },
    { label: 'EXIF Metadata & Hex Signature Parsing', icon: Search },
    { label: 'Error Level Analysis (ELA) Spectral Scan', icon: Cpu },
    { label: 'Multi-Vector Neural Model Evaluation', icon: Shield },
  ];

  return (
    <div className="flex flex-col items-center justify-center p-8 py-12 text-center max-w-md mx-auto">
      {/* Radar scanning circular animation */}
      <div className="relative w-28 h-28 mb-6 flex items-center justify-center">
        {/* Outer pulsing ring */}
        <div className="absolute inset-0 rounded-full border border-blue-500/20 animate-ping opacity-25" />
        
        {/* Middle ring */}
        <div className="absolute inset-2 rounded-full border border-blue-500/40 border-dashed animate-spin duration-1000" style={{ animationDuration: '10s' }} />

        {/* Center core */}
        <div className="w-14 h-14 rounded-full bg-blue-600/10 border border-blue-500/50 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Shield className="w-7 h-7 text-blue-400 animate-pulse" />
        </div>

        {/* Scanning beam line */}
        <div
          className="absolute inset-0 rounded-full border-t-2 border-blue-400 animate-spin"
          style={{ animationDuration: '2.5s' }}
        />
      </div>

      <h4 className="text-lg font-semibold text-white mb-2">{message}</h4>
      <p className="text-xs text-gray-400 mb-6">
        Analyzing pixel distributions, frequency spectra, and compression discrepancies.
      </p>

      {/* Progress bar */}
      <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden mb-6 border border-gray-700">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600"
          initial={{ width: '10%' }}
          animate={{ width: `${Math.min(100, (step / totalSteps) * 100)}%` }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
      </div>

      {/* Step checklist */}
      <div className="w-full space-y-2 text-left">
        {steps.map((s, idx) => {
          const StepIcon = s.icon;
          const isDone = idx + 1 < step;
          const isCurrent = idx + 1 === step;

          return (
            <div
              key={s.label}
              className={`flex items-center gap-3 text-xs p-2 rounded border transition-colors ${
                isCurrent
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                  : isDone
                  ? 'bg-gray-800/40 border-gray-800 text-gray-400'
                  : 'border-transparent text-gray-600'
              }`}
            >
              <StepIcon className={`w-3.5 h-3.5 ${isCurrent ? 'animate-bounce text-blue-400' : ''}`} />
              <span className="flex-1 truncate">{s.label}</span>
              {isDone && <span className="text-emerald-400 font-mono text-[10px]">DONE</span>}
              {isCurrent && <span className="text-blue-400 font-mono text-[10px] animate-pulse">SCANNING</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
