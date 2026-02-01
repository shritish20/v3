import json
import logging
import asyncio
from typing import Set, Dict, Any
from datetime import datetime
from fastapi import WebSocket

logger = logging.getLogger(__name__)

class WebSocketManager:
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()
        self.connection_metadata: Dict[WebSocket, Dict] = {}
    
    async def connect(self, websocket: WebSocket, client_id: str = None):
        """Accept new WebSocket connection"""
        await websocket.accept()
        self.active_connections.add(websocket)
        self.connection_metadata[websocket] = {
            'client_id': client_id or f"client_{len(self.active_connections)}",
            'connected_at': datetime.now().isoformat()
        }
        logger.info(f"✅ WebSocket connected: {client_id} (Total: {len(self.active_connections)})")
    
    def disconnect(self, websocket: WebSocket):
        """Remove WebSocket connection"""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            client_info = self.connection_metadata.pop(websocket, {})
            logger.info(f"❌ WebSocket disconnected: {client_info.get('client_id')} (Remaining: {len(self.active_connections)})")
    
    async def send_personal_message(self, message: Dict[str, Any], websocket: WebSocket):
        """Send message to specific client"""
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"Error sending personal message: {e}")
            self.disconnect(websocket)
    
    async def broadcast(self, message_type: str, data: Dict[str, Any]):
        """Broadcast message to all connected clients"""
        if not self.active_connections:
            return
        
        message = {
            "type": message_type,
            "data": data,
            "timestamp": datetime.now().isoformat()
        }
        
        disconnected = set()
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to client: {e}")
                disconnected.add(connection)
        
        # Clean up failed connections
        for conn in disconnected:
            self.disconnect(conn)
    
    async def broadcast_greeks_update(self, greeks_data: Dict[str, Any]):
        """Broadcast Greeks update to all clients"""
        await self.broadcast("greeks_update", greeks_data)
    
    async def broadcast_trade_update(self, trade_data: Dict[str, Any]):
        """Broadcast trade update to all clients"""
        await self.broadcast("trade_update", trade_data)
    
    async def broadcast_status_update(self, status_data: Dict[str, Any]):
        """Broadcast system status update to all clients"""
        await self.broadcast("status_update", status_data)
    
    async def broadcast_emergency(self, message: str):
        """Broadcast emergency alert to all clients"""
        await self.broadcast("emergency", {"message": message, "severity": "CRITICAL"})
    
    async def broadcast_mandate_update(self, mandate_data: Dict[str, Any]):
        """Broadcast regime mandate update to all clients"""
        await self.broadcast("mandate_update", mandate_data)
    
    def get_connection_count(self) -> int:
        """Get number of active connections"""
        return len(self.active_connections)
    
    def get_connection_info(self) -> list:
        """Get information about all active connections"""
        return [
            {
                'client_id': meta.get('client_id'),
                'connected_at': meta.get('connected_at')
            }
            for meta in self.connection_metadata.values()
        ]

# Singleton instance
ws_manager = WebSocketManager()
