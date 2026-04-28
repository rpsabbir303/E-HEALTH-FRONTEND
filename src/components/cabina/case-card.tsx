'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, FileText, Edit, Clock, MapPin, Building2, ShieldCheck, FileCheck, Mail, Loader2, Send, Trash2, Phone, Timer } from 'lucide-react';
import { Caso, CasoEstado } from '@/types/domain';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { CaseLifecycleTimer } from '@/components/ui/call-timer';
import { formatTime } from '@/hooks/use-timer';
import { apiDeleteCase, apiUpsertCase } from '@/lib/static-api';

interface CaseCardProps {
  caso: Caso;
  onEdit?: (caso: Caso) => void;
  onRefresh?: () => void;
}

const statusConfig: Record<CasoEstado, { label: string; color: string; bgColor: string }> = {
  PENDIENTE: { label: 'Pendiente', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  NO_PROCEDENTE: { label: 'No Procedente', color: 'text-red-700', bgColor: 'bg-red-100' },
  ASIGNADO_THONA: { label: 'Asignado Thona', color: 'text-purple-700', bgColor: 'bg-purple-100' },
  REPORTADO: { label: 'Reportado', color: 'text-blue-700', bgColor: 'bg-blue-100' },
  EN_PROCESO: { label: 'En Proceso', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  DICTAMEN: { label: 'Dictamen', color: 'text-purple-700', bgColor: 'bg-purple-100' },
  PARA_DICTAMEN: { label: 'Para Dictamen', color: 'text-orange-700', bgColor: 'bg-orange-100' },
  SOL_INFO_ADICIONAL: { label: 'Sol. Info', color: 'text-red-700', bgColor: 'bg-red-100' },
  ENVIADO_HOSPITAL: { label: 'Enviado', color: 'text-indigo-700', bgColor: 'bg-indigo-100' },
  COSTOS: { label: 'Costos', color: 'text-teal-700', bgColor: 'bg-teal-100' },
  PRICING: { label: 'Pricing', color: 'text-cyan-700', bgColor: 'bg-cyan-100' },
  FACTURADO: { label: 'Facturado', color: 'text-emerald-700', bgColor: 'bg-emerald-100' },
  PAGOS: { label: 'Pagos', color: 'text-lime-700', bgColor: 'bg-lime-100' },
  POR_AUDITAR: { label: 'Por Auditar', color: 'text-amber-700', bgColor: 'bg-amber-100' },
  REMESA: { label: 'Remesa', color: 'text-violet-700', bgColor: 'bg-violet-100' },
  CERRADO: { label: 'Cerrado', color: 'text-green-700', bgColor: 'bg-green-100' },
  RECHAZADO: { label: 'Rechazado', color: 'text-gray-700', bgColor: 'bg-gray-100' },
};

function getTimeElapsed(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}d`;
  if (diffHours > 0) return `${diffHours}h`;
  return `${diffMins}m`;
}

export function CaseCard({ caso, onEdit, onRefresh }: CaseCardProps) {
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const status = statusConfig[caso.estado] || statusConfig.REPORTADO;
  const aseguradoNombre = caso.asegurado 
    ? `${caso.asegurado.nombre} ${caso.asegurado.paterno} ${caso.asegurado.materno || ''}`.trim()
    : caso.solicitudes[0]?.asegurado?.nombre || 'Sin nombre';
  const entidad = caso.datosReporte?.entidadFederativa || 'N/A';
  const isVerified = caso.datosPoliza?.verificadoSICAS;
  const hospitalName = caso.hospitalEmail?.hospitalNombre || caso.hospitalId;
  const emailSent = caso.hospitalEmail?.emailEnviado;
  const hasDictamen = caso.dictamenId || caso.documentos?.some(doc => doc.tipo === 'DICTAMEN');

  const handleSendEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!confirm('¿Está seguro de que desea eliminar este caso? Esta acción no se puede deshacer.')) {
      return;
    }

    setIsDeleting(true);
    try {
      const ok = await apiDeleteCase(caso.id);
      if (ok) {
        if (onRefresh) onRefresh();
      } else {
        alert('Error al eliminar el caso');
      }
    } catch (error) {
      console.error('Error deleting case:', error);
      alert('Error al eliminar el caso');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow border-l-4" style={{ borderLeftColor: status.color.replace('text-', '').replace('-700', '') }}>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bgColor} ${status.color}`}>
              {status.label}
            </span>
            {isVerified && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                SICAS
              </span>
            )}
          </div>
          <CaseLifecycleTimer createdAt={caso.createdAt} variant="default" />
        </div>
        
        {/* Call Duration Badge (if available) */}
        {caso.tiempoLlamada && caso.tiempoLlamada > 0 && (
          <div className="mb-2 flex items-center gap-1.5 text-[10px] text-blue-600">
            <Phone className="h-3 w-3" />
            <span className="font-mono font-bold">{formatTime(caso.tiempoLlamada)}</span>
            <span className="text-gray-400">llamada</span>
          </div>
        )}

        {/* Case ID */}
        <h3 className="font-mono text-sm font-semibold text-gray-900 mb-1">
          {caso.id}
        </h3>
        {caso.numeroAutorizacion && (
          <p className="text-xs text-gray-500 mb-2">
            Aut: {caso.numeroAutorizacion}
          </p>
        )}

        {/* Patient Name */}
        <p className="font-medium text-gray-800 mb-2 truncate">
          {aseguradoNombre}
        </p>

        {/* Policy & Hospital */}
        <div className="space-y-1 mb-4">
          <p className="text-sm text-gray-600 flex items-center">
            <span className="font-mono">{caso.poliza}</span>
            {isVerified && (
              <span title="Póliza verificada en SICAS">
                <FileCheck className="h-3 w-3 ml-2 text-green-600" />
              </span>
            )}
          </p>
          {hospitalName && (
            <p className="text-sm text-gray-500 flex items-center">
              <Building2 className="h-3 w-3 mr-1" />
              {hospitalName}
            </p>
          )}
          <p className="text-sm text-gray-500 flex items-center">
            <MapPin className="h-3 w-3 mr-1" />
            {entidad}
          </p>
        </div>

        {/* Action: Send Hospital Email if not sent */}
        {caso.hospitalEmail?.hospitalId && !emailSent && (
          <Button 
            className="w-full mb-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8"
            onClick={handleSendEmail}
            disabled={isSendingEmail}
          >
            {isSendingEmail ? (
              <Loader2 className="h-3 w-3 mr-2 animate-spin" />
            ) : (
              <Send className="h-3 w-3 mr-2" />
            )}
            Enviar Notificación Hospital
          </Button>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <Link href={`/cases/${caso.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              <Eye className="h-3 w-3 mr-1" />
              Ver
            </Button>
          </Link>
          {hasDictamen && (
            <Link href={`/dictamen/${caso.dictamenId || 'new'}?casoId=${caso.id}`} className="flex-1">
              <Button variant="outline" size="sm" className="w-full">
                <FileText className="h-3 w-3 mr-1" />
                Dictamen
              </Button>
            </Link>
          )}
          <Button variant="outline" size="sm" onClick={() => onEdit?.(caso)}>
            <Edit className="h-3 w-3" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            {isDeleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
