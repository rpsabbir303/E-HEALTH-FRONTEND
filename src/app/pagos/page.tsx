'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  FileText,
  CheckCircle,
  AlertCircle,
  Eye,
  FileCheck,
  Receipt,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  FileSearch,
  ArrowRight,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { Caso, CasoDocument } from '@/types/domain';
import { cn } from '@/lib/utils';
import { DocumentViewer } from '@/components/pagos/document-viewer';
import { apiGetCases, apiUpsertCase } from '@/lib/static-api';

// Full document checklist for audit
const CLINICAL_DOCS = [
  { tipo: 'SICAS_VERIFICACION', label: 'Soporte de Póliza (SICAS)', icon: ShieldCheck },
  { tipo: 'IDENTIFICACION', label: 'Identificaciones Oficiales', icon: UserCheck },
  { tipo: 'AVISO_ACCIDENTE', label: 'Aviso de Accidente', icon: FileText },
  { tipo: 'INFORME_MEDICO', label: 'Informe Médico', icon: FileCheck },
  { tipo: 'DICTAMEN', label: 'Carta Dictamen Médico', icon: FileCheck },
  { tipo: 'NOTAS_MEDICAS', label: 'Notas Médicas', icon: FileText },
  { tipo: 'NOTA_ALTA', label: 'Nota de Alta', icon: FileText },
  { tipo: 'CARTA_ALTA', label: 'Carta de Alta', icon: FileText },
  { tipo: 'RECETAS', label: 'Recetas', icon: FileText },
  { tipo: 'IMAGENES', label: 'Imágenes / Estudios', icon: FileSearch },
  { tipo: 'INTERPRETACION_ESTUDIOS', label: 'Interpretación de Estudios', icon: FileSearch },
  { tipo: 'NOTAS_EVOLUCION', label: 'Notas de Evolución', icon: FileText },
  { tipo: 'INFORME_INTERCONSULTANTE', label: 'Informe del Interconsultante', icon: FileText },
];

const BILLING_DOCS = [
  { tipo: 'DESGLOSE_PRELIMINAR', label: 'Desglose Preliminar', icon: FileText },
  { tipo: 'DESGLOSE_FINAL', label: 'Desglose Final', icon: FileText },
  { tipo: 'DESGLOSE_GASTOS', label: 'Desglose de Gastos Médicos', icon: FileText },
  { tipo: 'COTIZACION', label: 'Cotización', icon: Receipt },
  { tipo: 'FACTURA_PDF', label: 'Factura PDF (CFDI)', icon: Receipt },
  { tipo: 'FACTURA_XML', label: 'Factura XML (Validada)', icon: CheckCircle, validated: true },
];

