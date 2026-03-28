// ============================================
// CategoryCard — Componente visual FLAT
// NÃO tem recursão interna
// Aceita {children} para subcategorias (controlado externamente)
// ============================================
import React from 'react';
import { Button } from '@/components/ui/button';;
import { Checkbox } from './checkbox';
import { ChevronRight, ChevronDown, Folder, FolderPlus, Pencil } from 'lucide-react';
import { getIconByName, isEmoji } from './icon-picker';

export const CategoryCard = ({
  category,
  parentCategory = null, // ← Pai direto
  rootCategory = null, // ← Categoria raiz (para herança de ícone em cascata)
  level = 0,
  isExpanded = false,
  isSelected = false,
  hasChildren = false,
  onToggleExpand,
  onToggleSelect,
  onEdit,
  onCreateSubcategory,
  children // ← SLOT para subcategorias (renderizado externamente)
}) => {
  const indentPx = level * 24;
  
  // ══════════════════════════════════════════════════════════════
  // HERANÇA DE ÍCONE EM CASCATA: 
  // 1. Se categoria tem ícone válido (não "folder") → usa o dela
  // 2. Senão, herda da categoria RAIZ (não do pai direto)
  // Isto garante que netos/bisnetos herdam da raiz corretamente
  // ══════════════════════════════════════════════════════════════
  const hasValidIcon = category.icon && category.icon !== 'folder' && category.icon !== '';
  const effectiveIcon = hasValidIcon 
    ? category.icon 
    : (rootCategory?.icon && rootCategory.icon !== 'folder' ? rootCategory.icon : '📦');
  
  const effectiveColor = category.color || rootCategory?.color || '#64748b';
  
  const IconComponent = effectiveIcon && !isEmoji(effectiveIcon) && effectiveIcon !== 'folder'
    ? getIconByName(effectiveIcon) 
    : null;
  
  // Ajustes visuais baseados no nível hierárquico
  const iconSize = level > 0 ? 16 : 18; // Subcategorias = menor
  const iconContainerSize = level > 0 ? 'w-7 h-7' : 'w-8 h-8'; // Container menor para subcategorias

  return (
    <div>
      {/* Linha da categoria */}
      <div
        className="group flex items-center gap-2 py-2 px-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg transition-colors"
        style={{ paddingLeft: `${indentPx + 12}px` }}
      >
        {/* Expand/Collapse button (se tiver filhos) */}
        {hasChildren ? (
          <button
            onClick={() => onToggleExpand(category.id)}
            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            )}
          </button>
        ) : (
          <div className="w-6" /> // Spacer para alinhar
        )}

        {/* Ícone da categoria - herda do pai se não tiver próprio */}
        <div
          className={`${iconContainerSize} rounded-lg flex items-center justify-center shrink-0`}
          style={{ backgroundColor: `${effectiveColor}25` }}
        >
          {isEmoji(effectiveIcon) ? (
            <span className={level > 0 ? 'text-base' : 'text-lg'}>{effectiveIcon}</span>
          ) : IconComponent ? (
            <IconComponent size={iconSize} style={{ color: effectiveColor }} />
          ) : (
            // Fallback final
            <span className="text-base opacity-50">📦</span>
          )}
        </div>

        {/* Nome */}
        <span className="flex-1 font-medium text-sm truncate">
          {category.name}
        </span>

        {/* Ações (visível no hover) */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {level < 2 && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onCreateSubcategory(category.id)}
              title="Adicionar subcategoria"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(category)}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Checkbox de seleção VERMELHA em formato pílula (contexto: eliminar) */}
        <button
          onClick={() => onToggleSelect(category.id)}
          className={`
            w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0
            ${isSelected
              ? 'bg-rose-500 border-rose-500'
              : 'border-slate-300 dark:border-slate-600 hover:border-rose-400'
            }
          `}
        >
          {isSelected && (
            <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          )}
        </button>
      </div>

      {/* Slot para filhos (renderizado externamente pela página) */}
      {isExpanded && children}
    </div>
  );
};
