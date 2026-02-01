import { useSystemStatus, useRiskEvents } from '../../hooks/useApi';
import { useTerminalStore } from '../../store/terminalStore';
import { Terminal, Activity, AlertTriangle, Info, Wifi, WifiOff } from 'lucide-react';
import { format } from 'date-fns';

export function SystemTab() {
  const { data: systemStatus } = useSystemStatus();
  const { data: riskEvents = [] } = useRiskEvents(50);
  const isConnected = useTerminalStore((state) => state.isConnected);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-500 bg-red-500/20';
      case 'HIGH': return 'text-orange-500 bg-orange-500/20';
      case 'MEDIUM': return 'text-yellow-500 bg-yellow-500/20';
      case 'LOW': return 'text-blue-500 bg-blue-500/20';
      default: return 'text-gray-500 bg-gray-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* System Status */}
      <div className="bg-gradient-to-br from-terminal-panel to-terminal-bg border border-terminal-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <Terminal className="text-terminal-accent" size={24} />
          <h3 className="text-xl font-bold text-white">System Status</h3>
          <div className={`ml-auto flex items-center gap-2 px-3 py-1 rounded-full ${
            isConnected ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
          }`}>
            {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
            <span className="text-sm font-mono">{isConnected ? 'CONNECTED' : 'DISCONNECTED'}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-terminal-bg rounded-lg p-4">
            <div className="text-gray-500 text-xs mb-1">Version</div>
            <div className="text-white font-mono font-bold">{systemStatus?.version || 'N/A'}</div>
          </div>
          <div className="bg-terminal-bg rounded-lg p-4">
            <div className="text-gray-500 text-xs mb-1">Market Status</div>
            <div className={`font-mono font-bold ${systemStatus?.is_market_open ? 'text-green-500' : 'text-red-500'}`}>
              {systemStatus?.is_market_open ? 'OPEN' : 'CLOSED'}
            </div>
          </div>
          <div className="bg-terminal-bg rounded-lg p-4">
            <div className="text-gray-500 text-xs mb-1">WS Connections</div>
            <div className="text-terminal-accent font-mono font-bold">{systemStatus?.ws_connections || 0}</div>
          </div>
          <div className="bg-terminal-bg rounded-lg p-4">
            <div className="text-gray-500 text-xs mb-1">DB Queue</div>
            <div className="text-white font-mono font-bold">{systemStatus?.db_queue_size || 0}</div>
          </div>
        </div>
      </div>

      {/* Daily Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-5">
          <div className="text-gray-500 text-xs mb-1">Daily P&L</div>
          <div className={`text-3xl font-bold font-mono ${
            (systemStatus?.daily_pnl || 0) >= 0 ? 'text-green-500' : 'text-red-500'
          }`}>
            {(systemStatus?.daily_pnl || 0) >= 0 ? '+' : ''}₹{(systemStatus?.daily_pnl || 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-5">
          <div className="text-gray-500 text-xs mb-1">Daily Trades</div>
          <div className="text-3xl font-bold font-mono text-white">{systemStatus?.daily_trades || 0}</div>
        </div>
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-5">
          <div className="text-gray-500 text-xs mb-1">Consecutive Losses</div>
          <div className={`text-3xl font-bold font-mono ${
            (systemStatus?.consecutive_losses || 0) >= 3 ? 'text-red-500' : 'text-white'
          }`}>
            {systemStatus?.consecutive_losses || 0}
          </div>
        </div>
      </div>

      {/* Risk Events */}
      <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="text-yellow-500" size={24} />
          <h3 className="text-lg font-bold text-white">Risk Events</h3>
        </div>
        
        <div className="space-y-2 max-h-[500px] overflow-y-auto">
          {riskEvents.map((event) => (
            <div
              key={event.event_id}
              className="bg-terminal-bg border border-terminal-border rounded-lg p-4 hover:border-terminal-accent/30 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className={`px-2 py-1 rounded text-xs font-bold ${getSeverityColor(event.severity)}`}>
                  {event.severity}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white font-mono text-sm">{event.event_type}</span>
                    <span className="text-gray-500 text-xs">
                      {format(new Date(event.timestamp), 'MMM dd, HH:mm:ss')}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm mb-2">{event.description}</p>
                  {event.action_taken && (
                    <div className="text-gray-500 text-xs">
                      Action: <span className="text-gray-400">{event.action_taken}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {riskEvents.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Info className="mx-auto mb-2" size={32} />
              <p>No risk events recorded</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
