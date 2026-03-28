import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';;
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from './drawer';
import { ScrollArea } from './scroll-area';
import * as LucideIcons from 'lucide-react';

// Lista simplificada: ~50 ícones mais úteis para finanças pessoais
const iconList = [
  // Emojis - Finanças
  { name: '💰', type: 'emoji', label: 'Dinheiro' },
  { name: '💵', type: 'emoji', label: 'Nota' },
  { name: '💳', type: 'emoji', label: 'Cartão' },
  { name: '🏦', type: 'emoji', label: 'Banco' },
  { name: '💎', type: 'emoji', label: 'Jóias' },
  { name: '📈', type: 'emoji', label: 'Lucro' },
  { name: '📉', type: 'emoji', label: 'Perda' },
  // Emojis - Compras
  { name: '🛒', type: 'emoji', label: 'Supermercado' },
  { name: '🛍️', type: 'emoji', label: 'Shopping' },
  { name: '🎁', type: 'emoji', label: 'Presente' },
  // Emojis - Casa
  { name: '🏠', type: 'emoji', label: 'Casa' },
  { name: '🔑', type: 'emoji', label: 'Chave' },
  { name: '💡', type: 'emoji', label: 'Luz' },
  { name: '🚿', type: 'emoji', label: 'Água' },
  // Emojis - Alimentação
  { name: '🍽️', type: 'emoji', label: 'Refeição' },
  { name: '☕', type: 'emoji', label: 'Café' },
  { name: '🍕', type: 'emoji', label: 'Pizza' },
  { name: '🍺', type: 'emoji', label: 'Bebida' },
  // Emojis - Transporte
  { name: '🚗', type: 'emoji', label: 'Carro' },
  { name: '⛽', type: 'emoji', label: 'Combustível' },
  { name: '🚌', type: 'emoji', label: 'Autocarro' },
  { name: '✈️', type: 'emoji', label: 'Avião' },
  // Emojis - Saúde
  { name: '💊', type: 'emoji', label: 'Medicamento' },
  { name: '🏥', type: 'emoji', label: 'Hospital' },
  { name: '💪', type: 'emoji', label: 'Ginásio' },
  // Emojis - Entretenimento
  { name: '🎬', type: 'emoji', label: 'Cinema' },
  { name: '🎮', type: 'emoji', label: 'Jogos' },
  { name: '📺', type: 'emoji', label: 'TV' },
  { name: '🎵', type: 'emoji', label: 'Música' },
  // Emojis - Educação
  { name: '📚', type: 'emoji', label: 'Livros' },
  { name: '🎓', type: 'emoji', label: 'Educação' },
  // Emojis - Outros
  { name: '👶', type: 'emoji', label: 'Bebé' },
  { name: '🐕', type: 'emoji', label: 'Animal' },
  { name: '📱', type: 'emoji', label: 'Telemóvel' },
  { name: '💻', type: 'emoji', label: 'Computador' },
  { name: '👔', type: 'emoji', label: 'Roupa' },
  { name: '✂️', type: 'emoji', label: 'Cabeleireiro' },
  { name: '🎂', type: 'emoji', label: 'Aniversário' },
  { name: '❤️', type: 'emoji', label: 'Amor' },
  { name: '⭐', type: 'emoji', label: 'Favorito' },
  // Lucide - Ícones minimalistas essenciais
  { name: 'wallet', type: 'lucide', label: 'Carteira' },
  { name: 'credit-card', type: 'lucide', label: 'Cartão' },
  { name: 'piggy-bank', type: 'lucide', label: 'Poupança' },
  { name: 'landmark', type: 'lucide', label: 'Banco' },
  { name: 'hand-coins', type: 'lucide', label: 'Empréstimo' },
  { name: 'shopping-cart', type: 'lucide', label: 'Compras' },
  { name: 'home', type: 'lucide', label: 'Casa' },
  { name: 'car', type: 'lucide', label: 'Carro' },
  { name: 'utensils', type: 'lucide', label: 'Comida' },
  { name: 'heart', type: 'lucide', label: 'Saúde' },
  { name: 'briefcase', type: 'lucide', label: 'Trabalho' },
  { name: 'gift', type: 'lucide', label: 'Presente' },
  { name: 'target', type: 'lucide', label: 'Objetivo' },
  { name: 'trending-up', type: 'lucide', label: 'Investimento' },
];

const toPascalCase = (str) => {
  return str.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
};

// Get icon component by name
export const getIconByName = (name) => {
  if (!name) return LucideIcons.Folder;
  
  // Check if it's an emoji
  if (isEmoji(name)) {
    return null;
  }
  
  const pascalName = toPascalCase(name);
  return LucideIcons[pascalName] || null;
};

// Check if name is an emoji
export const isEmoji = (name) => {
  return /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[☕⭐⛽✈️❤️✂️]/u.test(name);
};

