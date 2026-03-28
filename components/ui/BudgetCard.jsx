// ============================================
// BudgetCard — Componente visual puro
// Recebe props, não acede a dados directamente
// Mobile-first, totalmente traduzido via t()
// ============================================
import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Edit2, Trash2, TrendingUp, TrendingDown, Minus, EyeOff } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatCurrency } from '../../lib/format';
import { calculateForecast, getBudgetHealth } from '../../hooks/useBudgets';
import { getIconByName, isEmoji } from './icon-picker';

// ── Barra de progresso ────────────────────────────────────────────────────
const ProgressBar = ({ percentage, health }) => {
  const colorMap = {
    good:    'bg-emerald-500',
    warning: 'bg-amber-500',
    danger:  'bg-rose-500',
  };
  const bgMap = {
    good:    'bg-emerald-100 dark:bg-emerald-900/30',
    warning: 'bg-amber-100 dark:bg-amber-900/30',
    danger:  'bg-rose-100 dark:bg-rose-900/30',
  };
  const capped = Math.min(percentage, 100);
  return (
    <div className={`w-full h-2 rounded-full ${bgMap[health] || bgMap.good} overflow-hidden`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${colorMap[health] || colorMap.good}`}
        style={{ width: `${capped}%` }}
      />
    </div>
  );
};

// ── Badge de saúde ────────────────────────────────────────────────────────
const HealthBadge = ({ health, t }) => {
  const cfg = {
    good:    { label: t('budgetHealthGood'),    cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    warning: { label: t('budgetHealthWarning'), cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    danger:  { label: t('budgetHealthDanger'),  cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' },
  };
  const { label, cls } = cfg[health] || cfg.good;
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cls}`}>
      {label}
    </span>
  );
};

// ── Linha de sub-categoria (SEM recursão) ────────────────────────────
// Renderização flat controlada pela página
const SubcategoryRow = ({ sub, isIncome, t }) => {
  const pct = sub.amount > 0 ? (sub.spent / sub.amount) * 100 : 0;
  const health = getBudgetHealth(pct);
  
  return (
    <div className="flex flex-col gap-1 py-2 pl-4 border-l-2 border-slate-200 dark:border-slate-700 ml-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground truncate max-w-[55%]">{sub.categoryName}</span>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`font-medium tabular-nums ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
            {formatCurrency(sub.spent)}
          </span>
          {sub.amount > 0 && (
            <span className="text-xs text-muted-foreground tabular-nums">
              / {formatCurrency(sub.amount)}
            </span>
          )}
        </div>
      </div>
      {sub.amount > 0 && <ProgressBar percentage={pct} health={health} />}
    </div>
  );
};

// ── Componente principal ──────────────────────────────────────────────────
export const BudgetCard = ({
  budget,
  isIncome = false,
  daysElapsed,
  daysInMonth,
  onEdit,
  onDelete,
  onCreate,
  onRemove,
}) => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  const { amount, spent, percentage, health, categoryName, categoryIcon,
          hasBudget, hasSpending, subcategories = [] } = budget;

  const hasSubcats = subcategories.length > 0;
  const remaining  = amount - spent;
  const { projected, dailyRate } = calculateForecast(spent, daysElapsed, daysInMonth);
  const showForecast = !isIncome && amount > 0 && daysElapsed > 0;

  // Renderizar ícone (emoji ou Lucide)
  const IconComponent = categoryIcon && !isEmoji(categoryIcon) ? getIconByName(categoryIcon) : null;

  return (
    <div className={`rounded-xl border transition-colors duration-200
      ${health === 'danger'  ? 'border-rose-200 dark:border-rose-800 bg-rose-50/30 dark:bg-rose-950/10'  :
        health === 'warning' ? 'border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/10' :
        'border-slate-200 dark:border-slate-800 bg-card'}`}
    >
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Ícone da categoria */}
          {isEmoji(categoryIcon) ? (
            <span className="text-2xl leading-none mt-0.5">{categoryIcon}</span>
          ) : IconComponent ? (
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: budget.categoryColor ? `${budget.categoryColor}25` : '#f1f5f9' }}
            >
              <IconComponent size={18} style={{ color: budget.categoryColor || '#64748b' }} />
            </div>
          ) : (
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-slate-100 dark:bg-slate-800"
            >
              <span className="text-lg">📦</span>
            </div>
          )}

          {/* Nome + badge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm truncate">{categoryName}</span>
              {hasBudget && amount > 0 && (
                <HealthBadge health={health} t={t} />
              )}
            </div>

            {/* Valores */}
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-lg font-bold tabular-nums
                ${isIncome ? 'text-emerald-600 dark:text-emerald-400' :
                  health === 'danger' ? 'text-rose-600 dark:text-rose-400' :
                  'text-foreground'}`}>
                {formatCurrency(spent)}
              </span>
              {amount > 0 && (
                <span className="text-sm text-muted-foreground tabular-nums">
                  / {formatCurrency(amount)}
                </span>
              )}
            </div>
          </div>

          {/* Acções */}
          <div className="flex items-center gap-1 shrink-0">
            {hasBudget ? (
              <>
                <button onClick={() => onEdit?.(budget)} title={t('editBudgetLabel')}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onDelete?.(budget.id)} title={t('deleteBudgetLabel')}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => onRemove?.(budget.categoryId)} title={t('hideFromList') || 'Ocultar da lista'}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <button onClick={() => onCreate?.(budget.categoryId, isIncome ? 'income' : 'expense')}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-primary hover:bg-accent transition-colors">
                <Plus className="w-3 h-3" />
                {t('addBudget')}
              </button>
            )}
            {hasSubcats && (
              <button onClick={() => setExpanded(e => !e)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent transition-colors">
                {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Barra de progresso */}
        {amount > 0 && (
          <div className="mt-3 space-y-1.5">
            <ProgressBar percentage={percentage} health={health} />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{Math.round(percentage)}% {t('spentLabel')?.toLowerCase()}</span>
              {amount > 0 && (
                <span className={remaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {remaining >= 0
                    ? `${formatCurrency(remaining)} ${t('remainingLabel')?.toLowerCase()}`
                    : `${formatCurrency(Math.abs(remaining))} ${t('overBudget')?.toLowerCase()}`
                  }
                </span>
              )}
            </div>
          </div>
        )}

        {/* Previsão */}
        {showForecast && projected > amount * 0.5 && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
            {projected > amount
              ? <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              : <Minus className="w-3.5 h-3.5 shrink-0" />
            }
            <span>
              {t('forecast')}: {formatCurrency(projected)}
              {dailyRate > 0 && (
                <span className="text-muted-foreground ml-1">
                  ({formatCurrency(dailyRate)}/{t('dailyRate')})
                </span>
              )}
            </span>
          </div>
        )}

        {/* Sem dados */}
        {!hasBudget && !hasSpending && (
          <p className="mt-2 text-xs text-muted-foreground italic">{t('noSpendingYet')}</p>
        )}
      </div>

      {/* Sub-categorias expansíveis */}
      {hasSubcats && expanded && (
        <div className="px-4 pb-3 space-y-1 border-t border-slate-100 dark:border-slate-800 pt-2">
          {subcategories.map(sub => (
            <SubcategoryRow key={sub.id} sub={sub} isIncome={isIncome} t={t} />
          ))}
        </div>
      )}
    </div>
  );
};

export default BudgetCard;
