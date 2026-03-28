// ============================================
// Setup Screen - First Time Configuration
// ============================================
// Shows on first app launch to configure Google Drive folder

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { 
  FolderOpen, 
  Cloud, 
  Check, 
  ArrowRight, 
  Shield, 
  Smartphone,
  AlertCircle,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

// Storage key for folder ID
const STORAGE_KEY_FOLDER_ID = 'kontapro_drive_folder_id';
const STORAGE_KEY_SETUP_COMPLETE = 'kontapro_setup_complete';

export const SetupScreen = ({ onComplete }) => {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [folderId, setFolderId] = useState('');
  const [folderName, setFolderName] = useState('');
  const [pickerReady, setPickerReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [accessToken, setAccessToken] = useState(null);

  // Google API configuration
  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
  const apiKey = process.env.REACT_APP_GOOGLE_API_KEY || '';
  const appId = process.env.REACT_APP_GOOGLE_APP_ID || '';

  // Check if Google Picker is available
  const pickerAvailable = !!(clientId && apiKey && appId);

  // Load Google Picker API
  useEffect(() => {
    if (!pickerAvailable) return;

    const loadPickerAPI = async () => {
      try {
        // Load GAPI if not loaded
        if (!window.gapi) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://apis.google.com/js/api.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }

        // Load picker module
        await new Promise((resolve) => {
          window.gapi.load('picker', resolve);
        });

        setPickerReady(true);
      } catch (error) {
        console.error('Failed to load Google Picker:', error);
      }
    };

    loadPickerAPI();
  }, [pickerAvailable]);

  // Open Google Picker to select folder
  const openFolderPicker = async () => {
    if (!pickerReady || !window.google) {
      toast.error('Google Picker não está disponível');
      return;
    }

    setLoading(true);

    try {
      // Initialize token client if needed
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/drive.readonly',
        callback: (response) => {
          if (response.access_token) {
            setAccessToken(response.access_token);
            showPicker(response.access_token);
          }
        }
      });

      if (accessToken) {
        showPicker(accessToken);
      } else {
        tokenClient.requestAccessToken({ prompt: 'consent' });
      }
    } catch (error) {
      console.error('Picker error:', error);
      toast.error('Erro ao abrir o seletor de pastas');
      setLoading(false);
    }
  };

  const showPicker = (token) => {
    const picker = new window.google.picker.PickerBuilder()
      .addView(window.google.picker.ViewId.FOLDERS)
      .setOAuthToken(token)
      .setDeveloperKey(apiKey)
      .setAppId(appId)
      .setCallback((data) => {
        setLoading(false);
        if (data.action === 'picked' && data.docs?.[0]) {
          const folder = data.docs[0];
          setFolderId(folder.id);
          setFolderName(folder.name);
          toast.success(`Pasta "${folder.name}" selecionada!`);
        }
      })
      .build();
    
    picker.setVisible(true);
  };

  // Save configuration and complete setup
  const completeSetup = () => {
    if (!folderId) {
      toast.error('Por favor, selecione ou insira o ID da pasta');
      return;
    }

    localStorage.setItem(STORAGE_KEY_FOLDER_ID, folderId);
    localStorage.setItem(STORAGE_KEY_SETUP_COMPLETE, 'true');
    
    toast.success('Configuração concluída!');
    onComplete?.();
  };

  // Skip setup (use local only mode)
  const skipSetup = () => {
    localStorage.setItem(STORAGE_KEY_SETUP_COMPLETE, 'true');
    toast.info('A usar apenas armazenamento local');
    onComplete?.();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1654569547967-b7526a5b8916?w=1920&q=80')] opacity-10 bg-cover bg-center" />
      
      <Card className="w-full max-w-lg relative z-10 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-slate-200 dark:border-slate-800 shadow-2xl" data-testid="setup-screen">
        <CardHeader className="text-center space-y-4 pb-4">
          <div className="mx-auto w-20 h-20 rounded-2xl overflow-hidden shadow-lg">
            <img src="/icons/icon-192x192.png" alt="KontaPRO" className="w-full h-full object-cover" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold tracking-tight">Configuração Inicial</CardTitle>
            <CardDescription className="text-base mt-2">
              Configure a sincronização com Google Drive
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Step 1: Introduction */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-center">
                  <Cloud className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Google Drive</p>
                  <p className="text-xs text-blue-600/80 mt-1">Sincronização entre dispositivos</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-center">
                  <Smartphone className="w-8 h-8 mx-auto mb-2 text-amber-600" />
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-300">Local</p>
                  <p className="text-xs text-amber-600/80 mt-1">Apenas neste dispositivo</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium text-slate-700 dark:text-slate-300">
                      Os seus dados são seus
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">
                      Se escolher o Google Drive, os dados ficam numa pasta que você controla. 
                      Pode aceder, exportar ou apagar a qualquer momento.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={skipSetup}
                  data-testid="skip-setup-btn"
                >
                  Usar Só Local
                </Button>
                <Button 
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  onClick={() => setStep(2)}
                  data-testid="continue-setup-btn"
                >
                  Configurar Drive
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Select Folder */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <FolderOpen className="w-12 h-12 mx-auto mb-3 text-blue-600" />
                <h3 className="text-lg font-semibold">Selecione a Pasta do Drive</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Escolha onde guardar os seus dados
                </p>
              </div>

              {/* Folder Picker Button */}
              {pickerAvailable && !manualMode && (
                <Button
                  onClick={openFolderPicker}
                  disabled={loading || !pickerReady}
                  className="w-full h-14 bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 shadow-sm"
                  variant="outline"
                  data-testid="open-picker-btn"
                >
                  {loading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      <span>A abrir...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <FolderOpen className="w-5 h-5 text-blue-600" />
                      <span>Selecionar Pasta do Drive</span>
                    </div>
                  )}
                </Button>
              )}

              {/* Selected folder display */}
              {folderId && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-3">
                    <Check className="w-6 h-6 text-emerald-600" />
                    <div>
                      <p className="font-medium text-emerald-700 dark:text-emerald-300">
                        {folderName || 'Pasta Selecionada'}
                      </p>
                      <p className="text-xs text-emerald-600/80 font-mono mt-0.5">
                        ID: {folderId.substring(0, 20)}...
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Manual ID input toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setManualMode(!manualMode)}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 mx-auto"
                >
                  <HelpCircle className="w-4 h-4" />
                  {manualMode ? 'Usar seletor automático' : 'Inserir ID manualmente'}
                </button>
              </div>

              {/* Manual ID input */}
              {(manualMode || !pickerAvailable) && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="folderId">ID da Pasta do Google Drive</Label>
                    <Input
                      id="folderId"
                      type="text"
                      placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                      value={folderId}
                      onChange={(e) => setFolderId(e.target.value)}
                      data-testid="folder-id-input"
                    />
                  </div>
                  
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-blue-700 dark:text-blue-300">
                        <p className="font-medium">Como encontrar o ID:</p>
                        <ol className="mt-1 list-decimal ml-4 space-y-0.5 text-blue-600/80">
                          <li>Abra o Google Drive</li>
                          <li>Clique com o botão direito na pasta</li>
                          <li>Selecione "Obter link"</li>
                          <li>O ID está no URL após "folders/"</li>
                        </ol>
                        <a 
                          href="https://drive.google.com" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Abrir Google Drive
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setStep(1)}
                >
                  Voltar
                </Button>
                <Button 
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  onClick={completeSetup}
                  disabled={!folderId}
                  data-testid="complete-setup-btn"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Concluir
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Helper functions for external use
export const isSetupComplete = () => {
  return localStorage.getItem(STORAGE_KEY_SETUP_COMPLETE) === 'true';
};

export const getDriveFolderId = () => {
  return localStorage.getItem(STORAGE_KEY_FOLDER_ID);
};

export const setDriveFolderId = (id) => {
  localStorage.setItem(STORAGE_KEY_FOLDER_ID, id);
};

export const clearSetup = () => {
  localStorage.removeItem(STORAGE_KEY_FOLDER_ID);
  localStorage.removeItem(STORAGE_KEY_SETUP_COMPLETE);
};

export default SetupScreen;
