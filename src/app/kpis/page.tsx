'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity,
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Phone,
  FileText,
  DollarSign,
  Building2,
  Stethoscope,
  ClipboardCheck,
  Target,
  Zap,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Timer,
  PhoneCall,
  PhoneOff,
  UserCheck,
  FileCheck,
  Receipt,
  Wallet,
  Shield,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock KPI data for all areas
const mockKPIs = {
  // Cabina (Call Center) KPIs
  cabina: {
    llamadasHoy: 47,
    llamadasAtendidas: 45,
    llamadasAbandonadas: 2,
    tiempoPromedioLlamada: 145, // seconds
    tiempoPromedioEspera: 18, // seconds
    nivelServicio: 96, // percentage
    casosCreados: 32,
    agentesActivos: 4,
    colaActual: 1,
  },
  // SICAS KPIs
  sicas: {
    verificacionesHoy: 38,
    verificacionesExitosas: 36,
    verificacionesFallidas: 2,
    tasaExito: 94.7,
    tiempoPromedioVerificacion: 12, // seconds
    polizasActivas: 1247,
    polizasVencidas: 23,
  },
  // Dictamen KPIs
  dictamen: {
    casosPendientes: 8,
    casosEnProceso: 3,
    casosAprobados: 24,
    casosRechazados: 2,
    tiempoPromedioDictamen: 48, // hours
    tasaAprobacion: 92.3,
    dictamenesHoy: 5,
  },
  // Redes (Network) KPIs
  redes: {
    hospitalesActivos: 156,
    hospitalesSuspendidos: 4,
    conveniosVigentes: 152,
    conveniosPorVencer: 8,
    coberturaNacional: 87.5, // percentage
    tiempoPromedioRespuesta: 2.3, // hours
  },
  // Pagos (Audit) KPIs
  pagos: {
    casosAuditoria: 12,
    casosAprobados: 45,
    casosObservados: 3,
    montoTotalPendiente: 458750,
    montoAprobadoMes: 1234567,
    tasaAprobacion: 93.8,
    remesasPendientes: 2,
  },
  // General Operations KPIs
  general: {
    casosActivos: 89,
    casosCerradosMes: 156,
    tiempoPromedioCiclo: 72, // hours
    satisfaccionCliente: 4.6, // out of 5
    slasCumplidos: 94.2,
    incidentesAbiertos: 3,
  }
};

// KPI Card Component
interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: { value: number; isPositive: boolean };
  status?: 'success' | 'warning' | 'danger' | 'info';
  target?: string;
}

