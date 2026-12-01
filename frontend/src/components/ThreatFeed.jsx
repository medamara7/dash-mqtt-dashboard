import React, { useState, useEffect } from 'react';
import { ShieldAlert, Eye, FileText, Download, Filter, RefreshCw, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { fetchAlerts, downloadAlertPdf } from '../services/api';

const ThreatFeed = ({ newAlertEvent, onSelectAlert, onOpenAiReport }) => {
  const [alerts, setAlerts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [attackFilter, setAttackFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const loadAlerts = async (targetPage = 1, filter = attackFilter) => {
    setLoading(true);
    try {
      const data = await fetchAlerts(targetPage, 6, filter);
      setAlerts(data.alerts || []);
      setTotalPages(data.pages || 1);
      setPage(data.page || 1);
    } catch (err) {
      console.error('Failed to load alert history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts(1, attackFilter);
  }, [attackFilter]);

  // Prepend live WebSocket alert if emitted
  useEffect(() => {
    if (newAlertEvent) {
      setAlerts((prev) => [newAlertEvent, ...prev.slice(0, 5)]);
    }
  }, [newAlertEvent]);

  return (
    <div className="bg-[#1E293B] rounded-2xl border border-[#334155] p-6 mb-8 shadow-2xl">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-rose-950/80 text-rose-400 rounded-xl border border-rose-800/60">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white tracking-tight">
              Real-Time Security Threat Incident Feed
            </h2>
            <p className="text-xs text-slate-400">
              Live threat events flagged by 12-feature ML model & log tailer worker
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-[#0F172A] px-3 py-1.5 rounded-xl border border-[#334155] text-xs font-semibold">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={attackFilter}
              onChange={(e) => setAttackFilter(e.target.value)}
              className="bg-transparent text-white focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-[#0F172A]">All Threat Types</option>
              <option value="DDOS" className="bg-[#0F172A]">DDoS Attacks</option>
              <option value="BRUTEFORCE" className="bg-[#0F172A]">Brute Force</option>
              <option value="PORT_SCAN" className="bg-[#0F172A]">Port Scan</option>
            </select>
          </div>

          <button
            onClick={() => loadAlerts(page, attackFilter)}
            className="p-2 rounded-xl bg-[#0F172A] border border-[#334155] hover:bg-[#334155] text-slate-300 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#2563EB]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Alert Feed Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#334155] text-[11px] font-extrabold uppercase tracking-wider text-slate-400 bg-[#0F172A]/50">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Attack Vector</th>
              <th className="py-3 px-4">Confidence</th>
              <th className="py-3 px-4">Message Rate</th>
              <th className="py-3 px-4">Auth Failures</th>
              <th className="py-3 px-4 text-right">Actions & AI Reports</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#334155] text-sm font-medium">
            {alerts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500 text-xs">
                  No security threat incidents logged matching current filter.
                </td>
              </tr>
            ) : (
              alerts.map((alertItem) => (
                <tr key={alertItem.id} className="hover:bg-slate-800/60 transition-colors">
                  
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                    {new Date(alertItem.timestamp).toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      alertItem.attack_type === 'DDOS'
                        ? 'bg-rose-950 text-rose-400 border border-rose-800/60'
                        : alertItem.attack_type === 'BRUTEFORCE'
                        ? 'bg-pink-950 text-[#EC4899] border border-pink-800/60'
                        : 'bg-amber-950 text-amber-400 border border-amber-800/60'
                    }`}>
                      {alertItem.attack_type}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs text-emerald-400 font-bold">
                    {alertItem.confidence}%
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs text-slate-200">
                    {alertItem.message_rate} msgs/s
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs text-rose-300">
                    {alertItem.auth_fail_rate} fails/s
                  </td>

                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => onSelectAlert(alertItem)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#334155]/60 hover:bg-[#334155] text-slate-200 font-semibold text-xs transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>

                    <button
                      onClick={() => onOpenAiReport(alertItem)}
                      className="inline-flex items-center space-x-1 px-3 py-1 rounded-lg bg-[#2563EB]/20 text-[#2563EB] hover:bg-[#2563EB] hover:text-white font-semibold text-xs transition-all border border-[#2563EB]/40 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" />
                      <span>AI Report</span>
                    </button>

                    <button
                      onClick={() => downloadAlertPdf(alertItem.id)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-pink-950/60 text-[#EC4899] hover:bg-[#EC4899] hover:text-white font-semibold text-xs transition-all border border-pink-800/60"
                      title="Download PDF Incident Report"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between mt-4 text-xs font-medium text-slate-400">
        <span>Page {page} of {totalPages}</span>
        <div className="flex space-x-2">
          <button
            disabled={page <= 1}
            onClick={() => loadAlerts(page - 1)}
            className="p-1.5 rounded-lg bg-[#0F172A] border border-[#334155] hover:bg-[#334155] disabled:opacity-40 text-slate-300 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => loadAlerts(page + 1)}
            className="p-1.5 rounded-lg bg-[#0F172A] border border-[#334155] hover:bg-[#334155] disabled:opacity-40 text-slate-300 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
};

export default ThreatFeed;
