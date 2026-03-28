// ============================================
// Project Budget Components - Savings & Spending Goals
// ============================================

import React, { useState, useMemo } from 'react';
import { formatCurrency } from '../lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Target, 
  FolderKanban, 
  CheckCircle2,
  Clock,
  Flame,
  PiggyBank,
  Plane,
  Home,
  Car,
  Heart,
  GraduationCap,
  Gift,
  Laptop,
  Sparkles,
  Wallet,
  Hammer,
  ShoppingBag,
  Receipt,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { toast } from 'sonner';

// Available icons for projects
const PROJECT_ICONS = [
  { value: 'piggy-bank', label: 'Poupança', icon: PiggyBank, color: '#10B981' },
  { value: 'plane', label: 'Viagem', icon: Plane, color: '#3B82F6' },
  { value: 'home', label: 'Casa', icon: Home, color: '#8B5CF6' },
  { value: 'car', label: 'Carro', icon: Car, color: '#F59E0B' },
  { value: 'heart', label: 'Casamento', icon: Heart, color: '#EC4899' },
  { value: 'graduation-cap', label: 'Educação', icon: GraduationCap, color: '#6366F1' },
  { value: 'gift', label: 'Presente', icon: Gift, color: '#F43F5E' },
  { value: 'laptop', label: 'Tecnologia', icon: Laptop, color: '#14B8A6' },
  { value: 'hammer', label: 'Obras', icon: Hammer, color: '#EA580C' },
  { value: 'shopping-bag', label: 'Compras', icon: ShoppingBag, color: '#D946EF' },
  { value: 'receipt', label: 'Evento', icon: Receipt, color: '#0EA5E9' },
  { value: 'target', label: 'Meta', icon: Target, color: '#64748B' },
];

// Get icon component by value
const getProjectIcon = (iconValue) => {
  const found = PROJECT_ICONS.find(i => i.value === iconValue);
  return found || PROJECT_ICONS[0];
};

// Project types
const PROJECT_TYPES = {
  savings: {
    id: 'savings',
    label: 'Poupança (Mealheiro)',
    description: 'Para juntar dinheiro - funciona como conta virtual',
    icon: PiggyBank,
    color: '#10B981'
  },
  spending: {
    id: 'spending',
    label: 'Controlo de Gasto (Orçamento)',
    description: 'Teto máximo para gastar - monitoriza despesas',
    icon: Receipt,
    color: '#F59E0B'
  }
};

