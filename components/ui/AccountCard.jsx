// ============================================
// AccountCard — Componente visual puro (SEM RECURSÃO)
// Apenas um card flat, sem componentes filhos
// Mobile-first, totalmente traduzido via t()
// ============================================
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Pencil, Trash2, Scale, Archive, ArchiveRestore, MoreVertical, GripVertical, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatCurrency } from '../../lib/format';
import { getIconByName, isEmoji } from '@/components/ui/icon-picker';

// ── Componente de Ícone ──────────────────────────────────────────────────────
const AccountIcon = ({ icon, color }) => {
  if (!icon) return null;
  
  const iconIsEmoji = isEmoji(icon);
  
  if (iconIsEmoji) {
    return (
      <span className="text-3xl flex items-center justify-center w-12 h-12">
        {icon}
      </span>
    );
  }
  
  const IconComponent = getIconByName(icon);
  if (IconComponent) {
    return (
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: color + '20' }}
      >
        <IconComponent size={24} style={{ color }} />
      </div>
    );
  }
  
  return null;
};

// ── Componente Principal: AccountCard (FLAT, sem recursão) ───────────────────
export const AccountCard = ({
  account,
  effectiveType,
  onEdit,
  onDelete,
  onAdjust,
  onArchive,
  onClick,
  isDragging = false,
  dragHandleProps = {}
}) => {
  const { t } = useLanguage();

  // Labels dos tipos
  const getTypeLabel = (type) => {
    const labels = {
      bank: t('accountTypes.bank'),
      credit_card: t('accountTypes.credit_card'),
      wallet: t('accountTypes.wallet'),
      savings: t('accountTypes.savings'),
      investment: t('accountTypes.investment'),
      loan: t('accountTypes.loan')
    };
    return labels[type] || type;
  };

  const typeLabel = getTypeLabel(effectiveType);
  const isCreditCard = effectiveType === 'credit_card';
  const isLoan = effectiveType === 'loan';

  // Cálculos de crédito
  const creditUsed = isCreditCard ? Math.abs(account.balance) : 0;
  const creditLimit = account.creditLimit || 0;
  const creditAvailable = creditLimit - creditUsed;
  const creditUtilization = creditLimit > 0 ? (creditUsed / creditLimit) * 100 : 0;

  // Cálculos de empréstimo - CORRIGIDO
  const initialLoan = account.initialLoanAmount || 0;
  const remainingLoan = isLoan ? Math.abs(account.balance) : 0;
  const paidLoan = Math.max(0, initialLoan - remainingLoan);
  const loanProgress = initialLoan > 0 ? (paidLoan / initialLoan) * 100 : 0;

  // Bank account with overdraft
  const hasOverdraft = !isCreditCard && !isLoan && account.overdraftLimit > 0;
  const overdraftUsed = hasOverdraft && account.balance < 0 ? Math.abs(account.balance) : 0;
  const overdraftAvailable = hasOverdraft ? Math.max(account.overdraftLimit - overdraftUsed, 0) : 0;
  const overdraftUtilization = hasOverdraft && account.overdraftLimit > 0 
    ? (overdraftUsed / account.overdraftLimit) * 100 
    : 0;

  return (
    <Card 
      className={`
        group cursor-pointer transition-all duration-300 overflow-hidden flex flex-col h-full
        ${isDragging ? 'opacity-50 shadow-2xl ring-2 ring-primary' : 'hover:shadow-xl'}
        ${account.archived ? 'opacity-60' : ''}
      `}
      style={{ backgroundColor: account.color || '#64748b' }}
      onClick={() => onClick?.(account.id)}
    >
      <div className="p-4 flex flex-col h-full">
        {/* Header: Nome, tipo e botões */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Drag Handle */}
            {!account.archived && (
              <div 
                {...dragHandleProps}
                className="cursor-grab active:cursor-grabbing p-1 -ml-1 rounded hover:bg-white/20 transition-colors touch-none"
                onClick={(e) => e.stopPropagation()}
              >
                <GripVertical className="w-4 h-4 text-white/70" />
              </div>
            )}
            
            {/* Account Icon */}
            <AccountIcon icon={account.icon} color={account.color} />
            
            <div>
              <p className="font-semibold text-white text-sm">{account.name}</p>
              <p className="text-xs text-white/70">{typeLabel}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-white/20 text-white h-7 w-7"
              onClick={(e) => { e.stopPropagation(); onEdit?.(account); }}
            >
              <Pencil className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-white/20 text-white h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Eliminar a conta "${account.name}"?`)) onDelete?.(account.id);
              }}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Saldo em aba branca - SEMPRE visível */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-3 mb-3 flex-shrink-0">
          <p className={`text-2xl font-bold font-mono ${
            isCreditCard 
              ? (creditUsed > 0 ? 'text-rose-600' : 'text-slate-800 dark:text-white')
              : isLoan
                ? (remainingLoan > 0 ? 'text-rose-600' : 'text-emerald-600')
                : (account.balance > 0 ? 'text-emerald-600' : account.balance < 0 ? 'text-rose-600' : 'text-slate-800 dark:text-white')
          }`}>
            {isCreditCard ? formatCurrency(-creditUsed) : isLoan ? formatCurrency(-remainingLoan) : formatCurrency(account.balance)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {isCreditCard ? t('creditUsed') : isLoan ? t('currentBalance') : t('balance')}
          </p>
        </div>

        {/* Barra de progresso - se aplicável */}
        <div className="mt-auto">
          {isCreditCard && creditLimit > 0 && (
            <div className="space-y-2">
              <div className="h-2 rounded-full overflow-hidden flex bg-white/30">
                <div className="h-full bg-rose-400 transition-all" style={{ width: `${creditUtilization}%` }} />
                <div className="h-full bg-emerald-400 transition-all" style={{ width: `${100 - creditUtilization}%` }} />
              </div>
              <div className="flex justify-between text-xs text-white/80">
                <span>{t('creditUsed')}: {formatCurrency(creditUsed)}</span>
                <span>{t('creditAvailable')}: {formatCurrency(creditAvailable)}</span>
              </div>
              <p className="text-xs text-center text-white/60">{t('creditLimit')}: {formatCurrency(creditLimit)}</p>
            </div>
          )}

          {isLoan && initialLoan > 0 && (
            <div className="space-y-2">
              <div className="h-2 rounded-full overflow-hidden flex bg-white/30">
                <div className="h-full bg-emerald-400 transition-all" style={{ width: `${loanProgress}%` }} />
                <div className="h-full bg-rose-400 transition-all" style={{ width: `${100 - loanProgress}%` }} />
              </div>
              <div className="flex justify-between text-xs text-white/80">
                <span>{t('amountPaid')}: {formatCurrency(paidLoan)}</span>
                <span>{t('currentBalance')}: {formatCurrency(remainingLoan)}</span>
              </div>
              <p className="text-xs text-center text-white/60">{t('initialAmount')}: {formatCurrency(initialLoan)} • {loanProgress.toFixed(0)}% pago</p>
            </div>
          )}

          {hasOverdraft && account.balance < 0 && (
            <div className="space-y-2">
              <div className="h-2 rounded-full overflow-hidden flex bg-white/30">
                <div className="h-full bg-rose-400 transition-all" style={{ width: `${overdraftUtilization}%` }} />
                <div className="h-full bg-emerald-400 transition-all" style={{ width: `${100 - overdraftUtilization}%` }} />
              </div>
              <div className="flex justify-between text-xs text-white/80">
                <span>Descoberto: {formatCurrency(overdraftUsed)}</span>
                <span>{t('creditAvailable')}: {formatCurrency(overdraftAvailable)}</span>
              </div>
              <p className="text-xs text-center text-white/60">Limite: {formatCurrency(account.overdraftLimit)}</p>
            </div>
          )}

          {/* Botões de ação em baixo */}
          <div className="flex gap-2 mt-3 pt-3 border-t border-white/20">
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 bg-white hover:bg-slate-100 text-slate-700 text-xs h-8"
              onClick={(e) => { e.stopPropagation(); onAdjust?.(account); }}
            >
              <Scale className="w-3 h-3 mr-1" />
              {t('adjust')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="bg-white hover:bg-slate-100 text-slate-700 h-8 w-8 p-0"
              onClick={(e) => { e.stopPropagation(); onClick?.(account.id); }}
            >
              <ExternalLink className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
