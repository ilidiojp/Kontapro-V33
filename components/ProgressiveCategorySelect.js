// ============================================
// ProgressiveCategorySelect — Seletor progressivo/drill-down
// ============================================
// Clica em "Alimentação" → mostra subcategorias OU confirma
// Clica em subcategoria → mostra sub-subcategorias OU confirma
// Interface intuitiva em vez de "escada" de selects
// ============================================

import React, { useState, useEffect, useMemo } from 'react';
import { Check, ChevronRight, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { Label } from './ui/label';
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

export const ProgressiveCategorySelect = ({
  categories = [],
  value, // ID da categoria final selecionada (pode ser nível 1, 2 ou 3)
  onChange,
  type = null, // 'income' | 'expense' | null
  placeholder = 'Selecione uma categoria',
  disabled = false,
  className = '',
  testId = '',
}) => {
  const [open, setOpen] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(1); // 1, 2 ou 3
  const [selectedRoot, setSelectedRoot] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);

  // Filtrar categorias ativas e por tipo
  const activeCategories = useMemo(() => {
    const active = categories.filter(c => !c.deleted && c.id);
    return type ? active.filter(c => c.type === type) : active;
  }, [categories, type]);

  // Categorias principais (nível 1)
  const rootCategories = useMemo(() => {
    return activeCategories
      .filter(c => !c.parentId)
      .sort((a, b) => sortPT(a.name, b.name));
  }, [activeCategories]);

  // Subcategorias do root selecionado (nível 2)
  const subCategories = useMemo(() => {
    if (!selectedRoot) return [];
    return activeCategories
      .filter(c => c.parentId === selectedRoot.id)
      .sort((a, b) => sortPT(a.name, b.name));
  }, [activeCategories, selectedRoot]);

  // Sub-subcategorias da sub selecionada (nível 3)
  const subSubCategories = useMemo(() => {
    if (!selectedSub) return [];
    return activeCategories
      .filter(c => c.parentId === selectedSub.id)
      .sort((a, b) => sortPT(a.name, b.name));
  }, [activeCategories, selectedSub]);

  // Encontrar categoria selecionada para exibir label
  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === value);
  }, [categories, value]);

  // Resetar ao abrir
  useEffect(() => {
    if (open) {
      setCurrentLevel(1);
      setSelectedRoot(null);
      setSelectedSub(null);
      
      // Se já tem valor, navegar até ele
      if (value) {
        const cat = categories.find(c => c.id === value);
        if (cat) {
          if (!cat.parentId) {
            // É root
            setCurrentLevel(1);
          } else {
            const parent = categories.find(c => c.id === cat.parentId);
            if (parent && !parent.parentId) {
              // É subcategoria
              setSelectedRoot(parent);
              setCurrentLevel(2);
            } else if (parent) {
              // É sub-subcategoria
              const grandParent = categories.find(c => c.id === parent.parentId);
              if (grandParent) {
                setSelectedRoot(grandParent);
                setSelectedSub(parent);
                setCurrentLevel(3);
              }
            }
          }
        }
      }
    }
  }, [open, value, categories]);

  // Selecionar categoria principal
  const handleRootSelect = (cat) => {
    const subs = activeCategories.filter(c => c.parentId === cat.id);
    
    if (subs.length === 0) {
      // Não tem subcategorias, selecionar direto
      onChange(cat.id);
      setOpen(false);
    } else {
      // Tem subcategorias, navegar para nível 2
      setSelectedRoot(cat);
      setCurrentLevel(2);
    }
  };

  // Confirmar categoria principal (mesmo tendo subs)
  const handleRootConfirm = (cat) => {
    onChange(cat.id);
    setOpen(false);
  };

  // Selecionar subcategoria
  const handleSubSelect = (cat) => {
    const subSubs = activeCategories.filter(c => c.parentId === cat.id);
    
    if (subSubs.length === 0) {
      // Não tem sub-subcategorias, selecionar direto
      onChange(cat.id);
      setOpen(false);
    } else {
      // Tem sub-subcategorias, navegar para nível 3
      setSelectedSub(cat);
      setCurrentLevel(3);
    }
  };

  // Confirmar subcategoria (mesmo tendo sub-subs)
  const handleSubConfirm = (cat) => {
    onChange(cat.id);
    setOpen(false);
  };

  // Selecionar sub-subcategoria
  const handleSubSubSelect = (cat) => {
    onChange(cat.id);
    setOpen(false);
  };

  // Voltar um nível
  const handleBack = () => {
    if (currentLevel === 3) {
      setSelectedSub(null);
      setCurrentLevel(2);
    } else if (currentLevel === 2) {
      setSelectedRoot(null);
      setCurrentLevel(1);
    }
  };

  // Render de item de categoria
  const renderCategoryItem = (cat, onSelect, onConfirm, hasChildren) => {
    const isSelected = cat.id === value;
    
    return (
      <div
        key={cat.id}
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group',
          isSelected && 'bg-emerald-50 dark:bg-emerald-900/20'
        )}
      >
        {/* Indicador de cor */}
        {cat.color && (
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: cat.color }}
          />
        )}
        
        {/* Nome da categoria */}
        <button
          type="button"
          onClick={() => onSelect(cat)}
          className="flex-1 text-left font-medium"
        >
          {cat.name}
        </button>
        
        {/* Ações */}
        <div className="flex items-center gap-2">
          {hasChildren ? (
            <>
              {/* Botão confirmar (se tem filhos) */}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onConfirm(cat)}
                className="h-8 px-3 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Check className="w-4 h-4 mr-1" />
                Usar
              </Button>
              {/* Seta para navegar */}
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </>
          ) : (
            isSelected && <Check className="w-5 h-5 text-emerald-600" />
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Button
        variant="outline"
        role="combobox"
        disabled={disabled}
        data-testid={testId}
        className={cn('w-full justify-between font-normal', className)}
        onClick={() => setOpen(true)}
      >
        <div className="flex items-center gap-2 truncate">
          {selectedCategory?.color && (
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selectedCategory.color }}
            />
          )}
          <span className={selectedCategory ? '' : 'text-muted-foreground'}>
            {selectedCategory?.name || placeholder}
          </span>
        </div>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {currentLevel > 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleBack}
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              )}
              {currentLevel === 1 && 'Escolher Categoria'}
              {currentLevel === 2 && selectedRoot && (
                <>
                  {selectedRoot.name}
                  <span className="text-sm text-muted-foreground font-normal">
                    → Subcategoria
                  </span>
                </>
              )}
              {currentLevel === 3 && selectedSub && (
                <>
                  {selectedSub.name}
                  <span className="text-sm text-muted-foreground font-normal">
                    → Sub-subcategoria
                  </span>
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="max-h-[400px] pr-4">
            <div className="space-y-1">
              {/* Nível 1: Categorias principais */}
              {currentLevel === 1 &&
                rootCategories.map((cat) => {
                  const hasChildren = activeCategories.some(c => c.parentId === cat.id);
                  return renderCategoryItem(
                    cat,
                    handleRootSelect,
                    handleRootConfirm,
                    hasChildren
                  );
                })}

              {/* Nível 2: Subcategorias */}
              {currentLevel === 2 &&
                subCategories.map((cat) => {
                  const hasChildren = activeCategories.some(c => c.parentId === cat.id);
                  return renderCategoryItem(
                    cat,
                    handleSubSelect,
                    handleSubConfirm,
                    hasChildren
                  );
                })}

              {/* Nível 3: Sub-subcategorias */}
              {currentLevel === 3 &&
                subSubCategories.map((cat) =>
                  renderCategoryItem(cat, handleSubSubSelect, () => {}, false)
                )}

              {/* Empty state */}
              {((currentLevel === 1 && rootCategories.length === 0) ||
                (currentLevel === 2 && subCategories.length === 0) ||
                (currentLevel === 3 && subSubCategories.length === 0)) && (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  Nenhuma categoria encontrada
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};
