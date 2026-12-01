import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { Activity, ShieldAlert } from 'lucide-react';

const TelemetryCharts = ({ telemetryData }) => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!telemetryData) return;

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    const metrics = telemetryData.metrics || {};

    const newPoint = {
      time: timeLabel,
      appMsgs: metrics.messages_per_second || 0,
      sysMsgs: metrics.sys_messages_per_second || 0,
      authFails: metrics.auth_failures_per_second || 0,
      authAttempts: metrics.auth_attempts_per_second || 0,
      attack: telemetryData.attack_type !== 'NORMAL'
    };

    setHistory((prev) => {
      const next = [...prev, newPoint];
      return next.slice(-25); // Keep last 25 seconds of telemetry data
    });
  }, [telemetryData]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      
      {/* Real-time Dual-Line Traffic Chart */}
      <div className="bg-[#1E293B] p-6 rounded-2xl border border-[#334155]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#2563EB]" />
              Real-Time Traffic Telemetry
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Application Messages vs Broker $SYS Telemetry Rate
            </p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-[#2563EB]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> App Msgs/s
            </span>
            <span className="flex items-center gap-1.5 text-[#84CC16]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16]" /> $SYS Msgs/s
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="appGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="sysGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#84CC16" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#84CC16" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94A3B8" tick={{ fontSize: 11 }} />
              <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#FFF'
                }}
              />
              <Area
                type="monotone"
                dataKey="appMsgs"
                name="App Traffic (msgs/s)"
                stroke="#2563EB"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#appGradient)"
              />
              <Area
                type="monotone"
                dataKey="sysMsgs"
                name="$SYS Traffic (msgs/s)"
                stroke="#84CC16"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#sysGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Real-time Auth Failures Line Chart */}
      <div className="bg-[#1E293B] p-6 rounded-2xl border border-[#334155]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#EC4899]" />
              Authentication Failure Rate
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live Log-Tailer Auth Failures & Connection Attempts
            </p>
          </div>
          <div className="flex items-center space-x-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-[#EC4899]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" /> Failures/s
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Attempts/s
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94A3B8" tick={{ fontSize: 11 }} />
              <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#FFF'
                }}
              />
              <Line
                type="monotone"
                dataKey="authFails"
                name="Auth Failures/s"
                stroke="#EC4899"
                strokeWidth={3}
                dot={{ fill: '#EC4899', r: 3 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="authAttempts"
                name="Auth Attempts/s"
                stroke="#64748B"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default TelemetryCharts;