// Hook para detectar mobile
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return isMobile;
};

// Componente de grid de ícones (reutilizado em ambos)
const IconGrid = ({ value, onChange, onClose, color, isMobile, emojisOnly = false }) => {
  const emojis = iconList.filter(icon => icon.type === 'emoji');
  const lucideIcons = iconList.filter(icon => icon.type === 'lucide');
  
  return (
    <div className="space-y-4">
      {/* Seção Emojis */}
      <div>
        <div className="px-3 py-2 border-b bg-slate-50 dark:bg-slate-900">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            🎨 Emojis
          </h3>
        </div>
        <div 
          className={`grid gap-2 p-3 ${isMobile ? 'grid-cols-5' : 'grid-cols-8'}`}
        >
          {emojis.map((icon, idx) => {
            const isSelected = value === icon.name;
            
            return (
              <button
                key={`emoji-${idx}`}
                type="button"
                className={`
                  ${isMobile ? 'w-11 h-11' : 'w-10 h-10'}
                  rounded-xl flex items-center justify-center 
                  transition-all active:scale-95
                  hover:bg-slate-100 dark:hover:bg-slate-800 
                  ${isSelected ? 'ring-2 ring-primary bg-primary/10 scale-105' : ''}
                `}
                onClick={() => {
                  onChange(icon.name);
                  onClose();
                }}
                title={icon.label}
              >
                <span className={isMobile ? 'text-2xl' : 'text-xl'}>
                  {icon.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seção Ícones Minimalistas - Apenas se não for emojisOnly */}
      {!emojisOnly && (
        <div>
          <div className="px-3 py-2 border-b bg-slate-50 dark:bg-slate-900">
            <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              ✨ Ícones Minimalistas
            </h3>
          </div>
          <div 
            className={`grid gap-2 p-3 ${isMobile ? 'grid-cols-5' : 'grid-cols-8'}`}
          >
            {lucideIcons.map((icon, idx) => {
              const isSelected = value === icon.name;
              const IconComp = getIconByName(icon.name);
              if (!IconComp) return null;
              
              return (
                <button
                  key={`lucide-${idx}`}
                  type="button"
                  className={`
                    ${isMobile ? 'w-14 h-14' : 'w-10 h-10'}
                    rounded-xl flex items-center justify-center 
                    transition-all active:scale-95
                    hover:bg-slate-100 dark:hover:bg-slate-800 
                    text-slate-700 dark:text-slate-300 
                    ${isSelected ? 'ring-2 ring-primary bg-primary/10 scale-105' : ''}
                  `}
                  onClick={() => {
                    onChange(icon.name);
                    onClose();
                  }}
                  title={icon.label}
                >
                  <IconComp className={isMobile ? 'w-10 h-10' : 'w-7 h-7'} strokeWidth={2} />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Botão trigger (reutilizado)
const IconPickerButton = React.forwardRef(({ value, color, ...props }, ref) => {
  const isValueEmoji = isEmoji(value);
  const SelectedIcon = !isValueEmoji ? getIconByName(value) : null;
  
  return (
    <Button
      ref={ref}
      variant="outline"
      className="w-full justify-start gap-2 h-10"
      data-testid="icon-picker-trigger"
      {...props}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ backgroundColor: isValueEmoji ? 'transparent' : `${color}20` }}
      >
        {isValueEmoji ? (
          <span className="text-xl">{value}</span>
        ) : (
          SelectedIcon && <SelectedIcon className="w-4 h-4" style={{ color }} />
        )}
      </div>
      <span className="text-muted-foreground text-sm">
        {value || 'Escolher ícone'}
      </span>
    </Button>
  );
});

IconPickerButton.displayName = 'IconPickerButton';

export const IconPicker = ({ value, onChange, color = '#3B82F6', emojisOnly = false }) => {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  // Mobile: usar Drawer (bottom sheet)
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <IconPickerButton value={value} color={color} />
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="pb-2">
            <DrawerTitle>Escolher Ícone</DrawerTitle>
          </DrawerHeader>
          <ScrollArea className="max-h-[70vh] overflow-y-auto">
            <IconGrid 
              value={value} 
              onChange={onChange} 
              onClose={() => setOpen(false)} 
              color={color}
              isMobile={true}
              emojisOnly={emojisOnly}
            />
          </ScrollArea>
          <div className="h-4" /> {/* Safe area bottom */}
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop: usar Popover
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconPickerButton value={value} color={color} />
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-0"
        align="start"
        side="bottom"
        sideOffset={4}
      >
        <ScrollArea className="max-h-[500px]">
          <IconGrid 
            value={value} 
            onChange={onChange} 
            onClose={() => setOpen(false)} 
            color={color}
            isMobile={false}
            emojisOnly={emojisOnly}
          />
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};
