import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '../components/ui/sheet';
import { SyncButton } from './SyncButton';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Tags, 
  Building2, 
  Wallet,
  Target,
  BarChart3,
  Settings,
  LogOut,
  Moon,
  Sun,
  Menu,
  ChevronRight,
  RefreshCw,
  Trash2,
  Loader2,
  Cloud,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const NavContent = ({ onNavigate }) => {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const { trashedItems, syncing } = useData();
  const trashCount = trashedItems ? Object.values(trashedItems).reduce((s, a) => s + a.length, 0) : 0;

  // Estado para grupos colapsáveis (mobile)
  const [expandedGroups, setExpandedGroups] = useState(() => {
    const saved = localStorage.getItem('kontapro_sidebar_groups');
    return saved ? JSON.parse(saved) : { daily: true, planning: true, config: true };
  });

  // Salvar estado no localStorage
  useEffect(() => {
    localStorage.setItem('kontapro_sidebar_groups', JSON.stringify(expandedGroups));
  }, [expandedGroups]);

  const toggleGroup = (groupKey) => {
    setExpandedGroups(prev => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: t('dashboard') },
    { path: '/transactions', icon: ArrowRightLeft, label: t('transactions') },
    { path: '/quick-transactions', icon: Zap, label: t('favorites') },
    { path: '/recurring', icon: RefreshCw, label: t('recurring') },
    { path: '/budgets', icon: Target, label: t('budgets') },
    { path: '/reports', icon: BarChart3, label: t('reports') },
    { path: '/accounts', icon: Wallet, label: t('accounts') },
    { path: '/categories', icon: Tags, label: t('categories') },
    { path: '/entities', icon: Building2, label: t('entities') },
    { path: '/trash', icon: Trash2, label: t('trash'), badge: trashCount > 0 ? trashCount : null },
  ];

  // Grupos de navegação (mobile)
  const navGroups = [
    {
      key: 'dashboard',
      label: t('dashboard'),
      items: [{ path: '/', icon: LayoutDashboard, label: t('dashboard') }],
      standalone: true
    },
    {
      key: 'daily',
      label: t('dailyOperations'),
      icon: ArrowRightLeft,
      items: [
        { path: '/transactions', icon: ArrowRightLeft, label: t('transactions') },
        { path: '/quick-transactions', icon: Zap, label: t('favorites') },
        { path: '/recurring', icon: RefreshCw, label: t('recurring') },
      ]
    },
    {
      key: 'planning',
      label: t('planningAnalysis'),
      icon: Target,
      items: [
        { path: '/budgets', icon: Target, label: t('budgets') },
        { path: '/reports', icon: BarChart3, label: t('reports') },
      ]
    },
    {
      key: 'config',
      label: t('configurations'),
      icon: Settings,
      items: [
        { path: '/accounts', icon: Wallet, label: t('accounts') },
        { path: '/categories', icon: Tags, label: t('categories') },
        { path: '/entities', icon: Building2, label: t('entities') },
      ]
    },
    {
      key: 'trash',
      label: t('trash'),
      items: [{ path: '/trash', icon: Trash2, label: t('trash'), badge: trashCount > 0 ? trashCount : null }],
      standalone: true
    },
  ];

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-full">
      {/* FIX 3D: Overlay de sincronização — bloqueia interação parcial
          Aparece por CIMA dos dados existentes (nunca apaga o que está)
          Impede que o utilizador clique em dados a meio do sync */}
      {syncing && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-card border shadow-xl">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-sm font-medium text-muted-foreground">A sincronizar...</p>
          </div>
        </div>
      )}

      {/* Logo */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm">
            <img src="/icons/icon-96x96.png" alt="KontaPRO" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">KontaPRO</h1>
            <p className="text-xs text-muted-foreground">{t('dashboard')}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-4">
        {/* MOBILE: Grouped Navigation */}
        <nav className="md:hidden px-3 space-y-2">
          {navGroups.map((group) => {
            if (group.standalone) {
              // Dashboard e Lixeira sempre visíveis (não colapsam)
              return group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="bg-rose-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </NavLink>
              ));
            }

            // Grupos colapsáveis
            const isExpanded = expandedGroups[group.key];
            return (
              <div key={group.key} className="space-y-1">
                {/* Group Header */}
                <button
                  onClick={() => toggleGroup(group.key)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {group.icon && <group.icon className="w-4 h-4" />}
                  <span className="flex-1 text-left">{group.label}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {/* Group Items */}
                {isExpanded && (
                  <div className="space-y-1 ml-2">
                    {group.items.map((item) => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                            isActive
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground'
                          }`
                        }
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="bg-rose-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* DESKTOP/TABLET: Simple List Navigation */}
        <nav className="hidden md:block px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground'
                }`
              }
              data-testid={`nav-${item.path === '/' ? 'dashboard' : item.path.slice(1)}`}
            >
              <item.icon className="w-5 h-5" />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="bg-rose-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
              <ChevronRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </NavLink>
          ))}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 h-11"
          onClick={toggleTheme}
          data-testid="theme-toggle"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          <span>{theme === 'dark' ? t('lightMode') : t('darkMode')}</span>
        </Button>

        {/* Settings */}
        <NavLink to="/settings" onClick={onNavigate}>
          <Button variant="ghost" className="w-full justify-start gap-3 h-11" data-testid="nav-settings">
            <Settings className="w-5 h-5" />
            <span>{t('settings')}</span>
          </Button>
        </NavLink>

        {/* User Info & Logout */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-semibold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="shrink-0"
            data-testid="logout-button"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { syncing } = useData();

  return (
    <div className="h-screen bg-background flex flex-col lg:flex-row overflow-hidden">
      {/* Indicador de Sincronização - Barra no topo */}
      {syncing && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-blue-500 text-white px-4 py-2 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="font-medium">A sincronizar dados... Aguarde antes de fazer alterações</span>
        </div>
      )}
      
      {/* Desktop Sidebar - posição fixa à esquerda */}
      <aside className={`hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 bg-card border-r border-slate-200 dark:border-slate-800 h-screen overflow-y-auto ${syncing ? 'mt-10' : ''}`}>
        <NavContent />
      </aside>

      {/* Mobile Header - fixo no topo */}
      <header className={`lg:hidden fixed left-0 right-0 h-16 bg-card border-b border-slate-200 dark:border-slate-800 z-50 flex items-center px-4 ${syncing ? 'top-10' : 'top-0'}`}>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="mobile-menu-button">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <NavContent onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
        <div className="flex items-center gap-2 ml-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold">KontaPRO</span>
        </div>
        
        {/* Sync Button Mobile */}
        <div className="ml-auto">
          <SyncButton variant="compact" showLabel={false} />
        </div>
      </header>

      {/* Main Content - ÁREA DE SCROLL PRINCIPAL */}
      <main className={`flex-1 lg:pt-0 h-screen overflow-y-auto overflow-x-hidden touch-pan-y ${syncing ? 'pt-26' : 'pt-16'}`}>
        <div className="p-4 md:p-6 lg:p-8 min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
};
