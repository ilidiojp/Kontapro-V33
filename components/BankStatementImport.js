import React, { useState, useCallback } from 'react';
import { formatCurrency } from '../lib/format';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { 
  Upload, 
  FileSpreadsheet, 
  AlertCircle, 
  Check, 
  ArrowRight,
  X,
  HelpCircle
} from 'lucide-react';
import { toast } from 'sonner';

// Padrões comuns de nomes de colunas em CSVs bancários portugueses
const COLUMN_PATTERNS = {
  date: ['data', 'date', 'data mov', 'data movimento', 'data valor', 'dt mov', 'dt. mov.', 'data operação', 'data op'],
  description: ['descri', 'descrição', 'description', 'descritivo', 'movimento', 'referência', 'referencia', 'observações', 'obs'],
  amount: ['valor', 'montante', 'amount', 'quantia', 'débito/crédito', 'debito/credito', 'importância', 'importancia'],
  debit: ['débito', 'debito', 'debit', 'saída', 'saida'],
  credit: ['crédito', 'credito', 'credit', 'entrada'],
  balance: ['saldo', 'balance', 'saldo contabilístico', 'saldo disponível']
};

// Detectar encoding do ficheiro
const detectEncoding = async (file) => {
  const buffer = await file.slice(0, 1000).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  
  // Verificar BOM UTF-8
  if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
    return 'utf-8';
  }
  
  // Verificar se tem caracteres ISO-8859-1 típicos portugueses
  let hasHighBytes = false;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] > 127) {
      hasHighBytes = true;
      break;
    }
  }
  
  // Tentar detectar se é UTF-8 válido
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    decoder.decode(buffer);
    return 'utf-8';
  } catch {
    return hasHighBytes ? 'iso-8859-1' : 'utf-8';
  }
};

// Parser de CSV robusto
const parseCSV = (text, separator = 'auto') => {
  // Detectar separador
  if (separator === 'auto') {
    const firstLines = text.split('\n').slice(0, 5).join('\n');
    const semicolonCount = (firstLines.match(/;/g) || []).length;
    const commaCount = (firstLines.match(/,/g) || []).length;
    const tabCount = (firstLines.match(/\t/g) || []).length;
    
    if (semicolonCount > commaCount && semicolonCount > tabCount) {
      separator = ';';
    } else if (tabCount > commaCount) {
      separator = '\t';
    } else {
      separator = ',';
    }
  }
  
  const lines = text.split(/\r?\n/).filter(line => line.trim());
  const result = [];
  
  for (const line of lines) {
    const row = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === separator && !inQuotes) {
        row.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    row.push(current.trim());
    
    if (row.some(cell => cell)) {
      result.push(row);
    }
  }
  
  return result;
};

