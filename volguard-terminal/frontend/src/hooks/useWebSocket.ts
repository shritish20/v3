import { useEffect, useRef, useCallback } from 'react';
import { useTerminalStore } from '../store/terminalStore';
import type { WSMessage } from '../types';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws';
const RECONNECT_DELAY = 3000;
const MAX_RECONNECT_ATTEMPTS = 10;

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeoutRef = useRef<number>();
  
  const setConnected = useTerminalStore((state) => state.setConnected);
  const setGreeks = useTerminalStore((state) => state.setGreeks);
  const setSystemStatus = useTerminalStore((state) => state.setSystemStatus);
  const setRegimeMandate = useTerminalStore((state) => state.setRegimeMandate);
  const addNotification = useTerminalStore((state) => state.addNotification);

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const message: WSMessage = JSON.parse(event.data);
      
      switch (message.type) {
        case 'connection_established':
          console.log('✅ WebSocket connected:', message.data);
          setConnected(true);
          reconnectAttempts.current = 0;
          break;
          
        case 'greeks_update':
          setGreeks(message.data);
          break;
          
        case 'status_update':
          setSystemStatus(message.data);
          break;
          
        case 'mandate_update':
          setRegimeMandate(message.data);
          addNotification('info', `New regime: ${message.data.regime_name}`);
          break;
          
        case 'trade_update':
          addNotification('success', `Trade updated: ${message.data.trade_id}`);
          break;
          
        case 'emergency':
          addNotification('error', message.data.message);
          // Play alert sound or show prominent notification
          break;
          
        default:
          console.log('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }, [setConnected, setGreeks, setSystemStatus, setRegimeMandate, addNotification]);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const ws = new WebSocket(WS_URL);
      
      ws.onopen = () => {
        console.log('🔌 WebSocket connection opened');
        setConnected(true);
        reconnectAttempts.current = 0;
      };
      
      ws.onmessage = handleMessage;
      
      ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setConnected(false);
      };
      
      ws.onclose = () => {
        console.log('🔌 WebSocket connection closed');
        setConnected(false);
        wsRef.current = null;
        
        // Attempt reconnection
        if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttempts.current++;
          console.log(`⏳ Reconnecting... (Attempt ${reconnectAttempts.current}/${MAX_RECONNECT_ATTEMPTS})`);
          reconnectTimeoutRef.current = window.setTimeout(connect, RECONNECT_DELAY);
        } else {
          console.error('❌ Max reconnection attempts reached');
          addNotification('error', 'Unable to connect to server. Please refresh the page.');
        }
      };
      
      wsRef.current = ws;
    } catch (error) {
      console.error('❌ Failed to create WebSocket:', error);
      setConnected(false);
    }
  }, [handleMessage, setConnected, addNotification]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  return {
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
}
