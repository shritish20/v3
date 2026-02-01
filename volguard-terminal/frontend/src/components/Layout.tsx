import { useState } from 'react';
import { useTerminalStore } from '../store/terminalStore';
import { useSystemStatus } from '../hooks/useApi';
import { LayoutDashboard, Activity, BookOpen, Terminal, AlertCircle } from 'lucide-react';
import { AnalyticsTab } from './tabs/AnalyticsTab';
import { MonitorTab } from './tabs/MonitorTab';
import { JournalTab } from './tabs/JournalTab';
import { SystemTab } from './tabs/SystemTab';
import { KillSwitch } from './ui/KillSwitch';

export function Layout() {
  const activeTab = useTerminalStore((state) => state.activeTab);
  const setActiveTab = useTerminalStore((state) => state.setActiveTab);
  const greeks = useTerminalStore((state) => state.greeks);
  const isConnected = useTerminalStore((state) => state.isConnected);
  const { data: systemStatus } = useSystemStatus();

  const dailyPnL = systemStatus?.daily_pnl || 0;
  const isPositive = dailyPnL >= 0;

  const renderTab = () => {
    switch (activeTab) {
      case 'analytics': return <AnalyticsTab />;
      case 'monitor': return <MonitorTab />;
      case 'journal': return <JournalTab />;
      case 'system': return <SystemTab />;
      default: return <AnalyticsTab />;
    }
  };

  const TabButton = ({ icon: Icon, label, active, onClick, badge }: any) => (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
        ${active 
          ? 'bg-terminal-accent text-black font-bold shadow-lg shadow-terminal-accent/20' 
          : 'text-gray-400 hover:text-white hover:bg-terminal-border'
        }
      `}
    >
      <Icon size={20} />
      <span>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div className="flex h-screen bg-terminal-bg text-gray-200 font-mono overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-terminal-panel border-r border-terminal-border flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-terminal-border">
          <h1 className="text-2xl font-bold text-terminal-accent font-display tracking-wider">
            VOLGUARD
          </h1>
          <p className="text-xs text-gray-500 mt-1">Terminal v1.0</p>
          <div className={`flex items-center gap-2 mt-3 text-xs ${
            isConnected ? 'text-green-500' : 'text-red-500'
          }`}>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <TabButton 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')}
            icon={LayoutDashboard}
            label="Analytics"
          />
          <TabButton 
            active={activeTab === 'monitor'} 
            onClick={() => setActiveTab('monitor')}
            icon={Activity}
            label="Live Monitor"
          />
          <TabButton 
            active={activeTab === 'journal'} 
            onClick={() => setActiveTab('journal')}
            icon={BookOpen}
            label="Journal"
            badge={systemStatus?.daily_trades}
          />
          <TabButton 
            active={activeTab === 'system'} 
            onClick={() => setActiveTab('system')}
            icon={Terminal}
            label="System"
          />
        </nav>

        {/* Bottom Stats */}
        <div className="p-4 border-t border-terminal-border bg-terminal-bg/50">
          <div className="text-xs text-gray-500 mb-1">Daily P&L</div>
          <div className={`text-xl font-mono font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {isPositive ? '+' : ''}₹{dailyPnL.toLocaleString()}
          </div>
          <div className="text-xs text-gray-600 mt-2">
            θ/ν: {greeks.theta_vega_ratio.toFixed(2)}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-terminal-panel border-b border-terminal-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-white capitalize">
              {activeTab} Dashboard
            </h2>
            {systemStatus?.circuit_breaker_active && (
              <div className="flex items-center gap-2 bg-red-600 text-white text-xs px-3 py-1 rounded-full animate-pulse">
                <AlertCircle size={14} />
                KILL SWITCH ACTIVE
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right mr-4">
              <div className="text-xs text-gray-500">Portfolio Delta</div>
              <div className={`font-mono font-bold ${
                Math.abs(greeks.delta) > 50 ? 'text-red-500' : 'text-white'
              }`}>
                {greeks.delta.toFixed(1)}
              </div>
            </div>
            <KillSwitch />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6 bg-grid-pattern bg-grid">
          <div className="max-w-7xl mx-auto">
            {renderTab()}
          </div>
        </main>
      </div>
    </div>
  );
}
