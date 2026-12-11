import React from 'react';
import Card from '../common/Card';
import { Cpu, FileCode, Scan, Layers } from 'lucide-react';

const ICON_MAP = {
  Cpu: Cpu,
  FileCode: FileCode,
  Scan: Scan,
  Layers: Layers,
};

export default function EvidenceCard({
  title,
  value,
  status = 'warning',
  description,
  icon = 'Cpu',
  details,
}) {
  const IconComponent = ICON_MAP[icon] || Cpu;

  const statusStyles = {
    danger: {
      badge: 'bg-red-500/10 text-red-400 border-red-500/30',
      iconBg: 'bg-red-500/10 text-red-400 border-red-500/20',
      accent: 'border-l-red-500',
    },
    warning: {
      badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      accent: 'border-l-amber-500',
    },
    success: {
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      accent: 'border-l-emerald-500',
    },
  };

  const currentTheme = statusStyles[status] || statusStyles.warning;

  return (
    <Card className={`p-5 border-l-4 ${currentTheme.accent} hover:border-gray-600 transition-all`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg border ${currentTheme.iconBg}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">{title}</h4>
            <span className="text-[11px] font-mono text-gray-400">Forensic Vector</span>
          </div>
        </div>

        <span className={`text-xs font-semibold px-2.5 py-1 rounded border ${currentTheme.badge}`}>
          {value}
        </span>
      </div>

      <p className="text-xs text-gray-300 leading-relaxed mb-3">
        {description}
      </p>

      {details && (
        <div className="pt-2 border-t border-gray-800 text-[11px] font-mono text-gray-400 flex items-center justify-between">
          <span>Verification:</span>
          <span className="text-gray-300">{details}</span>
        </div>
      )}
    </Card>
  );
}
