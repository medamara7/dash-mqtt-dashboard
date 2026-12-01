import React from 'react';
import { X, ShieldAlert, Cpu, CheckCircle, FileText, Download, Sparkles } from 'lucide-react';
import { downloadAlertPdf } from '../services/api';

const AlertModal = ({ alert, onClose, onOpenAiReport }) => {
  if (!alert) return null;

  const features = alert.features || {};
  const featureEntries = Object.entries(features);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1E293B] border border-[#334155] rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-[#334155] flex items-center justify-between bg-[#0F172A]/80">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-rose-950/80 text-rose-400 rounded-2xl border border-rose-800/60">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-900/60 text-rose-300 border border-rose-700">
                  {alert.attack_type}
                </span>
                <span className="text-xs text-slate-400">Incident #{alert.id}</span>
              </div>
              <h2 className="text-xl font-black text-white mt-1">
                Security Incident Threat Snapshot & Vector Breakdown
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#334155] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#0F172A] p-4 rounded-2xl border border-[#334155]">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Timestamp</span>
              <span className="text-xs font-bold text-slate-200">
                {new Date(alert.timestamp).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Confidence Rating</span>
              <span className="text-sm font-black text-emerald-400">{alert.confidence}%</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Message Ingress Rate</span>
              <span className="text-sm font-black text-[#2563EB]">{alert.message_rate} msgs/s</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block uppercase">Auth Failures</span>
              <span className="text-sm font-black text-rose-400">{alert.auth_fail_rate} fails/s</span>
            </div>
          </div>

          {/* Remediation Action Plan */}
          <div className="bg-rose-950/30 border border-rose-800/40 p-4 rounded-2xl">
            <h3 className="text-sm font-bold text-rose-300 uppercase tracking-wider mb-2 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-rose-400" />
              Automated Incident Containment Playbook
            </h3>
            <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
              {alert.attack_type === 'DDOS' ? (
                <>
                  <li>Deploy IP rate-limiting rules on broker 192.168.1.200 (max 100 msgs/s per client).</li>
                  <li>Cap MQTT payload buffer allocations to maximum 1024 bytes per packet.</li>
                  <li>Isolate offending gateway subnet from critical PLC control networks.</li>
                </>
              ) : alert.attack_type === 'BRUTEFORCE' ? (
                <>
                  <li>Trigger automatic Fail2Ban IP lock after 5 consecutive auth failures.</li>
                  <li>Force credential rotation for active MQTT publisher clients.</li>
                  <li>Enforce mutual TLS (mTLS) client certificate verification.</li>
                </>
              ) : (
                <>
                  <li>Block unauthorized TCP port scanning hosts at edge firewall.</li>
                  <li>Restrict client topics using Mosquitto Access Control Lists (ACLs).</li>
                </>
              )}
            </ul>
          </div>

          {/* 12 ML Features Vector Table */}
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#2563EB]" />
                12 ML Schema Feature Telemetry Snapshot
              </span>
              <span className="text-[11px] text-slate-400 font-normal">Scikit-Learn RF Model Input</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {featureEntries.length === 0 ? (
                <p className="text-xs text-slate-500">No feature vector stored.</p>
              ) : (
                featureEntries.map(([key, val]) => (
                  <div key={key} className="bg-[#0F172A] p-2.5 rounded-xl border border-[#334155] flex justify-between items-center text-xs">
                    <span className="font-mono text-slate-400">{key}</span>
                    <span className="font-mono font-bold text-slate-100">
                      {typeof val === 'number' ? val.toFixed(2) : val}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#334155] bg-[#0F172A]/80 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Monitored Mosquitto Container • 192.168.1.200:1883
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                onClose();
                onOpenAiReport(alert);
              }}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20"
            >
              <Sparkles className="w-4 h-4 text-[#EC4899]" />
              <span>View Claude AI Report</span>
            </button>

            <button
              onClick={() => downloadAlertPdf(alert.id)}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-pink-950/60 hover:bg-[#EC4899] text-[#EC4899] hover:text-white font-semibold text-xs transition-all border border-pink-800/60"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AlertModal;
