import React from 'react';
import { Shield, Radio, Activity, Cpu, Server, AlertTriangle, FileText, Code2 } from 'lucide-react';

const Header = ({ activeTab, setActiveTab, isConnected, currentStatus }) => {
  const isAttack = currentStatus === 'ATTACK_DETECTED';

  return (
    <header className="bg-[#1E293B] border-b border-[#334155] sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 bg-[#0F172A] px-3 py-2 rounded-xl border border-[#334155]">
              <img
                src="/assets/talan_logo.png"
                alt="TALAN Logo"
                className="h-10 w-auto object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                }}
              />
              <div className="h-8 w-px bg-[#334155]" />
              <div>
                <span className="text-xs font-semibold tracking-wider text-[#EC4899] uppercase block">
                  TALAN Tunisia
                </span>
                <span className="text-sm font-extrabold text-white tracking-tight flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#2563EB]" />
                  IoT MQTT SOC Dashboard
                </span>
              </div>
            </div>

            {/* Live Socket Status Badge */}
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              isConnected 
                ? 'bg-emerald-950/60 text-[#84CC16] border-[#84CC16]/40' 
                : 'bg-rose-950/60 text-rose-400 border-rose-800/40'
            }`}>
              <Radio className={`w-3.5 h-3.5 ${isConnected ? 'animate-pulse text-[#84CC16]' : 'text-rose-500'}`} />
              <span>{isConnected ? 'LIVE SOCKET' : 'DISCONNECTED'}</span>
            </div>

            {/* Attack Banner Warning if Attack Active */}
            {isAttack && (
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-950 text-rose-400 border border-rose-600 animate-pulse-fast">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>THREAT IN PROGRESS</span>
              </div>
            )}
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-2 bg-[#0F172A] p-1.5 rounded-xl border border-[#334155]">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>SOC Live</span>
            </button>

            <button
              onClick={() => setActiveTab('codegen')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'codegen'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
              }`}
            >
              <Code2 className="w-4 h-4 text-[#84CC16]" />
              <span>Code Generator</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'reports'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
              }`}
            >
              <FileText className="w-4 h-4 text-[#EC4899]" />
              <span>AI Reports</span>
            </button>

            <button
              onClick={() => setActiveTab('model')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'model'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Model Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab('devices')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'devices'
                  ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
              }`}
            >
              <Server className="w-4 h-4" />
              <span>Monitored Devices</span>
            </button>
          </nav>

        </div>
      </div>
    </header>
  );
};

export default Header;
