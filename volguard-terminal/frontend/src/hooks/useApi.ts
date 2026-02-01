import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Trade, Position, DailyStats, PerformanceMetrics, SystemStatus, RiskEvent, PnLChartData, Greeks, RegimeMandate } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function fetchJSON<T>(url: string): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json();
}

async function postJSON<T>(url: string, data: any): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json();
}

// Trades
export function useTrades(limit = 100, status?: string) {
  return useQuery<Trade[]>({
    queryKey: ['trades', limit, status],
    queryFn: () => fetchJSON(`/trades?limit=${limit}${status ? `&status=${status}` : ''}`),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useTradeDetail(tradeId: string) {
  return useQuery({
    queryKey: ['trade', tradeId],
    queryFn: () => fetchJSON(`/trades/${tradeId}`),
    enabled: !!tradeId,
  });
}

// Positions
export function usePositions() {
  return useQuery<Position[]>({
    queryKey: ['positions'],
    queryFn: () => fetchJSON('/positions'),
    refetchInterval: 10000, // Refetch every 10 seconds
  });
}

// Analytics
export function useDailyStats(targetDate?: string) {
  return useQuery<DailyStats>({
    queryKey: ['dailyStats', targetDate],
    queryFn: () => fetchJSON(`/analytics/daily-stats${targetDate ? `?target_date=${targetDate}` : ''}`),
    refetchInterval: 60000, // Refetch every minute
  });
}

export function usePerformance(days = 30) {
  return useQuery<PerformanceMetrics>({
    queryKey: ['performance', days],
    queryFn: () => fetchJSON(`/analytics/performance?days=${days}`),
    refetchInterval: 300000, // Refetch every 5 minutes
  });
}

export function usePnLChart(days = 30) {
  return useQuery<PnLChartData>({
    queryKey: ['pnlChart', days],
    queryFn: () => fetchJSON(`/analytics/pnl-chart?days=${days}`),
    refetchInterval: 300000,
  });
}

// System
export function useSystemStatus() {
  return useQuery<SystemStatus>({
    queryKey: ['systemStatus'],
    queryFn: () => fetchJSON('/system/status'),
    refetchInterval: 5000, // Refetch every 5 seconds
  });
}

export function useRiskEvents(limit = 50) {
  return useQuery<RiskEvent[]>({
    queryKey: ['riskEvents', limit],
    queryFn: () => fetchJSON(`/system/risk-events?limit=${limit}`),
    refetchInterval: 30000,
  });
}

// Data
export function useGreeks() {
  return useQuery<Greeks>({
    queryKey: ['greeks'],
    queryFn: () => fetchJSON('/data/greeks'),
    refetchInterval: 5000,
  });
}

export function useMandate() {
  return useQuery<RegimeMandate | null>({
    queryKey: ['mandate'],
    queryFn: () => fetchJSON('/data/mandate'),
    refetchInterval: 60000,
  });
}

// Mutations
export function useKillSwitch() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (activate: boolean) =>
      postJSON('/system/kill-switch', { activate }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemStatus'] });
    },
  });
}
