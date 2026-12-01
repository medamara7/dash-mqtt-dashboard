import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, Terminal } from 'lucide-react';

const CodePreview = ({ code, filename = 'script.py', language = 'python', title = 'Generated Code' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!code) return;
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const lines = code ? code.split('\n') : [];

  return (
    <div className="bg-[#1E293B] border border-[#334155] rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full">
      
      {/* Editor Header Bar */}
      <div className="bg-[#0F172A] px-4 py-3 border-b border-[#334155] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <div className="h-4 w-px bg-[#334155]" />
          <div className="flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-[#2563EB]" />
            <span className="text-xs font-mono font-bold text-slate-200">{filename}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 font-mono uppercase">
              {language}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="p-4 bg-[#0B1120] font-mono text-xs overflow-auto flex-1 min-h-[400px] max-h-[650px] leading-relaxed">
        {!code ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 py-16">
            <Terminal className="w-8 h-8 text-slate-600 animate-pulse" />
            <p>Configure parameters on the left to generate code...</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-slate-900/60">
                  <td className="select-none text-right pr-4 text-slate-600 font-mono text-[11px] w-8">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre font-mono text-slate-200">
                    {line}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};

export default CodePreview;
