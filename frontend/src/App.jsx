import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import KpiCards from './components/KpiCards';
import TelemetryCharts from './components/TelemetryCharts';
import ThreatFeed from './components/ThreatFeed';
import AlertModal from './components/AlertModal';
import ReportModal from './components/ReportModal';
import ReportHistory from './components/ReportHistory';
import ModelPerformance from './components/ModelPerformance';
import DevicesView from './components/DevicesView';
import AttackSimulator from './components/AttackSimulator';
import CodeGenHub from './components/CodeGenHub';
import { useSocketTelemetry } from './services/socket';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [telemetryData, setTelemetryData] = useState(null);
  const [newAlertEvent, setNewAlertEvent] = useState(null);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [reportAlert, setReportAlert] = useState(null);

  const handleTelemetryUpdate = useCallback((data) => {
    setTelemetryData(data);
  }, []);

  const handleNewAlert = useCallback((alert) => {
    setNewAlertEvent(alert);
  }, []);

  const { isConnected } = useSocketTelemetry(handleTelemetryUpdate, handleNewAlert);

  const currentStatus = telemetryData?.status || 'SYSTEM_HEALTHY';

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isConnected={isConnected}
        currentStatus={currentStatus}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: SOC Live Dashboard */}
        {activeTab === 'overview' && (
          <div>
            <AttackSimulator />
            <KpiCards telemetryData={telemetryData} />
            <TelemetryCharts telemetryData={telemetryData} />
            <ThreatFeed
              newAlertEvent={newAlertEvent}
              onSelectAlert={(alert) => setSelectedAlert(alert)}
              onOpenAiReport={(alert) => setReportAlert(alert)}
            />
          </div>
        )}

        {/* TAB 2: Code Generator Hub */}
        {activeTab === 'codegen' && (
          <CodeGenHub />
        )}

        {/* TAB 3: AI Security Reports History */}
        {activeTab === 'reports' && (
          <ReportHistory
            onSelectReportAlert={(alert) => setReportAlert(alert)}
          />
        )}

        {/* TAB 4: Model Performance View */}
        {activeTab === 'model' && (
          <ModelPerformance />
        )}

        {/* TAB 5: Monitored Devices Inventory */}
        {activeTab === 'devices' && (
          <DevicesView />
        )}

      </main>

      {/* Incident Detail Modal */}
      {selectedAlert && (
        <AlertModal
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onOpenAiReport={(alert) => setReportAlert(alert)}
        />
      )}

      {/* AI Incident Report Modal */}
      {reportAlert && (
        <ReportModal
          alert={reportAlert}
          onClose={() => setReportAlert(null)}
        />
      )}

      {/* Footer */}
      <footer className="bg-[#0F172A] border-t border-[#334155] py-6 text-center text-xs text-slate-500">
        <p>TALAN Tunisia • Real-Time IoT MQTT Broker Security Operations Center (SOC)</p>
        <p className="mt-1">Monitored Broker: Mosquitto Container (192.168.1.200:1883) • Code Generator & AI Threat Reporting</p>
      </footer>
    </div>
  );
}

export default App;
