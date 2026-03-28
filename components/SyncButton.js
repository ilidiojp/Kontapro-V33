// ============================================
// Sync Button Component - Google Drive Sync
// ============================================

import React, { useState, useEffect } from 'react';
import { Cloud, CloudOff, RefreshCw, Check, Lock, Link2, Unlink } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useSync } from '../contexts/SyncContext';
import { toast } from 'sonner';

export const SyncButton = ({ variant = 'default', showLabel = true }) => {
  const { isGoogleAuth, isLocalAuth } = useAuth();
  const { 
    driveConnected, 
    syncing, 
    connectDrive, 
    performManualSync, 
    gapiReady,
    getLastSyncDisplay
  } = useSync();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleClick = async () => {
    if (isLocalAuth) {
      toast.info('Modo local - sincronização não disponível', {
        description: 'Para sincronizar, faça login com Google'
      });
      return;
    }

    if (!isOnline) {
      toast.error('Sem conexão à internet');
      return;
    }

    if (!driveConnected) {
      // Connect to Drive first
      connectDrive();
    } else {
      // Perform sync
      await performManualSync();
    }
  };

  // Compact variant for header/sidebar
  if (variant === 'compact') {
    if (isLocalAuth) {
      return (
        <div 
          className="p-2 rounded-lg"
          title="Modo local - sem sincronização"
        >
          <Lock className="w-5 h-5 text-amber-500" />
        </div>
      );
    }

    return (
      <button
        onClick={handleClick}
        disabled={syncing || !isOnline || !gapiReady}
        className={`p-2 rounded-lg transition-colors ${
          syncing ? 'bg-blue-100 dark:bg-blue-900/30' : 
          driveConnected && isOnline ? 'hover:bg-slate-100 dark:hover:bg-slate-800' : 
          'opacity-50 cursor-not-allowed'
        }`}
        title={
          !gapiReady ? 'A carregar...' :
          !driveConnected ? 'Conectar Google Drive' : 
          isOnline ? 'Sincronizar agora' : 'Sem conexão'
        }
      >
        {syncing ? (
          <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
        ) : driveConnected ? (
          <Cloud className="w-5 h-5 text-emerald-600" />
        ) : isOnline ? (
          <Link2 className="w-5 h-5 text-slate-400" />
        ) : (
          <CloudOff className="w-5 h-5 text-slate-400" />
        )}
      </button>
    );
  }

  // Local auth mode - show info only
  if (isLocalAuth) {
    return (
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          className="gap-2 opacity-60 cursor-not-allowed"
          disabled
          data-testid="sync-button-disabled"
        >
          <Lock className="w-4 h-4" />
          {showLabel && <span>Modo Local</span>}
        </Button>
        {showLabel && (
          <span className="text-xs text-amber-600 dark:text-amber-400">
            Sem sincronização
          </span>
        )}
      </div>
    );
  }

  // Not connected to Drive - show connect button
  if (!driveConnected) {
    return (
      <div className="flex items-center gap-3">
        <Button
          onClick={handleClick}
          disabled={!isOnline || !gapiReady || syncing}
          variant="outline"
          className="gap-2 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30"
          data-testid="connect-drive-button"
        >
          {syncing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              {showLabel && <span>A conectar...</span>}
            </>
          ) : (
            <>
              <Link2 className="w-4 h-4" />
              {showLabel && <span>Conectar Drive</span>}
            </>
          )}
        </Button>
        {showLabel && (
          <span className="text-xs text-slate-500">
            {!gapiReady ? 'A carregar...' : 'Para sincronizar dados'}
          </span>
        )}
      </div>
    );
  }

  // Connected - show sync button
  const lastSyncDisplay = getLastSyncDisplay();
  
  return (
    <div className="flex items-center gap-3">
      <Button
        onClick={handleClick}
        disabled={syncing || !isOnline}
        variant="outline"
        className="gap-2"
        data-testid="sync-button"
      >
        {syncing ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            {showLabel && <span>A sincronizar...</span>}
          </>
        ) : isOnline ? (
          <>
            <Cloud className="w-4 h-4 text-emerald-600" />
            {showLabel && <span>Sincronizar</span>}
          </>
        ) : (
          <>
            <CloudOff className="w-4 h-4" />
            {showLabel && <span>Offline</span>}
          </>
        )}
      </Button>
      {showLabel && lastSyncDisplay && (
        <span className="text-xs text-emerald-600 dark:text-emerald-400">
          {lastSyncDisplay}
        </span>
      )}
    </div>
  );
};

// Sync Status Indicator (for sidebar/header)
export const SyncStatusIndicator = () => {
  const { isGoogleAuth, isLocalAuth } = useAuth();
  const { driveConnected, syncing, getLastSyncDisplay } = useSync();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isLocalAuth) {
    return (
      <div className="flex items-center gap-2 text-amber-600">
        <Lock className="w-4 h-4" />
        <span className="text-xs">Modo local</span>
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="flex items-center gap-2 text-amber-600">
        <CloudOff className="w-4 h-4" />
        <span className="text-xs">Offline</span>
      </div>
    );
  }

  if (syncing) {
    return (
      <div className="flex items-center gap-2 text-blue-600">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span className="text-xs">A sincronizar...</span>
      </div>
    );
  }

  if (driveConnected) {
    const lastSync = getLastSyncDisplay();
    return (
      <div className="flex items-center gap-2 text-emerald-600">
        <Cloud className="w-4 h-4" />
        <span className="text-xs">{lastSync || 'Sync ativo'}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-slate-400">
      <Link2 className="w-4 h-4" />
      <span className="text-xs">Drive não conectado</span>
    </div>
  );
};

export default SyncButton;
