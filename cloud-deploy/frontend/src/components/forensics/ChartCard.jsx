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

export function ActivityChartCard({ history = [] }) {
  const byType = ['image', 'video', 'text'].map((ft) => {
    const items = history.filter((item) => item.fileType === ft);
    return {
      name: ft.charAt(0).toUpperCase() + ft.slice(1),
      analyses: items.length,
      aiDetected: items.filter((item) => item.statusType === 'danger').length,
    };
  });

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-base font-semibold text-white">Analysis Activity</h4>
          <p className="text-xs text-gray-400">Verification volume &amp; AI detection by modality</p>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-gray-500 font-mono">
          No analyses recorded yet. Upload an image, video, or text to populate activity.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={byType} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                allowDecimals={false}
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
      )}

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

export function DistributionChartCard({ history = [] }) {
  const distribution = [
    { name: 'AI Detected', value: history.filter((i) => i.statusType === 'danger').length, color: '#EF4444' },
    { name: 'Authentic / Clear', value: history.filter((i) => i.statusType === 'success').length, color: '#10B981' },
    { name: 'Mixed / Review', value: history.filter((i) => i.statusType === 'warning').length, color: '#F59E0B' },
  ].filter((item) => item.value > 0);

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-base font-semibold text-white">Detection Distribution</h4>
          <p className="text-xs text-gray-400">Classification breakdown ratio</p>
        </div>
      </div>

      {distribution.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-xs text-gray-500 font-mono text-center px-4">
          Run your first inspection to view classification breakdown.
        </div>
      ) : (
        <>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomPieTooltip />} />
                <Pie
                  data={distribution}
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#111827" strokeWidth={2} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2 border-t border-[#1F2937] pt-3">
            {distribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-300">{item.name}</span>
                </div>
                <span className="font-mono font-medium text-white">{item.value} files</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
