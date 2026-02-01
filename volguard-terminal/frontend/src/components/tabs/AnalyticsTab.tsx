import { usePnLChart, usePerformance, useDailyStats } from '../../hooks/useApi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, TrendingDown, Target, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

export function AnalyticsTab() {
  const { data: pnlChart } = usePnLChart(30);
  const { data: performance } = usePerformance(30);
  const { data: dailyStats } = useDailyStats();

  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`;
  const formatPercent = (value: number) => `${value.toFixed(1)}%`;

  const MetricCard = ({ title, value, change, icon: Icon, positive }: any) => (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6 hover:border-terminal-accent/50 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-gray-500 text-sm mb-1">{title}</div>
          <div className="text-2xl font-bold font-mono text-white">{value}</div>
        </div>
        <div className={`p-3 rounded-lg ${positive ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
          <Icon className={positive ? 'text-green-500' : 'text-red-500'} size={24} />
        </div>
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1 text-sm ${positive ? 'text-green-500' : 'text-red-500'}`}>
          {positive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          <span>{Math.abs(change).toFixed(2)}%</span>
          <span className="text-gray-500 ml-1">vs last month</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total P&L (30D)"
          value={formatCurrency(performance?.total_pnl || 0)}
          change={12.5}
          icon={DollarSign}
          positive={(performance?.total_pnl || 0) > 0}
        />
        <MetricCard
          title="Win Rate"
          value={formatPercent(performance?.win_rate || 0)}
          change={5.2}
          icon={Target}
          positive={(performance?.win_rate || 0) > 50}
        />
        <MetricCard
          title="Total Trades"
          value={performance?.total_trades || 0}
          icon={TrendingUp}
          positive={true}
        />
        <MetricCard
          title="Avg P&L per Trade"
          value={formatCurrency(performance?.avg_pnl || 0)}
          change={-2.1}
          icon={DollarSign}
          positive={(performance?.avg_pnl || 0) > 0}
        />
      </div>

      {/* P&L Chart */}
      <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6">
        <h3 className="text-lg font-bold text-white mb-4">P&L Curve (Last 30 Days)</h3>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={pnlChart?.daily || []}>
              <defs>
                <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00ff41" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
              <XAxis 
                dataKey="date" 
                stroke="#666"
                tick={{ fill: '#888', fontSize: 12 }}
                tickFormatter={(value) => format(new Date(value), 'MMM dd')}
              />
              <YAxis 
                stroke="#666"
                tick={{ fill: '#888', fontSize: 12 }}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#121212',
                  border: '1px solid #1f1f1f',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Cumulative P&L']}
                labelFormatter={(label) => format(new Date(label), 'MMM dd, yyyy')}
              />
              <Area
                type="monotone"
                dataKey="cumulative_pnl"
                stroke="#00ff41"
                strokeWidth={2}
                fill="url(#colorPnl)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-4">Performance Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Max Win</span>
              <span className="text-green-500 font-mono font-bold">{formatCurrency(performance?.max_win || 0)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Max Loss</span>
              <span className="text-red-500 font-mono font-bold">{formatCurrency(performance?.max_loss || 0)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Profit Factor</span>
              <span className="text-white font-mono font-bold">{(performance?.profit_factor || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Wins / Losses</span>
              <span className="text-white font-mono font-bold">{performance?.wins || 0} / {performance?.losses || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-terminal-panel border border-terminal-border rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-4">Today's Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Trades Executed</span>
              <span className="text-white font-mono font-bold">{dailyStats?.total_trades || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Winning Trades</span>
              <span className="text-green-500 font-mono font-bold">{dailyStats?.winning_trades || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Losing Trades</span>
              <span className="text-red-500 font-mono font-bold">{dailyStats?.losing_trades || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Net P&L</span>
              <span className={`font-mono font-bold ${(dailyStats?.total_pnl || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {formatCurrency(dailyStats?.total_pnl || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
