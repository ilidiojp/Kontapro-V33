import React, { useState, useEffect } from 'react';
import { Label } from './label';

// Cores predefinidas
const PRESET_COLORS = [
  '#10B981', // Emerald
  '#EF4444', // Red
  '#3B82F6', // Blue
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#6366F1', // Indigo
];

// Chave do localStorage
const RECENT_COLORS_KEY = 'kontapro_recent_colors';
const MAX_RECENT_COLORS = 8;

// Hook para gerenciar cores recentes
const useRecentColors = () => {
  const [recentColors, setRecentColors] = useState([]);

  // Carregar cores do localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_COLORS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setRecentColors(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading recent colors:', error);
    }
  }, []);

  // Adicionar cor recente
  const addRecentColor = (color) => {
    setRecentColors((prev) => {
      // Não adicionar se já existe
      if (prev.includes(color)) return prev;
      
      // Adicionar no início e limitar a MAX_RECENT_COLORS
      const updated = [color, ...prev].slice(0, MAX_RECENT_COLORS);
      
      // Salvar no localStorage
      try {
        localStorage.setItem(RECENT_COLORS_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving recent colors:', error);
      }
      
      return updated;
    });
  };

  return { recentColors, addRecentColor };
};

export const ColorPicker = ({ value, onChange, label = "Cor" }) => {
  const { recentColors, addRecentColor } = useRecentColors();
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const handleColorChange = (color) => {
    onChange(color);
  };

  const handleCustomColorChange = (e) => {
    const newColor = e.target.value;
    onChange(newColor);
    addRecentColor(newColor);
  };

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      <div className="space-y-3">
        {/* Cores Predefinidas */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Cores Predefinidas</p>
          <div className="flex flex-wrap gap-2.5">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className={`w-12 h-12 rounded-full transition-all border-2 ${
                  value === color
                    ? 'border-slate-900 dark:border-white scale-110 shadow-lg'
                    : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorChange(color)}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Cores Recentes + Botão Custom */}
        {(recentColors.length > 0 || true) && (
          <div>
            <p className="text-xs text-muted-foreground mb-2">Cores Recentes</p>
            <div className="flex flex-wrap gap-2.5">
              {recentColors.map((color, idx) => (
                <button
                  key={`recent-${idx}-${color}`}
                  type="button"
                  className={`w-12 h-12 rounded-full transition-all border-2 ${
                    value === color
                      ? 'border-slate-900 dark:border-white scale-110 shadow-lg'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => handleColorChange(color)}
                  title={color}
                />
              ))}
              
              {/* Botão de cor personalizada */}
              <div className="relative">
                <input
                  type="color"
                  value={value}
                  onChange={handleCustomColorChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-12 h-12"
                  title="Escolher cor personalizada"
                />
                <div 
                  className="w-12 h-12 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Escolher cor personalizada"
                >
                  <span className="text-2xl font-bold text-slate-400">+</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ColorPicker;
