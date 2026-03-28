import React from 'react';
import { 
  Landmark, 
  CreditCard, 
  Wallet, 
  PiggyBank, 
  TrendingUp, 
  HandCoins,
  Home,
  Car,
  Utensils,
  ShoppingBag,
  Plane,
  Heart,
  Gamepad2,
  GraduationCap,
  Briefcase,
  Gift,
  Lightbulb,
  Fuel,
  Shirt,
  Smartphone,
  Music,
  Coffee,
  Dumbbell,
  Stethoscope,
  Baby,
  Dog,
  Wrench,
  Building2,
  Receipt,
  Banknote,
  CircleDollarSign,
  Target,
  Sparkles,
  Store,
  Users,
  Folder
} from 'lucide-react';

// Premium 3D-style icon wrapper with gradient background and depth
export const PremiumIcon = ({ 
  icon: Icon, 
  size = 'md', 
  color = '#3B82F6',
  variant = 'default',
  className = ''
}) => {
  const sizes = {
    xs: { container: 'w-8 h-8', icon: 'w-4 h-4' },
    sm: { container: 'w-10 h-10', icon: 'w-5 h-5' },
    md: { container: 'w-12 h-12', icon: 'w-6 h-6' },
    lg: { container: 'w-14 h-14', icon: 'w-7 h-7' },
    xl: { container: 'w-16 h-16', icon: 'w-8 h-8' }
  };

  const sizeConfig = sizes[size] || sizes.md;
  
  // Create lighter and darker versions of the color for gradient
  const getLighterColor = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)})`;
  };

  const getDarkerColor = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.max(0, r - 40)}, ${Math.max(0, g - 40)}, ${Math.max(0, b - 40)})`;
  };

  if (variant === 'flat') {
    return (
      <div 
        className={`${sizeConfig.container} rounded-xl flex items-center justify-center ${className}`}
        style={{ backgroundColor: color }}
      >
        <Icon className={`${sizeConfig.icon} text-white`} />
      </div>
    );
  }

  if (variant === 'outline') {
    return (
      <div 
        className={`${sizeConfig.container} rounded-xl flex items-center justify-center border-2 ${className}`}
        style={{ borderColor: color }}
      >
        <Icon className={sizeConfig.icon} style={{ color }} />
      </div>
    );
  }

  // Default: Premium 3D gradient style
  return (
    <div 
      className={`${sizeConfig.container} rounded-xl flex items-center justify-center relative overflow-hidden shadow-lg ${className}`}
      style={{ 
        background: `linear-gradient(135deg, ${getLighterColor(color)} 0%, ${color} 50%, ${getDarkerColor(color)} 100%)`,
        boxShadow: `0 4px 14px -2px ${color}50, 0 2px 6px -1px ${color}30, inset 0 1px 2px rgba(255,255,255,0.3)`
      }}
    >
      {/* Glossy overlay */}
      <div 
        className="absolute inset-0 opacity-40"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 50%)'
        }}
      />
      {/* Icon */}
      <Icon className={`${sizeConfig.icon} text-white relative z-10 drop-shadow-sm`} />
    </div>
  );
};

// Account type icons mapping
export const accountIcons = {
  bank: { icon: Landmark, color: '#3B82F6', label: 'Banco' },
  credit_card: { icon: CreditCard, color: '#F43F5E', label: 'Cartão' },
  wallet: { icon: Wallet, color: '#10B981', label: 'Carteira' },
  savings: { icon: PiggyBank, color: '#8B5CF6', label: 'Poupança' },
  investment: { icon: TrendingUp, color: '#F59E0B', label: 'Investimento' },
  loan: { icon: HandCoins, color: '#EF4444', label: 'Empréstimo' }
};

// Category icons mapping - Expense
export const expenseCategoryIcons = {
  housing: { icon: Home, color: '#3B82F6', label: 'Habitação' },
  transport: { icon: Car, color: '#6366F1', label: 'Transportes' },
  food: { icon: Utensils, color: '#F59E0B', label: 'Alimentação' },
  shopping: { icon: ShoppingBag, color: '#EC4899', label: 'Compras' },
  travel: { icon: Plane, color: '#14B8A6', label: 'Viagens' },
  health: { icon: Heart, color: '#EF4444', label: 'Saúde' },
  entertainment: { icon: Gamepad2, color: '#8B5CF6', label: 'Lazer' },
  education: { icon: GraduationCap, color: '#3B82F6', label: 'Educação' },
  utilities: { icon: Lightbulb, color: '#F59E0B', label: 'Utilidades' },
  fuel: { icon: Fuel, color: '#6366F1', label: 'Combustível' },
  clothing: { icon: Shirt, color: '#EC4899', label: 'Vestuário' },
  phone: { icon: Smartphone, color: '#10B981', label: 'Telecomunicações' },
  subscriptions: { icon: Music, color: '#8B5CF6', label: 'Subscrições' },
  coffee: { icon: Coffee, color: '#92400E', label: 'Café/Snacks' },
  gym: { icon: Dumbbell, color: '#EF4444', label: 'Ginásio' },
  medical: { icon: Stethoscope, color: '#14B8A6', label: 'Médico' },
  kids: { icon: Baby, color: '#F472B6', label: 'Crianças' },
  pets: { icon: Dog, color: '#F59E0B', label: 'Animais' },
  maintenance: { icon: Wrench, color: '#6B7280', label: 'Manutenção' },
  rent: { icon: Building2, color: '#3B82F6', label: 'Renda' },
  taxes: { icon: Receipt, color: '#EF4444', label: 'Impostos' },
  other: { icon: Folder, color: '#6B7280', label: 'Outros' }
};

