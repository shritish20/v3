from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, date
from enum import Enum

class TradeStatus(str, Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"

class RiskLevel(str, Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    INFO = "INFO"

# Trade Models
class Trade(BaseModel):
    trade_id: str
    timestamp: datetime
    strategy_type: str
    expiry_date: Optional[date] = None
    entry_premium: float = 0.0
    max_risk: float = 0.0
    status: TradeStatus
    legs_json: Optional[str] = None
    exit_reason: Optional[str] = None
    final_pnl: Optional[float] = None
    
    class Config:
        from_attributes = True

class Position(BaseModel):
    position_id: int
    trade_id: Optional[str] = None
    instrument_key: str
    strike: float
    option_type: str
    side: str
    qty: int
    entry_price: float
    current_price: Optional[float] = 0.0
    delta: Optional[float] = 0.0
    status: str

class TradeLeg(BaseModel):
    key: str
    strike: float
    type: str  # CE/PE
    side: str  # BUY/SELL
    qty: int
    entry_price: float
    role: str  # CORE/HEDGE
    structure: str

class TradeDetail(BaseModel):
    trade: Trade
    legs: List[TradeLeg]
    current_pnl: float = 0.0

# Greeks Models
class GreeksData(BaseModel):
    delta: float = 0.0
    theta: float = 0.0
    gamma: float = 0.0
    vega: float = 0.0
    rho: float = 0.0
    theta_vega_ratio: float = 0.0
    timestamp: str

class PortfolioMetrics(BaseModel):
    total_delta: float
    total_theta: float
    total_gamma: float
    total_vega: float
    theta_vega_ratio: float
    unrealized_pnl: float
    margin_used: float
    margin_available: float

# Regime Models
class RegimeScore(BaseModel):
    composite: float
    confidence: str
    vol_score: float
    struct_score: float
    edge_score: float
    score_stability: float

class RegimeData(BaseModel):
    regime_name: str
    strategy_type: str
    suggested_structure: str
    directional_bias: str
    allocation_pct: float
    deployment_amount: float
    expiry_type: str
    dte: int
    is_trade_allowed: bool
    veto_reasons: List[str]
    rationale: List[str]
    warnings: List[str]
    score: RegimeScore
    timestamp: Optional[str] = None

# System Models
class SystemStatus(BaseModel):
    circuit_breaker_active: bool
    daily_pnl: float
    daily_trades: int
    consecutive_losses: int
    db_queue_size: int
    timestamp: str
    is_market_open: bool
    ws_connections: int
    version: str = "3.3"

class RiskEvent(BaseModel):
    event_id: int
    timestamp: datetime
    event_type: str
    severity: RiskLevel
    description: str
    action_taken: str

class LogEntry(BaseModel):
    timestamp: str
    level: str
    message: str
    source: str

# WebSocket Messages
class WSMessage(BaseModel):
    type: str  # greeks_update, trade_update, status_update, emergency
    data: Dict[str, Any]
    timestamp: str

# Update Models
class GreeksUpdate(BaseModel):
    delta: float
    theta: float
    gamma: float
    vega: float
    theta_vega_ratio: float
    timestamp: str

class MandateUpdate(BaseModel):
    regime_name: str
    strategy_type: str
    suggested_structure: str
    directional_bias: str
    allocation_pct: float
    deployment_amount: float
    expiry_type: str
    dte: int
    is_trade_allowed: bool
    veto_reasons: List[str]
    rationale: List[str]
    warnings: List[str]
    score: Dict[str, Any]

class DailyStats(BaseModel):
    date: date
    total_trades: int
    winning_trades: int
    losing_trades: int
    total_pnl: float
    max_drawdown: float
    win_rate: float
