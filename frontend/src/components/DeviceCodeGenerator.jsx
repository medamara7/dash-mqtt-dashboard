import React, { useState, useEffect } from 'react';
import { Cpu, Zap, Shield, Key, Server, Hash, Clock, Box, AlertCircle, CheckCircle, RefreshCw, Code } from 'lucide-react';
import CodePreview from './CodePreview';
import { generateDeviceCode } from '../services/api';

const DeviceCodeGenerator = () => {
  const [formData, setFormData] = useState({
    device_name: 'sensor-gateway-node1',
    broker_ip: '192.168.1.200',
    broker_port: 1883,
    topics: 'factory/temperature, factory/humidity',
    frequency: 1.0,
    payload_size: 100,
    username: 'talan_admin',
    password: 'SecurePass123!',
    use_tls: false,
    language: 'python'
  });

  const [generatedCode, setGeneratedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const languages = [
    { id: 'python', name: 'Python', ext: 'py', label: 'Python (Paho MQTT)' },
    { id: 'nodejs', name: 'Node.js', ext: 'js', label: 'Node.js (mqtt.js)' },
    { id: 'go', name: 'Go', ext: 'go', label: 'Go (paho.golang)' },
    { id: 'arduino', name: 'Arduino', ext: 'ino', label: 'Arduino C++ (PubSubClient)' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = () => {
    setErrorMessage('');
    if (!formData.device_name.trim()) {
      setErrorMessage('Device Name is required.');
      return false;
    }
    if (!formData.broker_ip.trim()) {
      setErrorMessage('Broker IP is required.');
      return false;
    }
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipPattern.test(formData.broker_ip.trim())) {
      setErrorMessage('Invalid Broker IP address format (e.g. 192.168.1.200).');
      return false;
    }
    if (!formData.broker_port || formData.broker_port < 1 || formData.broker_port > 65535) {
      setErrorMessage('Broker Port must be between 1 and 65535.');
      return false;
    }
    if (!formData.username.trim()) {
      setErrorMessage('Username is required for broker authentication.');
      return false;
    }
    if (!formData.password.trim()) {
      setErrorMessage('Password is required for broker authentication.');
      return false;
    }
    return true;
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await generateDeviceCode(formData);
      if (res && res.code) {
        setGeneratedCode(res.code);
      } else {
        setErrorMessage('Failed to generate device client code.');
      }
    } catch (err) {
      console.error('Generation error:', err);
      const apiErr = err.response?.data?.error || err.message || 'Error generating client code.';
      setErrorMessage(apiErr);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleGenerate();
  }, [formData.language]);

  const currentLang = languages.find((l) => l.id === formData.language) || languages[0];

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 flex items-center space-x-4 shadow-xl">
        <div className="p-3 bg-emerald-950/80 text-[#84CC16] rounded-2xl border border-emerald-800/60">
          <Cpu className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <span>IoT Device Client Code Generator</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 text-[#84CC16] border border-emerald-800/60 font-mono font-bold">
              Production Grade
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate auto-reconnecting MQTT client scripts across Python, Node.js, Go, and Arduino C++
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800/60 text-rose-300 flex items-center space-x-3 text-xs font-semibold">
          <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form Column */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleGenerate} className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 space-y-4 shadow-xl">
            
            {/* Language Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Target Programming Language
              </label>
              <div className="grid grid-cols-2 gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, language: lang.id }))}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                      formData.language === lang.id
                        ? 'bg-[#2563EB] text-white border-blue-400 shadow-md shadow-blue-500/20'
                        : 'bg-[#0F172A] text-slate-400 border-[#334155] hover:text-white'
                    }`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Device Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Device Name / ID</span>
              </label>
              <input
                type="text"
                name="device_name"
                value={formData.device_name}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                required
              />
            </div>

            {/* Broker IP & Port */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                  <Server className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Broker IP Address</span>
                </label>
                <input
                  type="text"
                  name="broker_ip"
                  value={formData.broker_ip}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                  <Hash className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Port</span>
                </label>
                <input
                  type="number"
                  name="broker_port"
                  value={formData.broker_port}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                  required
                />
              </div>
            </div>

            {/* Topics */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                <Code className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>MQTT Topics (comma-separated)</span>
              </label>
              <input
                type="text"
                name="topics"
                value={formData.topics}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
              />
            </div>

            {/* Frequency & Payload Size */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Frequency (Hz)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="frequency"
                  value={formData.frequency}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                  <Box className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Payload Size (B)</span>
                </label>
                <input
                  type="number"
                  name="payload_size"
                  value={formData.payload_size}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                />
              </div>
            </div>

            {/* Credentials */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#334155]">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                  <Key className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Username</span>
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center space-x-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Password</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                  required
                />
              </div>
            </div>

            {/* TLS Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#0F172A] border border-[#334155]">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200">Enable TLS Security</span>
              </div>
              <input
                type="checkbox"
                name="use_tls"
                checked={formData.use_tls}
                onChange={handleInputChange}
                className="w-4 h-4 rounded text-[#2563EB] bg-[#1E293B] border-[#334155] focus:ring-0 cursor-pointer"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating Script...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Generate {currentLang.name} Code</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Code Output Column */}
        <div className="lg:col-span-7">
          <CodePreview
            code={generatedCode}
            filename={`${formData.device_name}.${currentLang.ext}`}
            language={currentLang.name}
            title={`${currentLang.label} • ${formData.broker_ip}:${formData.broker_port}`}
          />
        </div>

      </div>
    </div>
  );
};

export default DeviceCodeGenerator;
