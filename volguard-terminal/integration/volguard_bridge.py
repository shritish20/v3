"""
VolGuard Terminal Integration Bridge
=====================================
Add this code to your existing Vvv.py to push real-time updates to the Terminal API.
"""

import os
import requests
from datetime import datetime

# Configuration
TERMINAL_API_URL = os.getenv("TERMINAL_API_URL", "http://localhost:8080/api/internal")
TERMINAL_API_SECRET = os.getenv("TERMINAL_API_SECRET", "dev-secret")

class TerminalBridge:
    """Bridge to push updates to VolGuard Terminal"""
    
    @staticmethod
    def push_greeks(portfolio_greeks: dict):
        """Push Greeks update to Terminal"""
        try:
            requests.post(
                f"{TERMINAL_API_URL}/update/greeks",
                json={
                    "delta": portfolio_greeks.get('delta', 0),
                    "theta": portfolio_greeks.get('theta', 0),
                    "gamma": portfolio_greeks.get('gamma', 0),
                    "vega": portfolio_greeks.get('vega', 0),
                    "theta_vega_ratio": portfolio_greeks.get('theta_vega_ratio', 0),
                    "timestamp": datetime.now().isoformat()
                },
                params={"secret": TERMINAL_API_SECRET},
                timeout=2
            )
        except Exception as e:
            # Silent fail - don't disrupt trading
            pass
    
    @staticmethod
    def push_mandate(mandate):
        """Push regime mandate update to Terminal"""
        try:
            requests.post(
                f"{TERMINAL_API_URL}/update/mandate",
                json={
                    "regime_name": mandate.regime_name,
                    "strategy_type": mandate.strategy_type,
                    "suggested_structure": mandate.suggested_structure,
                    "directional_bias": mandate.directional_bias,
                    "allocation_pct": mandate.allocation_pct,
                    "deployment_amount": mandate.deployment_amount,
                    "expiry_type": mandate.expiry_type,
                    "dte": mandate.dte,
                    "is_trade_allowed": mandate.is_trade_allowed,
                    "veto_reasons": mandate.veto_reasons,
                    "rationale": mandate.rationale,
                    "warnings": mandate.warnings,
                    "score": {
                        "composite": mandate.score.composite,
                        "confidence": mandate.score.confidence,
                        "vol_score": mandate.score.vol_score,
                        "struct_score": mandate.score.struct_score,
                        "edge_score": mandate.score.edge_score,
                        "score_stability": mandate.score.score_stability
                    }
                },
                params={"secret": TERMINAL_API_SECRET},
                timeout=2
            )
        except Exception:
            pass
    
    @staticmethod
    def push_trade_update(trade_data: dict):
        """Push trade update to Terminal"""
        try:
            requests.post(
                f"{TERMINAL_API_URL}/update/trade",
                json=trade_data,
                params={"secret": TERMINAL_API_SECRET},
                timeout=2
            )
        except Exception:
            pass
    
    @staticmethod
    def push_status_update(status_data: dict):
        """Push system status update to Terminal"""
        try:
            requests.post(
                f"{TERMINAL_API_URL}/update/status",
                json=status_data,
                params={"secret": TERMINAL_API_SECRET},
                timeout=2
            )
        except Exception:
            pass


# ==============================================================================
# INTEGRATION INSTRUCTIONS
# ==============================================================================
"""
Add these lines to your existing Vvv.py code:

1. At the top of your file, import the bridge:
   from integration.volguard_bridge import TerminalBridge
   terminal_bridge = TerminalBridge()

2. In LiveGreeksManager, after calculating Greeks:
   # After line ~3800 where you calculate portfolio_greeks
   terminal_bridge.push_greeks(portfolio_greeks)

3. In TradingOrchestrator, after generating mandate:
   # In run_analysis(), after creating mandate (around line 4300)
   if weekly_mandate:
       terminal_bridge.push_mandate(weekly_mandate)
   if monthly_mandate:
       terminal_bridge.push_mandate(monthly_mandate)

4. After trade execution:
   # In execute_best_mandate(), after trade is opened
   terminal_bridge.push_trade_update({
       "trade_id": trade.trade_id,
       "status": "OPEN",
       "timestamp": datetime.now().isoformat()
   })

5. Periodically update system status (in main loop):
   # Every minute or so
   terminal_bridge.push_status_update({
       "is_market_open": market_open,
       "db_queue_size": db_writer.queue.qsize()
   })
"""
