import { useState } from 'react';
import { Power, AlertTriangle } from 'lucide-react';
import { useKillSwitch, useSystemStatus } from '../../hooks/useApi';
import { useTerminalStore } from '../../store/terminalStore';

export function KillSwitch() {
  const { data: systemStatus } = useSystemStatus();
  const killSwitchMutation = useKillSwitch();
  const addNotification = useTerminalStore((state) => state.addNotification);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const isActive = systemStatus?.circuit_breaker_active || false;

  const handleToggle = async () => {
    if (!isActive && !showConfirm) {
      setShowConfirm(true);
      return;
    }

    try {
      await killSwitchMutation.mutateAsync(!isActive);
      addNotification(
        'success',
        isActive ? 'Kill switch deactivated' : 'Kill switch activated'
      );
      setShowConfirm(false);
    } catch (error) {
      addNotification('error', 'Failed to toggle kill switch');
    }
  };

  if (showConfirm) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <div className="bg-terminal-panel border-2 border-terminal-danger p-8 rounded-lg max-w-md">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="text-terminal-danger" size={32} />
            <h3 className="text-xl font-bold text-white">Activate Kill Switch?</h3>
          </div>
          
          <p className="text-gray-300 mb-6">
            This will immediately halt all trading activity. All open positions will remain as-is. 
            This action cannot be undone automatically.
          </p>
          
          <div className="flex gap-3">
            <button
              onClick={handleToggle}
              className="flex-1 bg-terminal-danger hover:bg-red-700 text-white px-4 py-3 rounded font-bold transition-colors"
            >
              CONFIRM KILL SWITCH
            </button>
            <button
              onClick={() => setShowConfirm(false)}
              className="flex-1 bg-terminal-border hover:bg-gray-700 text-white px-4 py-3 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleToggle}
      disabled={killSwitchMutation.isPending}
      className={`
        relative group px-6 py-3 rounded-lg font-bold transition-all duration-300
        flex items-center gap-2 border-2
        ${isActive 
          ? 'bg-terminal-danger/20 border-terminal-danger text-terminal-danger hover:bg-terminal-danger/30 animate-pulse-slow' 
          : 'bg-terminal-panel border-terminal-border text-gray-400 hover:border-terminal-accent hover:text-terminal-accent'
        }
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
    >
      <Power 
        size={20} 
        className={isActive ? 'animate-pulse' : ''} 
      />
      <span className="font-mono text-sm">
        {isActive ? 'KILL SWITCH ACTIVE' : 'KILL SWITCH'}
      </span>
      
      {isActive && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-terminal-danger rounded-full animate-ping" />
      )}
    </button>
  );
}
