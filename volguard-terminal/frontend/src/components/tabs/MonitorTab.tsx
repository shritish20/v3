import { usePositions, useSystemStatus } from '../../hooks/useApi';
import { useTerminalStore } from '../../store/terminalStore';
import { Activity, AlertCircle, CheckCircle2, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';

export function MonitorTab() {
  const { data: positions = [] } = usePositions();
  const { data: systemStatus } = useSystemStatus();
  const greeks = useTerminalStore((state) => state.greeks);
  const regimeMandate = useTerminalStore((state) => state.regimeMandate);

  const GreekCard = ({ label, value, unit = '', danger = false }: any) => (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
      <div className="text-gray-500 text-xs mb-1">{label}</div>
      <div className={`text-2xl font-bold font-mono ${danger ? 'text-terminal-danger' : 'text-terminal-accent'}`}>
        {value.toFixed(2)}{unit}
      </div>
    </div>
  );

  const totalPnL = positions.reduce((sum, pos) => {
    const pnl = (pos.current_price - pos.entry_price) * pos.qty * (pos.side === 'SELL' ? -1 : 1);
    return sum + pnl;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Greeks Panel */}
      <div className="bg-gradient-to-r from-terminal-panel to-terminal-bg border border-terminal-border rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="text-terminal-accent" size={24} />
          <h3 className="text-lg font-bold text-white">Portfolio Greeks (Real-time)</h3>
          <span className="text-xs text-gray-500 ml-auto">
            Updated: {format(new Date(greeks.timestamp), 'HH:mm:ss')}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <GreekCard label="Delta" value={greeks.delta} danger={Math.abs(greeks.delta) > 50} />
          <GreekCard label="Theta" value={greeks.theta} />
          <GreekCard label="Gamma" value={greeks.gamma} />
          <GreekCard label="Vega" value={greeks.vega} />
          <GreekCard label="θ/ν Ratio" value={greeks.theta_vega_ratio} />
        </div>
      </div>

      {/* Regime Mandate */}
      {regimeMandate && (
        <div className="bg-terminal-panel border-2 border-terminal-accent/30 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-white">{regimeMandate.regime_name}</h3>
              <p className="text-gray-400 text-sm">{regimeMandate.suggested_structure}</p>
            </div>
            <div className={`px-4 py-2 rounded-lg ${
              regimeMandate.is_trade_allowed ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
            }`}>
              {regimeMandate.is_trade_allowed ? 'TRADE ALLOWED' : 'VETOED'}
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <div className="text-gray-500 text-xs">Strategy</div>
              <div className="text-white font-mono">{regimeMandate.strategy_type}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Bias</div>
              <div className="text-white font-mono">{regimeMandate.directional_bias}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Allocation</div>
              <div className="text-terminal-accent font-mono">{regimeMandate.allocation_pct.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Score</div>
              <div className="text-white font-mono">{regimeMandate.score.composite.toFixed(2)}</div>
            </div>
          </div>
          {regimeMandate.rationale.length > 0 && (
            <div className="border-t border-terminal-border pt-4">
              <div className="text-gray-500 text-xs mb-2">Rationale:</div>
              <ul className="space-y-1">
                {regimeMandate.rationale.map((reason, idx) => (
                  <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                    <span className="text-terminal-accent">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Open Positions */}
      <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Open Positions ({positions.length})</h3>
          <div className={`text-xl font-bold font-mono ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {totalPnL >= 0 ? '+' : ''}₹{totalPnL.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-terminal-border text-gray-500 text-left">
                <th className="pb-2">Instrument</th>
                <th className="pb-2">Type</th>
                <th className="pb-2">Side</th>
                <th className="pb-2">Qty</th>
                <th className="pb-2 text-right">Entry</th>
                <th className="pb-2 text-right">Current</th>
                <th className="pb-2 text-right">P&L</th>
                <th className="pb-2 text-right">Delta</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((pos) => {
                const pnl = (pos.current_price - pos.entry_price) * pos.qty * (pos.side === 'SELL' ? -1 : 1);
                return (
                  <tr key={pos.position_id} className="border-b border-terminal-border/50 hover:bg-terminal-border/30">
                    <td className="py-3 font-mono text-xs text-gray-300">{pos.strike}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        pos.option_type === 'CE' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {pos.option_type}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        pos.side === 'BUY' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {pos.side}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-white">{pos.qty}</td>
                    <td className="py-3 text-right font-mono text-gray-300">₹{pos.entry_price.toFixed(2)}</td>
                    <td className="py-3 text-right font-mono text-white">₹{pos.current_price.toFixed(2)}</td>
                    <td className={`py-3 text-right font-mono font-bold ${pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {pnl >= 0 ? '+' : ''}₹{pnl.toFixed(0)}
                    </td>
                    <td className="py-3 text-right font-mono text-gray-300">{pos.delta.toFixed(3)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {positions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <AlertCircle className="mx-auto mb-2" size={32} />
              <p>No open positions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
