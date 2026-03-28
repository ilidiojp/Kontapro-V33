// ============================================
// Sync Merge Dialog Component
// ============================================
// Shows when both local and cloud have data on first connection

import React from 'react';
import { useSync } from '../contexts/SyncContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { 
  Cloud, 
  HardDrive, 
  GitMerge, 
  AlertTriangle,
  Download,
  Upload
} from 'lucide-react';

export const SyncMergeDialog = () => {
  const { 
    showMergeDialog, 
    closeMergeDialog, 
    performMerge, 
    keepLocalData, 
    keepRemoteData,
    syncing 
  } = useSync();
  const { t } = useLanguage();

  return (
    <Dialog open={showMergeDialog} onOpenChange={closeMergeDialog}>
      <DialogContent className="sm:max-w-[500px]" data-testid="sync-merge-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            Dados Existentes Detetados
          </DialogTitle>
          <DialogDescription className="text-base">
            Encontrámos dados tanto no seu dispositivo como no Google Drive.
            Como deseja proceder?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Option 1: Merge */}
          <button
            onClick={performMerge}
            disabled={syncing}
            className="w-full p-4 rounded-xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 hover:border-emerald-500 transition-all group disabled:opacity-50"
            data-testid="merge-option"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <GitMerge className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-emerald-700 dark:text-emerald-300 text-lg">
                  Fundir Dados (Recomendado)
                </h3>
                <p className="text-sm text-emerald-600/80 dark:text-emerald-400/80 mt-1">
                  Combina os dados locais com os da nuvem. Registos mais recentes prevalecem.
                  <strong className="block mt-1">Nenhum dado será perdido.</strong>
                </p>
              </div>
            </div>
          </button>

          {/* Option 2: Keep Local */}
          <button
            onClick={keepLocalData}
            disabled={syncing}
            className="w-full p-4 rounded-xl border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 hover:border-blue-500 transition-all group disabled:opacity-50"
            data-testid="keep-local-option"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-blue-700 dark:text-blue-300 text-lg">
                  Manter Dados Locais
                </h3>
                <p className="text-sm text-blue-600/80 dark:text-blue-400/80 mt-1">
                  Envia os dados deste dispositivo para a nuvem.
                  <strong className="block mt-1 text-amber-600 dark:text-amber-400">
                    Os dados na nuvem serão substituídos.
                  </strong>
                </p>
              </div>
            </div>
          </button>

          {/* Option 3: Keep Remote */}
          <button
            onClick={keepRemoteData}
            disabled={syncing}
            className="w-full p-4 rounded-xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-900/20 hover:border-purple-500 transition-all group disabled:opacity-50"
            data-testid="keep-remote-option"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Download className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-semibold text-purple-700 dark:text-purple-300 text-lg">
                  Usar Dados da Nuvem
                </h3>
                <p className="text-sm text-purple-600/80 dark:text-purple-400/80 mt-1">
                  Importa os dados do Google Drive para este dispositivo.
                  <strong className="block mt-1 text-amber-600 dark:text-amber-400">
                    Os dados locais serão substituídos.
                  </strong>
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Info box */}
        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-start gap-2">
            <HardDrive className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              Os dados locais incluem todas as transações, contas, categorias e orçamentos 
              guardados neste dispositivo.
            </span>
          </div>
        </div>

        {syncing && (
          <div className="flex items-center justify-center gap-2 text-blue-600 dark:text-blue-400">
            <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span>A processar...</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SyncMergeDialog;
