// ============================================
// NumericKeypad - Teclado numérico popup com calculadora
// ============================================

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Delete, Check } from 'lucide-react';

const NumericKeypad = ({ 
  open, 
  onOpenChange, 
  value = '', 
  onChange, 
  title = 'Introduzir valor',
  currency = '€',
  allowDecimal = true,
  maxValue = 999999.99
}) => {
  const [expression, setExpression] = useState(String(value || '0'));
  const [displayValue, setDisplayValue] = useState(String(value || '0'));

  useEffect(() => {
    if (open) {
      const val = String(value || '0');
      setExpression(val);
      setDisplayValue(val);
    }
  }, [open, value]);

  // Keyboard support - escutar teclas quando calculadora está aberta
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      // Números 0-9
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKeyPress(e.key);
      }
      // Operadores
      else if (e.key === '+') {
        e.preventDefault();
        handleKeyPress('+');
      }
      else if (e.key === '-') {
        e.preventDefault();
        handleKeyPress('-');
      }
      else if (e.key === '*') {
        e.preventDefault();
        handleKeyPress('×');
      }
      else if (e.key === '/') {
        e.preventDefault();
        handleKeyPress('÷');
      }
      // Ponto decimal
      else if (e.key === '.' || e.key === ',') {
        e.preventDefault();
        handleKeyPress(',');
      }
      // Enter = Confirmar
      else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      }
      // = Calcular
      else if (e.key === '=') {
        e.preventDefault();
        handleCalculate();
      }
      // Backspace/Delete = Apagar
      else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleDelete();
      }
      // Escape = Fechar
      else if (e.key === 'Escape') {
        e.preventDefault();
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, expression]); // eslint-disable-line react-hooks/exhaustive-deps

  // Avaliar expressão matemática de forma segura
  const evaluateExpression = (expr) => {
    try {
      // Substituir operadores visuais pelos JS
      let cleanExpr = expr.replace(/×/g, '*').replace(/÷/g, '/');
      
      // Remover caracteres não permitidos (segurança)
      cleanExpr = cleanExpr.replace(/[^0-9+\-*/.() ]/g, '');
      
      // Avaliar usando Function (mais seguro que eval)
      const result = new Function('return ' + cleanExpr)();
      
      if (isNaN(result) || !isFinite(result)) {
        return '0';
      }
      
      // Limitar a 2 casas decimais
      return Math.round(result * 100) / 100;
    } catch (error) {
      return expr; // Se houver erro, retornar expressão original
    }
  };

  const handleKeyPress = (key) => {
    setExpression(prev => {
      // Se é "0" inicial e não é operador, substituir
      if (prev === '0' && !['+', '-', '×', '÷', '.', ','].includes(key)) {
        return key;
      }
      
      // Substituir vírgula por ponto
      const normalizedKey = key === ',' ? '.' : key;
      
      // Não permitir operadores consecutivos
      const operators = ['+', '-', '×', '÷'];
      const lastChar = prev.slice(-1);
      if (operators.includes(normalizedKey) && operators.includes(lastChar)) {
        return prev.slice(0, -1) + normalizedKey; // Substituir último operador
      }
      
      return prev + normalizedKey;
    });
    
    // Atualizar display (se for operador, mostra a expressão)
    setDisplayValue(prev => {
      if (['+', '-', '×', '÷'].includes(key)) {
        return expression + key;
      }
      return prev;
    });
  };

  const handleDelete = () => {
    setExpression(prev => {
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  };

  const handleClear = () => {
    setExpression('0');
    setDisplayValue('0');
  };

  const handleCalculate = () => {
    const result = evaluateExpression(expression);
    const resultStr = result.toString();
    setExpression(resultStr);
    setDisplayValue(resultStr);
  };

  const handleConfirm = () => {
    // Calcular resultado final antes de confirmar
    const result = evaluateExpression(expression);
    const numValue = parseFloat(result) || 0;
    
    // Verificar limite máximo
    if (numValue > maxValue) {
      setExpression('0');
      setDisplayValue('0');
      return;
    }
    
    onChange(numValue.toString());
    onOpenChange(false);
  };

  const formatDisplay = (val) => {
    // Se a expressão contém operadores, mostrar a expressão completa
    if (/[+\-×÷]/.test(val)) {
      return val;
    }
    
    // Caso contrário, formatar como número
    const valStr = String(val || '0');
    const num = parseFloat(valStr) || 0;
    
    if (valStr.endsWith('.') || valStr.endsWith(',')) {
      return valStr.replace(',', '.') + '00';
    }
    if (valStr.includes('.')) {
      const parts = valStr.split('.');
      if (parts[1] && parts[1].length === 1) {
        return valStr + '0';
      }
    }
    return num.toFixed(2);
  };

  const keys = [
    ['7', '8', '9', '÷'],
    ['4', '5', '6', '×'],
    ['1', '2', '3', '-'],
    [',', '0', 'delete', '+']
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[320px] p-0 gap-0">
        <DialogHeader className="p-4 pb-2">
          <DialogTitle className="text-center text-base font-medium text-muted-foreground">
            {title}
          </DialogTitle>
        </DialogHeader>
        
        {/* Display */}
        <div className="px-4 pb-3">
          <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 text-center min-h-[80px] flex flex-col justify-center">
            {/* Mostrar expressão completa se tiver operadores */}
            {/[+\-×÷]/.test(expression) && (
              <div className="text-sm text-muted-foreground mb-1">
                {expression}
              </div>
            )}
            <div>
              <span className="text-4xl font-bold text-foreground">
                {formatDisplay(expression)}
              </span>
              <span className="text-2xl text-muted-foreground ml-2">{currency}</span>
            </div>
          </div>
        </div>
        
        {/* Keypad */}
        <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-b-lg">
          <div className="grid grid-cols-4 gap-2">
            {keys.map((row, rowIndex) => (
              row.map((key, keyIndex) => {
                if (key === '') {
                  return <div key={`${rowIndex}-${keyIndex}`} />;
                }
                
                if (key === 'delete') {
                  return (
                    <Button
                      key={`${rowIndex}-${keyIndex}`}
                      variant="outline"
                      className="h-12 text-lg font-semibold"
                      onClick={handleDelete}
                      onDoubleClick={handleClear}
                    >
                      <Delete className="w-5 h-5" />
                    </Button>
                  );
                }
                
                // Operadores com cor diferente
                const isOperator = ['+', '-', '×', '÷'].includes(key);
                
                return (
                  <Button
                    key={`${rowIndex}-${keyIndex}`}
                    variant={isOperator ? "secondary" : "outline"}
                    className={`h-12 text-lg font-semibold ${
                      isOperator 
                        ? 'bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800' 
                        : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                    onClick={() => handleKeyPress(key)}
                  >
                    {key}
                  </Button>
                );
              })
            ))}
          </div>
          
          {/* Calculate and Confirm buttons */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Button
              variant="outline"
              className="h-12 text-lg font-semibold bg-orange-100 dark:bg-orange-900 hover:bg-orange-200 dark:hover:bg-orange-800"
              onClick={handleCalculate}
            >
              =
            </Button>
            <Button
              className="h-12 text-base bg-emerald-500 hover:bg-emerald-600"
              onClick={handleConfirm}
            >
              <Check className="w-4 h-4 mr-1" />
              Confirmar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NumericKeypad;
