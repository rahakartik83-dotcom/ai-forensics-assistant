import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Image as ImageIcon,
  Video,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import Button from '../common/Button';

export default function AnalysisTable({
  analyses = [],
  showActions = true,
  compact = false,
}) {
  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'video':
        return <Video className="w-4 h-4 text-purple-400" />;
      case 'text':
        return <FileText className="w-4 h-4 text-emerald-400" />;
      default:
        return <ImageIcon className="w-4 h-4 text-blue-400" />;
    }
  };

  const getResultBadge = (result, statusType) => {
    switch (statusType) {
      case 'danger':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
            <ShieldAlert className="w-3 h-3" />
            {result}
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3" />
            {result}
          </span>
        );
      case 'success':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="w-3 h-3" />
            {result}
          </span>
        );
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#1F2937] text-[11px] font-mono uppercase tracking-wider text-gray-400 bg-[#07090D]/50">
            <th className="py-3 px-4">File</th>
            <th className="py-3 px-4">Type</th>
            <th className="py-3 px-4">Result</th>
            <th className="py-3 px-4">Confidence</th>
            <th className="py-3 px-4">Date</th>
            {showActions && <th className="py-3 px-4 text-right">Action</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1F2937]/70 text-sm">
          {analyses.map((row) => (
            <tr
              key={row.id}
              className="hover:bg-white/[0.02] transition-colors group"
            >
              <td className="py-3.5 px-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gray-800/60 border border-gray-700/60 shrink-0">
                    {getFileIcon(row.fileType)}
                  </div>
                  <div>
                    <p className="font-medium text-white group-hover:text-blue-400 transition-colors">
                      {row.file}
                    </p>
                    <span className="text-[11px] font-mono text-gray-400">
                      ID: {row.id} • {row.size}
                    </span>
                  </div>
                </div>
              </td>

              <td className="py-3.5 px-4 text-gray-300 whitespace-nowrap">
                <span className="text-xs font-medium">{row.type}</span>
              </td>

              <td className="py-3.5 px-4 whitespace-nowrap">
                {getResultBadge(row.result, row.statusType)}
              </td>

              <td className="py-3.5 px-4 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        row.statusType === 'danger'
                          ? 'bg-red-500'
                          : row.statusType === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: row.confidence }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-white">
                    {row.confidence}
                  </span>
                </div>
              </td>

              <td className="py-3.5 px-4 text-gray-400 font-mono text-xs whitespace-nowrap">
                {row.date}
              </td>

              {showActions && (
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <Link to="/results">
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs">
                        View
                      </Button>
                    </Link>
                    <Link to="/report">
                      <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs" icon={ExternalLink}>
                        Report
                      </Button>
                    </Link>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
