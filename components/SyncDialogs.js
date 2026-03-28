import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Download, 
  Upload, 
  RefreshCw, 
  FolderOpen, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  X,
  Smartphone,
  Monitor,
  AlertTriangle,
  Info,
  Bell
} from 'lucide-react';
import localFolderSyncService from '../services/LocalFolderSyncService';
import db from '../services/db';
import { toast } from 'sonner';

// Sync Prompt Dialog - shown when app opens (FIRST TIME OF THE DAY)
export const SyncPromptDialog = ({ open, onOpenChange, onComplete }) => {
  const [loading, setLoading] = useState(false);
  const [backupInfo, setBackupInfo] = useState(null);
  const [checking, setChecking] = useState(true);
  const [action, setAction] = useState(null);
  
  const isDesktop = localFolderSyncService.isSupported();
  const isMobile = localFolderSyncService.isMobile();
  const daysSinceSync = localFolderSyncService.getDaysSinceLastSync();
  const lastSyncDisplay = localFolderSyncService.getLastSyncDisplay();
  
  // Check for backup on open
  useEffect(() => {
    if (open && isDesktop) {
      checkBackup();
    } else if (open && !isDesktop) {
      setChecking(false);
    }
  }, [open, isDesktop]);

  const checkBackup = async () => {
    setChecking(true);
    try {
      const hasFolder = await localFolderSyncService.hasConfiguredFolder();
      if (hasFolder) {
        const info = await localFolderSyncService.getBackupInfo();
        setBackupInfo(info);
      }
    } catch (error) {
      console.log('Error checking backup:', error);
    } finally {
      setChecking(false);
    }
  };

  const handleImport = async () => {
    setLoading(true);
    setAction('import');
    
    try {
      if (isDesktop) {
        const hasPermission = await localFolderSyncService.requestPermission();
        if (!hasPermission) {
          toast.error('Permissão negada para aceder à pasta');
          return;
        }
        
        const backupData = await localFolderSyncService.loadFromFolder();
        if (!backupData) {
          toast.info('Nenhum backup encontrado na pasta');
          return;
        }
        
        window.dispatchEvent(new CustomEvent('kontapro-sync-start'));
        await db.importAllData(backupData);
        window.dispatchEvent(new CustomEvent('kontapro-sync-end'));
        toast.success('Dados importados com sucesso!');
        window.dispatchEvent(new CustomEvent('kontapro-data-changed'));
      }
      
      // Mark as shown for today
      localFolderSyncService.markImportPromptShown();
      onComplete?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Erro ao importar: ' + error.message);
    } finally {
      setLoading(false);
      setAction(null);
    }
  };

  const handleFileImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    setAction('import');
    
    try {
      const content = await file.text();
      const backupData = localFolderSyncService.parseImportedFile(content);
      
      window.dispatchEvent(new CustomEvent('kontapro-sync-start'));
      await db.importAllData(backupData);
      window.dispatchEvent(new CustomEvent('kontapro-sync-end'));
      toast.success('Dados importados com sucesso!');
      window.dispatchEvent(new CustomEvent('kontapro-data-changed'));
      
      // Mark as shown for today
      localFolderSyncService.markImportPromptShown();
      onComplete?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Erro ao importar: ' + error.message);
    } finally {
      setLoading(false);
      setAction(null);
    }
  };

  const handleSkip = () => {
    // Mark as shown for today even if skipped
    localFolderSyncService.markImportPromptShown();
    onComplete?.();
    onOpenChange(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-blue-600" />
            Bom dia! Verificar Backup?
          </DialogTitle>
          <DialogDescription>
            {isMobile 
              ? 'Primeira abertura do dia - quer importar dados atualizados?'
              : 'Verificar se há dados mais recentes de outros dispositivos?'
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {checking ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <>
              {/* Last sync warning */}
              {daysSinceSync !== null && daysSinceSync > 0 && (
                <div className={`p-3 rounded-lg border ${
                  daysSinceSync > 2 
                    ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' 
                    : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                }`}>
                  <div className="flex items-start gap-2">
                    {daysSinceSync > 2 ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-blue-600 mt-0.5" />
                    )}
                    <div className="text-sm">
                      <p className={daysSinceSync > 2 ? 'text-amber-700 dark:text-amber-300' : 'text-blue-700 dark:text-blue-300'}>
                        Último backup: <strong>{lastSyncDisplay}</strong>
                      </p>
                      {daysSinceSync > 2 && (
                        <p className="text-amber-600/80 text-xs mt-1">
                          Considere sincronizar para não perder dados
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Device specific message */}
              <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
                {isMobile ? (
                  <>
                    <Smartphone className="w-5 h-5 text-blue-500" />
                    <div className="text-sm">
                      <p className="font-medium">Telemóvel</p>
                      <p className="text-muted-foreground text-xs">
                        Verifique se fez backup no PC antes de começar
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Monitor className="w-5 h-5 text-emerald-500" />
                    <div className="text-sm">
                      <p className="font-medium">Computador</p>
                      <p className="text-muted-foreground text-xs">
                        {backupInfo?.exists 
                          ? 'Backup encontrado na pasta configurada'
                          : 'Verifique se os outros dispositivos já fizeram backup'
                        }
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Desktop: Backup info */}
              {isDesktop && backupInfo?.exists && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-medium text-emerald-700 dark:text-emerald-300">
                        Backup encontrado!
                      </p>
                      <p className="text-sm text-emerald-600/80 mt-1">
                        Guardado em: {formatDate(backupInfo.savedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            <X className="w-4 h-4 mr-2" />
            Continuar sem importar
          </Button>
          
          {isMobile || !isDesktop ? (
            <label className="w-full sm:w-auto">
              <input
                type="file"
                accept=".json"
                onChange={handleFileImport}
                className="hidden"
                disabled={loading}
              />
              <Button
                asChild
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
              >
                <span>
                  {loading && action === 'import' ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" />
                  )}
                  Importar Ficheiro
                </span>
              </Button>
            </label>
          ) : (
            <Button
              onClick={handleImport}
              disabled={loading || !backupInfo?.exists}
              className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
            >
              {loading && action === 'import' ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Importar da pasta
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Exit Sync Dialog - shown when leaving app (reminder)
export const ExitSyncDialog = ({ open, onOpenChange, onComplete }) => {
  const [loading, setLoading] = useState(false);
  
  const isDesktop = localFolderSyncService.isSupported();
  const isMobile = localFolderSyncService.isMobile();
  const folderName = localFolderSyncService.getFolderName();
  const lastSyncDisplay = localFolderSyncService.getLastSyncDisplay();

  const handleSave = async () => {
    setLoading(true);
    
    try {
      const data = await db.exportAllData();
      
      if (isDesktop && folderName) {
        const hasPermission = await localFolderSyncService.requestPermission();
        if (!hasPermission) {
          localFolderSyncService.downloadFile(data.data);
          toast.success('Backup descarregado (sem permissão para pasta)');
        } else {
          await localFolderSyncService.saveToFolder(data.data);
          localFolderSyncService.setLocalDataTimestamp();
          toast.success('Backup guardado na pasta!');
        }
      } else {
        localFolderSyncService.downloadFile(data.data);
        toast.success('Backup descarregado!');
      }
      
      // Mark as done for today
      localFolderSyncService.markExportPromptShown();
      onComplete?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Erro ao guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    // Don't mark as done - will ask again next time
    onComplete?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-600" />
            Guardar Backup?
          </DialogTitle>
          <DialogDescription>
            {isMobile 
              ? 'Lembre-se de guardar antes de fechar para sincronizar com outros dispositivos!'
              : 'Guardar alterações para sincronizar com o telemóvel?'
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Last sync info */}
          {lastSyncDisplay && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-100 dark:bg-slate-800">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className="text-sm">Último backup: <strong>{lastSyncDisplay}</strong></span>
            </div>
          )}

          {/* Save destination info */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
            {isMobile ? (
              <>
                <Download className="w-5 h-5 text-emerald-500" />
                <div className="text-sm">
                  <p className="font-medium text-emerald-700 dark:text-emerald-300">Guardar ficheiro</p>
                  <p className="text-emerald-600/80 text-xs">
                    Guarde na pasta partilhada (Google Drive, OneDrive, Dropbox, iCloud)
                  </p>
                </div>
              </>
            ) : folderName ? (
              <>
                <FolderOpen className="w-5 h-5 text-emerald-500" />
                <div className="text-sm">
                  <p className="font-medium text-emerald-700 dark:text-emerald-300">Pasta: {folderName}</p>
                  <p className="text-emerald-600/80 text-xs">
                    O backup será guardado automaticamente
                  </p>
                </div>
              </>
            ) : (
              <>
                <Download className="w-5 h-5 text-emerald-500" />
                <div className="text-sm">
                  <p className="font-medium text-emerald-700 dark:text-emerald-300">Download de ficheiro</p>
                  <p className="text-emerald-600/80 text-xs">
                    Configure uma pasta nas Definições para facilitar
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            <X className="w-4 h-4 mr-2" />
            Agora não
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            Sim, guardar backup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Backup Reminder Dialog - shown at scheduled time (mobile)
export const BackupReminderDialog = ({ open, onOpenChange, onComplete }) => {
  const [loading, setLoading] = useState(false);
  
  const lastSyncDisplay = localFolderSyncService.getLastSyncDisplay();
  const daysSinceSync = localFolderSyncService.getDaysSinceLastSync();

  const handleSave = async () => {
    setLoading(true);
    
    try {
      const data = await db.exportAllData();
      localFolderSyncService.downloadFile(data.data);
      localFolderSyncService.setLocalDataTimestamp();
      toast.success('Backup descarregado!');
      onComplete?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Erro ao guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    onComplete?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-500" />
            Lembrete de Backup
          </DialogTitle>
          <DialogDescription>
            Hora de guardar um backup dos seus dados!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Warning if long time since sync */}
          {daysSinceSync !== null && daysSinceSync >= 1 && (
            <div className={`p-3 rounded-lg border ${
              daysSinceSync > 2 
                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' 
                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
            }`}>
              <div className="flex items-start gap-2">
                <AlertTriangle className={`w-4 h-4 mt-0.5 ${
                  daysSinceSync > 2 ? 'text-red-600' : 'text-amber-600'
                }`} />
                <div className="text-sm">
                  <p className={daysSinceSync > 2 ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-300'}>
                    {daysSinceSync > 2 
                      ? `Atenção! Já passaram ${daysSinceSync} dias desde o último backup.`
                      : `Último backup: ${lastSyncDisplay || 'Nunca'}`
                    }
                  </p>
                  <p className={`text-xs mt-1 ${
                    daysSinceSync > 2 ? 'text-red-600/80' : 'text-amber-600/80'
                  }`}>
                    Faça backup regularmente para não perder dados!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <Info className="w-5 h-5 text-blue-500" />
            <div className="text-sm">
              <p className="text-blue-700 dark:text-blue-300">
                Guarde o ficheiro na sua pasta cloud (Google Drive, OneDrive, Dropbox, iCloud) 
                para sincronizar com outros dispositivos.
              </p>
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={loading}
            className="w-full sm:w-auto"
          >
            <X className="w-4 h-4 mr-2" />
            Mais tarde
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Guardar Backup Agora
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default { SyncPromptDialog, ExitSyncDialog, BackupReminderDialog };
