// ============================================
// SmartSelects — Seletores inteligentes reutilizáveis
// ============================================
// Ordenação A-Z com localeCompare pt
// Filtro de itens deleted (lixeira)
// Type-to-Search com foco automático
// Hierarquia de categorias com pai > filhos
// ============================================

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Check, Search, ChevronDown, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';

// Helper de ordenação A-Z pt
const sortPT = (a, b) =>
  a.localeCompare(b, 'pt', { sensitivity: 'base' });

// ============================================
// CategorySelect
// Com hierarquia Pai > Filhos, pesquisa e ordenação
// ============================================
export const CategorySelect = ({
  categories = [],
  value,
  onChange,
  type = null, // 'income' | 'expense' | null (ambos)
  placeholder = 'Selecione uma categoria',
  disabled = false,
  className = '',
  testId = '',
  allowNone = false,
  noneLabel = 'Nenhuma',
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const searchRef = useRef(null);

  // Foco automático ao abrir
  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 50);
    } else {
      setSearch('');
    }
  }, [open]);

  // Filtrar deleted e por tipo, depois organizar hierarquia A-Z
  const { parents, childrenMap, flatFiltered } = useMemo(() => {
    const active = categories.filter(c => !c.deleted && c.id);
    const typed = type ? active.filter(c => c.type === type) : active;

    const parents = typed
      .filter(c => !c.parentId)
      .sort((a, b) => sortPT(a.name, b.name));

    const childrenMap = {};
    typed
      .filter(c => c.parentId)
      .forEach(c => {
        if (!childrenMap[c.parentId]) childrenMap[c.parentId] = [];
        childrenMap[c.parentId].push(c);
      });
    Object.values(childrenMap).forEach(arr =>
      arr.sort((a, b) => sortPT(a.name, b.name))
    );

    // Lista plana hierárquica para pesquisa
    const flat = [];
    parents.forEach(p => {
      flat.push({ ...p, _level: 0 });
      (childrenMap[p.id] || []).forEach(c => {
        flat.push({ ...c, _level: 1, _parentName: p.name });
        // sub-subcategorias
        (childrenMap[c.id] || []).forEach(sc => {
          flat.push({ ...sc, _level: 2, _parentName: c.name });
        });
      });
    });

    // Se há pesquisa, filtrar na lista plana
    const q = search.trim().toLowerCase();
    const flatFiltered = q
      ? flat.filter(c =>
          c.name.toLowerCase().includes(q) ||
          (c._parentName || '').toLowerCase().includes(q)
        )
      : null;

    return { parents, childrenMap, flatFiltered };
  }, [categories, type, search]);

  const selectedCat = categories.find(c => c.id === value);

  const handleSelect = (id) => {
    onChange(id);
    setOpen(false);
  };

  const renderItem = (cat) => {
    const isSelected = cat.id === value;
    const indent = cat._level === 1 ? 'pl-5' : cat._level === 2 ? 'pl-9' : '';
    const textClass = cat._level === 0 ? 'font-semibold' : 'text-sm';

    return (
      <button
        key={cat.id}
        type="button"
        onClick={() => handleSelect(cat.id)}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 text-left rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
          indent,
          isSelected && 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
        )}
      >
        {cat.color && (
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: cat.color }}
          />
        )}
        <span className={cn('flex-1 truncate', textClass)}>{cat.name}</span>
        {isSelected && <Check className="w-4 h-4 shrink-0 text-emerald-600" />}
      </button>
    );
  };

  return (
    <>
      {/* Botão trigger */}
      <Button
        variant="outline"
        role="combobox"
        disabled={disabled}
        data-testid={testId}
        className={cn('w-full justify-between font-normal', className)}
        onClick={() => setOpen(true)}
      >
        <span className="truncate">
          {selectedCat ? selectedCat.name : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 shrink-0 opacity-50 ml-2" />
      </Button>

      {/* Modal de seleção */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[400px] p-0 gap-0 max-h-[80vh] flex flex-col">
          <DialogHeader className="p-4 pb-2 shrink-0">
            <DialogTitle className="text-base">Selecionar Categoria</DialogTitle>
          </DialogHeader>
          
          {/* Campo de pesquisa fixo */}
          <div className="px-4 pb-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                ref={searchRef}
                placeholder="Pesquisar..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 h-9"
              />
            </div>
          </div>

          {/* Lista com scroll */}
          <ScrollArea className="flex-1 px-2 pb-4" style={{ maxHeight: 'calc(80vh - 140px)' }}>
            {allowNone && (
              <button
                type="button"
                onClick={() => handleSelect('')}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2.5 text-left rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm text-muted-foreground transition-colors mb-1',
                  !value && 'bg-slate-100 dark:bg-slate-800'
                )}
              >
                {noneLabel}
              </button>
            )}

            {flatFiltered ? (
              // Modo pesquisa — lista plana filtrada
              flatFiltered.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-6">
                  Nenhuma categoria encontrada
                </p>
              ) : (
                flatFiltered.map(cat => renderItem(cat))
              )
            ) : (
              // Modo normal — hierarquia pai > filhos
              parents.map(parent => (
                <div key={parent.id}>
                  {renderItem({ ...parent, _level: 0 })}
                  {(childrenMap[parent.id] || []).map(child => (
                    <div key={child.id}>
                      {renderItem({ ...child, _level: 1 })}
                      {(childrenMap[child.id] || []).map(sub =>
                        renderItem({ ...sub, _level: 2 })
                      )}
                    </div>
                  ))}
                </div>
              ))
            )}

            {!flatFiltered && parents.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-6">
                Nenhuma categoria disponível
              </p>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

// ============================================
// EntitySelect
// Com pesquisa e ordenação A-Z, sem deleted
// ============================================
export const EntitySelect = ({
  entities = [],
  value,
  onChange,
  placeholder = 'Selecione uma entidade',
  disabled = false,
  className = '',
  testId = '',
  allowNone = true,
  noneLabel = 'Nenhuma',
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const searchRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 50);
    } else {
      setSearch('');
    }
  }, [open]);

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entities
      .filter(e => !e.deleted && e.id && (!q || e.name.toLowerCase().includes(q)))
      .sort((a, b) => sortPT(a.name, b.name));
  }, [entities, search]);

  const selected = entities.find(e => e.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          disabled={disabled}
          data-testid={testId}
          className={cn('w-full justify-between font-normal', className)}
        >
          <span className="truncate">
            {selected ? selected.name : placeholder}
          </span>
          <ChevronDown className="w-4 h-4 shrink-0 opacity-50 ml-2" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(320px,90vw)] p-0 flex flex-col"
        align="start"
        side="top"
        sideOffset={4}
        collisionPadding={16}
        avoidCollisions={true}
        style={{ maxHeight: 'min(350px, 55vh)' }}
      >
        <div className="p-2 border-b shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              ref={searchRef}
              placeholder="Pesquisar entidade..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
        </div>
        <div className="overflow-y-auto flex-1 p-1">
          {allowNone && (
            <button
              type="button"
              onClick={() => { onChange(''); setOpen(false); }}
              className={cn(
                'w-full px-3 py-2 text-left rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm text-muted-foreground transition-colors',
                !value && 'bg-slate-100 dark:bg-slate-800'
              )}
            >
              {noneLabel}
            </button>
          )}
          {sorted.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-6">
              {search ? 'Nenhuma entidade encontrada' : 'Nenhuma entidade disponível'}
            </p>
          ) : (
            sorted.map(e => (
              <button
                key={e.id}
                type="button"
                onClick={() => { onChange(e.id); setOpen(false); }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 text-left rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm transition-colors',
                  e.id === value && 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                )}
              >
                <span className="truncate">{e.name}</span>
                {e.id === value && <Check className="w-4 h-4 shrink-0 text-emerald-600" />}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

// ============================================
// AccountSelect
// Ordenação A-Z, sem deleted, sem pesquisa
// (listas mais curtas — não precisa de pesquisa)
// ============================================
export const AccountSelect = ({
  accounts = [],
  value,
  onChange,
  placeholder = 'Selecione uma conta',
  excludeId = null, // excluir conta (ex: conta origem em transferência)
  disabled = false,
  className = '',
  testId = '',
  allowNone = false,
  noneLabel = 'Nenhuma',
}) => {
  const sorted = useMemo(() =>
    accounts
      .filter(a => !a.deleted && a.id && a.id !== excludeId)
      .sort((a, b) => sortPT(a.name, b.name)),
    [accounts, excludeId]
  );

  const selected = accounts.find(a => a.id === value);

  return (
    <select
      value={value || ''}
      onChange={e => onChange(e.target.value || '')}
      disabled={disabled}
      data-testid={testId}
      className={cn(
        'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
    >
      {allowNone && <option value="">{noneLabel}</option>}
      {!allowNone && !value && <option value="" disabled>{placeholder}</option>}
      {sorted.map(a => (
        <option key={a.id} value={a.id}>{a.name}</option>
      ))}
    </select>
  );
};

export default { CategorySelect, EntitySelect, AccountSelect };
