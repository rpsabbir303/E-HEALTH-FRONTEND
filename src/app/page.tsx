'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Phone, 
  FileText, 
  DollarSign, 
  Clock, 
  MessageSquare, 
  CheckCircle2, 
  History,
  Activity as ActivityIcon,
  ChevronRight,
  ChevronDown,
  User as UserIcon,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { TeamChat } from '@/components/chat/team-chat';
import Link from 'next/link';
import { Caso } from '@/types/domain';
import { cn } from '@/lib/utils';
import { apiGetCases } from '@/lib/static-api';

// Collapsible Section Component
function CollapsibleSection({ 
  title, 
  icon: Icon, 
  iconColor = "text-blue-600",
  children, 
  defaultOpen = true,
  badge,
  action,
  className,
  headerClassName
}: { 
  title: string;
  icon: React.ElementType;
  iconColor?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  headerClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className={cn("border-none shadow-sm overflow-hidden", className)}>
      <CardHeader 
        className={cn(
          "pb-4 cursor-pointer select-none hover:bg-gray-50/50 transition-colors",
          headerClassName
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Icon className={cn("h-5 w-5", iconColor)} />
            {title}
            {badge}
          </CardTitle>
          <div className="flex items-center gap-2">
            {action && <div onClick={(e) => e.stopPropagation()}>{action}</div>}
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <ChevronDown className={cn(
                "h-4 w-4 text-gray-400 transition-transform",
                !isOpen && "-rotate-90"
              )} />
            </Button>
          </div>
        </div>
      </CardHeader>
      {isOpen && children}
    </Card>
  );
}

export default function HomePage() {
  const [casos, setCasos] = useState<Caso[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const data = await apiGetCases();
        setCasos(data);
      } catch (error) {
        console.error('Error fetching cases:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  // Calculate KPIs
  const casosHoy = casos.filter(c => {
    const today = new Date().toISOString().split('T')[0];
    return c.createdAt.startsWith(today);
  }).length;
  const casosPendientes = casos.filter(c => ['REPORTADO', 'EN_PROCESO', 'PARA_DICTAMEN'].includes(c.estado)).length;
  const dictamenesRealizados = casos.filter(c => c.estado === 'DICTAMEN' || c.estado === 'PAGOS').length;

  // Get recent activities across all cases
  const allActivities = casos.flatMap(c => (c.actividades || []).map(a => ({ ...a, casoId: c.id, asegurado: `${c.asegurado?.nombre} ${c.asegurado?.paterno}` })))
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 5);

  // Get recent notes
  const allNotes = casos.flatMap(c => (c.notas || []).map(n => ({ ...n, casoId: c.id, asegurado: `${c.asegurado?.nombre} ${c.asegurado?.paterno}` })))
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 4);

  // Recent cases
  const recentCasos = [...casos]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  if (loading) {
    return (
      <Layout>
        <div className="p-8 flex items-center justify-center h-[80vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="text-gray-500 font-medium">Cargando dashboard ejecutivo...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 lg:p-8 bg-gray-50/50 min-h-full">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">¡Bienvenido de nuevo, Ana!</h1>
              <p className="text-gray-500 mt-1">Aquí tienes un resumen de la actividad de hoy y tus tareas pendientes.</p>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard 
              title="Casos Nuevos Hoy" 
              value={casosHoy} 
              icon={ActivityIcon} 
              trend="+12%" 
              trendColor="text-green-600"
              description="Ingresos en las últimas 24h"
            />
            <KPICard 
              title="Casos Pendientes" 
              value={casosPendientes} 
              icon={Clock} 
              trend="-5%" 
              trendColor="text-blue-600"
              description="Atenciones en curso"
            />
            <KPICard 
              title="Dictámenes Listos" 
              value={dictamenesRealizados} 
              icon={CheckCircle2} 
              trend="+8%" 
              trendColor="text-green-600"
              description="Aprobados para pago"
            />
            <KPICard 
              title="Facturas por Auditar" 
              value={casos.filter(c => c.estado === 'POR_AUDITAR').length} 
              icon={DollarSign} 
              trend="Nueva meta" 
              trendColor="text-orange-600"
              description="Pendientes de revisión fiscal"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column - Feed & Recent Cases */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Activity Feed - Collapsible */}
              <CollapsibleSection
                title="Feed de Actividad Reciente"
                icon={ActivityIcon}
                iconColor="text-blue-600"
                action={<Button variant="ghost" size="sm" className="text-blue-600 text-xs">Ver todo</Button>}
                headerClassName="bg-white border-b"
              >
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    {allActivities.length === 0 ? (
                      <div className="p-8 text-center text-gray-400">
                        <ActivityIcon className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm">No hay actividad reciente</p>
                      </div>
                    ) : (
                      allActivities.map((activity: any, idx) => (
                        <div key={idx} className="p-4 hover:bg-gray-50 transition-colors flex gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                            activity.tipo === 'CREACION' ? 'bg-blue-50 text-blue-600' :
                            activity.tipo === 'DICTAMEN' ? 'bg-purple-50 text-purple-600' :
                            activity.tipo === 'HOSPITAL' ? 'bg-orange-50 text-orange-600' :
                            'bg-gray-50 text-gray-600'
                          )}>
                            {activity.tipo === 'CREACION' ? <Phone className="h-5 w-5" /> :
                             activity.tipo === 'DICTAMEN' ? <FileText className="h-5 w-5" /> :
                             activity.tipo === 'HOSPITAL' ? <HospitalIcon className="h-5 w-5" /> :
                             <ActivityIcon className="h-5 w-5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {activity.descripcion}
                              </p>
                              <span className="text-[10px] text-gray-400 font-medium">
                                {new Date(activity.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Link href={`/cases/${activity.casoId}`} className="text-xs text-blue-600 hover:underline font-medium">
                                {activity.casoId}
                              </Link>
                              <span className="text-gray-300">•</span>
                              <span className="text-xs text-gray-500 truncate">Asegurado: {activity.asegurado}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </CollapsibleSection>

              {/* Recent Cases Table - Collapsible */}
              <CollapsibleSection
                title="Tus Últimos Casos"
                icon={History}
                iconColor="text-gray-600"
                action={
                  <Link href="/cases">
                    <Button variant="outline" size="sm" className="text-xs">Ir a Casos</Button>
                  </Link>
                }
              >
                <CardContent className="p-0">
                  {recentCasos.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">
                      <History className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No hay casos recientes</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-gray-50 text-[10px] uppercase tracking-wider font-bold text-gray-500">
                            <th className="px-6 py-3">ID / Asegurado</th>
                            <th className="px-6 py-3">Estado</th>
                            <th className="px-6 py-3">Actualización</th>
                            <th className="px-6 py-3 text-right">Acción</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {recentCasos.map((caso) => (
                            <tr key={caso.id} className="hover:bg-gray-50 transition-colors group">
                              <td className="px-6 py-4">
                                <p className="text-sm font-bold text-gray-900">{caso.id}</p>
                                <p className="text-xs text-gray-500">{caso.asegurado?.nombre} {caso.asegurado?.paterno}</p>
                              </td>
                              <td className="px-6 py-4">
                                <Badge variant="outline" className={cn(
                                  "text-[10px] font-bold px-2 py-0.5 rounded-full border-none",
                                  getStatusColor(caso.estado)
                                )}>
                                  {caso.estado.replace('_', ' ')}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 text-xs text-gray-500">
                                {new Date(caso.updatedAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <Link href={`/cases/${caso.id}`}>
                                  <Button variant="ghost" size="sm" className="group-hover:text-blue-600 group-hover:bg-blue-50">
                                    <ChevronRight className="h-4 w-4" />
                                  </Button>
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </CollapsibleSection>
            </div>

            {/* Right Column - Notes */}
            <div className="lg:col-span-4">
              {/* Notes from others - Collapsible */}
              <CollapsibleSection
                title="Notas de Colaboradores"
                icon={MessageSquare}
                iconColor="text-indigo-600"
                className="bg-indigo-50/30"
              >
                <CardContent className="space-y-4 pt-0">
                  {allNotes.length === 0 ? (
                    <div className="text-center py-6">
                      <MessageSquare className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-xs text-gray-400">No hay notas recientes</p>
                    </div>
                  ) : (
                    allNotes.map((note: any, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-indigo-100 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
                            <UserIcon className="h-3 w-3 text-indigo-600" />
                          </div>
                          <span className="text-[10px] font-bold text-gray-700">{note.usuario}</span>
                          <span className="text-[9px] text-gray-400 ml-auto">
                            {new Date(note.fecha).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2 italic mb-2">
                          "{note.contenido}"
                        </p>
                        <Link href={`/cases/${note.casoId}`} className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-1">
                          Ver en {note.casoId} <ArrowRight className="h-2 w-2" />
                        </Link>
                      </div>
                    ))
                  )}
                </CardContent>
              </CollapsibleSection>
            </div>
          </div>

          {/* Team Chat Section - Collapsible */}
          <CollapsibleSection
            title="Chat del Equipo"
            icon={MessageCircle}
            iconColor="text-blue-600"
            defaultOpen={false}
            badge={
              <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200 ml-2">
                5 en línea
              </Badge>
            }
            action={
              <a href="https://chat.google.com" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="text-xs gap-1.5">
                  Abrir Google Chat
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </a>
            }
          >
            <CardContent className="p-0">
              <TeamChat compact />
            </CardContent>
          </CollapsibleSection>
        </div>
      </div>
    </Layout>
  );
}

// Helper Components
function KPICard({ title, value, icon: Icon, trend, trendColor, description }: any) {
  return (
    <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 rounded-lg bg-gray-50 border border-gray-100">
            <Icon className="h-5 w-5 text-blue-600" />
          </div>
          <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full bg-opacity-10", trendColor.replace('text', 'bg'))}>
            {trend}
          </span>
        </div>
        <div className="space-y-1">
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{title}</p>
          <p className="text-[10px] text-gray-400">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper Icons & Styles
function HospitalIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 22V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v18" /><path d="M18 18H6" /><path d="M12 6v4" /><path d="M10 8h4" />
    </svg>
  );
}

function getStatusColor(estado: string) {
  switch (estado) {
    case 'REPORTADO': return 'bg-blue-50 text-blue-700';
    case 'EN_PROCESO': return 'bg-orange-50 text-orange-700';
    case 'PARA_DICTAMEN': return 'bg-purple-50 text-purple-700';
    case 'DICTAMEN': return 'bg-indigo-50 text-indigo-700';
    case 'PAGOS': return 'bg-green-50 text-green-700';
    case 'POR_AUDITAR': return 'bg-amber-50 text-amber-700';
    case 'REMESA': return 'bg-teal-50 text-teal-700';
    case 'CERRADO': return 'bg-gray-100 text-gray-700';
    default: return 'bg-gray-50 text-gray-700';
  }
}
