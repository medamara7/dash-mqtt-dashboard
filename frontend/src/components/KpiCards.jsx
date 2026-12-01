import React from 'react';
import { ShieldCheck, ShieldAlert, Zap, KeyRound, Activity } from 'lucide-react';

const KpiCards = ({ telemetryData }) => {
  const metrics = telemetryData?.metrics || {};
  const attackType = telemetryData?.attack_type || 'NORMAL';
  const isAttack = attackType !== 'NORMAL';

  const msgsSec = metrics.messages_per_second || 0;
  const msgsMin = metrics.messages_per_minute || 0;
  const authFailsSec = metrics.auth_failures_per_second || 0;
  const authAttSec = metrics.auth_attempts_per_second || 0;
  const sysMsgsSec = metrics.sys_messages_per_second || 0;
  const sysBytesSec = metrics.sys_bytes_per_second || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      
      {/* KPI 1: System Status */}
      <div className={`p-5 rounded-2xl border transition-all duration-300 ${
        isAttack 
          ? 'bg-rose-950/40 border-rose-600/80 talan-glow-alert animate-pulse' 
          : 'bg-[#1E293B] border-[#334155] hover:border-emerald-500/50'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            System Security Status
          </span>
          {isAttack ? (
            <div className="p-2 bg-rose-900/60 text-rose-400 rounded-xl">
              <ShieldAlert className="w-6 h-6 animate-bounce" />
            </div>
          ) : (
            <div className="p-2 bg-emerald-900/40 text-[#84CC16] rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
          )}
        </div>

        <div className="mt-4">
          <div className={`text-2xl font-black tracking-tight ${isAttack ? 'text-rose-400' : 'text-[#84CC16]'}`}>
            {isAttack ? attackType : 'NORMAL (HEALTHY)'}
          </div>
          <div className="text-xs font-medium text-slate-400 mt-1">
            {isAttack 
              ? `Confidence: ${telemetryData?.confidence || 95}%`
              : `Protection Active • Heuristics Guard ON`}
          </div>
        </div>
      </div>

      {/* KPI 2: Message Rate */}
      <div className="bg-[#1E293B] p-5 rounded-2xl border border-[#334155] hover:border-[#2563EB]/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Application Message Rate
          </span>
          <div className="p-2 bg-blue-900/40 text-[#2563EB] rounded-xl">
            <Zap className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-2">
            <span>{msgsSec.toFixed(1)}</span>
            <span className="text-sm font-semibold text-slate-400">msgs/sec</span>
          </div>
          <div className="text-xs font-medium text-slate-400 mt-1 flex justify-between">
            <span>60s Total: {msgsMin.toFixed(0)} msgs</span>
            <span className="text-emerald-400">Avg Payload: {metrics.payload_size?.toFixed(0) || 0} B</span>
          </div>
        </div>
      </div>

      {/* KPI 3: Auth Failures */}
      <div className={`p-5 rounded-2xl border transition-all ${
        authFailsSec > 1.0 
          ? 'bg-amber-950/30 border-amber-600/70 text-amber-300' 
          : 'bg-[#1E293B] border-[#334155] hover:border-[#EC4899]/50'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Authentication Failures
          </span>
          <div className="p-2 bg-pink-900/40 text-[#EC4899] rounded-xl">
            <KeyRound className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-2">
            <span className={authFailsSec > 0 ? 'text-[#EC4899]' : 'text-white'}>
              {authFailsSec.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-slate-400">fails/sec</span>
          </div>
          <div className="text-xs font-medium text-slate-400 mt-1 flex justify-between">
            <span>Attempts: {authAttSec.toFixed(1)}/sec</span>
            <span>Clients: {metrics.connected_clients || 0}</span>
          </div>
        </div>
      </div>

      {/* KPI 4: $SYS Rate */}
      <div className="bg-[#1E293B] p-5 rounded-2xl border border-[#334155] hover:border-[#84CC16]/50 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            $SYS Broker Rate
          </span>
          <div className="p-2 bg-emerald-900/40 text-[#84CC16] rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="mt-4">
          <div className="text-2xl font-black text-white tracking-tight flex items-baseline gap-2">
            <span>{sysMsgsSec.toFixed(1)}</span>
            <span className="text-sm font-semibold text-slate-400">$SYS msgs/sec</span>
          </div>
          <div className="text-xs font-medium text-slate-400 mt-1 flex justify-between">
            <span>{sysBytesSec.toFixed(0)} bytes/sec</span>
            <span className="text-slate-400">Delta: {metrics.sys_messages_change?.toFixed(0) || 0}</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default KpiCards;
