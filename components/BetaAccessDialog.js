import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Lock, AlertCircle } from 'lucide-react';
import licenseService from '../services/LicenseService';

const BetaAccessDialog = ({ onAccessGranted }) => {
  const [open, setOpen] = useState(false);
  const [betaKey, setBetaKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Verificar se precisa mostrar o dialog
    const checkAccess = () => {
      const isBetaMode = process.env.REACT_APP_BETA_MODE === 'true';
      const hasAccess = licenseService.hasBetaAccess();
      
      if (isBetaMode && !hasAccess) {
        setOpen(true);
      }
    };

    checkAccess();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const isValid = licenseService.validateBetaKey(betaKey);
      
      if (isValid) {
        setOpen(false);
        if (onAccessGranted) onAccessGranted();
        // Force reload to update isPro status
        window.location.reload();
      } else {
        setError('Chave de acesso inválida. Verifica e tenta novamente.');
        setBetaKey('');
      }
      
      setLoading(false);
    }, 500);
  };

  const handleSkip = () => {
    setOpen(false);
    // User can continue with FREE limits
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <div>
              <DialogTitle>Acesso Beta</DialogTitle>
              <DialogDescription className="text-xs">
                Esta aplicação está em fase de testes
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              <strong>KontaPRO</strong> está em fase beta privada. 
              Introduz a chave de acesso fornecida pelo desenvolvedor.
            </AlertDescription>
          </Alert>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="beta-key">Chave de Acesso Beta</Label>
              <Input
                id="beta-key"
                type="text"
                placeholder="Introduz a chave fornecida pelo desenvolvedor"
                value={betaKey}
                onChange={(e) => setBetaKey(e.target.value)}
                className="mt-1 font-mono"
                autoFocus
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-2">
              <Button 
                type="submit" 
                disabled={!betaKey.trim() || loading}
                className="w-full"
              >
                {loading ? 'Verificando...' : 'Confirmar'}
              </Button>
              
              <Button 
                type="button"
                variant="outline" 
                onClick={handleSkip}
                className="w-full text-xs"
              >
                Continuar sem chave (versão limitada)
              </Button>
            </div>
          </form>

          <div className="text-xs text-muted-foreground text-center">
            <p>Não tens uma chave de acesso?</p>
            <p className="mt-1">Contacta o desenvolvedor para obteres acesso.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BetaAccessDialog;
