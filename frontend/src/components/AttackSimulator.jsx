import React, { useState } from 'react';
import { Play, ShieldAlert, Zap, KeyRound, Radio } from 'lucide-react';
import { triggerAttackSimulation } from '../services/api';

const AttackSimulator = () => {
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handleTrigger = async (type) => {
    try {
      setActiveSimulation(type);
      setStatusMsg(`Simulating ${type} vector for 10 seconds...`);
      const res = await triggerAttackSimulation(type, 10);
      setTimeout(() => {
        setActiveSimulation(null);
        setStatusMsg('');
      }, 10000);
    } catch (err) {
      console.error('Simulation trigger failed:', err);
      setActiveSimulation(null);
      setStatusMsg('Simulation trigger failed.');
    }
  };

  return (
    <div className="bg-[#1E293B] p-4 rounded-2xl border border-[#334155] mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-pink-900/40 text-[#EC4899] rounded-xl">
          <Play className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs font-bold text-white uppercase tracking-wider block">
            SOC Attack Simulation Toolbar (Demo Controls)
          </span>
          <span className="text-[11px] text-slate-400">
            Inject synthetic telemetry spikes into the 12-feature engine to test live alerts & WebSockets
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-3 w-full sm:w-auto">
        <button
          onClick={() => handleTrigger('DDOS')}
          disabled={activeSimulation !== null}
          className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSimulation === 'DDOS'
              ? 'bg-rose-600 text-white animate-pulse border-rose-400'
              : 'bg-rose-950/60 text-rose-300 border-rose-800/60 hover:bg-rose-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Simulate DDoS</span>
        </button>

        <button
          onClick={() => handleTrigger('BRUTEFORCE')}
          disabled={activeSimulation !== null}
          className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSimulation === 'BRUTEFORCE'
              ? 'bg-pink-600 text-white animate-pulse border-pink-400'
              : 'bg-pink-950/60 text-pink-300 border-pink-800/60 hover:bg-pink-900'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Simulate Brute Force</span>
        </button>

        <button
          onClick={() => handleTrigger('PORT_SCAN')}
          disabled={activeSimulation !== null}
          className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
            activeSimulation === 'PORT_SCAN'
              ? 'bg-amber-600 text-white animate-pulse border-amber-400'
              : 'bg-amber-950/60 text-amber-300 border-amber-800/60 hover:bg-amber-900'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Simulate Port Scan</span>
        </button>
      </div>
    </div>
  );
};

export default AttackSimulator;