// ==================== PROJECT FORM ====================
export const ProjectForm = ({ project, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: project?.name || '',
    description: project?.description || '',
    targetAmount: project?.targetAmount || '',
    currentAmount: project?.currentAmount || 0,
    icon: project?.icon || 'piggy-bank',
    color: project?.color || '#10B981',
    projectType: project?.projectType || 'savings', // NEW: savings or spending
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Nome do projeto é obrigatório');
      return;
    }
    
    if (!formData.targetAmount || parseFloat(formData.targetAmount) <= 0) {
      toast.error('Valor objetivo deve ser maior que zero');
      return;
    }
    
    setLoading(true);
    try {
      const saveData = {
        ...formData,
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: parseFloat(formData.currentAmount) || 0,
      };
      
      // Only include id if editing existing project
      if (project?.id) {
        saveData.id = project.id;
      }
      
      await onSave(saveData);
      toast.success(project?.id ? 'Projeto atualizado!' : 'Projeto criado!');
      onClose();
    } catch (error) {
      console.error('Error saving project:', error);
      toast.error('Erro ao guardar projeto: ' + (error.message || 'Erro desconhecido'));
    } finally {
      setLoading(false);
    }
  };

  const handleIconSelect = (iconValue) => {
    const iconData = PROJECT_ICONS.find(i => i.value === iconValue);
    setFormData({ 
      ...formData, 
      icon: iconValue, 
      color: iconData?.color || formData.color 
    });
  };

  const handleTypeChange = (type) => {
    const typeData = PROJECT_TYPES[type];
    setFormData({
      ...formData,
      projectType: type,
      color: typeData?.color || formData.color
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Project Type Selector - NEW */}
      <div className="space-y-2">
        <Label>Tipo de Projeto *</Label>
        <div className="grid grid-cols-2 gap-3">
          {Object.values(PROJECT_TYPES).map(type => {
            const TypeIcon = type.icon;
            const isSelected = formData.projectType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => handleTypeChange(type.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  isSelected 
                    ? 'border-current bg-current/10' 
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
                style={{ 
                  borderColor: isSelected ? type.color : undefined,
                  color: isSelected ? type.color : undefined
                }}
              >
                <TypeIcon className="w-8 h-8" style={{ color: type.color }} />
                <span className="font-medium text-sm text-center">{type.label}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  {type.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Nome do Projeto *</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder={formData.projectType === 'savings' ? 'Ex: Férias na Europa' : 'Ex: Obras da Cozinha'}
          data-testid="project-name-input"
        />
      </div>

      <div className="space-y-2">
        <Label>Descrição</Label>
        <Input
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descrição opcional do projeto"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>
            {formData.projectType === 'savings' ? 'Objetivo de Poupança (€) *' : 'Orçamento Limite (€) *'}
          </Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={formData.targetAmount}
            onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
            placeholder="2000.00"
            data-testid="project-target-input"
          />
        </div>
        
        {formData.projectType === 'savings' && (
          <div className="space-y-2">
            <Label>Valor Inicial (€)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={formData.currentAmount}
              onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
              placeholder="0.00"
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>Ícone do Projeto</Label>
        <div className="grid grid-cols-6 gap-2">
          {PROJECT_ICONS.map(({ value, label, icon: Icon, color }) => (
            <button
              key={value}
              type="button"
              onClick={() => handleIconSelect(value)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-all ${
                formData.icon === value 
                  ? 'border-current bg-current/10' 
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
              style={{ 
                borderColor: formData.icon === value ? color : undefined,
                color: formData.icon === value ? color : undefined
              }}
              title={label}
            >
              <Icon className="w-5 h-5" style={{ color }} />
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button 
          type="submit" 
          className="flex-1"
          disabled={loading}
          style={{ backgroundColor: formData.color }}
          data-testid="project-submit-button"
        >
          {loading ? 'A guardar...' : project?.id ? 'Atualizar' : 'Criar Projeto'}
        </Button>
      </div>
    </form>
  );
};

// ==================== PROJECT CARD ====================
const ProjectCard = ({ project, transactions, onEdit, onDelete }) => {
  const iconData = getProjectIcon(project.icon);
  const IconComponent = iconData.icon;
  const isSavings = project.projectType === 'savings' || !project.projectType;
  
  // Calculate spent amount for spending projects
  const spentAmount = useMemo(() => {
    if (!isSavings && transactions) {
      return transactions
        .filter(t => t.projectId === project.id && !t.deleted)
        .reduce((sum, t) => sum + (t.amount || 0), 0);
    }
    return 0;
  }, [isSavings, transactions, project.id]);
  
  const currentValue = isSavings ? (project.currentAmount || 0) : spentAmount;
  const progress = project.targetAmount > 0 
    ? Math.min((currentValue / project.targetAmount) * 100, 100) 
    : 0;
  
  const isCompleted = isSavings 
    ? currentValue >= project.targetAmount 
    : progress >= 100;
  
  const remaining = isSavings 
    ? project.targetAmount - currentValue 
    : project.targetAmount - spentAmount;

  return (
    <Card 
      className={`overflow-hidden transition-all hover:shadow-lg ${
        isCompleted 
          ? isSavings 
            ? 'border-emerald-300 dark:border-emerald-800' 
            : 'border-red-300 dark:border-red-800'
          : ''
      }`}
      data-testid={`project-card-${project.id}`}
    >
      {/* Header with gradient */}
      <div 
        className="h-2"
        style={{ backgroundColor: project.color || iconData.color }}
      />
      
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
              style={{ 
                background: `linear-gradient(135deg, ${project.color || iconData.color}20, ${project.color || iconData.color}40)`,
                boxShadow: `0 4px 12px ${project.color || iconData.color}30`
              }}
            >
              <IconComponent 
                className="w-6 h-6" 
                style={{ color: project.color || iconData.color }} 
              />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{project.name}</h3>
              {project.description && (
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {project.description}
                </p>
              )}
            </div>
          </div>
          
          {/* Type & Status Badges */}
          <div className="flex flex-col gap-1 items-end">
            <Badge 
              variant="outline"
              className={isSavings 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400' 
                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400'
              }
            >
              {isSavings ? (
                <><PiggyBank className="w-3 h-3 mr-1" /> Poupança</>
              ) : (
                <><Receipt className="w-3 h-3 mr-1" /> Gasto</>
              )}
            </Badge>
            <Badge 
              variant="secondary"
              className={isCompleted 
                ? isSavings
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              }
            >
              {isCompleted ? (
                isSavings ? (
                  <><CheckCircle2 className="w-3 h-3 mr-1" /> Concluído</>
                ) : (
                  <><TrendingDown className="w-3 h-3 mr-1" /> Esgotado</>
                )
              ) : (
                <><Flame className="w-3 h-3 mr-1" /> Em curso</>
              )}
            </Badge>
          </div>
        </div>

        {/* Progress Section */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {isSavings ? 'Progresso de Poupança' : 'Consumo do Orçamento'}
            </span>
            <span className="font-medium">{progress.toFixed(0)}%</span>
          </div>
          <Progress 
            value={progress} 
            className="h-3"
            style={{ 
              '--progress-background': isCompleted && !isSavings 
                ? '#EF4444' 
                : (project.color || iconData.color)
            }}
          />
          <div className="flex justify-between text-sm">
            <span style={{ color: project.color || iconData.color }} className="font-semibold">
              {formatCurrency(currentValue)}
            </span>
            <span className="text-muted-foreground">
              de {formatCurrency(project.targetAmount)}
            </span>
          </div>
        </div>

        {/* Remaining Amount */}
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 mb-4">
          <p className="text-xs text-muted-foreground">
            {isSavings 
              ? (isCompleted ? 'Objetivo atingido! 🎉' : 'Falta poupar:')
              : (remaining <= 0 ? 'Orçamento esgotado! ⚠️' : 'Ainda pode gastar:')
            }
          </p>
          <p className={`text-lg font-bold ${
            remaining <= 0 
              ? 'text-red-600 dark:text-red-400' 
              : 'text-slate-700 dark:text-slate-200'
          }`}>
            {remaining <= 0 ? formatCurrency(0) : formatCurrency(remaining)}
          </p>
        </div>

        {/* Info for spending projects */}
        {!isSavings && (
          <p className="text-xs text-muted-foreground mb-4">
            💡 Associe despesas a este projeto no formulário de transações
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => onEdit(project)}
          >
            <Pencil className="w-4 h-4 mr-2" />
            Editar
          </Button>
          
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => {
              if (window.confirm('Eliminar este projeto?')) {
                onDelete(project.id);
              }
            }}
            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// ==================== PROJECTS VIEW ====================
export const ProjectsView = ({ projects, transactions, onSave, onDelete }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  // Separate by type and status
  const { 
    activeSavings, 
    completedSavings, 
    activeSpending, 
    completedSpending 
  } = useMemo(() => {
    const activeSav = [];
    const completedSav = [];
    const activeSpend = [];
    const completedSpend = [];
    
    projects.filter(p => !p.deleted).forEach(p => {
      const isSavings = p.projectType === 'savings' || !p.projectType;
      
      if (isSavings) {
        if (p.currentAmount >= p.targetAmount) {
          completedSav.push(p);
        } else {
          activeSav.push(p);
        }
      } else {
        // For spending projects, calculate from transactions
        const spent = transactions
          ?.filter(t => t.projectId === p.id && !t.deleted)
          .reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
        
        if (spent >= p.targetAmount) {
          completedSpend.push({ ...p, spentAmount: spent });
        } else {
          activeSpend.push({ ...p, spentAmount: spent });
        }
      }
    });
    
    return { 
      activeSavings: activeSav, 
      completedSavings: completedSav, 
      activeSpending: activeSpend, 
      completedSpending: completedSpend 
    };
  }, [projects, transactions]);

  // Stats
  const totalSavingsTarget = [...activeSavings, ...completedSavings].reduce((sum, p) => sum + (p.targetAmount || 0), 0);
  const totalSaved = [...activeSavings, ...completedSavings].reduce((sum, p) => sum + (p.currentAmount || 0), 0);
  const totalSpendingBudget = [...activeSpending, ...completedSpending].reduce((sum, p) => sum + (p.targetAmount || 0), 0);
  const totalSpent = [...activeSpending, ...completedSpending].reduce((sum, p) => sum + (p.spentAmount || 0), 0);

  const handleEdit = (project) => {
    setEditingProject(project);
    setDialogOpen(true);
  };

  const handleSave = async (data) => {
    await onSave(data);
    setDialogOpen(false);
    setEditingProject(null);
  };

  const allProjects = projects.filter(p => !p.deleted);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-violet-600" />
            Projetos de Poupança & Controlo de Gastos
          </h3>
          <p className="text-sm text-muted-foreground">
            Metas independentes do mês — duram até serem concluídas ou canceladas
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Stats Summary */}
          {allProjects.length > 0 && (
            <div className="flex items-center gap-4 px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border">
              <div className="text-center">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-500" /> Poupado
                </p>
                <p className="text-base font-bold text-emerald-600">{formatCurrency(totalSaved)}</p>
              </div>
              <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
              <div className="text-center">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-amber-500" /> Gasto
                </p>
                <p className="text-base font-bold text-amber-600">{formatCurrency(totalSpent)}</p>
              </div>
            </div>
          )}
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-gradient-to-r from-violet-500 to-purple-600"
                onClick={() => setEditingProject(null)}
                data-testid="new-project-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Projeto
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingProject ? 'Editar Projeto' : 'Novo Projeto'}
                </DialogTitle>
              </DialogHeader>
              <ProjectForm
                project={editingProject}
                onSave={handleSave}
                onClose={() => {
                  setDialogOpen(false);
                  setEditingProject(null);
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Active Savings */}
      {activeSavings.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <PiggyBank className="w-4 h-4 text-emerald-500" />
            Poupança em Curso ({activeSavings.length})
          </h4>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeSavings.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                transactions={transactions}
                onEdit={handleEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* Active Spending */}
      {activeSpending.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Receipt className="w-4 h-4 text-amber-500" />
            Controlo de Gastos Ativo ({activeSpending.length})
          </h4>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeSpending.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                transactions={transactions}
                onEdit={handleEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed Savings */}
      {completedSavings.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Poupanças Concluídas ({completedSavings.length})
          </h4>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedSavings.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                transactions={transactions}
                onEdit={handleEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed/Exhausted Spending */}
      {completedSpending.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-red-500" />
            Orçamentos Esgotados ({completedSpending.length})
          </h4>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedSpending.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                transactions={transactions}
                onEdit={handleEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {allProjects.length === 0 && (
        <Card className="border-dashed border-2">
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 flex items-center justify-center">
              <FolderKanban className="w-8 h-8 text-violet-600" />
            </div>
            <h4 className="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-2">
              Nenhum projeto criado
            </h4>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Crie projetos de <strong>Poupança</strong> para juntar dinheiro ou 
              projetos de <strong>Controlo de Gasto</strong> para monitorizar orçamentos de obras, eventos, etc.
            </p>
            <Button 
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-violet-500 to-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Criar Primeiro Projeto
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProjectsView;
