import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  File,
  Image as ImageIcon,
  Video,
  FileText,
  Check,
  X,
  Play,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import LoadingState from '../common/LoadingState';
import { useForensics } from '../../context/ForensicsContext';
import { analyzeImage } from '../../api';

export default function UploadBox() {
  const navigate = useNavigate();
  const { applyRealAnalysisResult } = useForensics();

  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysisType, setAnalysisType] = useState('Image Forensics');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanStep, setScanStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState(null);
  const fileInputRef = useRef(null);

  const supportedFormats = [
    { ext: 'JPG', type: 'image' },
    { ext: 'PNG', type: 'image' },
    { ext: 'WEBP', type: 'image' },
    { ext: 'MP4', type: 'video' },
    { ext: 'MOV', type: 'video' },
    { ext: 'TXT', type: 'text' },
    { ext: 'WEBM', type: 'video' },
  ];

  const analysisTypes = [
    { id: 'Image Forensics', icon: ImageIcon, desc: 'Diffusion artifacts & ELA matrices' },
    { id: 'Video Forensics', icon: Video, desc: 'Temporal deepfake & frame tampering' },
    { id: 'Text Forensics', icon: FileText, desc: 'LLM perplexity & semantic burstiness' },
  ];

  const handleFileChange = (file) => {
    if (!file) return;
    setErrorMessage(null);

    // Detect type and select suitable analysis type
    const lowerName = file.name.toLowerCase();
    if (/\.(mp4|mov|webm)$/.test(lowerName)) {
      setAnalysisType('Video Forensics');
    } else if (lowerName.endsWith('.txt') || lowerName.endsWith('.pdf')) {
      setAnalysisType('Text Forensics');
    } else {
      setAnalysisType('Image Forensics');
    }

    setSelectedFile(file);

    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleStartAnalysis = async () => {
    setErrorMessage(null);

    if (!selectedFile) {
      setErrorMessage('Select a file to analyze.');
      return;
    }

    const name = selectedFile.name;
    const isImage = /\.(jpg|jpeg|png|webp)$/i.test(name);
    if (analysisType === 'Video Forensics') {
      if (!/\.(mp4|mov|webm)$/i.test(name) || selectedFile.size > 100 * 1024 * 1024) {
        setErrorMessage('Choose an MP4, MOV, or WebM file up to 100 MB.');
        return;
      }
      navigate('/video', { state: { videoFile: selectedFile } });
      return;
    }
    if (analysisType === 'Text Forensics') {
      if (isImage) {
        if (selectedFile.size > 10 * 1024 * 1024) {
          setErrorMessage('Choose a screenshot up to 10 MB.');
          return;
        }
        navigate('/text', { state: { textImage: selectedFile } });
      } else if (/\.txt$/i.test(name)) {
        if (selectedFile.size > 48000) {
          setErrorMessage('Use a text file with up to 12,000 characters.');
          return;
        }
        try {
          const pastedText = await selectedFile.text();
          if (pastedText.length > 12000) {
            setErrorMessage('Use a text file with up to 12,000 characters.');
            return;
          }
          navigate('/text', { state: { pastedText } });
        } catch {
          setErrorMessage('The text file could not be read.');
        }
      } else {
        setErrorMessage('Choose a TXT file or screenshot, or paste text on the Check text page.');
      }
      return;
    }
    if (!isImage) {
      setErrorMessage('Choose a JPG, PNG, or WebP image.');
      return;
    }

    setIsAnalyzing(true);
    setScanStep(1);

    const step2Timer = setTimeout(() => setScanStep(2), 350);
    const step3Timer = setTimeout(() => setScanStep(3), 750);
    const step4Timer = setTimeout(() => setScanStep(4), 1150);

    const clearTimers = () => {
      clearTimeout(step2Timer);
      clearTimeout(step3Timer);
      clearTimeout(step4Timer);
    };

    try {
      const data = await analyzeImage(selectedFile);
      if (!data || !data.success) {
        throw new Error(data?.error || data?.detail || 'Forensic analysis failed to return valid metrics.');
      }

      clearTimers();
      setScanStep(4);
      applyRealAnalysisResult(data, selectedFile, previewUrl);
      setIsAnalyzing(false);
      navigate('/results');

    } catch (err) {
      clearTimers();
      setIsAnalyzing(false);
      setErrorMessage(err.message || "Forensic analysis failed. Unable to inspect target file.");
    }
  };

  if (isAnalyzing) {
    return (
      <Card className="p-8 my-6">
        <LoadingState
          step={scanStep}
          totalSteps={4}
          message={`Analyzing ${selectedFile ? selectedFile.name : 'Target Media'} with ${analysisType}...`}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Message Alert */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm flex items-start justify-between gap-3 shadow-lg shadow-red-500/10 animate-fade-in">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-400 hover:text-white text-xs font-mono px-2 py-1 rounded hover:bg-red-500/20 transition-colors shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Upload Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerUpload}
        className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
          dragOver
            ? 'border-blue-500 bg-blue-600/10 scale-[1.01]'
            : 'border-[#1F2937] hover:border-blue-500/50 bg-[#111827]/60 hover:bg-[#111827]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,.webm,.txt"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileChange(e.target.files[0]);
            }
          }}
        />

        {/* Laser scan line effect during hover */}
        <div className="absolute inset-x-4 top-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {selectedFile ? (
          <div
            className="flex flex-col items-center justify-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {previewUrl ? (
              <div className="relative w-36 h-36 rounded-xl overflow-hidden border border-blue-500/40 shadow-xl shadow-blue-500/10">
                <img
                  src={previewUrl}
                  alt="File preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="p-1 rounded-full bg-black/70 text-gray-300 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <File className="w-10 h-10" />
              </div>
            )}

            <div>
              <p className="text-base font-semibold text-white">{selectedFile.name}</p>
              <p className="text-xs text-gray-400 font-mono">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for analysis
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }}
              >
                Remove File
              </Button>
              <Button variant="outline" size="sm" onClick={triggerUpload}>
                Change File
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <UploadCloud className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-white">Drop your file here</h3>
              <p className="text-sm text-gray-400">
                or <span className="text-blue-400 underline underline-offset-2">browse from your device</span>
              </p>
            </div>

            {/* Supported format tags */}
            <div className="pt-3 flex flex-wrap items-center justify-center gap-1.5 max-w-md">
              <span className="text-xs text-gray-400 mr-1">Supported:</span>
              {supportedFormats.map((f) => (
                <span
                  key={f.ext}
                  className="text-[11px] font-mono px-2 py-0.5 rounded bg-gray-800/80 text-gray-300 border border-gray-700"
                >
                  {f.ext}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Analysis Type Selection */}
      <div className="space-y-3">
        <label className="block text-xs font-mono uppercase tracking-wider text-gray-400">
          Analysis Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {analysisTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = analysisType === type.id;
            return (
              <div
                key={type.id}
                onClick={() => setAnalysisType(type.id)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                  isSelected
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                    : 'bg-[#111827] border-[#1F2937] text-gray-300 hover:border-gray-600'
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{type.id}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-0.5">{type.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#1F2937]">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
          <span>Multi-modal model scan pipeline loaded (v4.2)</span>
        </div>

        <Button
          variant="primary"
          size="lg"
          className="w-full sm:w-auto px-8"
          icon={Play}
          onClick={handleStartAnalysis}
        >
          Start Analysis
        </Button>
      </div>
    </div>
  );
}
