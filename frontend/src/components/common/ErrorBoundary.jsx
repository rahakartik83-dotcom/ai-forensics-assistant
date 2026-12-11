import React from 'react';
import { AlertTriangle, RefreshCw, Home as HomeIcon } from 'lucide-react';
import Card from './Card';
import Button from './Button';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Forensics UI Runtime Crash caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07090D] flex items-center justify-center p-6 text-white font-sans">
          <Card className="max-w-lg w-full p-8 bg-[#0D1117] border-red-500/40 shadow-2xl shadow-red-500/10 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-8 h-8" />
            </div>
            
            <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Forensic Session Recovered</h2>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              An unexpected render issue occurred while formatting forensic telemetry. The system prevented application freeze.
            </p>

            <div className="bg-[#07090D] rounded-lg p-3 text-left font-mono text-xs text-red-300 border border-red-500/20 mb-6 overflow-x-auto max-h-32">
              {this.state.error?.message || 'Unknown render exception'}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                variant="primary"
                icon={RefreshCw}
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.href = '/analyze';
                }}
              >
                Analyze New Target
              </Button>
              <Button
                variant="secondary"
                icon={HomeIcon}
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.href = '/dashboard';
                }}
              >
                Return to Lab
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

