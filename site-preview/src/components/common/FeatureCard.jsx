import React from 'react';
import Card from './Card';
import { ArrowRight, Image as ImageIcon, Video, FileCode, Scan, FileText, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const ICON_MAP = {
  ImageIcon: ImageIcon,
  VideoIcon: Video,
  FileCodeIcon: FileCode,
  ScanIcon: Scan,
  FileTextIcon: FileText,
  ShieldCheckIcon: ShieldCheck,
};

export default function FeatureCard({ feature, index }) {
  const IconComponent = ICON_MAP[feature.icon] || ShieldCheck;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="h-full"
    >
      <Card
        hover
        className="group relative p-6 h-full flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#111827] to-[#0d1117] border-[#1F2937] hover:border-blue-500/50 transition-all duration-300"
      >
        {/* Ambient background glow on hover */}
        <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-600/10 rounded-full blur-2xl group-hover:bg-blue-600/20 transition-all duration-300 pointer-events-none" />

        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:text-blue-300 group-hover:scale-110 transition-all duration-300">
              <IconComponent className="w-6 h-6" />
            </div>
            {feature.badge && (
              <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700">
                {feature.badge}
              </span>
            )}
          </div>

          <h4 className="text-lg font-semibold text-white group-hover:text-blue-200 transition-colors mb-2">
            {feature.title}
          </h4>

          <p className="text-sm text-gray-400 leading-relaxed">
            {feature.description}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[#1F2937]/80 flex items-center justify-between text-xs font-medium text-gray-400 group-hover:text-blue-400 transition-colors">
          <span>Forensic Inspection</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </Card>
    </motion.div>
  );
}
