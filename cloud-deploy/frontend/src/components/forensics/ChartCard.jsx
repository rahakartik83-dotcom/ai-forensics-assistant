import React from 'react';
import Card from '../common/Card';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ACTIVITY_CHART_DATA, DISTRIBUTION_CHART_DATA } from '../../data/mockData';

// Custom dark theme tooltip for Area chart
function CustomAreaTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="p-3 bg-[#0D1117] border border-[#1F2937] rounded-lg shadow-xl text-xs font-mono">
        <p className="text-gray-300 font-bold mb-1">{label}</p>
        <p className="text-blue-400">Total Analyses: {payload[0].value}</p>
        {payload[1] && (
          <p className="text-red-400">AI Flagged: {payload[1].value}</p>
        )}
      </div>
    );
  }
  return null;
}

// Custom dark theme tooltip for Pie chart
function CustomPieTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    return (
      <div className="p-2.5 bg-[#0D1117] border border-[#1F2937] rounded-lg shadow-xl text-xs font-mono">
        <p className="font-bold text-white">{payload[0].name}</p>
        <p className="text-gray-300">{payload[0].value} files</p>
      </div>
    );
  }
  return null;
}

export function ActivityChartCard() {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-base font-semibold text-white">Analysis Activity</h4>
          <p className="text-xs text-gray-400">Daily verification volume & AI detection trend</p>
        </div>
        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
          Demo Sample
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={ACTIVITY_CHART_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAnalyses" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorAi" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="name"
              stroke="#4B5563"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#1F2937' }}
            />
            <YAxis
              stroke="#4B5563"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#1F2937' }}
            />
            <Tooltip content={<CustomAreaTooltip />} />
            <Area
              type="monotone"
              dataKey="analyses"
              name="Analyses"
              stroke="#3B82F6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorAnalyses)"
            />
            <Area
              type="monotone"
              dataKey="aiDetected"
              name="AI Detected"
              stroke="#EF4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorAi)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1F2937] flex items-center justify-center gap-6 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          <span>Total Scanned</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span>AI Generated Inferences</span>
        </div>
      </div>
    </Card>
  );
}

export function DistributionChartCard() {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-base font-semibold text-white">Detection Distribution</h4>
          <p className="text-xs text-gray-400">Classification breakdown ratio</p>
        </div>
        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
          Demo Sample
        </span>
      </div>

      <div className="h-64 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomPieTooltip />} />
            <Pie
              data={DISTRIBUTION_CHART_DATA}
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {DISTRIBUTION_CHART_DATA.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="#111827" strokeWidth={2} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 space-y-2 border-t border-[#1F2937] pt-3">
        {DISTRIBUTION_CHART_DATA.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-gray-300">{item.name}</span>
            </div>
            <span className="font-mono font-medium text-white">{item.value} files</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
