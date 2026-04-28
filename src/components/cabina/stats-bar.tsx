'use client';

import { Card, CardContent } from '@/components/ui/card';
import { FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { Caso, CasoEstado } from '@/types/domain';
import { cn } from '@/lib/utils';

type StatusFilter = CasoEstado | 'TODOS';

interface StatsBarProps {
  casos: Caso[];
  activeFilter: StatusFilter;
  onFilterChange: (filter: StatusFilter) => void;
}

interface StatCardProps {
  label: string;
  count: number;
  icon: React.ReactNode;
  borderColor: string;
  textColor: string;
  isActive: boolean;
  onClick: () => void;
}

function StatCard({ label, count, icon, borderColor, textColor, isActive, onClick }: StatCardProps) {
  return (
    <Card 
      className={cn(
        'border-l-4 cursor-pointer transition-all hover:shadow-md',
        borderColor,
        isActive && 'ring-2 ring-offset-2 ring-blue-500 shadow-md'
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">{label}</p>
            <p className={cn('text-2xl font-bold', textColor)}>{count}</p>
          </div>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsBar({ casos, activeFilter, onFilterChange }: StatsBarProps) {
  const stats = {
    total: casos.length,
    reportados: casos.filter(c => c.estado === 'REPORTADO').length,
    enProceso: casos.filter(c => c.estado === 'EN_PROCESO').length,
    dictamen: casos.filter(c => c.estado === 'DICTAMEN' || c.estado === 'PARA_DICTAMEN').length,
    pendientes: casos.filter(c => c.estado === 'SOL_INFO_ADICIONAL').length,
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      <StatCard
        label="Total"
        count={stats.total}
        icon={<FileText className="h-8 w-8 text-gray-400" />}
        borderColor="border-l-gray-500"
        textColor="text-gray-900"
        isActive={activeFilter === 'TODOS'}
        onClick={() => onFilterChange('TODOS')}
      />
      <StatCard
        label="Reportados"
        count={stats.reportados}
        icon={<Clock className="h-8 w-8 text-blue-400" />}
        borderColor="border-l-blue-500"
        textColor="text-blue-600"
        isActive={activeFilter === 'REPORTADO'}
        onClick={() => onFilterChange('REPORTADO')}
      />
      <StatCard
        label="En Proceso"
        count={stats.enProceso}
        icon={<Clock className="h-8 w-8 text-yellow-400" />}
        borderColor="border-l-yellow-500"
        textColor="text-yellow-600"
        isActive={activeFilter === 'EN_PROCESO'}
        onClick={() => onFilterChange('EN_PROCESO')}
      />
      <StatCard
        label="Dictamen"
        count={stats.dictamen}
        icon={<CheckCircle className="h-8 w-8 text-purple-400" />}
        borderColor="border-l-purple-500"
        textColor="text-purple-600"
        isActive={activeFilter === 'DICTAMEN' || activeFilter === 'PARA_DICTAMEN'}
        onClick={() => onFilterChange('DICTAMEN')}
      />
      <StatCard
        label="Pendientes"
        count={stats.pendientes}
        icon={<AlertTriangle className="h-8 w-8 text-red-400" />}
        borderColor="border-l-red-500"
        textColor="text-red-600"
        isActive={activeFilter === 'SOL_INFO_ADICIONAL'}
        onClick={() => onFilterChange('SOL_INFO_ADICIONAL')}
      />
    </div>
  );
}
