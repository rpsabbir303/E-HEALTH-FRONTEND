'use client';

import { Caso } from '@/types/domain';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  User,
  FileText,
  Building2,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Shield,
  AlertTriangle,
  Send,
  Loader2,
  ExternalLink,
  Copy,
  Check,
  Globe,
  History,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { apiUpsertCase } from '@/lib/static-api';

interface CaseInfoCardProps {
  caso: Caso;
  className?: string;
  onRefresh?: () => void;
}

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getEstadoColor = (estado: string) => {
  switch (estado) {
    case 'REPORTADO':
      return 'bg-blue-100 text-blue-700';
    case 'EN_PROCESO':
      return 'bg-yellow-100 text-yellow-700';
    case 'DICTAMEN':
    case 'PARA_DICTAMEN':
      return 'bg-orange-100 text-orange-700';
    case 'PAGOS':
      return 'bg-blue-100 text-blue-700';
    case 'POR_AUDITAR':
      return 'bg-indigo-100 text-indigo-700';
    case 'REMESA':
      return 'bg-green-100 text-green-700';
    case 'ENVIADO_HOSPITAL':
      return 'bg-purple-100 text-purple-700';
    case 'CERRADO':
      return 'bg-green-100 text-green-700';
    case 'RECHAZADO':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

export function CaseInfoCard({ caso, className, onRefresh }: CaseInfoCardProps) {
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [copiedDoctor, setCopiedDoctor] = useState(false);

  const doctorLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/portal/${caso.doctorToken || 'DOC_TOKEN'}`;

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedDoctor(true);
    setTimeout(() => setCopiedDoctor(false), 2000);
  };

  const handleSendEmail = async () => {
    if (!caso.hospitalEmail?.hospitalId) return;

    setIsSendingEmail(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const updatedCase = {
        ...caso,
        hospitalEmail: {
          ...caso.hospitalEmail,
          emailEnviado: true,
          emailFechaEnvio: new Date().toISOString(),
        },
        estado: 'ENVIADO_HOSPITAL' as const,
      };
      
      await apiUpsertCase(updatedCase);
      
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Error sending email:', error);
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Case Status */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-500">Estado</CardTitle>
            <Badge className={cn("text-xs", getEstadoColor(caso.estado))}>
              {caso.estado.replace(/_/g, ' ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-xs text-gray-500 space-y-1">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Creado: {formatDate(caso.createdAt)}
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Actualizado: {formatDate(caso.updatedAt)}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Portal Link Section */}
      <Card className="border-blue-100 bg-blue-50/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
            <Globe className="h-4 w-4 text-blue-600" />
            Portal Médico
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase">Médico / Hospital (Informe/Alta)</span>
            </div>
            <div className="flex gap-2 items-center">
              <div className="flex-1 bg-white border border-blue-100 rounded px-2 py-1.5 text-[10px] font-mono text-blue-700 overflow-x-auto whitespace-nowrap">
                {doctorLink}
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-blue-600 shrink-0"
                onClick={() => copyToClipboard(doctorLink)}
              >
                {copiedDoctor ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </Button>
              <Link href={`/portal/${caso.doctorToken || 'DOC_TOKEN'}`} target="_blank">
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-blue-600 shrink-0">
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hospital Info & Notification Action */}
      {caso.hospitalEmail && (
        <Card className={cn(!caso.hospitalEmail.emailEnviado && "border-indigo-200 bg-indigo-50/30")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
              <Building2 className="h-4 w-4" />
              Hospital
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              {caso.hospitalEmail.hospitalId ? (
                <Link
                  href={`/redes?hospitalId=${caso.hospitalEmail.hospitalId}`}
                  className="font-medium text-gray-900 hover:text-indigo-600 hover:underline transition-colors"
                >
                  {caso.hospitalEmail.hospitalNombre}
                </Link>
              ) : (
                <p className="font-medium text-gray-900">{caso.hospitalEmail.hospitalNombre}</p>
              )}
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                <Mail className="h-3 w-3" />
                {caso.hospitalEmail.hospitalEmail}
              </div>
            </div>

            {caso.hospitalEmail.emailEnviado ? (
              <Badge variant="secondary" className="text-[10px] bg-green-100 text-green-700 w-full justify-center py-1">
                Email Enviado: {formatDate(caso.hospitalEmail.emailFechaEnvio)}
              </Badge>
            ) : (
              <Button 
                size="sm" 
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8"
                onClick={handleSendEmail}
                disabled={isSendingEmail}
              >
                {isSendingEmail ? (
                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                ) : (
                  <Send className="h-3 w-3 mr-2" />
                )}
                Enviar Notificación
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Asegurado Info */}
      {caso.asegurado && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
              <User className="h-4 w-4" />
              Asegurado
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="font-medium text-gray-900">
              {caso.asegurado.nombre} {caso.asegurado.paterno} {caso.asegurado.materno}
            </p>
            {caso.asegurado.telefono && (
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                <Phone className="h-3 w-3" />
                {caso.asegurado.telefono}
              </div>
            )}
            {caso.asegurado.email && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Mail className="h-3 w-3" />
                {caso.asegurado.email}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Póliza Info */}
      {caso.datosPoliza && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
              <Shield className="h-4 w-4" />
              Póliza
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="font-medium text-gray-900">{caso.datosPoliza.poliza}</p>
            <p className="text-sm text-gray-600">{caso.datosPoliza.contratante}</p>
            <div className="flex gap-2 mt-2">
              <Badge variant="outline" className="text-xs">
                {caso.datosPoliza.tipoPoliza?.replace(/_/g, ' ')}
              </Badge>
              {caso.datosPoliza.verificadoSICAS && (
                <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                  SICAS Verificado
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Siniestro Info */}
      {caso.datosSiniestro && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" />
              Siniestro
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-xs text-gray-500 space-y-1">
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(caso.datosSiniestro.fechaAccidente)} {caso.datosSiniestro.horaAccidente}
              </div>
              <Badge variant="outline" className="text-xs">
                {caso.datosSiniestro.tipoLesion?.replace(/_/g, ' ')}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mt-2 line-clamp-3">
              {caso.datosSiniestro.descripcion}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Reporte Info */}
      {caso.datosReporte && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
              <FileText className="h-4 w-4" />
              Reporte
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="font-medium text-gray-900">{caso.datosReporte.reportadoPor}</p>
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
              <MapPin className="h-3 w-3" />
              {caso.datosReporte.municipio}, {caso.datosReporte.entidadFederativa}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Phone className="h-3 w-3" />
              {caso.datosReporte.telefonoContacto}
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Audit Trail */}
      {caso.actividades && caso.actividades.length > 0 && (() => {
        // Extract unique users who touched the case, most recent first
        const userMap = new Map<string, { usuario: string; ultima: string; acciones: number }>();
        caso.actividades.forEach(act => {
          const existing = userMap.get(act.usuario);
          if (!existing || new Date(act.fecha) > new Date(existing.ultima)) {
            userMap.set(act.usuario, {
              usuario: act.usuario,
              ultima: act.fecha,
              acciones: (existing?.acciones || 0) + 1,
            });
          } else {
            existing.acciones += 1;
          }
        });
        const users = Array.from(userMap.values()).sort((a, b) =>
          new Date(b.ultima).getTime() - new Date(a.ultima).getTime()
        );
        return (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-1">
                <History className="h-4 w-4" />
                Usuarios que tocaron el caso
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {users.map((u) => (
                  <div key={u.usuario} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <User className="h-3 w-3 text-indigo-600" />
                      </div>
                      <span className="font-medium text-gray-800 truncate">{u.usuario}</span>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="text-[10px] text-gray-400">{formatDate(u.ultima)}</p>
                      <p className="text-[9px] text-gray-300">{u.acciones} acción{u.acciones > 1 ? 'es' : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })()}
    </div>
  );
}
