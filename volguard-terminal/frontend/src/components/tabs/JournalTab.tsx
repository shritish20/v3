import { useState } from 'react';
import { useTrades } from '../../hooks/useApi';
import { BookOpen, TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { format } from 'date-fns';

export function JournalTab() {
  const [statusFilter, setStatusFilter] = useState<'OPEN' | 'CLOSED' | 'ALL'>('ALL');
  const { data: trades = [] } = useTrades(100, statusFilter === 'ALL' ? undefined : statusFilter);

  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="text-terminal-accent" size={24} />
          <h2 className="text-2xl font-bold text-white">Trade Journal</h2>
        </div>
        <div className="flex gap-2">
          {(['ALL', 'OPEN', 'CLOSED'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-mono transition-colors ${
                statusFilter === status
                  ? 'bg-terminal-accent text-black font-bold'
                  : 'bg-terminal-panel text-gray-400 hover:text-white border border-terminal-border'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Trades List */}
      <div className="space-y-3">
        {trades.map((trade) => {
          const isProfitable = (trade.final_pnl || 0) >= 0;
          const isOpen = trade.status === 'OPEN';
          
          return (
            <div
              key={trade.trade_id}
              className="bg-terminal-panel border border-terminal-border rounded-lg p-5 hover:border-terminal-accent/50 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-mono text-white font-bold">{trade.trade_id}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isOpen ? 'bg-terminal-accent/20 text-terminal-accent' : 'bg-terminal-border text-gray-400'
                    }`}>
                      {trade.status}
                    </span>
                    <span className="px-3 py-1 rounded bg-terminal-border text-gray-300 text-xs">
                      {trade.strategy_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      <span>{format(new Date(trade.timestamp), 'MMM dd, HH:mm')}</span>
                    </div>
                    {trade.expiry_date && (
                      <div>Expiry: {format(new Date(trade.expiry_date), 'MMM dd, yyyy')}</div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-gray-500 text-xs mb-1">P&L</div>
                  {trade.final_pnl !== null ? (
                    <div className={`text-2xl font-bold font-mono flex items-center gap-2 ${
                      isProfitable ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {isProfitable ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                      {isProfitable ? '+' : ''}{formatCurrency(trade.final_pnl)}
                    </div>
                  ) : (
                    <div className="text-gray-500 font-mono">In Progress</div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-terminal-border">
                <div>
                  <div className="text-gray-500 text-xs">Entry Premium</div>
                  <div className="text-white font-mono">{formatCurrency(trade.entry_premium)}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Max Risk</div>
                  <div className="text-white font-mono">{formatCurrency(trade.max_risk)}</div>
                </div>
                {trade.exit_reason && (
                  <div>
                    <div className="text-gray-500 text-xs">Exit Reason</div>
                    <div className="text-white font-mono text-sm">{trade.exit_reason}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {trades.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <BookOpen className="mx-auto mb-3" size={48} />
            <p>No trades found</p>
          </div>
        )}
      </div>
    </div>
  );
}