// Detectar mapeamento de colunas
const detectColumnMapping = (headers) => {
  const mapping = {
    date: -1,
    description: -1,
    amount: -1,
    debit: -1,
    credit: -1
  };
  
  const normalizedHeaders = headers.map(h => h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  
  for (let i = 0; i < normalizedHeaders.length; i++) {
    const header = normalizedHeaders[i];
    
    for (const [field, patterns] of Object.entries(COLUMN_PATTERNS)) {
      if (mapping[field] === -1) {
        for (const pattern of patterns) {
          const normalizedPattern = pattern.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (header.includes(normalizedPattern)) {
            mapping[field] = i;
            break;
          }
        }
      }
    }
  }
  
  return mapping;
};

// Parsear valor monetário
const parseAmount = (value) => {
  if (!value || value === '-') return 0;
  
  // Remover espaços e caracteres não numéricos exceto vírgula, ponto e menos
  let cleaned = value.toString().replace(/[^\d,.\-]/g, '');
  
  // Detectar formato: 1.234,56 (PT) vs 1,234.56 (EN)
  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  
  if (lastComma > lastDot) {
    // Formato PT: 1.234,56
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (lastDot > lastComma) {
    // Formato EN: 1,234.56
    cleaned = cleaned.replace(/,/g, '');
  } else if (lastComma !== -1) {
    // Só tem vírgula: 1234,56
    cleaned = cleaned.replace(',', '.');
  }
  
  return parseFloat(cleaned) || 0;
};

// Parsear data
const parseDate = (value) => {
  if (!value) return null;
  
  const cleaned = value.toString().trim();
  
  // Tentar diferentes formatos
  const formats = [
    // DD/MM/YYYY, DD-MM-YYYY
    /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/,
    // YYYY/MM/DD, YYYY-MM-DD
    /^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/,
    // DD/MM/YY, DD-MM-YY
    /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})$/,
  ];
  
  for (const format of formats) {
    const match = cleaned.match(format);
    if (match) {
      let day, month, year;
      
      if (match[1].length === 4) {
        // YYYY-MM-DD
        year = parseInt(match[1]);
        month = parseInt(match[2]);
        day = parseInt(match[3]);
      } else if (match[3].length === 4) {
        // DD-MM-YYYY
        day = parseInt(match[1]);
        month = parseInt(match[2]);
        year = parseInt(match[3]);
      } else {
        // DD-MM-YY
        day = parseInt(match[1]);
        month = parseInt(match[2]);
        year = parseInt(match[3]) + 2000;
      }
      
      const date = new Date(year, month - 1, day);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    }
  }
  
  // Tentar parse nativo
  const nativeDate = new Date(cleaned);
  if (!isNaN(nativeDate.getTime())) {
    return nativeDate.toISOString().split('T')[0];
  }
  
  return null;
};

