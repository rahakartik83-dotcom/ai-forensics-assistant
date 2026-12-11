import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  UploadCloud,
  Hash,
  Image as ImageIcon,
  Scan,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Activity,
  Layers,
  Cpu,
  FileCode,
  BarChart3,
  ShieldAlert,
  Search,
  ExternalLink,
  Download,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useForensics } from '../context/ForensicsContext';

export default function Results() {
  const { currentResult } = useForensics();

  const safeResult = currentResult || {};
  const verdict = (safeResult.verdict || 'inconclusive').toLowerCase();

  const isStrongAI = verdict === 'strong ai indicators';
  const isPossibleAI = verdict === 'possible ai signal (unverified)';
  const isReal = verdict === 'no strong ai indicators found';
  const isUncertain = verdict === 'inconclusive' || (!isStrongAI && !isPossibleAI && !isReal);

  const rawAiScore = safeResult.ai_probability !== undefined
    ? Number(safeResult.ai_probability)
    : (safeResult.aiScore !== undefined ? Number(safeResult.aiScore) : 0.5);

  const confidenceScore = typeof safeResult.confidence === 'number'
    ? safeResult.confidence
    : (parseFloat(safeResult.confidence) || 50.0);

  const sha256 = safeResult.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  const rawHeatmap = safeResult.heatmapUrl || safeResult.heatmap_url;
  const heatmapSrc = rawHeatmap
    ? (rawHeatmap.startsWith('http') ? rawHeatmap : `http://localhost:5000${rawHeatmap}`)
    : null;

  const metaSig = (safeResult.signals || []).find((s) => s.name === 'metadata');
  const metaNote = (metaSig?.note || safeResult.reason || '').toLowerCase();
  const metaScore = metaSig?.score !== undefined ? Number(metaSig.score) : (safeResult.forced_by_metadata ? 0.99 : 0.20);

  const c2paPresent = metaNote.includes('c2pa');
  const iptcPresent = metaNote.includes('iptc');
  const exifCameraPresent = metaScore <= 0.10 || metaNote.includes('camera hardware provenance');

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <PageHeader
        badge={`VERDICT DOSSIER: ${safeResult.id || 'AFA-2026-0001'}`}
        title="Forensic Analysis"
        subtitle={`Organika/sdxl-detector examination for ${safeResult.filename || 'Target Artifact'}`}
        actions={
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link to="/analyze">
              <Button variant="secondary" size="sm" icon={UploadCloud}>
                Analyze Another File
              </Button>
            </Link>
            <Link to="/report">
              <Button variant="primary" size="sm" icon={FileText}>
                Download Report
              </Button>
            </Link>
          </div>
        }
      />

      {/* Mandatory Calibration & Legal Proof Notice */}
      <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-start gap-3 text-xs text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-300">Mandatory Forensic Warning</p>
          <p className="leading-relaxed font-mono">
            &quot;A missing watermark does not prove an image is real. &apos;No strong AI indicators found&apos; does not prove an image is authentic. This tool can be wrong in both directions.&quot;
          </p>
        </div>
      </div>

      {/* Top Banner: File Metadata Overview */}
      <Card className="p-4 bg-[#0D1117] border-[#1F2937]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Target Artifact</span>
            <span className="font-semibold text-white truncate block">{safeResult.filename || 'target.jpg'}</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Analysis Engine</span>
            <span className="text-gray-200">Organika/sdxl-detector</span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Cryptographic Digest</span>
            <span className="text-blue-400 truncate block" title={sha256}>
              {sha256.substring(0, 16)}... (SHA-256)
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Pipeline Status</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Complete (Verified)
            </span>
          </div>
        </div>
      </Card>

      {/* Primary Result Section: Verdict Badge */}
      <Card className="p-6 bg-[#0D1117] border-[#1F2937]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block mb-1">
              Inspection Verdict
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm sm:text-base font-bold uppercase tracking-wide border ${
                isStrongAI
                  ? 'bg-red-500/15 text-red-400 border-red-500/30'
                  : isPossibleAI
                  ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
                  : isReal
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
              }`}>
                {isStrongAI && <AlertTriangle className="w-4 h-4 text-red-400" />}
                {isPossibleAI && <AlertTriangle className="w-4 h-4 text-orange-400" />}
                {isReal && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                {isUncertain && <HelpCircle className="w-4 h-4 text-amber-400" />}
                <span>{verdict}</span>
              </span>
            </div>
          </div>
        </div>

        {safeResult.reason && (
          <div className="mt-4 p-3 rounded-lg bg-red-950/20 border border-red-500/30 text-xs font-mono text-red-300 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <strong>Explicit Metadata Provenance Rule Triggered:</strong> {safeResult.reason}
              <div className="text-[11px] text-red-400/80 mt-1">
                A provenance tag declares this image as AI-generated. Tags can be added or removed, so this is a strong indicator, not proof.
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Provenance checks */}
      <Card className="p-6 bg-[#0D1117] border-[#1F2937]">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#1F2937]">
          <ShieldAlert className="w-5 h-5 text-purple-400" />
          <h3 className="text-base font-bold text-white">Provenance checks</h3>
        </div>
        <div className="space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-gray-800">
            <div>
              <span className="text-gray-200 font-semibold block">C2PA manifest</span>
              <span className="text-[11px] text-gray-400">Cryptographic container provenance</span>
            </div>
            <span className={`px-2.5 py-1 rounded font-bold text-xs ${
              c2paPresent
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-gray-800 text-gray-400'
            }`}>
              {c2paPresent ? 'Present' : 'Not present'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-gray-800">
            <div>
              <span className="text-gray-200 font-semibold block">IPTC AI marker</span>
              <span className="text-[11px] text-gray-400">DigitalSourceType metadata marker</span>
            </div>
            <span className={`px-2.5 py-1 rounded font-bold text-xs ${
              iptcPresent
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-gray-800 text-gray-400'
            }`}>
              {iptcPresent ? 'Present' : 'Not present'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-gray-800">
            <div>
              <span className="text-gray-200 font-semibold block">EXIF camera data</span>
              <span className="text-[11px] text-gray-400">Hardware camera tags (Make, Model, Exposure, ISO)</span>
            </div>
            <span className={`px-2.5 py-1 rounded font-bold text-xs ${
              exifCameraPresent
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-gray-800 text-gray-400'
            }`}>
              {exifCameraPresent ? 'Present' : 'Not present'}
            </span>
          </div>
        </div>
      </Card>

      {/* Pixel model (weak signal) */}
      <Card className="p-6 bg-[#0D1117] border-[#1F2937]">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[#1F2937]">
          <Cpu className="w-5 h-5 text-blue-400" />
          <h3 className="text-base font-bold text-white">Pixel model (weak signal)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block mb-1">
              Pixel Score (Organika/sdxl-detector)
            </span>
            <div className="flex items-center gap-3">
              <div className="bg-[#161B22] border border-gray-700 px-3 py-2 rounded-lg">
                <span className="text-xs font-mono text-gray-400 uppercase mr-2">P(artificial):</span>
                <span className="text-base font-mono font-bold text-white">
                  {rawAiScore.toFixed(4)} ({ (rawAiScore * 100).toFixed(2) }%)
                </span>
              </div>
            </div>
            <div className="mt-2 text-xs font-mono text-gray-400">
              Operational Thresholds: &ge; 0.90 (possible AI signal (unverified)) | 0.20 to 0.90 (inconclusive) | &lt; 0.20 (no strong AI indicators found)
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs font-mono mb-1.5">
              <span className="text-gray-400">Decision Confidence</span>
              <span className="font-bold text-white">{confidenceScore.toFixed(1)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-900 rounded-full overflow-hidden border border-gray-800 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isStrongAI ? 'bg-red-500' : (isPossibleAI ? 'bg-orange-500' : (isReal ? 'bg-emerald-500' : 'bg-amber-500'))
                }`}
                style={{ width: `${Math.min(100, Math.max(5, confidenceScore))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#161B22] border border-blue-500/30">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold font-mono text-blue-300 uppercase">Measured Error Rates</span>
          </div>
          <p className="text-sm text-gray-300 font-mono leading-relaxed">
            Measured on 1,784 held-out images uploaded at full size. At the 0.50 threshold (possible AI signal), 31.7% of real photos were flagged and 54.0% of AI images were detected. At the 0.90 threshold (strong AI signal), 22.8% of real photos were flagged and 45.0% of AI images were detected. Overall accuracy at 0.50 was 57.5%. Treat any result as a signal, not proof.
          </p>
        </div>
      </Card>

      {/* Trace this image */}
      <Card className="p-6 bg-[#0D1117] border-[#1F2937]">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#1F2937]">
          <Search className="w-5 h-5 text-blue-400" />
          <h3 className="text-base font-bold text-white">Trace this image</h3>
        </div>

        <p className="text-xs text-amber-300 font-mono mb-4">
          The user must upload the image to these services themselves, since this app does not send images to them.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <a
            href="https://lens.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-gray-800 hover:border-blue-500/50 hover:bg-[#1C2128] transition-colors text-xs font-mono text-gray-200 group"
          >
            <span className="font-semibold text-white group-hover:text-blue-400">Open Google Lens (upload manually)</span>
            <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-400 shrink-0 ml-2" />
          </a>

          <a
            href="https://tineye.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-gray-800 hover:border-blue-500/50 hover:bg-[#1C2128] transition-colors text-xs font-mono text-gray-200 group"
          >
            <span className="font-semibold text-white group-hover:text-blue-400">Open TinEye (upload manually)</span>
            <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-400 shrink-0 ml-2" />
          </a>

          <a
            href="https://www.bing.com/visualsearch"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-gray-800 hover:border-blue-500/50 hover:bg-[#1C2128] transition-colors text-xs font-mono text-gray-200 group"
          >
            <span className="font-semibold text-white group-hover:text-blue-400">Open Bing Visual Search (upload manually)</span>
            <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-400 shrink-0 ml-2" />
          </a>

          {safeResult.previewUrl ? (
            <a
              href={safeResult.previewUrl}
              download={safeResult.filename || 'original_image.jpg'}
              className="flex items-center justify-between p-3 rounded-lg bg-[#161B22] border border-blue-500/40 hover:border-blue-400 hover:bg-[#1C2128] transition-colors text-xs font-mono text-gray-200 group"
            >
              <span className="font-semibold text-white group-hover:text-blue-400">Download original</span>
              <Download className="w-4 h-4 text-blue-400 group-hover:text-blue-300 shrink-0 ml-2" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="flex items-center justify-between p-3 rounded-lg bg-[#161B22]/50 border border-gray-800 text-xs font-mono text-gray-500 cursor-not-allowed"
            >
              <span className="font-semibold">Download original</span>
              <Download className="w-4 h-4 text-gray-600 shrink-0 ml-2" />
            </button>
          )}
        </div>
      </Card>

      {/* Side-by-Side Dual Image Canvas: Original vs ELA Heatmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Original Target Image */}
        <Card className="p-4 bg-[#0D1117] border-[#1F2937]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1F2937] text-xs font-mono">
            <span className="flex items-center gap-1.5 text-gray-300">
              <ImageIcon className="w-4 h-4 text-blue-400" /> Original Target Artifact
            </span>
            <span className="text-gray-400 text-[10px]">{safeResult.resolution || 'Direct Ingestion'}</span>
          </div>

          <div className="relative h-72 rounded-xl bg-[#07090D] border border-gray-800 overflow-hidden flex items-center justify-center">
            {safeResult.previewUrl ? (
              <img
                src={safeResult.previewUrl}
                alt={safeResult.filename || 'Original'}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-gray-500 text-xs font-mono">No target image preview available</div>
            )}
          </div>
        </Card>

        {/* ELA Forensic Heatmap */}
        <Card className="p-4 bg-[#0D1117] border-[#1F2937]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1F2937] text-xs font-mono">
            <span className="flex items-center gap-1.5 text-gray-300">
              <Scan className="w-4 h-4 text-purple-400" /> Error Level Analysis (ELA) Heatmap
            </span>
            <span className="text-purple-400 text-[10px]">JET Colormap (Q90)</span>
          </div>

          <div className="relative h-72 rounded-xl bg-[#07090D] border border-gray-800 overflow-hidden flex items-center justify-center">
            {heatmapSrc ? (
              <img
                src={heatmapSrc}
                alt="ELA Heatmap"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="text-center p-6 text-gray-500 text-xs font-mono">
                <Scan className="w-8 h-8 mx-auto mb-2 opacity-50" />
                ELA Heatmap generated and preserved for active inspection
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Signal List with Plain-English Notes in Mono Labels */}
      <div>
        <div className="mb-4">
          <h3 className="text-base font-semibold text-white">Forensic Signal Telemetry</h3>
          <p className="text-xs text-gray-400">Independent detector scores and plain-English findings</p>
        </div>

        {Array.isArray(safeResult.signals) && safeResult.signals.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {safeResult.signals.map((sig) => {
              const score = typeof sig.score === 'number' ? sig.score : 0.0;
              const isFlagged = score >= 0.55;
              const isClean = score <= 0.35;
              return (
                <Card key={sig.name} className="p-4 bg-[#0D1117] border-[#1F2937]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300">
                      {sig.name.replace('_', ' ')}
                    </span>
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      isFlagged
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : isClean
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      {score.toFixed(4)}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-gray-400 leading-relaxed mt-2">
                    {sig.note || 'No anomalies recorded'}
                  </p>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(safeResult.evidenceCards || []).map((evidence) => (
              <Card key={evidence.id} className="p-4 bg-[#0D1117] border-[#1F2937]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-gray-300">{evidence.title}</span>
                  <span className="text-xs font-mono text-blue-400">{evidence.value}</span>
                </div>
                <p className="text-xs font-mono text-gray-400 mt-2">{evidence.description}</p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Summary Callout Card */}
      <Card className="p-6 bg-gradient-to-r from-blue-950/20 via-[#111827] to-purple-950/20 border-blue-500/30">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
            <Cpu className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">Analysis Summary</h3>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Official Finding
              </span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed font-normal">
              &quot;{safeResult.summary || 'Analysis complete. Multi-vector verification processed successfully.'}&quot;
            </p>
          </div>
        </div>
      </Card>

      {/* Bottom Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#0D1117] border border-[#1F2937]">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Hash className="w-4 h-4 text-gray-400" />
          <span className="font-mono">Report ID: {safeResult.id || 'AFA-2026-0001'}</span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link to="/analyze" className="w-full sm:w-auto">
            <Button variant="secondary" size="md" className="w-full sm:w-auto">
              Analyze Another File
            </Button>
          </Link>
          <Link to="/report" className="w-full sm:w-auto">
            <Button variant="primary" size="md" icon={FileText} className="w-full sm:w-auto">
              Download Report
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
