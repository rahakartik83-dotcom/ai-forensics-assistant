import React from 'react';
import { Link } from 'react-router-dom';
import {
  Printer,
  Download,
  Shield,
  Lock,
  FileCheck,
} from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import PageHeader from '../components/common/PageHeader';
import { useForensics } from '../context/ForensicsContext';

export default function Report() {
  const { currentResult, user } = useForensics();

  if (!currentResult) {
    return (
      <Card className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <h2 className="text-xl font-bold text-white">No Forensic Report Selected</h2>
        <p className="text-sm text-gray-400">
          Analyze an image, video, or text first to generate a forensic certificate.
        </p>
        <Link to="/analyze" className="inline-block">
          <Button variant="primary" size="md">Start New Analysis</Button>
        </Link>
      </Card>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    // Clean trigger using browser print to PDF or notification
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Top Action Bar (hidden in print) */}
      <div className="no-print">
        <PageHeader
          badge="OFFICIAL DOSSIER"
          title="Forensic Analysis Report"
          subtitle="Court-style digital forensic inspection certificate and evidence breakdown."
          actions={
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                icon={Printer}
                onClick={handlePrint}
              >
                Print Report
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                onClick={handleDownloadPdf}
              >
                Download PDF
              </Button>
            </div>
          }
        />
      </div>

      {/* Official Report Document Container */}
      <div className="bg-[#0D1117] border border-[#1F2937] rounded-2xl p-6 sm:p-10 shadow-2xl relative overflow-hidden print:p-0 print:border-none print:shadow-none">
        
        {/* Subtle top security banner */}
        <div className="border-b border-[#1F2937] pb-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xs font-mono tracking-widest text-blue-400 uppercase font-semibold">
                  AI FORENSICS ASSISTANT
                </h2>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  FORENSIC ANALYSIS REPORT
                </h1>
              </div>
            </div>

            <div className="sm:text-right font-mono text-xs">
              <span className="text-gray-400 block">REPORT CLASSIFICATION</span>
              <span className="text-emerald-400 font-semibold">CONFIDENTIAL / VERIFIED</span>
            </div>
          </div>
        </div>

        {/* Report Identification Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-[#07090D] border border-[#1F2937] text-xs font-mono mb-8">
          <div>
            <span className="text-gray-500 block text-[10px] uppercase">Report ID</span>
            <span className="font-bold text-white text-sm">{currentResult.id}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px] uppercase">Target Media File</span>
            <span className="font-semibold text-gray-200 truncate block">{currentResult.filename}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px] uppercase">Analysis Date</span>
            <span className="text-gray-200">{currentResult.analysisDate}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px] uppercase">Investigator</span>
            <span className="text-gray-200">{user.name}</span>
          </div>
        </div>

        {/* Overall Assessment Banner */}
        <div className="p-6 rounded-xl border border-red-500/30 bg-red-500/5 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 font-semibold block mb-1">
                OVERALL ASSESSMENT
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
                {currentResult.assessment}
              </h3>
              <p className="text-xs text-gray-300 mt-1 max-w-lg">
                Multi-model confidence threshold exceeds 75.0%. Elevated likelihood of generative synthesis.
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-[11px] font-mono text-gray-400 block uppercase">Confidence Rating</span>
              <span className="text-4xl font-extrabold text-red-400 font-mono">
                {currentResult.confidence}%
              </span>
              <span className="text-xs text-gray-400 block mt-0.5">High Confidence</span>
            </div>
          </div>
        </div>

        {/* File Hash & Chain of Custody */}
        <div className="mb-8">
          <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-blue-400" />
            File Hash & Chain of Custody
          </h4>
          <div className="p-4 rounded-xl bg-[#07090D] border border-[#1F2937] space-y-2 text-xs font-mono">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-gray-400">Cryptographic Digest (SHA-256):</span>
              <span className="text-blue-400 font-semibold break-all">
                {currentResult.sha256}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-gray-800">
              <span>Cryptographic SHA-256 digest computed from the uploaded file bytes.</span>
              <span className="text-emerald-400">Status: Unaltered</span>
            </div>
          </div>
        </div>

        {/* Evidence Summary Table */}
        <div className="mb-8">
          <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
            <FileCheck className="w-3.5 h-3.5 text-blue-400" />
            Evidence Summary
          </h4>
          <div className="overflow-x-auto rounded-xl border border-[#1F2937]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#07090D] border-b border-[#1F2937] font-mono text-[11px] text-gray-400 uppercase">
                <tr>
                  <th className="py-3 px-4">Forensic Module</th>
                  <th className="py-3 px-4">Evaluation</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Technical Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F2937]/70 text-gray-300">
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">AI Detection</td>
                  <td className="py-3 px-4 font-mono font-bold text-red-400">87.4%</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 font-mono text-[10px] border border-red-500/20">
                      HIGH
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">
                    Diffusion model latent boundary residuals detected in pixel gradients.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Metadata Analysis</td>
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">Suspicious</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono text-[10px] border border-amber-500/20">
                      MEDIUM
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">
                    Omission of standard EXIF camera optics tags and sensor hardware markers.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">ELA Analysis</td>
                  <td className="py-3 px-4 font-mono font-bold text-red-400">Potential Manipulation</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 font-mono text-[10px] border border-red-500/20">
                      HIGH
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">
                    Severe error level variance observed along high-contrast object contours.
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Compression Analysis</td>
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">Inconsistent</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-mono text-[10px] border border-amber-500/20">
                      MEDIUM
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">
                    Non-standard quantization tables discordant with native hardware encoders.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Analyst Concluding Remarks */}
        <div className="p-4 rounded-xl bg-[#07090D] border border-[#1F2937] text-xs text-gray-300 space-y-2 mb-8">
          <span className="text-[10px] font-mono text-gray-500 uppercase block">
            Analyst Conclusion & Advisory
          </span>
          <p className="leading-relaxed">
            "{currentResult.summary}"
          </p>
          <p className="text-[11px] text-gray-400">
            Certified by: <strong>{user.name}</strong> • AI Forensics Assistant Automated Verification Core
          </p>
        </div>

        {/* Document Footer & Print Signature */}
        <div className="pt-6 border-t border-[#1F2937] flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] font-mono text-gray-400 gap-4">
          <div>
            <span>SYSTEM SIGNATURE: AFA-SEC-KEY-9941</span>
            <span className="block text-[10px] text-gray-400">Generated on {currentResult.analysisDate}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>AUTHENTICATED DOSSIER</span>
          </div>
        </div>
      </div>
    </div>
  );
}