export default function PagosAuditPage() {
  const [casos, setCasos] = useState<Caso[]>([]);
  const [selectedCaso, setSelectedCaso] = useState<Caso | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<CasoDocument | null>(null);

  useEffect(() => {
    fetchCasos();
  }, []);

  const fetchCasos = async () => {
    setLoading(true);
    try {
      const data = await apiGetCases();
      // Filtrar casos en espera de auditoría o pagos
      setCasos(data.filter((c: Caso) => c.estado === 'POR_AUDITAR'));
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (casoId: string) => {
    setProcessing(true);
    try {
      const caso = casos.find(c => c.id === casoId);
      if (!caso) return;

      const updatedCase = {
        ...caso,
        estado: 'REMESA' as any,
        updatedAt: new Date().toISOString(),
        actividades: [
          ...(caso.actividades || []),
          {
            id: `ACT_AUDIT_${Date.now()}`,
            casoId: caso.id,
            tipo: 'ACTUALIZACION' as const,
            descripcion: 'Caso auditado y aprobado para remesa de pago',
            usuario: 'Auditor de Pagos',
            fecha: new Date().toISOString()
          }
        ]
      };

      await apiUpsertCase(updatedCase);

      setSelectedCaso(null);
      await fetchCasos();
    } catch (error) {
      console.error('Error approving case:', error);
    } finally {
      setProcessing(false);
    }
  };

  const getDocByTipo = (docs: CasoDocument[] | undefined, tipo: string) => {
    return docs?.find(d => d.tipo === tipo);
  };

  // Required docs for approval (minimum to authorize payment)
  const REQUIRED_FOR_APPROVAL = [
    'SICAS_VERIFICACION', 'IDENTIFICACION', 'DICTAMEN',
    'DESGLOSE_GASTOS', 'FACTURA_PDF', 'FACTURA_XML'
  ];

  const canApprove = (caso: Caso | null): boolean => {
    if (!caso?.documentos) return false;
    return REQUIRED_FOR_APPROVAL.every(tipo =>
      caso.documentos?.some(doc => doc.tipo === tipo)
    );
  };

  const getMissingDocs = (caso: Caso | null): string[] => {
    if (!caso?.documentos) return ['Todos los documentos'];
    const allDocs = [...CLINICAL_DOCS, ...BILLING_DOCS];
    return REQUIRED_FOR_APPROVAL
      .filter(tipo => !caso.documentos?.some(doc => doc.tipo === tipo))
      .map(tipo => allDocs.find(d => d.tipo === tipo)?.label || tipo);
  };

  return (
    <Layout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Auditoría de Pagos</h1>
            <p className="text-gray-600">Revisión y validación de facturación hospitalaria para dispersión.</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Lista de Casos */}
            <div className="lg:col-span-4 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    Casos Por Auditar
                    <Badge variant="secondary">{casos.length}</Badge>
                  </CardTitle>
                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      className="w-full pl-9 pr-4 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Buscar por ID o Póliza..."
                    />
                  </div>
                </CardHeader>
                <CardContent className="px-0">
                  <div className="divide-y overflow-y-auto max-h-[600px]">
                    {casos.length === 0 && !loading && (
                      <div className="p-8 text-center text-gray-500 text-sm">
                        No hay casos pendientes de auditoría.
                      </div>
                    )}
                    {casos.map((caso) => {
                      const monto = (caso.datosSeguimiento as any)?.montoReclamado;
                      const isHighValue = monto && monto >= 10000;
                      return (
                        <button
                          key={caso.id}
                          onClick={() => setSelectedCaso(caso)}
                          className={cn(
                            "w-full text-left p-4 hover:bg-gray-50 transition-colors group",
                            selectedCaso?.id === caso.id && "bg-blue-50 border-l-4 border-l-blue-600",
                            isHighValue && selectedCaso?.id !== caso.id && "border-l-4 border-l-amber-400"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1.5 min-w-0 flex-1">
                              {/* TH folio + siniestro */}
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-black text-sm text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                                  {caso.numeroAutorizacion || caso.id}
                                </span>
                                {caso.numeroSiniestro && (
                                  <span className="text-[10px] text-gray-400 font-mono">
                                    {caso.numeroSiniestro}
                                  </span>
                                )}
                              </div>
                              {/* Asegurado */}
                              <p className="text-xs font-medium text-gray-800 truncate">
                                {caso.asegurado?.nombre} {caso.asegurado?.paterno} {caso.asegurado?.materno}
                              </p>
                              {/* Hospital */}
                              <p className="text-[10px] text-gray-500 truncate">
                                {caso.hospitalEmail?.hospitalNombre || 'Hospital N/A'}
                              </p>
                              {/* Tipo atención + fecha */}
                              <div className="flex items-center gap-2 flex-wrap">
                                {caso.datosSeguimiento?.tipoAtencion && (
                                  <Badge variant="outline" className="text-[9px] py-0 px-1">
                                    {caso.datosSeguimiento.tipoAtencion.replace(/_/g, ' ')}
                                  </Badge>
                                )}
                                <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                                  <Calendar className="h-2.5 w-2.5" />
                                  {caso.datosSiniestro?.fechaAccidente
                                    ? new Date(caso.datosSiniestro.fechaAccidente).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
                                    : new Date(caso.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </span>
                              </div>
                              {/* High value warning */}
                              {isHighValue && (
                                <div className="flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 mt-1">
                                  <DollarSign className="h-2.5 w-2.5" />
                                  <span className="font-bold">${monto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                                  <span className="text-amber-600">— Monto elevado</span>
                                </div>
                              )}
                              {monto && !isHighValue && (
                                <span className="text-[10px] text-gray-400">
                                  ${monto.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                </span>
                              )}
                            </div>
                            <ArrowRight className={cn(
                              "h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity mt-1 shrink-0",
                              selectedCaso?.id === caso.id && "opacity-100 text-blue-600"
                            )} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Panel de Auditoría */}
            <div className="lg:col-span-8">
              {selectedCaso ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  {/* Resumen del Caso Seleccionado */}
                  <Card className="border-t-4 border-t-blue-600">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-xl">Expediente de Pago: {selectedCaso.id}</CardTitle>
                        <CardDescription>Póliza: {selectedCaso.poliza} • {selectedCaso.hospitalEmail?.hospitalNombre}</CardDescription>
                      </div>
                      <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                        PENDIENTE AUDITORÍA
                      </Badge>
                    </CardHeader>
                  </Card>

                  {/* Checklist de Auditoría */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Columna Soporte Clínico y Legal */}
                    <Card>
                      <CardHeader className="pb-3 border-b">
                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                          <FileSearch className="h-4 w-4 text-purple-600" />
                          Soporte Clínico y Legal
                          <Badge variant="outline" className="text-[9px] ml-auto">
                            {CLINICAL_DOCS.filter(d => getDocByTipo(selectedCaso.documentos, d.tipo)).length}/{CLINICAL_DOCS.length}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-4 space-y-2">
                        {CLINICAL_DOCS.map((item) => (
                          <AuditItem
                            key={item.tipo}
                            label={item.label}
                            doc={getDocByTipo(selectedCaso.documentos, item.tipo)}
                            icon={item.icon}
                            onView={(doc) => setViewingDoc(doc)}
                          />
                        ))}
                      </CardContent>
                    </Card>

                    {/* Columna Facturación y Gastos */}
                    <Card>
                      <CardHeader className="pb-3 border-b">
                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                          <Receipt className="h-4 w-4 text-blue-600" />
                          Facturación y Gastos
                          <Badge variant="outline" className="text-[9px] ml-auto">
                            {BILLING_DOCS.filter(d => getDocByTipo(selectedCaso.documentos, d.tipo)).length}/{BILLING_DOCS.length}
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-4 space-y-2">
                        {BILLING_DOCS.map((item) => (
                          <AuditItem
                            key={item.tipo}
                            label={item.label}
                            doc={getDocByTipo(selectedCaso.documentos, item.tipo)}
                            icon={item.icon}
                            validated={item.validated}
                            onView={(doc) => setViewingDoc(doc)}
                          />
                        ))}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Comparativa Visual Simulada */}
                  <Card>
                    <CardHeader className="bg-gray-50 border-b">
                      <CardTitle className="text-sm">Análisis de Coincidencia (Matching)</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium">Matching de Importes</span>
                          </div>
                          <span className="text-xs font-bold text-green-700">100% OK ($15,420.00 vs $15,420.00)</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium">Validación de Diagnóstico (Dictamen vs Factura)</span>
                          </div>
                          <span className="text-xs font-bold text-green-700">COINCIDE (Esguince de Tobillo)</span>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs text-blue-800 italic">
                          ℹ️ Inteligencia de Pago: El hospital envió los documentos vía portal. El sistema validó el XML automáticamente contra el SAT.
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Acciones Finales */}
                  <div className="flex flex-col gap-3 pt-4">
                    {!canApprove(selectedCaso) && (
                      <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                        <div className="text-xs">
                          <p className="font-bold mb-1">Documentos faltantes para aprobar:</p>
                          <ul className="list-disc list-inside space-y-0.5">
                            {getMissingDocs(selectedCaso).map((doc, i) => (
                              <li key={i}>{doc}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setSelectedCaso(null)}>Cancelar</Button>
                      <Button variant="destructive" className="bg-red-50 hover:bg-red-100 text-red-600 border-red-200">
                        <AlertCircle className="mr-2 h-4 w-4" />
                        Rechazar / Solicitar Corrección
                      </Button>
                      <Button 
                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500"
                        onClick={() => handleApprove(selectedCaso.id)}
                        disabled={processing || !canApprove(selectedCaso)}
                        title={!canApprove(selectedCaso) ? 'Complete todos los documentos requeridos' : ''}
                      >
                        {processing ? <Loader2 className="animate-spin h-4 w-4" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                        Aprobar para Remesa de Pago
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-8 bg-gray-50 rounded-xl border-2 border-dashed">
                  <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FileSearch className="h-10 w-10 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Seleccione un expediente</h3>
                  <p className="text-gray-500 max-w-xs mx-auto">
                    Elija un caso de la lista de la izquierda para comenzar el proceso de auditoría y revisión de facturación.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Document Viewer Modal */}
      <DocumentViewer 
        open={!!viewingDoc}
        onClose={() => setViewingDoc(null)}
        document={viewingDoc}
        caso={selectedCaso || undefined}
      />
    </Layout>
  );
}

function AuditItem({ label, doc, icon: Icon, validated, onView }: { label: string, doc: CasoDocument | undefined, icon: any, validated?: boolean, onView?: (doc: CasoDocument) => void }) {
  return (
    <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md transition-colors group">
      <div className="flex items-center gap-3">
        <div className={cn(
          "h-8 w-8 rounded flex items-center justify-center",
          doc ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"
        )}>
          <Icon className="h-4 w-4" />
        </div>
        <span className={cn("text-sm", doc ? "font-medium text-gray-900" : "text-gray-400")}>{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {validated && doc && (
          <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-[10px]">SAT OK</Badge>
        )}
        {doc ? (
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-8 w-8 text-blue-600 opacity-0 group-hover:opacity-100"
            onClick={() => onView?.(doc)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        ) : (
          <Badge variant="outline" className="text-[10px] text-gray-400 border-gray-200">FALTANTE</Badge>
        )}
      </div>
    </div>
  );
}

function Loader2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
