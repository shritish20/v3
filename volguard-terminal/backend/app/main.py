from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from datetime import datetime, date, timedelta
from typing import Optional, List
import logging
import os
import asyncio

from .models import *
from .database import db_manager
from .websocket_manager import ws_manager

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="VolGuard Terminal API",
    description="Real-time monitoring and control API for VolGuard 3.3 Trading System",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security dependency for internal endpoints
API_SECRET = os.getenv("TERMINAL_API_SECRET", "dev-secret")

def verify_secret(secret: str = Query(...)):
    if secret != API_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True

# ==================== WebSocket Endpoints ====================

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, client_id: Optional[str] = None):
    """Main WebSocket endpoint for real-time updates"""
    await ws_manager.connect(websocket, client_id)
    try:
        # Send initial connection success message
        await websocket.send_json({
            "type": "connection_established",
            "data": {
                "client_id": client_id,
                "message": "Connected to VolGuard Terminal",
                "connections": ws_manager.get_connection_count()
            },
            "timestamp": datetime.now().isoformat()
        })
        
        # Keep connection alive and handle incoming messages
        while True:
            data = await websocket.receive_text()
            # Echo back for now - can add client commands later
            await websocket.send_json({
                "type": "echo",
                "data": {"received": data},
                "timestamp": datetime.now().isoformat()
            })
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        ws_manager.disconnect(websocket)

# ==================== Public API Endpoints ====================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "operational",
        "service": "VolGuard Terminal API",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "database": "connected" if os.path.exists(db_manager.db_path) else "disconnected",
        "websocket_connections": ws_manager.get_connection_count(),
        "kill_switch_active": db_manager.check_kill_switch(),
        "timestamp": datetime.now().isoformat()
    }

# ==================== Trade Endpoints ====================

@app.get("/api/trades", response_model=List[Trade])
async def get_trades(
    limit: int = Query(100, ge=1, le=500),
    status: Optional[str] = Query(None)
):
    """Get recent trades"""
    trades = db_manager.get_recent_trades(limit=limit, status=status)
    return trades

