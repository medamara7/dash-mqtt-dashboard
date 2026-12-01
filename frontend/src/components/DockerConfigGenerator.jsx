import React, { useState, useEffect } from 'react';
import { Server, Download, Plus, Trash2, RefreshCw, Shield, AlertCircle, Terminal, Layers, FileCode } from 'lucide-react';
import CodePreview from './CodePreview';
import { generateDockerSetup, downloadDockerZip } from '../services/api';

const DockerConfigGenerator = () => {
  const [formData, setFormData] = useState({
    mosquitto_version: '2.0.18',
    network_type: 'bridge',
    subnet: '192.168.1.0/24',
    parent_interface: 'wlo1',
    container_name: 'mosquitto-server',
    broker_ip: '192.168.1.200',
    tls_enable: false,
    acl_rules: [
      { user: 'talan_admin', permission: 'readwrite', topic: '#' },
      { user: 'sensor_publisher', permission: 'write', topic: 'sensors/+' },
      { user: 'dashboard_subscriber', permission: 'read', topic: 'sensors/#' }
    ]
  });

  const [activeFileTab, setActiveFileTab] = useState('docker_compose');
  const [generatedFiles, setGeneratedFiles] = useState({
    docker_compose: '',
    mosquitto_conf: '',
    acl: '',
    env: '',
    commands: ''
  });

  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddAclRule = () => {
    setFormData((prev) => ({
      ...prev,
      acl_rules: [
        ...prev.acl_rules,
        { user: 'new_user', permission: 'readwrite', topic: 'app/#' }
      ]
    }));
  };

  const handleRemoveAclRule = (index) => {
    setFormData((prev) => ({
      ...prev,
      acl_rules: prev.acl_rules.filter((_, idx) => idx !== index)
    }));
  };

  const handleAclRuleChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.acl_rules];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, acl_rules: updated };
    });
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const res = await generateDockerSetup(formData);
      if (res) {
        setGeneratedFiles({
          docker_compose: res.docker_compose || '',
          mosquitto_conf: res.mosquitto_conf || '',
          acl: res.acl || '',
          env: res.env || '',
          commands: res.commands || ''
        });
      }
    } catch (err) {
      console.error('Docker codegen error:', err);
      const apiErr = err.response?.data?.error || err.message || 'Error generating Docker files.';
      setErrorMessage(apiErr);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadDockerZip(formData);
    } catch (err) {
      console.error('ZIP download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    handleGenerate();
  }, [formData.mosquitto_version, formData.network_type, formData.tls_enable]);

  const fileTabs = [
    { id: 'docker_compose', name: 'docker-compose.yml', ext: 'yaml', icon: Layers },
    { id: 'mosquitto_conf', name: 'mosquitto.conf', ext: 'conf', icon: FileCode },
    { id: 'acl', name: 'mosquitto.acl', ext: 'acl', icon: Shield },
    { id: 'env', name: '.env', ext: 'env', icon: FileCode },
    { id: 'commands', name: 'Setup Commands', ext: 'bash', icon: Terminal }
  ];

  const currentFile = fileTabs.find((f) => f.id === activeFileTab) || fileTabs[0];

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-blue-950/80 text-[#2563EB] rounded-2xl border border-blue-800/60">
            <Server className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <span>Mosquitto Docker Infrastructure Generator</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800/60 font-mono font-bold">
                Bundle Builder
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Configure static network parameters, Mosquitto ACL permissions, and export deployment ZIP bundles
            </p>
          </div>
        </div>

        <button
          onClick={handleDownloadZip}
          disabled={downloading}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Building ZIP...' : 'Download Bundle (.ZIP)'}</span>
        </button>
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
            
            {/* Version & Network Type */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Mosquitto Version
                </label>
                <select
                  name="mosquitto_version"
                  value={formData.mosquitto_version}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="2.0.18">v2.0.18 (Latest)</option>
                  <option value="2.0.15">v2.0.15</option>
                  <option value="1.6.15">v1.6.15 (Legacy)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Docker Network Type
                </label>
                <select
                  name="network_type"
                  value={formData.network_type}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="bridge">Bridge Network</option>
                  <option value="macvlan">Macvlan (Direct LAN IP)</option>
                </select>
              </div>
            </div>

            {/* Container Name & Broker IP */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Container Name
                </label>
                <input
                  type="text"
                  name="container_name"
                  value={formData.container_name}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Broker Static IP
                </label>
                <input
                  type="text"
                  name="broker_ip"
                  value={formData.broker_ip}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                  required
                />
              </div>
            </div>

            {/* Subnet & Parent Interface */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Subnet CIDR
                </label>
                <input
                  type="text"
                  name="subnet"
                  value={formData.subnet}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Host Parent Interface
                </label>
                <input
                  type="text"
                  name="parent_interface"
                  value={formData.parent_interface}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-[#334155] text-slate-100 text-xs focus:outline-none focus:border-[#2563EB] font-mono"
                />
              </div>
            </div>

            {/* Dynamic ACL Rules Builder */}
            <div className="pt-2 border-t border-[#334155]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#EC4899]" />
                  Mosquitto ACL Access Rules ({formData.acl_rules.length})
                </label>
                <button
                  type="button"
                  onClick={handleAddAclRule}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-pink-950/60 text-[#EC4899] hover:bg-[#EC4899] hover:text-white text-[11px] font-bold transition-all border border-pink-800/60"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Rule</span>
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {formData.acl_rules.map((rule, idx) => (
                  <div key={idx} className="bg-[#0F172A] p-2.5 rounded-xl border border-[#334155] grid grid-cols-12 gap-2 items-center text-xs">
                    <input
                      type="text"
                      placeholder="Username"
                      value={rule.user}
                      onChange={(e) => handleAclRuleChange(idx, 'user', e.target.value)}
                      className="col-span-4 px-2 py-1 rounded-lg bg-[#1E293B] border border-[#334155] text-slate-200 text-xs font-mono focus:outline-none"
                    />
                    <select
                      value={rule.permission}
                      onChange={(e) => handleAclRuleChange(idx, 'permission', e.target.value)}
                      className="col-span-3 px-1.5 py-1 rounded-lg bg-[#1E293B] border border-[#334155] text-slate-200 text-xs focus:outline-none"
                    >
                      <option value="readwrite">rw</option>
                      <option value="read">read</option>
                      <option value="write">write</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Topic pattern"
                      value={rule.topic}
                      onChange={(e) => handleAclRuleChange(idx, 'topic', e.target.value)}
                      className="col-span-4 px-2 py-1 rounded-lg bg-[#1E293B] border border-[#334155] text-slate-200 text-xs font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveAclRule(idx)}
                      className="col-span-1 p-1 text-slate-400 hover:text-rose-400 transition-colors flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* TLS Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#0F172A] border border-[#334155]">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200">Enable MQTTS TLS (Port 8883)</span>
              </div>
              <input
                type="checkbox"
                name="tls_enable"
                checked={formData.tls_enable}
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
                  <span>Updating Configs...</span>
                </>
              ) : (
                <>
                  <Server className="w-4 h-4" />
                  <span>Update Docker Configuration</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Code Output Column */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* File Tabs */}
          <div className="flex space-x-1.5 overflow-x-auto bg-[#0F172A] p-1.5 rounded-xl border border-[#334155]">
            {fileTabs.map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFileTab(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    activeFileTab === tab.id
                      ? 'bg-[#1E293B] text-white border border-[#334155] shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          <CodePreview
            code={generatedFiles[currentFile.id]}
            filename={currentFile.name}
            language={currentFile.ext}
            title={`Mosquitto Deployment • ${formData.container_name}`}
          />
        </div>

      </div>
    </div>
  );
};

export default DockerConfigGenerator;
