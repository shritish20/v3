import sqlite3
import json
import os
import logging
from datetime import date, datetime, timedelta
from typing import List, Dict, Optional, Any
from contextlib import contextmanager

logger = logging.getLogger(__name__)

# Configuration - Match your existing VolGuard setup
DB_PATH = os.getenv("VG_DB_PATH", "/app/data/volguard.db")
KILL_SWITCH_FILE = os.getenv("VG_KILL_SWITCH_FILE", "/app/data/KILL_SWITCH")

class DatabaseManager:
    def __init__(self):
        self.db_path = DB_PATH
        self._ensure_connection()
    
    def _ensure_connection(self):
        """Ensure DB exists and is accessible"""
        if not os.path.exists(self.db_path):
            logger.warning(f"Database not found at {self.db_path} - will create on first write")
    
    @contextmanager
    def get_connection(self):
        conn = sqlite3.connect(self.db_path, check_same_thread=False, timeout=10)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
        finally:
            conn.close()
    
    def get_recent_trades(self, limit: int = 100, status: Optional[str] = None) -> List[Dict]:
        """Fetch recent trades from database"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                if status:
                    cursor.execute(
                        """SELECT * FROM trades 
                           WHERE status = ? 
                           ORDER BY timestamp DESC LIMIT ?""",
                        (status, limit)
                    )
                else:
                    cursor.execute(
                        """SELECT * FROM trades 
                           ORDER BY timestamp DESC LIMIT ?""",
                        (limit,)
                    )
                return [dict(row) for row in cursor.fetchall()]
        except Exception as e:
            logger.error(f"Error fetching trades: {e}")
            return []
    
    def get_trade_detail(self, trade_id: str) -> Optional[Dict]:
        """Get detailed information about a specific trade"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM trades WHERE trade_id = ?", (trade_id,))
                trade = cursor.fetchone()
                if not trade:
                    return None
                
                cursor.execute(
                    "SELECT * FROM positions WHERE trade_id = ?", 
                    (trade_id,)
                )
                positions = [dict(row) for row in cursor.fetchall()]
                
                return {
                    "trade": dict(trade),
                    "positions": positions
                }
        except Exception as e:
            logger.error(f"Error fetching trade detail: {e}")
            return None
    
    def get_open_positions(self) -> List[Dict]:
        """Get all currently open positions"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """SELECT p.*, t.strategy_type, t.expiry_date 
                       FROM positions p
                       LEFT JOIN trades t ON p.trade_id = t.trade_id
                       WHERE p.status = 'OPEN'"""
                )
                return [dict(row) for row in cursor.fetchall()]
        except Exception as e:
            logger.error(f"Error fetching open positions: {e}")
            return []
    
    def get_daily_stats(self, target_date: Optional[date] = None) -> Dict:
        """Get daily trading statistics"""
        if not target_date:
            target_date = date.today()
        
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT * FROM daily_stats WHERE date = ?",
                    (target_date.isoformat(),)
                )
                row = cursor.fetchone()
                if row:
                    return dict(row)
                
                # Calculate on the fly if not cached
                cursor.execute(
                    """SELECT 
                        COUNT(*) as total_trades,
                        SUM(CASE WHEN final_pnl > 0 THEN 1 ELSE 0 END) as winning_trades,
                        SUM(CASE WHEN final_pnl < 0 THEN 1 ELSE 0 END) as losing_trades,
                        SUM(COALESCE(final_pnl, 0)) as total_pnl
                    FROM trades 
                    WHERE DATE(timestamp) = ?""",
                    (target_date.isoformat(),)
                )
                row = cursor.fetchone()
                if row:
                    stats = dict(row)
                    stats['win_rate'] = (stats['winning_trades'] / stats['total_trades'] * 100) if stats['total_trades'] > 0 else 0
                    stats['date'] = target_date.isoformat()
                    return stats
                
                return {
                    'date': target_date.isoformat(),
                    'total_trades': 0,
                    'winning_trades': 0,
                    'losing_trades': 0,
                    'total_pnl': 0.0,
                    'win_rate': 0.0
                }
        except Exception as e:
            logger.error(f"Error fetching daily stats: {e}")
            return {}
    
    def get_risk_events(self, limit: int = 50) -> List[Dict]:
        """Get recent risk events"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """SELECT * FROM risk_events 
                       ORDER BY timestamp DESC LIMIT ?""",
                    (limit,)
                )
                return [dict(row) for row in cursor.fetchall()]
        except Exception as e:
            logger.error(f"Error fetching risk events: {e}")
            return []
    
    def get_state_value(self, key: str) -> Optional[str]:
        """Get a value from the state store"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    "SELECT value FROM state WHERE key = ?",
                    (key,)
                )
                row = cursor.fetchone()
                return row['value'] if row else None
        except Exception as e:
            logger.error(f"Error fetching state value: {e}")
            return None
    
    def set_state_value(self, key: str, value: str) -> bool:
        """Set a value in the state store"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(
                    """INSERT OR REPLACE INTO state (key, value, updated_at) 
                       VALUES (?, ?, ?)""",
                    (key, value, datetime.now().isoformat())
                )
                conn.commit()
                return True
        except Exception as e:
            logger.error(f"Error setting state value: {e}")
            return False
    
    def check_kill_switch(self) -> bool:
        """Check if kill switch file exists"""
        return os.path.exists(KILL_SWITCH_FILE)
    
    def activate_kill_switch(self) -> bool:
        """Create kill switch file"""
        try:
            os.makedirs(os.path.dirname(KILL_SWITCH_FILE), exist_ok=True)
            with open(KILL_SWITCH_FILE, 'w') as f:
                f.write(f"ACTIVATED: {datetime.now().isoformat()}\n")
            logger.critical("🚨 KILL SWITCH ACTIVATED via Terminal")
            return True
        except Exception as e:
            logger.error(f"Error activating kill switch: {e}")
            return False
    
    def deactivate_kill_switch(self) -> bool:
        """Remove kill switch file"""
        try:
            if os.path.exists(KILL_SWITCH_FILE):
                os.remove(KILL_SWITCH_FILE)
                logger.info("✅ Kill switch deactivated via Terminal")
            return True
        except Exception as e:
            logger.error(f"Error deactivating kill switch: {e}")
            return False
    
    def get_performance_metrics(self, days: int = 30) -> Dict:
        """Calculate performance metrics over specified period"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                start_date = (date.today() - timedelta(days=days)).isoformat()
                
                cursor.execute(
                    """SELECT 
                        COUNT(*) as total_trades,
                        SUM(CASE WHEN final_pnl > 0 THEN 1 ELSE 0 END) as wins,
                        SUM(CASE WHEN final_pnl < 0 THEN 1 ELSE 0 END) as losses,
                        SUM(COALESCE(final_pnl, 0)) as total_pnl,
                        AVG(COALESCE(final_pnl, 0)) as avg_pnl,
                        MAX(COALESCE(final_pnl, 0)) as max_win,
                        MIN(COALESCE(final_pnl, 0)) as max_loss
                    FROM trades 
                    WHERE DATE(timestamp) >= ?""",
                    (start_date,)
                )
                row = cursor.fetchone()
                if row:
                    metrics = dict(row)
                    metrics['win_rate'] = (metrics['wins'] / metrics['total_trades'] * 100) if metrics['total_trades'] > 0 else 0
                    metrics['profit_factor'] = abs(metrics['max_win'] / metrics['max_loss']) if metrics['max_loss'] != 0 else 0
                    return metrics
                
                return {}
        except Exception as e:
            logger.error(f"Error calculating performance metrics: {e}")
            return {}

# Singleton instance
db_manager = DatabaseManager()
