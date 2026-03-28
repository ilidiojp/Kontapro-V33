// ============================================
// NumericInput - Campo numérico com calculadora integrada
// 
// Componente centralizado que inclui:
// - Input readonly (não abre teclado nativo no mobile)
// - Ícone da calculadora
// - NumericKeypad integrado
// - Suporte a teclado físico (desktop)
// - UX consistente em toda a aplicação
//
// Uso:
//   <NumericInput
//     value={formData.amount}
//     onChange={(value) => setFormData({ ...formData, amount: value })}
//     label="Valor"
//     placeholder="0.00"
//   />
// ============================================

import React, { useState } from 'react';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Calculator } from 'lucide-react';
import NumericKeypad from './NumericKeypad';

const NumericInput = ({
  value = '0',
  onChange,
  label,
  placeholder = '0.00',
  currency = '€',
  className = '',
  required = false,
  testId,
  title = 'Introduzir valor',
  disabled = false
}) => {
  const [keypadOpen, setKeypadOpen] = useState(false);

  // Garantir que value é sempre string e tem formato correto
  const formatValue = (val) => {
    if (!val || val === '' || val === '0') return '0.00';
    const numVal = parseFloat(val);
    if (isNaN(numVal)) return '0.00';
    return numVal.toFixed(2);
  };

  const handleKeypadChange = (newValue) => {
    onChange(newValue);
  };

  const handleClick = () => {
    if (!disabled) {
      setKeypadOpen(true);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <Label>
          {label}
          {required && ' *'}
        </Label>
      )}
      <div className="relative">
        <Input
          type="text"
          value={formatValue(value)}
          readOnly
          className={`pr-20 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
          placeholder={placeholder}
          onClick={handleClick}
          data-testid={testId}
          disabled={disabled}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
          <Calculator className={`h-4 w-4 ${disabled ? 'text-muted-foreground/50' : 'text-muted-foreground'}`} />
          <span className={`text-muted-foreground ${disabled ? 'opacity-50' : ''}`}>{currency}</span>
        </div>
      </div>

      {/* NumericKeypad */}
      <NumericKeypad
        open={keypadOpen}
        onOpenChange={setKeypadOpen}
        value={String(value || '0')}
        onChange={handleKeypadChange}
        title={title}
        currency={currency}
      />
    </div>
  );
};

export default NumericInput;
