// ============================================
// MobileDatePicker
// Mobile  → input[type=date] nativo (teclado e picker do SO)
// Desktop → Popover + Calendar (shadcn)
// ============================================
import React, { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { pt } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { useIsMobile } from '@/components/MobileSelect';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';

/**
 * MobileDatePicker
 * @param {string}   value      - data em formato 'yyyy-MM-dd'
 * @param {Function} onChange   - callback (newValue: string) => void
 * @param {string}   label      - label do campo (opcional)
 * @param {string}   placeholder
 * @param {boolean}  required
 * @param {string}   testId
 */
export function MobileDatePicker({
  value,
  onChange,
  label,
  placeholder = 'Selecione uma data',
  required = false,
  testId,
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const formatted = value
    ? (() => {
        try { return format(parseISO(value), 'PPP', { locale: pt }); }
        catch { return value; }
      })()
    : null;

  return (
    <div className="space-y-2">
      {label && (
        <Label>
          {label}{required && ' *'}
        </Label>
      )}

      {isMobile ? (
        /* Input nativo do SO — abre o date picker nativo do iPhone/Android */
        <div className="relative">
          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="date"
            value={value || ''}
            onChange={e => onChange(e.target.value)}
            required={required}
            data-testid={testId}
            className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background text-sm
              ring-offset-background
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
              disabled:cursor-not-allowed disabled:opacity-50
              [&::-webkit-calendar-picker-indicator]:opacity-0"
          />
        </div>
      ) : (
        /* Popover + Calendar para desktop */
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal"
              data-testid={testId}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {formatted || <span className="text-muted-foreground">{placeholder}</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value ? parseISO(value) : undefined}
              onSelect={date => {
                if (date) {
                  onChange(format(date, 'yyyy-MM-dd'));
                  setOpen(false);
                }
              }}
              locale={pt}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

export default MobileDatePicker;