@app.get("/api/trades/{trade_id}")
async def get_trade_detail(trade_id: str):
    """Get detailed information about a specific trade"""
    detail = db_manager.get_trade_detail(trade_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Trade not found")
    return detail

@app.get("/api/positions", response_model=List[Position])
async def get_positions():
    """Get all open positions"""
    positions = db_manager.get_open_positions()
    return positions

# ==================== Analytics Endpoints ====================

@app.get("/api/analytics/daily-stats")
async def get_daily_stats(target_date: Optional[date] = None):
    """Get daily trading statistics"""
    stats = db_manager.get_daily_stats(target_date)
    return stats

@app.get("/api/analytics/performance")
async def get_performance(days: int = Query(30, ge=1, le=365)):
    """Get performance metrics over specified period"""
    metrics = db_manager.get_performance_metrics(days=days)
    return metrics

@app.get("/api/analytics/pnl-chart")
async def get_pnl_chart(days: int = Query(30, ge=1, le=365)):
    """Get P&L chart data"""
    try:
        end_date = date.today()
        start_date = end_date - timedelta(days=days)
        
        daily_pnl = []
        current_date = start_date
        
        while current_date <= end_date:
            stats = db_manager.get_daily_stats(current_date)
            daily_pnl.append({
                'date': current_date.isoformat(),
                'pnl': stats.get('total_pnl', 0.0) if stats else 0.0,
                'trades': stats.get('total_trades', 0) if stats else 0
            })
            current_date += timedelta(days=1)
        
        # Calculate cumulative P&L
        cumulative = 0
        for item in daily_pnl:
            cumulative += item['pnl']
            item['cumulative_pnl'] = cumulative
        
        return {
            'daily': daily_pnl,
            'period_start': start_date.isoformat(),
            'period_end': end_date.isoformat()
        }
    except Exception as e:
        logger.error(f"Error generating P&L chart: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== System Endpoints ====================

@app.get("/api/system/status")
async def get_system_status():
    """Get current system status"""
    try:
        today_stats = db_manager.get_daily_stats()
        
        return {
            "circuit_breaker_active": db_manager.check_kill_switch(),
            "daily_pnl": today_stats.get('total_pnl', 0.0),
            "daily_trades": today_stats.get('total_trades', 0),
            "consecutive_losses": int(db_manager.get_state_value('consecutive_losses') or 0),
            "db_queue_size": 0,  # Updated by VolGuard main process
            "timestamp": datetime.now().isoformat(),
            "is_market_open": False,  # Updated by VolGuard main process
            "ws_connections": ws_manager.get_connection_count(),
            "version": "3.3"
        }
    except Exception as e:
        logger.error(f"Error getting system status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/system/risk-events")
async def get_risk_events(limit: int = Query(50, ge=1, le=200)):
    """Get recent risk events"""
    events = db_manager.get_risk_events(limit=limit)
    return events

@app.post("/api/system/kill-switch")
async def toggle_kill_switch(activate: bool):
    """Activate or deactivate the kill switch"""
    try:
        if activate:
            success = db_manager.activate_kill_switch()
            if success:
                # Broadcast emergency to all clients
                await ws_manager.broadcast_emergency("🚨 KILL SWITCH ACTIVATED - All trading halted")
                return {"status": "activated", "message": "Kill switch activated successfully"}
        else:
            success = db_manager.deactivate_kill_switch()
            if success:
                await ws_manager.broadcast_status_update({"circuit_breaker_active": False})
                return {"status": "deactivated", "message": "Kill switch deactivated successfully"}
        
        raise HTTPException(status_code=500, detail="Failed to toggle kill switch")
    except Exception as e:
        logger.error(f"Error toggling kill switch: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== Internal Endpoints (from VolGuard) ====================

@app.post("/api/internal/update/greeks")
async def update_greeks(
    greeks: GreeksUpdate,
    authorized: bool = Depends(verify_secret)
):
    """Receive Greeks update from VolGuard bot"""
    try:
        # Store in database state
        db_manager.set_state_value('latest_greeks', greeks.model_dump_json())
        
        # Broadcast to all WebSocket clients
        await ws_manager.broadcast_greeks_update(greeks.model_dump())
        
        return {"status": "success", "timestamp": datetime.now().isoformat()}
    except Exception as e:
        logger.error(f"Error updating Greeks: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/internal/update/mandate")
async def update_mandate(
    mandate: MandateUpdate,
    authorized: bool = Depends(verify_secret)
):
    """Receive regime mandate update from VolGuard bot"""
    try:
        # Store in database state
        db_manager.set_state_value('latest_mandate', mandate.model_dump_json())
        
        # Broadcast to all WebSocket clients
        await ws_manager.broadcast_mandate_update(mandate.model_dump())
        
        return {"status": "success", "timestamp": datetime.now().isoformat()}
    except Exception as e:
        logger.error(f"Error updating mandate: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/internal/update/trade")
async def update_trade(
    trade_data: dict,
    authorized: bool = Depends(verify_secret)
):
    """Receive trade update from VolGuard bot"""
    try:
        # Broadcast to all WebSocket clients
        await ws_manager.broadcast_trade_update(trade_data)
        
        return {"status": "success", "timestamp": datetime.now().isoformat()}
    except Exception as e:
        logger.error(f"Error updating trade: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/internal/update/status")
async def update_status(
    status_data: dict,
    authorized: bool = Depends(verify_secret)
):
    """Receive system status update from VolGuard bot"""
    try:
        # Store in database state
        db_manager.set_state_value('system_status', status_data)
        
        # Broadcast to all WebSocket clients
        await ws_manager.broadcast_status_update(status_data)
        
        return {"status": "success", "timestamp": datetime.now().isoformat()}
    except Exception as e:
        logger.error(f"Error updating status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== Data Endpoints ====================

@app.get("/api/data/greeks")
async def get_latest_greeks():
    """Get the latest Greeks data"""
    try:
        greeks_json = db_manager.get_state_value('latest_greeks')
        if greeks_json:
            import json
            return json.loads(greeks_json)
        return {
            "delta": 0.0,
            "theta": 0.0,
            "gamma": 0.0,
            "vega": 0.0,
            "theta_vega_ratio": 0.0,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Error getting Greeks: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/data/mandate")
async def get_latest_mandate():
    """Get the latest regime mandate"""
    try:
        mandate_json = db_manager.get_state_value('latest_mandate')
        if mandate_json:
            import json
            return json.loads(mandate_json)
        return None
    except Exception as e:
        logger.error(f"Error getting mandate: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== Startup & Shutdown ====================

@app.on_event("startup")
async def startup_event():
    """Run on application startup"""
    logger.info("🚀 VolGuard Terminal API starting...")
    logger.info(f"📁 Database: {db_manager.db_path}")
    logger.info(f"🔐 API Secret: {'SET' if API_SECRET != 'dev-secret' else 'DEFAULT (INSECURE!)'}")
    logger.info("✅ Terminal API ready")

@app.on_event("shutdown")
async def shutdown_event():
    """Run on application shutdown"""
    logger.info("👋 VolGuard Terminal API shutting down...")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8080,
        reload=True,
        log_level="info"
    )
