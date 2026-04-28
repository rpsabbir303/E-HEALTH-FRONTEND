'use client';

import { CasoActivity, TipoActividad } from '@/types/domain';
import { 
  FileText, 
  User, 
  Mail, 
  Edit, 
  Plus, 
  MessageSquare,
  Building2,
  ClipboardCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityTimelineProps {
  activities: CasoActivity[];
  className?: string;
}

const getActivityIcon = (tipo: TipoActividad) => {
  switch (tipo) {
    case 'CREACION':
      return Plus;
    case 'ACTUALIZACION':
      return Edit;
    case 'NOTA':
      return MessageSquare;
    case 'DOCUMENTO':
      return FileText;
    case 'EMAIL':
      return Mail;
    case 'DICTAMEN':
      return ClipboardCheck;
    case 'HOSPITAL':
      return Building2;
    default:
      return FileText;
  }
};

const getActivityColor = (tipo: TipoActividad) => {
  switch (tipo) {
    case 'CREACION':
      return 'bg-green-500';
    case 'ACTUALIZACION':
      return 'bg-blue-500';
    case 'NOTA':
      return 'bg-yellow-500';
    case 'DOCUMENTO':
      return 'bg-purple-500';
    case 'EMAIL':
      return 'bg-indigo-500';
    case 'DICTAMEN':
      return 'bg-orange-500';
    case 'HOSPITAL':
      return 'bg-teal-500';
    default:
      return 'bg-gray-500';
  }
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString('es-MX', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    }),
    time: date.toLocaleTimeString('es-MX', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
  };
};

export function ActivityTimeline({ activities, className }: ActivityTimelineProps) {
  if (!activities || activities.length === 0) {
    return (
      <div className={cn("text-center py-8 text-gray-500", className)}>
        <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
        <p>No hay actividad registrada</p>
      </div>
    );
  }

  // Sort activities by date, newest first
  const sortedActivities = [...activities].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  return (
    <div className={cn("space-y-0", className)}>
      {sortedActivities.map((activity, index) => {
        const Icon = getActivityIcon(activity.tipo);
        const color = getActivityColor(activity.tipo);
        const { date, time } = formatDate(activity.fecha);
        const isLast = index === sortedActivities.length - 1;

        return (
          <div key={activity.id} className="relative flex gap-4">
            {/* Timeline line */}
            {!isLast && (
              <div className="absolute left-4 top-8 w-0.5 h-full -translate-x-1/2 bg-gray-200" />
            )}
            
            {/* Icon */}
            <div className={cn(
              "relative z-10 flex items-center justify-center w-8 h-8 rounded-full text-white",
              color
            )}>
              <Icon className="h-4 w-4" />
            </div>

            {/* Content */}
            <div className="flex-1 pb-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {activity.descripcion}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                    <User className="h-3 w-3" />
                    <span>{activity.usuario}</span>
                  </div>
                </div>
                <div className="text-right text-xs text-gray-500">
                  <div>{date}</div>
                  <div>{time}</div>
                </div>
              </div>
              
              {/* Metadata if exists */}
              {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
                  {Object.entries(activity.metadata).map(([key, value]) => (
                    <div key={key}>
                      <span className="font-medium">{key}:</span> {String(value)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
