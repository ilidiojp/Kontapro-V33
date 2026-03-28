// ============================================
// MobileSelect - Popup de seleção para mobile
// ============================================

import React, { useState, useMemo } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from './ui/drawer';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Search, Check, ChevronRight } from 'lucide-react';

// Hook para detectar mobile
export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640 || 'ontouchstart' in window);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  return isMobile;
};

const MobileSelect = ({
  open,
  onOpenChange,
  value,
  onChange,
  options = [],
  title = 'Selecionar',
  placeholder = 'Pesquisar...',
  searchable = true,
  renderOption = null, // Custom render function for options
  groupBy = null, // Function to group options
}) => {
  const [search, setSearch] = useState('');
  
  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!search) return options;
    const searchLower = search.toLowerCase();
    return options.filter(opt => {
      const label = opt.label || opt.name || opt;
      return label.toLowerCase().includes(searchLower);
    });
  }, [options, search]);
  
  // Group options if groupBy function provided
  const groupedOptions = useMemo(() => {
    if (!groupBy) return { '': filteredOptions };
    
    return filteredOptions.reduce((groups, opt) => {
      const group = groupBy(opt) || 'Outros';
      if (!groups[group]) groups[group] = [];
      groups[group].push(opt);
      return groups;
    }, {});
  }, [filteredOptions, groupBy]);
  
  const handleSelect = (optionValue) => {
    onChange(optionValue);
    onOpenChange(false);
    setSearch('');
  };
  
  const getOptionValue = (opt) => opt.value || opt.id || opt;
  const getOptionLabel = (opt) => opt.label || opt.name || opt;
  
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="pb-2">
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        
        {/* Search */}
        {searchable && options.length > 5 && (
          <div className="px-4 pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={placeholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
                autoFocus
              />
            </div>
          </div>
        )}
        
        {/* Options */}
        <ScrollArea className="flex-1 px-2 pb-4" style={{ maxHeight: 'calc(85vh - 140px)' }}>
          {Object.entries(groupedOptions).map(([groupName, groupOptions]) => (
            <div key={groupName}>
              {groupName && groupBy && (
                <div className="px-2 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {groupName}
                </div>
              )}
              
              {groupOptions.map((opt) => {
                const optValue = getOptionValue(opt);
                const optLabel = getOptionLabel(opt);
                const isSelected = value === optValue;
                
                return (
                  <Button
                    key={optValue}
                    variant="ghost"
                    className={`w-full justify-start h-12 px-3 mb-1 ${
                      isSelected 
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' 
                        : ''
                    }`}
                    onClick={() => handleSelect(optValue)}
                  >
                    {renderOption ? (
                      renderOption(opt, isSelected)
                    ) : (
                      <>
                        <span className="flex-1 text-left truncate">{optLabel}</span>
                        {isSelected && <Check className="w-5 h-5 text-emerald-500" />}
                      </>
                    )}
                  </Button>
                );
              })}
            </div>
          ))}
          
          {filteredOptions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum resultado encontrado
            </div>
          )}
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
};

// Wrapper component that auto-detects mobile and switches between Select and MobileSelect
export const ResponsiveSelect = ({
  children, // The original Select component
  mobileTitle,
  options,
  value,
  onChange,
  ...props
}) => {
  const isMobile = useIsMobile();
  const [mobileOpen, setMobileOpen] = useState(false);
  
  if (!isMobile) {
    return children;
  }
  
  // On mobile, render a button that opens the drawer
  return (
    <>
      <Button
        variant="outline"
        className="w-full justify-between h-10"
        onClick={() => setMobileOpen(true)}
      >
        <span className="truncate">
          {options.find(o => (o.value || o.id || o) === value)?.label || 
           options.find(o => (o.value || o.id || o) === value)?.name ||
           value ||
           'Selecionar...'}
        </span>
        <ChevronRight className="w-4 h-4 ml-2 text-muted-foreground" />
      </Button>
      
      <MobileSelect
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        value={value}
        onChange={onChange}
        options={options}
        title={mobileTitle}
        {...props}
      />
    </>
  );
};

export default MobileSelect;
