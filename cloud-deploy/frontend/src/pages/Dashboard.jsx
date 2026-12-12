import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  FileCheck2,
  Cpu,
  UploadCloud,
  ArrowRight,
  Info,
  Clock,
  Filter,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import AnalysisTable from '../components/forensics/AnalysisTable';
import { ActivityChartCard, DistributionChartCard } from '../components/forensics/ChartCard';
import { useForensics } from '../context/ForensicsContext';

export default function Dashboard() {
  const { history, user } = useForensics();
  const totalCount = history.length;
  const aiCount = history.filter((item) => item.statusType === 'danger').length;
  const authenticCount = history.filter((item) => item.statusType === 'success').length;
  const suspiciousCount = history.filter((item) => item.statusType === 'warning').length;

  return (
    <div className="space-y-8">
      {/* Top Welcome Header */}
      <PageHeader
        badge="SECURITY STATUS: ACTIVE"
        title={`Welcome, ${(user?.name || 'Analyst').split(' ')[0]}`}
        subtitle="Here's your forensic analysis overview."
        actions={
          <div className="flex items-center gap-3">
            <Link to="/history">
              <Button variant="secondary" size="sm">
                View History
              </Button>
            </Link>
            <Link to="/analyze">
              <Button variant="primary" size="sm" icon={UploadCloud}>
                New Analysis
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Analyses"
          value={String(totalCount)}
          description="Files inspected in your workspace"
          icon={Cpu}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10 border-blue-500/20"
        />
        <StatCard
          title="AI Detected"
          value={String(aiCount)}
          description="Synthetic content flags"
          icon={ShieldAlert}
          iconColor="text-red-400"
          iconBg="bg-red-500/10 border-red-500/20"
        />
        <StatCard
          title="Authentic / Clear"
          value={String(authenticCount)}
          description="No strong AI signs found"
          icon={ShieldCheck}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10 border-emerald-500/20"
        />
        <StatCard
          title="Mixed / Review"
          value={String(suspiciousCount)}
          description="Inconclusive or partial signals"
          icon={FileCheck2}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/10 border-purple-500/20"
        />
      </div>

      {/* Charts Section: Analysis Activity & Detection Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityChartCard history={history} />
        </div>
        <div>
          <DistributionChartCard history={history} />
        </div>
      </div>

      {/* Recent Analyses Section */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-semibold text-white">Recent Analyses</h3>
            <p className="text-xs text-gray-400">Latest media artifacts submitted to the forensic pipeline</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/history">
              <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="right">
                Full Log
              </Button>
            </Link>
          </div>
        </div>

        {/* Table */}
        <AnalysisTable analyses={history.slice(0, 5)} showActions={true} />
      </Card>
    </div>
  );
}
