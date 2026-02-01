// Type definitions for VolGuard Terminal

export interface Trade {
  trade_id: string;
  timestamp: string;
  strategy_type: string;
  expiry_date: string | null;
  entry_premium: number;
  max_risk: number;
  status: 'OPEN' | 'CLOSED';
  legs_json: string | null;
  exit_reason: string | null;
  final_pnl: number | null;
}

export interface Position {
  position_id: number;
  trade_id: string | null;
  instrument_key: string;
  strike: number;
  option_type: string;
  side: string;
  qty: number;
  entry_price: number;
  current_price: number;
  delta: number;
  status: string;
}

export interface TradeLeg {
  key: string;
  strike: number;
  type: string;
  side: string;
  qty: number;
  entry_price: number;
  role: string;
  structure: string;
}

export interface Greeks {
  delta: number;
  theta: number;
  gamma: number;
  vega: number;
  rho?: number;
  theta_vega_ratio: number;
  timestamp: string;
}

export interface RegimeScore {
  composite: number;
  confidence: string;
  vol_score: number;
  struct_score: number;
  edge_score: number;
  score_stability: number;
}

export interface RegimeMandate {
  regime_name: string;
  strategy_type: string;
  suggested_structure: string;
  directional_bias: string;
  allocation_pct: number;
  deployment_amount: number;
  expiry_type: string;
  dte: number;
  is_trade_allowed: boolean;
  veto_reasons: string[];
  rationale: string[];
  warnings: string[];
  score: RegimeScore;
  timestamp?: string;
}

export interface SystemStatus {
  circuit_breaker_active: boolean;
  daily_pnl: number;
  daily_trades: number;
  consecutive_losses: number;
  db_queue_size: number;
  timestamp: string;
  is_market_open: boolean;
  ws_connections: number;
  version: string;
}

export interface DailyStats {
  date: string;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  total_pnl: number;
  win_rate: number;
  max_drawdown?: number;
}

export interface PerformanceMetrics {
  total_trades: number;
  wins: number;
  losses: number;
  total_pnl: number;
  avg_pnl: number;
  max_win: number;
  max_loss: number;
  win_rate: number;
  profit_factor: number;
}

export interface RiskEvent {
  event_id: number;
  timestamp: string;
  event_type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  description: string;
  action_taken: string;
}

export interface WSMessage {
  type: 'greeks_update' | 'trade_update' | 'status_update' | 'emergency' | 'mandate_update' | 'connection_established' | 'echo';
  data: any;
  timestamp: string;
}

export interface PnLChartData {
  daily: Array<{
    date: string;
    pnl: number;
    trades: number;
    cumulative_pnl: number;
  }>;
  period_start: string;
  period_end: string;
}
