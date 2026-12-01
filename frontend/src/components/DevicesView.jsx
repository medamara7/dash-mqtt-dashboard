import React, { useState, useEffect } from 'react';
import { Server, Plus, Search, Radio, CheckCircle, AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { fetchDevices, createDevice } from '../services/api';

const DevicesView = () => {
  const [devices, setDevices] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    ip_address: '',
    topics: '#',
    status: 'ONLINE'
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadDevices = async () => {
    try {
      const data = await fetchDevices();
      setDevices(data);
    } catch (err) {
      console.error('Failed to load devices:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.ip_address) return;
    try {
      await createDevice(formData);
      setIsModalOpen(false);
      setFormData({ name: '', ip_address: '', topics: '#', status: 'ONLINE' });
      loadDevices();
    } catch (err) {
      console.error('Error creating device:', err);
    }
  };

  const filteredDevices = devices.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.ip_address.includes(search) ||
    d.topics.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="bg-[#1E293B] p-6 rounded-2xl border border-[#334155] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-950/80 text-[#84CC16] rounded-2xl border border-emerald-800/40">
            <Server className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white tracking-tight">
              Monitored IoT Device Inventory & Telemetry Nodes
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Active edge nodes transmitting application payloads to Eclipse Mosquitto (192.168.1.200:1883)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          {/* Search bar */}
          <div className="flex items-center bg-[#0F172A] px-3 py-2 rounded-xl border border-[#334155] text-xs w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search devices or IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-white focus:outline-none w-full"
            />
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add IoT Node</span>
          </button>
        </div>
      </div>

      {/* Device Table */}
      <div className="bg-[#1E293B] rounded-2xl border border-[#334155] p-6 overflow-x-auto shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#334155] text-[11px] font-extrabold uppercase tracking-wider text-slate-400 bg-[#0F172A]/50">
              <th className="py-3 px-4">Node Name</th>
              <th className="py-3 px-4">IP Address</th>
              <th className="py-3 px-4">Subscribed MQTT Topics</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Last Telemetry</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#334155] text-sm font-medium">
            {filteredDevices.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 text-xs">
                  No monitored IoT devices found matching search.
                </td>
              </tr>
            ) : (
              filteredDevices.map((device) => (
                <tr key={device.id} className="hover:bg-slate-800/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-[#2563EB]" />
                    <span>{device.name}</span>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs text-blue-400">
                    {device.ip_address}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                    {device.topics}
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      device.status === 'ONLINE'
                        ? 'bg-emerald-950 text-[#84CC16] border border-emerald-800/60'
                        : device.status === 'WARNING'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800/60'
                        : 'bg-rose-950 text-rose-400 border border-rose-800/60'
                    }`}>
                      {device.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-400">
                    {device.last_seen ? new Date(device.last_seen).toLocaleString() : 'Just now'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Device Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#1E293B] border border-[#334155] rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-[#334155] pb-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#2563EB]" />
                Register Monitored IoT Device
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
              <div>
                <label className="text-slate-300 block mb-1">Device Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Smart Meter Node 4"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">IP Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 192.168.1.145"
                  value={formData.ip_address}
                  onChange={(e) => setFormData({ ...formData, ip_address: e.target.value })}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">MQTT Topics Filter</label>
                <input
                  type="text"
                  placeholder="e.g. sensors/temperature/#"
                  value={formData.topics}
                  onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-[#334155]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#334155] text-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-semibold shadow-lg shadow-blue-500/20 transition-all"
                >
                  Save Device
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DevicesView;
