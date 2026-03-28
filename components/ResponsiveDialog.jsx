// ============================================
// ResponsiveDialog
// Desktop  → Dialog normal (comportamento actual)
// Mobile   → Sheet que sobe do fundo
// Uso — substitui <Dialog> + <DialogContent>:
//
//   <ResponsiveDialog
//     open={open}
//     onOpenChange={setOpen}
//     title="Novo orçamento"
//     trigger={<Button>Abrir</Button>}   // opcional
//   >
//     {/* conteúdo do formulário */}
//   </ResponsiveDialog>
// ============================================
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';
import { useIsMobile } from './MobileSelect';

export const ResponsiveDialog = ({
  open,
  onOpenChange,
  title,
  trigger,
  children,
  className = '',
  maxWidth = 'sm:max-w-lg',
}) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
        <SheetContent
          side="bottom"
          className={`rounded-t-2xl max-h-[92vh] overflow-y-auto pb-safe ${className}`}
        >
          {title && (
            <SheetHeader className="mb-4">
              <SheetTitle>{title}</SheetTitle>
            </SheetHeader>
          )}
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={`${maxWidth} max-h-[90vh] overflow-y-auto ${className}`}>
        {title && (
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
        )}
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default ResponsiveDialog;