const BankStatementImport = ({ open, onClose, accounts, onImport, t }) => {
  const [step, setStep] = useState(1); // 1: upload, 2: mapping, 3: preview
  const [file, setFile] = useState(null);
  const [rawData, setRawData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({ date: -1, description: -1, amount: -1, debit: -1, credit: -1 });
  const [transactions, setTransactions] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [hasHeaderRow, setHasHeaderRow] = useState(true);

  const reset = () => {
    setStep(1);
    setFile(null);
    setRawData([]);
    setHeaders([]);
    setMapping({ date: -1, description: -1, amount: -1, debit: -1, credit: -1 });
    setTransactions([]);
    setSelectedAccountId('');
    setSelectedRows(new Set());
    setLoading(false);
    setHasHeaderRow(true);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileSelect = useCallback(async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    
    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      toast.error('Por favor seleciona um ficheiro CSV');
      return;
    }
    
    setLoading(true);
    setFile(selectedFile);
    
    try {
      // Detectar encoding
      const encoding = await detectEncoding(selectedFile);
      
      // Ler ficheiro
      const text = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(selectedFile, encoding);
      });
      
      // Parse CSV
      const parsed = parseCSV(text);
      
      if (parsed.length < 2) {
        toast.error('Ficheiro CSV vazio ou inválido');
        setLoading(false);
        return;
      }
      
      setRawData(parsed);
      setHeaders(parsed[0]);
      
      // Detectar mapeamento
      const detectedMapping = detectColumnMapping(parsed[0]);
      setMapping(detectedMapping);
      
      // Se detectou colunas essenciais, avançar
      if (detectedMapping.date !== -1 && detectedMapping.description !== -1 && 
          (detectedMapping.amount !== -1 || (detectedMapping.debit !== -1 || detectedMapping.credit !== -1))) {
        setStep(2);
      } else {
        setStep(2);
        toast.info('Verifica o mapeamento das colunas');
      }
      
    } catch (error) {
      console.error('Erro ao ler ficheiro:', error);
      toast.error('Erro ao ler o ficheiro CSV');
    }
    
    setLoading(false);
  }, []);

  const processTransactions = useCallback(() => {
    const dataRows = hasHeaderRow ? rawData.slice(1) : rawData;
    const processed = [];
    
    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];
      
      // Obter data
      const dateValue = mapping.date !== -1 ? row[mapping.date] : null;
      const date = parseDate(dateValue);
      
      if (!date) continue; // Ignorar linhas sem data válida
      
      // Obter descrição
      const description = mapping.description !== -1 ? row[mapping.description]?.trim() : '';
      
      // Obter valor
      let amount = 0;
      if (mapping.amount !== -1) {
        amount = parseAmount(row[mapping.amount]);
      } else {
        // Usar débito/crédito separados
        const debit = mapping.debit !== -1 ? parseAmount(row[mapping.debit]) : 0;
        const credit = mapping.credit !== -1 ? parseAmount(row[mapping.credit]) : 0;
        amount = credit - Math.abs(debit);
      }
      
      if (amount === 0) continue; // Ignorar transações sem valor
      
      processed.push({
        id: `import-${i}`,
        date,
        description: description || 'Sem descrição',
        amount: Math.abs(amount),
        type: amount >= 0 ? 'income' : 'expense',
        originalRow: i + (hasHeaderRow ? 2 : 1)
      });
    }
    
    // Ordenar por data (mais recente primeiro)
    processed.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    setTransactions(processed);
    setSelectedRows(new Set(processed.map(t => t.id)));
    setStep(3);
  }, [rawData, mapping, hasHeaderRow]);

  const handleImport = async () => {
    if (!selectedAccountId) {
      toast.error('Seleciona uma conta');
      return;
    }
    
    const toImport = transactions.filter(t => selectedRows.has(t.id));
    
    if (toImport.length === 0) {
      toast.error('Seleciona pelo menos uma transação');
      return;
    }
    
    setLoading(true);
    
    try {
      await onImport(toImport.map(t => ({
        date: t.date,
        description: t.description,
        amount: t.amount,
        type: t.type,
        accountId: selectedAccountId,
        categoryId: '', // Utilizador pode categorizar depois
        entityId: '',
        imported: true,
        importedFrom: file?.name
      })));
      
      toast.success(`${toImport.length} transações importadas!`);
      handleClose();
    } catch (error) {
      console.error('Erro ao importar:', error);
      toast.error('Erro ao importar transações');
    }
    
    setLoading(false);
  };

  const toggleRow = (id) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const toggleAll = () => {
    if (selectedRows.size === transactions.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(transactions.map(t => t.id)));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Importar Extrato Bancário
          </DialogTitle>
          <DialogDescription>
            {step === 1 && 'Seleciona o ficheiro CSV exportado do teu banco'}
            {step === 2 && 'Verifica se as colunas foram detectadas corretamente'}
            {step === 3 && 'Revê as transações e seleciona as que queres importar'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="space-y-6 py-4">
              <div 
                className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center hover:border-emerald-500 transition-colors cursor-pointer"
                onClick={() => document.getElementById('csv-file-input').click()}
              >
                <input
                  id="csv-file-input"
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Upload className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                <p className="text-lg font-medium mb-2">Clica para selecionar ficheiro</p>
                <p className="text-sm text-muted-foreground">ou arrasta o ficheiro CSV para aqui</p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <div className="flex gap-3">
                  <HelpCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">Como exportar do teu banco?</p>
                    <p className="text-blue-600 dark:text-blue-400">
                      Vai ao homebanking do teu banco → Movimentos → Exportar → Formato CSV
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Mapping */}
          {step === 2 && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 mb-4">
                <Checkbox 
                  id="hasHeader" 
                  checked={hasHeaderRow} 
                  onCheckedChange={setHasHeaderRow}
                />
                <Label htmlFor="hasHeader">A primeira linha contém cabeçalhos</Label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Coluna da Data *</Label>
                  <Select value={mapping.date.toString()} onValueChange={(v) => setMapping({...mapping, date: parseInt(v)})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar..." />
                    </SelectTrigger>
                    <SelectContent>
                      {headers.map((h, i) => (
                        <SelectItem key={i} value={i.toString()}>{h || `Coluna ${i+1}`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Coluna da Descrição *</Label>
                  <Select value={mapping.description.toString()} onValueChange={(v) => setMapping({...mapping, description: parseInt(v)})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar..." />
                    </SelectTrigger>
                    <SelectContent>
                      {headers.map((h, i) => (
                        <SelectItem key={i} value={i.toString()}>{h || `Coluna ${i+1}`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Coluna do Valor</Label>
                  <Select value={mapping.amount.toString()} onValueChange={(v) => setMapping({...mapping, amount: parseInt(v)})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-1">-- Não usar --</SelectItem>
                      {headers.map((h, i) => (
                        <SelectItem key={i} value={i.toString()}>{h || `Coluna ${i+1}`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Coluna Débito (opcional)</Label>
                  <Select value={mapping.debit.toString()} onValueChange={(v) => setMapping({...mapping, debit: parseInt(v)})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-1">-- Não usar --</SelectItem>
                      {headers.map((h, i) => (
                        <SelectItem key={i} value={i.toString()}>{h || `Coluna ${i+1}`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Coluna Crédito (opcional)</Label>
                  <Select value={mapping.credit.toString()} onValueChange={(v) => setMapping({...mapping, credit: parseInt(v)})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-1">-- Não usar --</SelectItem>
                      {headers.map((h, i) => (
                        <SelectItem key={i} value={i.toString()}>{h || `Coluna ${i+1}`}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Preview das primeiras linhas */}
              <div className="mt-4">
                <Label className="mb-2 block">Pré-visualização (primeiras 5 linhas)</Label>
                <div className="overflow-x-auto border rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-100 dark:bg-slate-800">
                      <tr>
                        {headers.map((h, i) => (
                          <th key={i} className="px-3 py-2 text-left font-medium">
                            {h || `Col ${i+1}`}
                            {mapping.date === i && <span className="ml-1 text-emerald-500">📅</span>}
                            {mapping.description === i && <span className="ml-1 text-blue-500">📝</span>}
                            {mapping.amount === i && <span className="ml-1 text-amber-500">💰</span>}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rawData.slice(hasHeaderRow ? 1 : 0, hasHeaderRow ? 6 : 5).map((row, i) => (
                        <tr key={i} className="border-t">
                          {row.map((cell, j) => (
                            <td key={j} className="px-3 py-2 truncate max-w-[150px]">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Voltar
                </Button>
                <Button 
                  onClick={processTransactions}
                  disabled={mapping.date === -1 || mapping.description === -1 || (mapping.amount === -1 && mapping.debit === -1 && mapping.credit === -1)}
                >
                  Continuar
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Preview & Import */}
          {step === 3 && (
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    checked={selectedRows.size === transactions.length}
                    onCheckedChange={toggleAll}
                  />
                  <span className="text-sm">{selectedRows.size} de {transactions.length} selecionadas</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Label>Conta:</Label>
                  <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Selecionar conta..." />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.filter(a => !a.deleted && !a.archived).map(a => (
                        <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="border rounded-lg max-h-[300px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0">
                    <tr>
                      <th className="w-10 px-3 py-2"></th>
                      <th className="px-3 py-2 text-left">Data</th>
                      <th className="px-3 py-2 text-left">Descrição</th>
                      <th className="px-3 py-2 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(t => (
                      <tr 
                        key={t.id} 
                        className={`border-t cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${
                          selectedRows.has(t.id) ? '' : 'opacity-50'
                        }`}
                        onClick={() => toggleRow(t.id)}
                      >
                        <td className="px-3 py-2">
                          <Checkbox checked={selectedRows.has(t.id)} />
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">{t.date}</td>
                        <td className="px-3 py-2 truncate max-w-[250px]">{t.description}</td>
                        <td className={`px-3 py-2 text-right font-mono ${
                          t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {transactions.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhuma transação válida encontrada no ficheiro</p>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Voltar
                </Button>
                <Button 
                  onClick={handleImport}
                  disabled={selectedRows.size === 0 || !selectedAccountId || loading}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {loading ? (
                    <span>A importar...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Importar {selectedRows.size} transações
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BankStatementImport;
