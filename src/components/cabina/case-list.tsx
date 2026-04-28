'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, FileText, Edit, Mail, Loader2, Send, Trash2 } from 'lucide-react';
import { Caso, CasoEstado } from '@/types/domain';
import Link from 'next/link';
import { useState } from 'react';
import { apiDeleteCase, apiUpsertCase } from '@/lib/static-api';

interface CaseListProps {
  casos: Caso[];
  onEdit?: (caso: Caso) => void;
  onRefresh?: () => void;
}

const statusConfig: Record<CasoEstado, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' }> = {
  PENDIENTE: { label: 'Pendiente', variant: 'warning' },
  NO_PROCEDENTE: { label: 'No Procedente', variant: 'destructive' },
  ASIGNADO_THONA: { label: 'Asignado Thona', variant: 'secondary' },
  REPORTADO: { label: 'Reportado', variant: 'info' },
  EN_PROCESO: { label: 'En Proceso', variant: 'warning' },
  DICTAMEN: { label: 'Dictamen', variant: 'secondary' },
  PARA_DICTAMEN: { label: 'Para Dictamen', variant: 'warning' },
  SOL_INFO_ADICIONAL: { label: 'Sol. Info', variant: 'destructive' },
  ENVIADO_HOSPITAL: { label: 'Enviado', variant: 'info' },
  COSTOS: { label: 'Costos', variant: 'secondary' },
  PRICING: { label: 'Pricing', variant: 'secondary' },
  FACTURADO: { label: 'Facturado', variant: 'success' },
  PAGOS: { label: 'Pagos', variant: 'success' },
  POR_AUDITAR: { label: 'Por Auditar', variant: 'warning' },
  REMESA: { label: 'Remesa', variant: 'info' },
  CERRADO: { label: 'Cerrado', variant: 'success' },
  RECHAZADO: { label: 'Rechazado', variant: 'destructive' },
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function CaseList({ casos, onEdit, onRefresh }: CaseListProps) {
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSendEmail = async (caso: Caso) => {
    if (!caso.hospitalEmail?.hospitalId) return;

    setSendingId(caso.id);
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
      setSendingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro de que desea eliminar este caso?')) {
      return;
    }

    setDeletingId(id);
    try {
      const ok = await apiDeleteCase(id);
      if (ok) {
        if (onRefresh) onRefresh();
      } else {
        alert('Error al eliminar el caso');
      }
    } catch (error) {
      console.error('Error deleting case:', error);
      alert('Error al eliminar el caso');
    } finally {
      setDeletingId(null);
    }
  };

  if (casos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No se encontraron casos con los filtros aplicados.
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-[100px]">ID</TableHead>
            <TableHead>Fecha Siniestro</TableHead>
            <TableHead>No. Autorización</TableHead>
            <TableHead>Beneficiario</TableHead>
            <TableHead>Hospital</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="w-[180px]">Opciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {casos.map((caso) => {
            const status = statusConfig[caso.estado] || statusConfig.REPORTADO;
            const aseguradoNombre = caso.asegurado 
              ? `${caso.asegurado.nombre} ${caso.asegurado.paterno}`.trim()
              : caso.solicitudes[0]?.asegurado?.nombre || '-';
            const hospitalName = caso.hospitalEmail?.hospitalNombre || caso.hospitalId || '-';
            const fechaSiniestro = caso.datosSiniestro?.fechaAccidente || caso.createdAt;
            const canSendEmail = caso.hospitalEmail?.hospitalId && !caso.hospitalEmail.emailEnviado;
            const hasDictamen = caso.dictamenId || caso.documentos?.some(doc => doc.tipo === 'DICTAMEN');

            return (
              <TableRow key={caso.id} className="hover:bg-gray-50">
                <TableCell className="font-mono text-sm">{caso.id}</TableCell>
                <TableCell className="text-sm">{formatDate(fechaSiniestro)}</TableCell>
                <TableCell className="font-mono text-sm">{caso.numeroAutorizacion || '-'}</TableCell>
                <TableCell className="font-medium">{aseguradoNombre}</TableCell>
                <TableCell className="text-sm truncate max-w-[150px]">{hospitalName}</TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {canSendEmail && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-8 w-8 p-0 text-indigo-600 border-indigo-200 bg-indigo-50 hover:bg-indigo-100"
                        onClick={() => handleSendEmail(caso)}
                        disabled={sendingId === caso.id}
                        title="Enviar notificación al hospital"
                      >
                        {sendingId === caso.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Send className="h-3 w-3" />
                        )}
                      </Button>
                    )}
                    <Link href={`/cases/${caso.id}`}>
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0" title="Ver detalle">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </Link>
                    {hasDictamen && (
                      <Link href={`/dictamen/${caso.dictamenId || 'new'}?casoId=${caso.id}`}>
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0" title="Dictamen">
                          <FileText className="h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => onEdit?.(caso)} title="Editar">
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 w-8 p-0 text-red-600 border-red-200 hover:bg-red-50" 
                      onClick={() => handleDelete(caso.id)}
                      disabled={deletingId === caso.id}
                      title="Eliminar"
                    >
                      {deletingId === caso.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
