import React, { useState, useEffect } from 'react';
import { X, Download, Copy, Check, FileText, Sparkles, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import { generateAlertReport, downloadAlertPdf } from '../services/api';

const ReportModal = ({ alert, onClose }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!alert) return;
    async function loadReport() {
      setLoading(true);
      try {
        const data = await generateAlertReport(alert.id);
        setReport(data);
      } catch (err) {
        console.error('Failed to load AI report:', err);
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, [alert]);

  if (!alert) return null;

  const handleCopyMarkdown = () => {
    if (!report?.ai_content) return;
    navigator.clipboard.writeText(report.ai_content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = () => {
    downloadAlertPdf(alert.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#1E293B] border border-[#334155] rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-[#334155] flex items-center justify-between bg-[#0F172A]/80">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-950/80 text-[#2563EB] rounded-2xl border border-blue-800/40">
              <Sparkles className="w-6 h-6 animate-pulse text-[#EC4899]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-900/60 text-rose-300 border border-rose-700">
                  {alert.attack_type}
                </span>
                <span className="text-xs text-slate-400">
                  Alert #{alert.id} • AI Synthesis Engine
                </span>
              </div>
              <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                Claude AI Enterprise Security Incident Report
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownloadPdf}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#334155] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {loading ? (
            <div className="py-16 text-center space-y-4">
              <Sparkles className="w-12 h-12 text-[#2563EB] animate-spin mx-auto" />
              <p className="text-sm font-semibold text-slate-300">
                Generating 500-1000 word AI Incident Analysis Report...
              </p>
              <p className="text-xs text-slate-500">
                Analyzing 12 ML feature vectors & Mosquitto container log indicators
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Executive Metadata Header Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0F172A] p-4 rounded-2xl border border-[#334155]">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Attack Type</span>
                  <span className="text-base font-black text-rose-400">{alert.attack_type}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Confidence</span>
                  <span className="text-base font-black text-[#84CC16]">{alert.confidence}%</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Message Rate</span>
                  <span className="text-base font-black text-[#2563EB]">{alert.message_rate} msgs/s</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase">Target Broker</span>
                  <span className="text-base font-black text-slate-200">192.168.1.200:1883</span>
                </div>
              </div>

              {/* Render AI Markdown Content */}
              <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed space-y-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800">
                {report?.ai_content ? (
                  <div dangerouslySetInnerHTML={{
                    __html: formatMarkdownHtml(report.ai_content)
                  }} />
                ) : (
                  <p className="text-slate-400 text-xs">No report content generated.</p>
                )}
              </div>

            </div>
          )}
        </div>

        {/* Modal Footer Action Bar */}
        <div className="p-4 border-t border-[#334155] bg-[#0F172A]/80 flex items-center justify-between">
          <button
            onClick={handleCopyMarkdown}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-slate-300 font-semibold text-xs border border-[#334155] transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Markdown!' : 'Copy Markdown'}</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownloadPdf}
              disabled={loading}
              className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Incident Report</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

function formatMarkdownHtml(mdText) {
  if (!mdText) return '';
  let html = mdText
    .replace(/^# (.*$)/gim, '<h1 class="text-xl font-black text-white border-b border-[#334155] pb-2 mt-4 mb-3 text-blue-400">$1</h1>')
    .replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold text-slate-100 mt-4 mb-2">$1</h2>')
    .replace(/^### (.*$)/gim, '<h3 class="text-base font-bold text-slate-200 mt-3 mb-2">$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-white">$1</strong>')
    .replace(/`(.*?)`/g, '<code class="bg-[#0F172A] px-1.5 py-0.5 rounded text-xs font-mono text-pink-400">$1</code>')
    .replace(/^\- (.*$)/gim, '<li class="ml-4 list-disc text-slate-300 my-1">$1</li>')
    .replace(/^\- \[ \] (.*$)/gim, '<li class="ml-4 list-none text-slate-300 my-1 flex items-center gap-2"><span class="w-3 h-3 rounded-sm border border-slate-500"></span> $1</li>')
    .replace(/^\- \[x\] (.*$)/gim, '<li class="ml-4 list-none text-emerald-400 my-1 flex items-center gap-2"><span class="w-3 h-3 rounded-sm bg-emerald-500"></span> $1</li>')
    .replace(/\n\n/g, '<br/><br/>');
  return html;
}

export default ReportModal;
