export const PLATFORM_STATS = [
  { label: 'Inspection Pipelines', value: 'Multi-layer', description: 'Neural latents and physical analysis' },
  { label: 'Evaluation Methodology', value: 'LOSO', description: 'Strict leave-one-source-out benchmarking' },
  { label: 'Analysis Availability', value: 'Local & Cloud', description: 'Immediate on-device & containerized evaluation' },
  { label: 'Forensic Modules', value: '4', description: 'Neural, ELA, Fourier frequency, noise' },
];

export const FEATURES = [
  {
    id: 'image-detection',
    title: 'AI Image Detection',
    description: 'Neural pattern recognition detecting artifacts from Midjourney, Stable Diffusion, DALL-E, and Flux generators.',
    icon: 'ImageIcon',
    badge: 'Vision v4'
  },
  {
    id: 'video-deepfake',
    title: 'Video Deepfake Analysis',
    description: 'Frame-by-frame temporal consistency, facial boundary blinking cadence, and lip-sync synchronization inspection.',
    icon: 'VideoIcon',
    badge: 'Temporal'
  },
  {
    id: 'metadata-analysis',
    title: 'Metadata Analysis',
    description: 'Deep EXIF, XMP container parsing, camera profile signature matching, and tampering anomaly detection.',
    icon: 'FileCodeIcon',
    badge: 'EXIF / XMP'
  },
  {
    id: 'ela-analysis',
    title: 'Error Level Analysis',
    description: 'JPEG re-compression error level matrices identifying localized splicing, cloning, and inpainting.',
    icon: 'ScanIcon',
    badge: 'Compression'
  },
  {
    id: 'text-detection',
    title: 'AI Text Detection',
    description: 'Perplexity and burstiness linguistic analysis flagging LLM-authored sentences with high statistical regularity.',
    icon: 'FileTextIcon',
    badge: 'NLP Engine'
  },
  {
    id: 'forensic-reports',
    title: 'Forensic Reports',
    description: 'Cryptographically hashed technical documentation detailing every artifact, signal score, and inconclusive band.',
    icon: 'ShieldCheckIcon',
    badge: 'Audited'
  },
];

export const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Upload',
    description: 'Upload an image, video or text file securely into the isolated sandbox.',
    icon: 'UploadCloudIcon'
  },
  {
    step: '02',
    title: 'Analyze',
    description: 'Multiple AI and forensic techniques examine the content in parallel.',
    icon: 'CpuIcon'
  },
  {
    step: '03',
    title: 'Verify',
    description: 'Review confidence, evidence breakdown, and forensic audit reports.',
    icon: 'CheckCircle2Icon'
  },
];

export const DASHBOARD_METRICS = {
  totalAnalyses: { value: '1,482', change: '+12.4%', label: 'Total Analyses' },
  aiDetected: { value: '638', change: '+8.1%', label: 'AI Detected' },
  humanContent: { value: '844', change: '+15.3%', label: 'Human Content' },
  reportsGenerated: { value: '412', change: '+6.2%', label: 'Reports Generated' },
};

export const RECENT_ANALYSES = [
  {
    id: 'AFA-2026-000184',
    file: 'evidence_portrait_hd.png',
    type: 'Image Forensics',
    fileType: 'image',
    result: 'Likely AI Generated',
    statusType: 'danger',
    confidence: '87.4%',
    date: '2026-09-09 18:42',
    size: '4.2 MB',
  },
  {
    id: 'AFA-2026-000183',
    file: 'statement_memo_v2.pdf',
    type: 'Text Forensics',
    fileType: 'text',
    result: 'Likely Human Authored',
    statusType: 'success',
    confidence: '94.2%',
    date: '2026-09-09 17:15',
    size: '1.1 MB',
  },
  {
    id: 'AFA-2026-000182',
    file: 'cctv_feed_clip_44.mp4',
    type: 'Video Forensics',
    fileType: 'video',
    result: 'Suspicious / Tampered',
    statusType: 'warning',
    confidence: '73.8%',
    date: '2026-09-09 15:30',
    size: '28.4 MB',
  },
  {
    id: 'AFA-2026-000181',
    file: 'press_briefing_photo.jpg',
    type: 'Image Forensics',
    fileType: 'image',
    result: 'Authentic Capture',
    statusType: 'success',
    confidence: '98.1%',
    date: '2026-09-09 13:04',
    size: '6.8 MB',
  },
  {
    id: 'AFA-2026-000180',
    file: 'avatar_headshot_gen.webp',
    type: 'Image Forensics',
    fileType: 'image',
    result: 'Likely AI Generated',
    statusType: 'danger',
    confidence: '92.6%',
    date: '2026-09-09 11:22',
    size: '2.1 MB',
  },
  {
    id: 'AFA-2026-000179',
    file: 'legal_affidavit_draft.txt',
    type: 'Text Forensics',
    fileType: 'text',
    result: 'AI Assisted (Mixed)',
    statusType: 'warning',
    confidence: '68.5%',
    date: '2026-09-08 21:05',
    size: '84 KB',
  },
];

