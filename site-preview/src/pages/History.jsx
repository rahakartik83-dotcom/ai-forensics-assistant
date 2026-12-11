import React, { useState, useMemo } from 'react';
import { Search, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import AnalysisTable from '../components/forensics/AnalysisTable';
import { useForensics } from '../context/ForensicsContext';

export default function History() {
  const { history } = useForensics();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const filterTabs = ['All', 'Images', 'Videos', 'Text'];

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      // Filter by type
      const matchesType =
        activeFilter === 'All' ||
        (activeFilter === 'Images' && item.fileType === 'image') ||
        (activeFilter === 'Videos' && item.fileType === 'video') ||
        (activeFilter === 'Text' && item.fileType === 'text');

      // Filter by search query
      const matchesSearch =
        item.file.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.result.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesType && matchesSearch;
    });
  }, [history, searchTerm, activeFilter]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <PageHeader
        badge="LOG & AUDIT"
        title="Analysis History"
        subtitle="Search, filter, and inspect past digital forensic examinations."
        actions={
          <Link to="/analyze">
            <Button variant="primary" size="sm" icon={UploadCloud}>
              New Analysis
            </Button>
          </Link>
        }
      />

      {/* Search & Filter Toolbar */}
      <Card className="p-4 bg-[#0D1117] border-[#1F2937]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Search Bar */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by file name, ID, or result..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#111827] border border-[#1F2937] rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#111827] border border-[#1F2937] w-full sm:w-auto overflow-x-auto">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  activeFilter === tab
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Results Count & Status */}
      <div className="flex items-center justify-between text-xs font-mono text-gray-400 px-1">
        <span>Showing {filteredHistory.length} forensic records</span>
        <span>Environment: Read-Only Audit Log</span>
      </div>

      {/* History Table */}
      <Card className="p-4 overflow-hidden">
        {filteredHistory.length > 0 ? (
          <AnalysisTable analyses={filteredHistory} showActions={true} />
        ) : (
          <div className="text-center py-12">
            <p className="text-sm text-gray-400">No forensic records found matching your filter.</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearchTerm('');
                setActiveFilter('All');
              }}
            >
              Reset Filters
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
