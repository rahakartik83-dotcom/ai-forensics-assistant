import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

export default function ConfidenceGauge({
  score = 87.4,
  label = 'Likely AI Generated',
  status = 'High Confidence',
  size = 220,
}) {
  const numericScore = typeof score === 'number' ? score : (parseFloat(score) || 85.0);
  const safeLabel = typeof label === 'string' ? label : String(label || 'Analysis Complete');
  const safeStatus = typeof status === 'string' ? status : String(status || 'Verified');

  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // We make it a 270-degree arc gauge or full circle with dashoffset
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, numericScore)) / 100) * circumference;

  // Determine color theme based on score and assessment label
  const lowerLabel = safeLabel.toLowerCase();
  const isNotAuth = lowerLabel.includes('not authentic') || lowerLabel.includes('unauthentic') || lowerLabel.includes('ai') || lowerLabel.includes('synthetic') || lowerLabel.includes('fake');
  const isAuthentic = !isNotAuth && (lowerLabel.includes('authentic') || lowerLabel.includes('human') || lowerLabel.includes('natural'));
  const isManipulated = lowerLabel.includes('manipulated') || lowerLabel.includes('inconclusive');
  const isHighRisk = !isAuthentic && !isManipulated && numericScore >= 55;
  const isModerateRisk = isManipulated || (!isAuthentic && numericScore < 55);

  const strokeGradientId = `gauge-gradient-${Math.floor(numericScore)}-${isAuthentic ? 'auth' : 'ai'}`;
  const statusColor = isAuthentic
    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    : isHighRisk
    ? 'text-red-400 bg-red-500/10 border-red-500/30'
    : 'text-amber-400 bg-amber-500/10 border-amber-500/30';

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-[#0D1117]/80 rounded-xl border border-[#1F2937] relative overflow-hidden">
      {/* Background ambient glow */}
      <div
        className={`absolute w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none ${
          isAuthentic ? 'bg-emerald-600' : isHighRisk ? 'bg-red-600' : 'bg-amber-600'
        }`}
      />

      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          <defs>
            <linearGradient id={strokeGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              {isAuthentic ? (
                <>
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#22C55E" />
                </>
              ) : isHighRisk ? (
                <>
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="60%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#DC2626" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </>
              )}
            </linearGradient>
          </defs>

          {/* Background track circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#1F2937"
            strokeWidth={strokeWidth}
          />

          {/* Animated value arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={`url(#${strokeGradientId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs uppercase font-mono tracking-wider text-gray-400">
            Confidence
          </span>
          <div className="flex items-baseline">
            <span className="text-4xl font-extrabold tracking-tight text-white">
              {numericScore.toFixed(1)}
            </span>
            <span className="text-xl font-bold text-blue-400 ml-0.5">%</span>
          </div>
          <span className="text-[11px] font-medium text-gray-400 mt-1">
            {isAuthentic ? 'Authenticity Rating' : 'AI Probability'}
          </span>
        </div>
      </div>

      {/* Label and Status Badge */}
      <div className="mt-4 text-center">
        <h4 className="text-lg font-bold text-white tracking-tight">{safeLabel}</h4>
        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border">
          {isHighRisk ? (
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          ) : (
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <span className={statusColor}>{safeStatus}</span>
        </div>
      </div>
    </div>
  );
}
