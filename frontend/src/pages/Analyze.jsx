import React from 'react';
import PageHeader from '../components/common/PageHeader';
import UploadBox from '../components/forensics/UploadBox';
import Card from '../components/common/Card';
import { Shield, Info, Lock, Zap, CheckCircle2 } from 'lucide-react';

export default function Analyze() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <PageHeader
        badge="INGESTION & INSPECTION"
        title="Analyze Digital Content"
        subtitle="Submit digital media for multi-layered artificial intelligence and metadata forensic examination."
      />

      {/* Main Upload Box Component */}
      <UploadBox />

      {/* Forensic Inspection Protocols Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <Card className="p-4 bg-[#0D1117]/60 border-[#1F2937]">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white">Cryptographic Custody</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Every file receives a non-destructive SHA-256 digest prior to any processing.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-[#0D1117]/60 border-[#1F2937]">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white">Spectral & ELA Matrices</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Evaluates Discrete Cosine Transform (DCT) quantization and recompression anomalies.
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-[#0D1117]/60 border-[#1F2937]">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-white">Admissible Reporting</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Structured dossier export compliant with digital evidence validation standards.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