function KPICard({ title, value, subtitle, icon: Icon, trend, status, target }: KPICardProps) {
  const statusColors = {
    success: 'border-l-green-500 bg-green-50/30',
    warning: 'border-l-yellow-500 bg-yellow-50/30',
    danger: 'border-l-red-500 bg-red-50/30',
    info: 'border-l-blue-500 bg-blue-50/30',
  };

  const statusBadgeColors = {
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
  };

  return (
    <Card className={cn("border-l-4", status ? statusColors[status] : "border-l-gray-300")}>
      <CardContent className="pt-4 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
            {target && (
              <div className="flex items-center gap-1 mt-1">
                <Target className="h-3 w-3 text-gray-400" />
                <span className="text-[10px] text-gray-400">Meta: {target}</span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className={cn(
              "p-2 rounded-lg",
              status ? statusBadgeColors[status].replace('text-', 'bg-').replace('-700', '-100') : "bg-gray-100"
            )}>
              <Icon className={cn("h-5 w-5", status ? statusBadgeColors[status].split(' ')[1] : "text-gray-600")} />
            </div>
            {trend && (
              <div className={cn(
                "flex items-center text-xs font-medium",
                trend.isPositive ? "text-green-600" : "text-red-600"
              )}>
                {trend.isPositive ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {Math.abs(trend.value)}%
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Progress KPI Component
interface ProgressKPIProps {
  title: string;
  current: number;
  total: number;
  icon: React.ElementType;
  color?: string;
}

function ProgressKPI({ title, current, total, icon: Icon, color = "blue" }: ProgressKPIProps) {
  const percentage = Math.round((current / total) * 100);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4", `text-${color}-600`)} />
          <span className="text-sm font-medium text-gray-700">{title}</span>
        </div>
        <span className="text-sm font-bold text-gray-900">{current}/{total}</span>
      </div>
      <Progress value={percentage} className="h-2" />
      <p className="text-[10px] text-gray-500 text-right">{percentage}% completado</p>
    </div>
  );
}

export default function TorreControlPage() {
  const [kpis, setKpis] = useState(mockKPIs);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setLastUpdate(new Date());
      setIsRefreshing(false);
    }, 1000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Activity className="h-7 w-7 text-indigo-600" />
                Torre de Control
              </h1>
              <p className="text-gray-500">Monitoreo en tiempo real de todas las operaciones</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right text-xs text-gray-500">
                <p>Última actualización</p>
                <p className="font-mono font-bold">{lastUpdate.toLocaleTimeString('es-MX')}</p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")} />
                Actualizar
              </Button>
            </div>
          </div>

          {/* Global Status Banner */}
          <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0">
            <CardContent className="py-4">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-wider">Casos Activos</p>
                  <p className="text-3xl font-black">{kpis.general.casosActivos}</p>
                </div>
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-wider">SLA Cumplido</p>
                  <p className="text-3xl font-black">{kpis.general.slasCumplidos}%</p>
                </div>
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-wider">Satisfacción</p>
                  <p className="text-3xl font-black">{kpis.general.satisfaccionCliente}/5</p>
                </div>
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-wider">Ciclo Promedio</p>
                  <p className="text-3xl font-black">{kpis.general.tiempoPromedioCiclo}h</p>
                </div>
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-wider">Incidentes</p>
                  <p className="text-3xl font-black">{kpis.general.incidentesAbiertos}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for Different Areas */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="bg-gray-100 p-1">
              <TabsTrigger value="overview" className="flex items-center gap-1.5">
                <Activity className="h-4 w-4" />
                General
              </TabsTrigger>
              <TabsTrigger value="cabina" className="flex items-center gap-1.5">
                <Phone className="h-4 w-4" />
                Cabina
              </TabsTrigger>
              <TabsTrigger value="sicas" className="flex items-center gap-1.5">
                <ClipboardCheck className="h-4 w-4" />
                SICAS
              </TabsTrigger>
              <TabsTrigger value="dictamen" className="flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4" />
                Dictamen
              </TabsTrigger>
              <TabsTrigger value="redes" className="flex items-center gap-1.5">
                <Building2 className="h-4 w-4" />
                Redes
              </TabsTrigger>
              <TabsTrigger value="pagos" className="flex items-center gap-1.5">
                <DollarSign className="h-4 w-4" />
                Pagos
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Cabina Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Phone className="h-4 w-4 text-blue-600" />
                      Cabina
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Nivel de Servicio</span>
                      <Badge className={kpis.cabina.nivelServicio >= 95 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                        {kpis.cabina.nivelServicio}%
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Llamadas Hoy</span>
                      <span className="text-sm font-bold">{kpis.cabina.llamadasHoy}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Cola Actual</span>
                      <Badge variant="outline">{kpis.cabina.colaActual}</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* SICAS Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4 text-green-600" />
                      SICAS
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Tasa de Éxito</span>
                      <Badge className="bg-green-100 text-green-700">{kpis.sicas.tasaExito}%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Verificaciones Hoy</span>
                      <span className="text-sm font-bold">{kpis.sicas.verificacionesHoy}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Pólizas Activas</span>
                      <Badge variant="outline">{kpis.sicas.polizasActivas.toLocaleString()}</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Dictamen Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-orange-600" />
                      Dictamen
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Tasa Aprobación</span>
                      <Badge className="bg-green-100 text-green-700">{kpis.dictamen.tasaAprobacion}%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Pendientes</span>
                      <Badge className={kpis.dictamen.casosPendientes > 10 ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}>
                        {kpis.dictamen.casosPendientes}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Tiempo Promedio</span>
                      <span className="text-sm font-bold">{kpis.dictamen.tiempoPromedioDictamen}h</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Redes Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-purple-600" />
                      Redes
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Cobertura</span>
                      <Badge className="bg-green-100 text-green-700">{kpis.redes.coberturaNacional}%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Hospitales Activos</span>
                      <span className="text-sm font-bold">{kpis.redes.hospitalesActivos}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Por Vencer</span>
                      <Badge className="bg-yellow-100 text-yellow-700">{kpis.redes.conveniosPorVencer}</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Pagos Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-emerald-600" />
                      Pagos
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Tasa Aprobación</span>
                      <Badge className="bg-green-100 text-green-700">{kpis.pagos.tasaAprobacion}%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">En Auditoría</span>
                      <Badge className="bg-blue-100 text-blue-700">{kpis.pagos.casosAuditoria}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Monto Pendiente</span>
                      <span className="text-sm font-bold">{formatCurrency(kpis.pagos.montoTotalPendiente)}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Alerts */}
                <Card className="bg-red-50 border-red-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-red-700">
                      <AlertCircle className="h-4 w-4" />
                      Alertas Activas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      <span>{kpis.general.incidentesAbiertos} incidentes abiertos</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-yellow-600">
                      <Clock className="h-3 w-3" />
                      <span>{kpis.redes.conveniosPorVencer} convenios por vencer</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-orange-600">
                      <FileText className="h-3 w-3" />
                      <span>{kpis.dictamen.casosPendientes} dictámenes pendientes</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Cabina Tab */}
            <TabsContent value="cabina" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                  title="Nivel de Servicio"
                  value={`${kpis.cabina.nivelServicio}%`}
                  subtitle="Llamadas atendidas en <20s"
                  icon={Zap}
                  status={kpis.cabina.nivelServicio >= 95 ? "success" : kpis.cabina.nivelServicio >= 90 ? "warning" : "danger"}
                  target="≥95%"
                  trend={{ value: 2.3, isPositive: true }}
                />
                <KPICard
                  title="Llamadas Hoy"
                  value={kpis.cabina.llamadasHoy}
                  subtitle={`${kpis.cabina.llamadasAtendidas} atendidas`}
                  icon={PhoneCall}
                  status="info"
                  trend={{ value: 8, isPositive: true }}
                />
                <KPICard
                  title="Abandonadas"
                  value={kpis.cabina.llamadasAbandonadas}
                  subtitle={`${((kpis.cabina.llamadasAbandonadas / kpis.cabina.llamadasHoy) * 100).toFixed(1)}% del total`}
                  icon={PhoneOff}
                  status={kpis.cabina.llamadasAbandonadas <= 2 ? "success" : "danger"}
                  target="≤2%"
                />
                <KPICard
                  title="Tiempo Promedio"
                  value={formatTime(kpis.cabina.tiempoPromedioLlamada)}
                  subtitle="Por llamada"
                  icon={Timer}
                  status="info"
                  trend={{ value: 5, isPositive: false }}
                />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Estado de Agentes</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ProgressKPI
                      title="Agentes Activos"
                      current={kpis.cabina.agentesActivos}
                      total={5}
                      icon={UserCheck}
                      color="green"
                    />
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Cola Actual</span>
                      <Badge className={kpis.cabina.colaActual > 3 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}>
                        {kpis.cabina.colaActual} en espera
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Tiempo de Espera</span>
                      <span className="font-mono font-bold">{kpis.cabina.tiempoPromedioEspera}s</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Productividad</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Casos Creados Hoy</span>
                      <span className="text-2xl font-bold text-indigo-600">{kpis.cabina.casosCreados}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Promedio por Agente</span>
                      <span className="text-xl font-bold">{Math.round(kpis.cabina.casosCreados / kpis.cabina.agentesActivos)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Tasa de Conversión</span>
                      <Badge className="bg-green-100 text-green-700">
                        {((kpis.cabina.casosCreados / kpis.cabina.llamadasAtendidas) * 100).toFixed(0)}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* SICAS Tab */}
            <TabsContent value="sicas" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                  title="Tasa de Éxito"
                  value={`${kpis.sicas.tasaExito}%`}
                  subtitle="Verificaciones exitosas"
                  icon={CheckCircle}
                  status="success"
                  target="≥95%"
                  trend={{ value: 1.2, isPositive: true }}
                />
                <KPICard
                  title="Verificaciones Hoy"
                  value={kpis.sicas.verificacionesHoy}
                  subtitle={`${kpis.sicas.verificacionesExitosas} exitosas`}
                  icon={ClipboardCheck}
                  status="info"
                />
                <KPICard
                  title="Tiempo Promedio"
                  value={`${kpis.sicas.tiempoPromedioVerificacion}s`}
                  subtitle="Por verificación"
                  icon={Timer}
                  status="success"
                  target="≤15s"
                />
                <KPICard
                  title="Pólizas Activas"
                  value={kpis.sicas.polizasActivas.toLocaleString()}
                  subtitle={`${kpis.sicas.polizasVencidas} vencidas`}
                  icon={Shield}
                  status="info"
                />
              </div>
            </TabsContent>

            {/* Dictamen Tab */}
            <TabsContent value="dictamen" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                  title="Tasa de Aprobación"
                  value={`${kpis.dictamen.tasaAprobacion}%`}
                  subtitle="Casos aprobados"
                  icon={CheckCircle}
                  status="success"
                  trend={{ value: 3.1, isPositive: true }}
                />
                <KPICard
                  title="Pendientes"
                  value={kpis.dictamen.casosPendientes}
                  subtitle={`${kpis.dictamen.casosEnProceso} en proceso`}
                  icon={Clock}
                  status={kpis.dictamen.casosPendientes > 10 ? "danger" : "warning"}
                />
                <KPICard
                  title="Tiempo Promedio"
                  value={`${kpis.dictamen.tiempoPromedioDictamen}h`}
                  subtitle="Para dictaminar"
                  icon={Timer}
                  status="info"
                  target="≤24h"
                />
                <KPICard
                  title="Dictámenes Hoy"
                  value={kpis.dictamen.dictamenesHoy}
                  subtitle={`${kpis.dictamen.casosAprobados} aprobados total`}
                  icon={FileCheck}
                  status="info"
                />
              </div>
            </TabsContent>

            {/* Redes Tab */}
            <TabsContent value="redes" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                  title="Cobertura Nacional"
                  value={`${kpis.redes.coberturaNacional}%`}
                  subtitle="Del territorio"
                  icon={Target}
                  status="success"
                  target="≥90%"
                />
                <KPICard
                  title="Hospitales Activos"
                  value={kpis.redes.hospitalesActivos}
                  subtitle={`${kpis.redes.hospitalesSuspendidos} suspendidos`}
                  icon={Building2}
                  status="info"
                />
                <KPICard
                  title="Convenios Vigentes"
                  value={kpis.redes.conveniosVigentes}
                  subtitle={`${kpis.redes.conveniosPorVencer} por vencer`}
                  icon={FileText}
                  status={kpis.redes.conveniosPorVencer > 5 ? "warning" : "success"}
                />
                <KPICard
                  title="Tiempo Respuesta"
                  value={`${kpis.redes.tiempoPromedioRespuesta}h`}
                  subtitle="Promedio hospitales"
                  icon={Timer}
                  status="success"
                  target="≤4h"
                />
              </div>
            </TabsContent>

            {/* Pagos Tab */}
            <TabsContent value="pagos" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                  title="Tasa de Aprobación"
                  value={`${kpis.pagos.tasaAprobacion}%`}
                  subtitle="Facturas aprobadas"
                  icon={CheckCircle}
                  status="success"
                  trend={{ value: 2.5, isPositive: true }}
                />
                <KPICard
                  title="En Auditoría"
                  value={kpis.pagos.casosAuditoria}
                  subtitle={`${kpis.pagos.casosObservados} con observaciones`}
                  icon={FileText}
                  status="info"
                />
                <KPICard
                  title="Monto Pendiente"
                  value={formatCurrency(kpis.pagos.montoTotalPendiente)}
                  subtitle="Por aprobar"
                  icon={Wallet}
                  status="warning"
                />
                <KPICard
                  title="Aprobado este Mes"
                  value={formatCurrency(kpis.pagos.montoAprobadoMes)}
                  subtitle={`${kpis.pagos.remesasPendientes} remesas pendientes`}
                  icon={Receipt}
                  status="success"
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
