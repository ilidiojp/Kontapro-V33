// ============================================
// CSV Import Validation Dialog
// ============================================
// Shows preview, validates CSV data, and provides UNDO functionality

import React, { useState, useCallback, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  FileSpreadsheet,
  Upload,
  Undo2,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

// Expected columns for each module type
const EXPECTED_COLUMNS = {
  transactions: {
    required: ['data', 'date', 'valor', 'amount'],
    optional: ['tipo', 'type', 'descricao', 'description', 'categoria', 'category', 'conta', 'account'],
    label: 'Transações'
  },
  accounts: {
    required: ['nome', 'name'],
    optional: ['tipo', 'type', 'saldo', 'balance', 'cor', 'color', 'moeda', 'currency'],
    label: 'Contas'
  },
  categories: {
    required: ['nome', 'name'],
    optional: ['tipo', 'type', 'cor', 'color', 'icone', 'icon', 'pai', 'parent'],
    label: 'Categorias'
  },
  entities: {
    required: ['nome', 'name'],
    optional: ['tipo', 'type', 'notas', 'notes', 'contacto', 'contact'],
    label: 'Entidades'
  },
  projects: {
    required: ['nome', 'name'],
    optional: ['tipo', 'type', 'objetivo', 'target', 'valor', 'amount'],
    label: 'Projetos'
  }
};

// Validate CSV columns for a specific module
export const validateCSVColumns = (csvContent, moduleType) => {
  const lines = csvContent.split('\n').filter(l => l.trim());
  if (lines.length === 0) {
    return { valid: false, error: 'Ficheiro CSV vazio' };
  }
  
  const header = lines[0].toLowerCase();
  const columns = header.split(',').map(c => c.replace(/"/g, '').trim());
  
  const expected = EXPECTED_COLUMNS[moduleType];
  if (!expected) {
    return { valid: false, error: 'Tipo de módulo inválido' };
  }
  
  // Check if at least one required column exists
  const hasRequiredColumn = expected.required.some(req => 
    columns.some(col => col.includes(req))
  );
  
  // Detect which module the CSV belongs to
  const allModules = Object.keys(EXPECTED_COLUMNS);
  const detectedModules = [];
  
  for (const mod of allModules) {
    const modExpected = EXPECTED_COLUMNS[mod];
    const hasModuleColumn = modExpected.required.some(req =>
      columns.some(col => col.includes(req))
    );
    if (hasModuleColumn) {
      detectedModules.push(mod);
    }
  }
  
  // Check for clear mismatch
  const isClearMismatch = !hasRequiredColumn && detectedModules.length > 0;
  
  if (isClearMismatch) {
    const detectedLabels = detectedModules.map(m => EXPECTED_COLUMNS[m].label).join(', ');
    return {
      valid: false,
      isMismatch: true,
      error: `Este ficheiro parece ser para: ${detectedLabels}`,
      detectedModules,
      columns,
      expectedRequired: expected.required,
      expectedOptional: expected.optional,
      moduleLabel: expected.label
    };
  }
  
  if (!hasRequiredColumn) {
    return {
      valid: false,
      error: `CSV não contém colunas válidas para ${expected.label}. Colunas esperadas: ${expected.required.join(' ou ')}`,
      columns,
      expectedRequired: expected.required,
      expectedOptional: expected.optional
    };
  }
  
  // Warn if CSV might belong to multiple modules
  let warning = null;
  if (detectedModules.length > 1) {
    const otherModules = detectedModules.filter(m => m !== moduleType);
    if (otherModules.length > 0) {
      warning = `Este CSV também pode ser válido para: ${otherModules.map(m => EXPECTED_COLUMNS[m].label).join(', ')}`;
    }
  }
  
  return {
    valid: true,
    columns,
    dataRows: lines.length - 1,
    warning,
    moduleLabel: expected.label
  };
};

// Parse CSV preview data
export const parseCSVPreview = (csvContent, maxRows = 5) => {
  const lines = csvContent.split('\n').filter(l => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  
  const headers = lines[0].split(',').map(c => c.replace(/"/g, '').trim());
  const rows = [];
  
  for (let i = 1; i < Math.min(lines.length, maxRows + 1); i++) {
    const values = lines[i].split(',').map(c => c.replace(/"/g, '').trim());
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || '';
    });
    rows.push(row);
  }
  
  return { headers, rows, totalRows: lines.length - 1 };
};

// ==================== LAST IMPORT TRACKER ====================
// Store info about last import to enable UNDO
const LAST_IMPORT_KEY = 'kontapro_last_import';

export const saveLastImport = (moduleType, importedIds, timestamp = new Date().toISOString()) => {
  const data = { moduleType, importedIds, timestamp };
  localStorage.setItem(LAST_IMPORT_KEY, JSON.stringify(data));
  return data;
};

export const getLastImport = () => {
  try {
    const data = localStorage.getItem(LAST_IMPORT_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const clearLastImport = () => {
  localStorage.removeItem(LAST_IMPORT_KEY);
};

// ==================== CSV IMPORT DIALOG ====================
export const CSVImportDialog = ({ 
  open, 
  onOpenChange, 
  moduleType, 
  onConfirm,
  csvContent,
  onUndo
}) => {
  const [loading, setLoading] = useState(false);
  const [forceContinue, setForceContinue] = useState(false);
  
  // Reset forceContinue when dialog opens
  useEffect(() => {
    if (open) {
      setForceContinue(false);
    }
  }, [open]);
  
  if (!csvContent) return null;
  
  const validation = validateCSVColumns(csvContent, moduleType);
  const preview = parseCSVPreview(csvContent, 5);
  const moduleLabel = EXPECTED_COLUMNS[moduleType]?.label || moduleType;
  
  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (error) {
      toast.error('Erro ao importar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleForceConfirm = () => {
    setForceContinue(true);
  };
  
  const showMismatchWarning = validation.isMismatch && !forceContinue;
  const canImport = validation.valid || forceContinue;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            {showMismatchWarning ? 'Atenção: Formato Incorreto' : `Confirmar Importação de ${moduleLabel}`}
          </DialogTitle>
          <DialogDescription>
            {showMismatchWarning 
              ? 'O ficheiro parece não corresponder ao módulo atual'
              : 'Revise os dados antes de importar para a base de dados'
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto space-y-4">
          {/* Mismatch Warning - Primary Alert */}
          {showMismatchWarning && (
            <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-amber-800 dark:text-amber-200 text-lg">
                    Formato de ficheiro incorreto para este módulo!
                  </p>
                  <p className="text-amber-700 dark:text-amber-300 mt-2">
                    Está a tentar importar para <strong>{moduleLabel}</strong>, mas este ficheiro parece ser de: 
                    <strong className="ml-1">{validation.detectedModules?.map(m => EXPECTED_COLUMNS[m].label).join(', ')}</strong>
                  </p>
                  <div className="mt-4 p-3 rounded bg-amber-100 dark:bg-amber-800/30">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      <strong>Colunas detetadas:</strong> {validation.columns?.join(', ')}
                    </p>
                    <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">
                      <strong>Colunas esperadas para {moduleLabel}:</strong> {validation.expectedRequired?.join(' ou ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Validation Status */}
          {!showMismatchWarning && (
            <div className={`p-4 rounded-lg border ${
              validation.valid 
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' 
                : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
            }`}>
              <div className="flex items-start gap-3">
                {validation.valid ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-medium ${validation.valid ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>
                    {validation.valid ? 'CSV Válido para ' + moduleLabel : 'CSV Inválido'}
                  </p>
                  {validation.valid ? (
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                      Detetados <strong>{preview.totalRows}</strong> registos para importar
                    </p>
                  ) : (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                      {validation.error}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Warning for ambiguous CSV */}
          {validation.warning && !showMismatchWarning && (
            <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-700 dark:text-amber-300">Aviso</p>
                  <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                    {validation.warning}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* Columns Detected */}
          {validation.columns && !showMismatchWarning && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Colunas Detetadas:</p>
              <div className="flex flex-wrap gap-2">
                {validation.columns.map((col, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {col}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {/* Data Preview */}
          {canImport && preview.rows.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Pré-visualização (primeiros {preview.rows.length} registos):
              </p>
              <ScrollArea className="border rounded-lg max-h-[200px]">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0">
                      <tr>
                        {preview.headers.map((h, idx) => (
                          <th key={idx} className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="border-t dark:border-slate-700">
                          {preview.headers.map((h, colIdx) => (
                            <td key={colIdx} className="px-3 py-2 whitespace-nowrap max-w-[200px] truncate">
                              {row[h] || '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ScrollArea>
              {preview.totalRows > 5 && (
                <p className="text-xs text-muted-foreground">
                  ... e mais {preview.totalRows - 5} registos
                </p>
              )}
            </div>
          )}
        </div>
        
        <DialogFooter className="gap-2 sm:gap-0 flex-wrap">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          
          {showMismatchWarning ? (
            <Button 
              onClick={handleForceConfirm} 
              variant="outline"
              className="border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Continuar mesmo assim
            </Button>
          ) : (
            <Button 
              onClick={handleConfirm} 
              disabled={!canImport || loading}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {loading ? (
                <>A importar...</>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Confirmar Importação ({preview.totalRows} registos)
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ==================== UNDO IMPORT BUTTON ====================
export const UndoImportButton = ({ onUndo, lastImport }) => {
  const [visible, setVisible] = useState(() => {
    // Verificar se já foi descartada anteriormente
    if (!lastImport?.timestamp) return false;
    const dismissedKey = `kontapro_import_dismissed_${lastImport.timestamp}`;
    return !localStorage.getItem(dismissedKey);
  });
  
  // Auto-hide após 30 segundos e marcar como descartada
  useEffect(() => {
    if (!lastImport || !lastImport.importedIds || lastImport.importedIds.length === 0) {
      return;
    }
    
    // Verificar se já foi descartada
    const dismissedKey = `kontapro_import_dismissed_${lastImport.timestamp}`;
    if (localStorage.getItem(dismissedKey)) {
      setVisible(false);
      return;
    }
    
    const timer = setTimeout(() => {
      setVisible(false);
      // Marcar como descartada para não aparecer novamente
      localStorage.setItem(dismissedKey, 'true');
    }, 30000); // 30 segundos
    
    return () => clearTimeout(timer);
  }, [lastImport]);
  
  // Reset visibility quando lastImport muda (nova importação)
  useEffect(() => {
    if (lastImport && lastImport.importedIds && lastImport.importedIds.length > 0) {
      const dismissedKey = `kontapro_import_dismissed_${lastImport.timestamp}`;
      // Só mostrar se ainda não foi descartada
      if (!localStorage.getItem(dismissedKey)) {
        setVisible(true);
      }
    }
  }, [lastImport?.timestamp]);
  
  if (!visible || !lastImport || !lastImport.importedIds || lastImport.importedIds.length === 0) {
    return null;
  }
  
  const moduleLabel = EXPECTED_COLUMNS[lastImport.moduleType]?.label || lastImport.moduleType;
  const timestamp = new Date(lastImport.timestamp);
  const timeAgo = getTimeAgo(timestamp);
  
  return (
    <Button 
      variant="outline" 
      size="sm"
      onClick={onUndo}
      className="text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/20"
      data-testid="undo-import-btn"
    >
      <Undo2 className="w-4 h-4 mr-2" />
      Desfazer Importação ({lastImport.importedIds.length} {moduleLabel.toLowerCase()}) - {timeAgo}
    </Button>
  );
};

// Helper function
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'agora';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `há ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours}h`;
  return `há ${Math.floor(hours / 24)}d`;
}

export default CSVImportDialog;
