import React, { useState } from 'react';
import { Cpu, Server, Code2 } from 'lucide-react';
import DeviceCodeGenerator from './DeviceCodeGenerator';
import DockerConfigGenerator from './DockerConfigGenerator';

const CodeGenHub = () => {
  const [activeTab, setActiveTab] = useState('device');

  return (
    <div className="space-y-6">
      
      {/* Top Navigation Hub Bar */}
      <div className="bg-[#1E293B] p-2 rounded-2xl border border-[#334155] flex items-center justify-between shadow-xl">
        <div className="flex items-center space-x-2">
          <div className="p-2.5 bg-[#0F172A] rounded-xl border border-[#334155] text-[#2563EB]">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-black text-white tracking-tight">
              TALAN SOC Code & Infrastructure Generator Hub
            </h1>
            <p className="text-[11px] text-slate-400">
              Automated production script synthesizer for IoT endpoints & Mosquitto container bundles
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex space-x-2 bg-[#0F172A] p-1.5 rounded-xl border border-[#334155]">
          <button
            onClick={() => setActiveTab('device')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'device'
                ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
            }`}
          >
            <Cpu className="w-4 h-4 text-[#84CC16]" />
            <span>1. IoT Device Client Generator</span>
          </button>

          <button
            onClick={() => setActiveTab('docker')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'docker'
                ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white hover:bg-[#1E293B]'
            }`}
          >
            <Server className="w-4 h-4 text-[#EC4899]" />
            <span>2. Mosquitto Docker Infrastructure</span>
          </button>
        </div>
      </div>

      {/* Active Tab View */}
      {activeTab === 'device' ? (
        <DeviceCodeGenerator />
      ) : (
        <DockerConfigGenerator />
      )}

    </div>
  );
};

export default CodeGenHub;