export const ACTIVITY_CHART_DATA = [
  { name: 'Mon', analyses: 140, aiDetected: 52 },
  { name: 'Tue', analyses: 210, aiDetected: 84 },
  { name: 'Wed', analyses: 180, aiDetected: 76 },
  { name: 'Thu', analyses: 260, aiDetected: 110 },
  { name: 'Fri', analyses: 320, aiDetected: 145 },
  { name: 'Sat', analyses: 190, aiDetected: 89 },
  { name: 'Sun', analyses: 182, aiDetected: 82 },
];

export const DISTRIBUTION_CHART_DATA = [
  { name: 'AI Generated', value: 638, color: '#EF4444' },
  { name: 'Authentic Human', value: 844, color: '#22C55E' },
  { name: 'Mixed / Inconclusive', value: 162, color: '#F59E0B' },
];

export const DEFAULT_ANALYSIS_RESULT = {
  id: 'AFA-2026-000184',
  filename: 'sample_image.jpg',
  fileType: 'image',
  fileSize: '3.42 MB',
  resolution: '2048 x 2048 px',
  sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', // Demo SHA-256
  analysisDate: '09 September 2026',
  assessment: 'Likely AI Generated',
  confidence: 87.4,
  status: 'High Confidence',
  summary: 'The analyzed content shows several characteristics commonly associated with AI-generated imagery. These findings should be treated as indicators rather than definitive proof.',
  evidenceCards: [
    {
      id: 'ai-detection',
      title: 'AI Detection',
      value: '87.4%',
      status: 'danger',
      description: 'Significant neural generator pattern artifacts matched Diffusion v4 model footprints.',
      icon: 'Cpu',
    },
    {
      id: 'metadata',
      title: 'Metadata Analysis',
      value: 'Suspicious',
      status: 'warning',
      description: 'Missing genuine camera sensor EXIF tags; generic synthesis container header detected.',
      icon: 'FileCode',
    },
    {
      id: 'ela',
      title: 'ELA Analysis',
      value: 'Potential Manipulation',
      status: 'danger',
      description: 'High error variance along high-frequency texture boundaries indicates synthetic pixel injection.',
      icon: 'Scan',
    },
    {
      id: 'compression',
      title: 'Compression Analysis',
      value: 'Inconsistent',
      status: 'warning',
      description: 'Non-uniform quantization tables inconsistent with single-pass optical sensor capture.',
      icon: 'Layers',
    },
  ],
  timeline: [
    { time: '00:00.02', event: 'File Ingested', detail: 'Cryptographic SHA-256 checksum calculated & verified.' },
    { time: '00:00.18', event: 'Metadata Parsed', detail: 'EXIF & XMP structures inspected. 0 camera device markers found.' },
    { time: '00:00.45', event: 'ELA Matrices Generated', detail: 'Identified 18.4% error rate differential between foreground and background.' },
    { time: '00:00.82', event: 'Spectral Frequency Scan', detail: 'Fourier transform shows unnatural grid symmetry typical of upscalers.' },
    { time: '00:01.12', event: 'Ensemble Classification', detail: 'Cross-validated across 3 deep neural detection models (Average: 87.4%).' },
    { time: '00:01.20', event: 'Verdict Formulated', detail: 'Forensic dossier compiled with high-confidence flag.' },
  ],
};
