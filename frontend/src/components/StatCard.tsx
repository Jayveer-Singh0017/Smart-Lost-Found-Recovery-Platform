import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  subtitle?: string;
  iconColor?: string;
  iconBg?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  subtitle,
  iconColor = 'text-[#172554]',
  iconBg = 'bg-[#F1F5F9] border border-[#E2E8F0]',
}) => {
  return (
    <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-[#64748B]">{title}</span>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}>
          <Icon className="w-4 h-4 stroke-[2]" />
        </div>
      </div>
      <div className="text-2xl font-bold tracking-tight text-[#0F172A]">{value}</div>
      {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
    </div>
  );
};