// Category icons mapping - Income
export const incomeCategoryIcons = {
  salary: { icon: Briefcase, color: '#10B981', label: 'Salário' },
  freelance: { icon: Sparkles, color: '#8B5CF6', label: 'Freelance' },
  investments: { icon: TrendingUp, color: '#3B82F6', label: 'Investimentos' },
  rental: { icon: Building2, color: '#F59E0B', label: 'Rendas' },
  gifts: { icon: Gift, color: '#EC4899', label: 'Presentes' },
  sales: { icon: Store, color: '#14B8A6', label: 'Vendas' },
  refunds: { icon: CircleDollarSign, color: '#6366F1', label: 'Reembolsos' },
  bonus: { icon: Banknote, color: '#10B981', label: 'Bónus' },
  other: { icon: Folder, color: '#6B7280', label: 'Outros' }
};

// Entity icons mapping
export const entityIcons = {
  company: { icon: Building2, color: '#3B82F6', label: 'Empresa' },
  person: { icon: Users, color: '#10B981', label: 'Pessoa' },
  store: { icon: Store, color: '#F59E0B', label: 'Loja' },
  service: { icon: Wrench, color: '#6366F1', label: 'Serviço' },
  government: { icon: Landmark, color: '#EF4444', label: 'Governo' },
  other: { icon: Target, color: '#6B7280', label: 'Outro' }
};

// Get icon component for account type
export const getAccountIcon = (type) => {
  return accountIcons[type] || accountIcons.bank;
};

// Get icon component for category
export const getCategoryIcon = (categoryName, type = 'expense') => {
  const lowerName = categoryName?.toLowerCase() || '';
  const icons = type === 'income' ? incomeCategoryIcons : expenseCategoryIcons;
  
  // Try to match by name
  for (const [key, value] of Object.entries(icons)) {
    if (lowerName.includes(key) || value.label.toLowerCase().includes(lowerName)) {
      return value;
    }
  }
  
  // Common Portuguese mappings
  const ptMappings = {
    'habitação': 'housing',
    'casa': 'housing',
    'renda': 'rent',
    'transportes': 'transport',
    'carro': 'transport',
    'combustível': 'fuel',
    'alimentação': 'food',
    'supermercado': 'food',
    'restaurante': 'food',
    'compras': 'shopping',
    'roupa': 'clothing',
    'vestuário': 'clothing',
    'saúde': 'health',
    'médico': 'medical',
    'farmácia': 'medical',
    'lazer': 'entertainment',
    'entretenimento': 'entertainment',
    'viagens': 'travel',
    'férias': 'travel',
    'educação': 'education',
    'escola': 'education',
    'curso': 'education',
    'telecomunicações': 'phone',
    'telemóvel': 'phone',
    'internet': 'phone',
    'ginásio': 'gym',
    'desporto': 'gym',
    'animais': 'pets',
    'veterinário': 'pets',
    'crianças': 'kids',
    'impostos': 'taxes',
    'irs': 'taxes',
    'iuc': 'taxes',
    'utilidades': 'utilities',
    'eletricidade': 'utilities',
    'água': 'utilities',
    'gás': 'utilities',
    'subscrições': 'subscriptions',
    'netflix': 'subscriptions',
    'spotify': 'subscriptions',
    // Income
    'salário': 'salary',
    'vencimento': 'salary',
    'ordenado': 'salary',
    'freelance': 'freelance',
    'investimentos': 'investments',
    'rendas': 'rental',
    'aluguer': 'rental',
    'presentes': 'gifts',
    'vendas': 'sales',
    'reembolsos': 'refunds',
    'bónus': 'bonus',
    'subsídio': 'bonus'
  };
  
  for (const [ptKey, enKey] of Object.entries(ptMappings)) {
    if (lowerName.includes(ptKey)) {
      return icons[enKey] || (type === 'income' ? incomeCategoryIcons.other : expenseCategoryIcons.other);
    }
  }
  
  return type === 'income' ? incomeCategoryIcons.other : expenseCategoryIcons.other;
};

// Premium Account Icon with 3D effect
export const AccountTypeIcon = ({ type, size = 'md', className = '' }) => {
  const iconConfig = getAccountIcon(type);
  return (
    <PremiumIcon 
      icon={iconConfig.icon} 
      color={iconConfig.color} 
      size={size}
      className={className}
    />
  );
};

// Premium Category Icon with 3D effect
export const CategoryTypeIcon = ({ name, type = 'expense', size = 'md', color, className = '' }) => {
  const iconConfig = getCategoryIcon(name, type);
  return (
    <PremiumIcon 
      icon={iconConfig.icon} 
      color={color || iconConfig.color} 
      size={size}
      className={className}
    />
  );
};

export default PremiumIcon;
