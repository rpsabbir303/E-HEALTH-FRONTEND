'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivityTimeline } from '@/components/caso/activity-timeline';
import { DocumentsPanel } from '@/components/caso/documents-panel';
import { NotesSection } from '@/components/caso/notes-section';
import { CaseInfoCard } from '@/components/caso/case-info-card';
import { CommunicationsPanel } from '@/components/caso/communications-panel';
import { Caso, CasoActivity, CasoNota, CasoDocument } from '@/types/domain';
import { 
  FileText, 
  DollarSign, 
  CreditCard, 
  ArrowLeft,
  Clock,
  MessageSquare,
  Folder,
  Activity,
  Mail,
  CheckCircle,
  Receipt,
  FileSearch,
  ShieldCheck,
  UserCheck,
  Phone,
  Timer
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CaseLifecycleTimer } from '@/components/ui/call-timer';
import { formatTime } from '@/hooks/use-timer';
import { apiGenerateDictamen, apiGetCaseById, apiUpsertCase } from '@/lib/static-api';

interface CasePageProps {
  params: { id: string };
}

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

export default function CasePage({ params }: CasePageProps) {
  const [caso, setCaso] = useState<Caso | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingDictamen, setGeneratingDictamen] = useState(false);
  const [creatingDictamen, setCreatingDictamen] = useState(false);

  useEffect(() => {
    fetchCase();
  }, [params.id]);

  const fetchCase = async () => {
    try {
      const found = await apiGetCaseById(params.id);
      setCaso(found);
    } catch (error) {
      console.error('Error fetching case:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateDictamen = async () => {
    if (!caso) return;
    
    setGeneratingDictamen(true);
    try {
      // Collect comprehensive case information for draft generation
      const caseData = {
        casoId: params.id,
        // Patient information
        paciente: caso.asegurado ? {
          nombre: `${caso.asegurado.nombre} ${caso.asegurado.paterno} ${caso.asegurado.materno || ''}`.trim(),
          edad: caso.asegurado.edadAnios,
          sexo: caso.asegurado.sexo,
          fechaNacimiento: caso.asegurado.fechaNacimiento
        } : null,
        // Policy information
        poliza: caso.poliza,
        // Accident information
        siniestro: caso.datosSiniestro ? {
          fecha: caso.datosSiniestro.fechaAccidente,
          hora: caso.datosSiniestro.horaAccidente,
          descripcion: caso.datosSiniestro.descripcion,
          tipoLesion: caso.datosSiniestro.tipoLesion
        } : null,
        // Clinical follow-up
        seguimiento: caso.datosSeguimiento ? {
          tipoAtencion: caso.datosSeguimiento.tipoAtencion,
          medicoTratante: caso.datosSeguimiento.medicoTratante,
          habitacion: caso.datosSeguimiento.habitacion,
          cie10Codes: caso.datosSeguimiento.cie10Codes || [],
          cptCodes: caso.datosSeguimiento.cptCodes || []
        } : null,
        // Documents available
        documentos: caso.documentos?.map(doc => ({
          tipo: doc.tipo,
          nombre: doc.nombre,
          fechaSubida: doc.fechaSubida
        })) || [],
        // Notes
        notas: caso.notas?.map(n => n.contenido) || [],
        // Hospital information
        hospital: caso.hospitalEmail?.hospitalNombre || null
      };

      const dictamen = await apiGenerateDictamen({ casoId: params.id });

      if (dictamen?.id && caso) {
        await apiUpsertCase({
          ...caso,
          estado: 'DICTAMEN',
          dictamenId: dictamen.id,
          actividades: [
            ...(caso.actividades || []),
            {
              id: `ACT_IA_DICT_${Date.now()}`,
              casoId: caso.id,
              tipo: 'DICTAMEN',
              descripcion: 'Borrador de dictamen médico generado para revisión.',
              usuario: 'EHealth System',
              fecha: new Date().toISOString()
            }
          ],
          updatedAt: new Date().toISOString(),
        });
        window.location.href = `/dictamen/${dictamen.id}?casoId=${params.id}`;
      }
    } catch (error) {
      console.error('Error generating dictamen:', error);
    } finally {
      setGeneratingDictamen(false);
    }
  };

  const createDictamenDraft = async () => {
    if (!caso) return;
    
    setCreatingDictamen(true);
    try {
      // Collect comprehensive case information for draft generation
      const caseData = {
        casoId: params.id,
        // Patient information
        paciente: caso.asegurado ? {
          nombre: `${caso.asegurado.nombre} ${caso.asegurado.paterno} ${caso.asegurado.materno || ''}`.trim(),
          edad: caso.asegurado.edadAnios,
          sexo: caso.asegurado.sexo,
          fechaNacimiento: caso.asegurado.fechaNacimiento
        } : null,
        // Policy information
        poliza: caso.poliza,
        // Accident information
        siniestro: caso.datosSiniestro ? {
          fecha: caso.datosSiniestro.fechaAccidente,
          hora: caso.datosSiniestro.horaAccidente,
          descripcion: caso.datosSiniestro.descripcion,
          tipoLesion: caso.datosSiniestro.tipoLesion
        } : null,
        // Clinical follow-up
        seguimiento: caso.datosSeguimiento ? {
          tipoAtencion: caso.datosSeguimiento.tipoAtencion,
          medicoTratante: caso.datosSeguimiento.medicoTratante,
          habitacion: caso.datosSeguimiento.habitacion,
          cie10Codes: caso.datosSeguimiento.cie10Codes || [],
          cptCodes: caso.datosSeguimiento.cptCodes || []
        } : null,
        // Documents available
        documentos: caso.documentos?.map(doc => ({
          tipo: doc.tipo,
          nombre: doc.nombre,
          fechaSubida: doc.fechaSubida
        })) || [],
        // Notes
        notas: caso.notas?.map(n => n.contenido) || [],
        // Hospital information
        hospital: caso.hospitalEmail?.hospitalNombre || null
      };

      const dictamen = await apiGenerateDictamen({ casoId: params.id });
      
      if (dictamen?.id) {
        await apiUpsertCase({
          ...caso,
          estado: 'DICTAMEN',
          dictamenId: dictamen.id,
          actividades: [
            ...(caso.actividades || []),
            {
              id: `ACT_CREATE_DICT_${Date.now()}`,
              casoId: caso.id,
              tipo: 'DICTAMEN',
              descripcion: 'Borrador de dictamen creado.',
              usuario: 'Usuario Demo',
              fecha: new Date().toISOString()
            }
          ],
          updatedAt: new Date().toISOString(),
        });
        window.location.href = `/dictamen/${dictamen.id}?casoId=${params.id}`;
      }
    } catch (error) {
      console.error('Error creating dictamen draft:', error);
      alert('Error al crear el borrador de dictamen. Por favor intenta de nuevo.');
    } finally {
      setCreatingDictamen(false);
    }
  };

  const handleAddNote = (contenido: string) => {
    if (!caso) return;
    const newNote: CasoNota = {
      id: `NOTA_${Date.now()}`,
      casoId: caso.id,
      contenido,
      usuario: 'Usuario Demo',
      fecha: new Date().toISOString(),
    };
    setCaso({
      ...caso,
      notas: [...(caso.notas || []), newNote],
    });
  };

  const handlePreviewDocument = (doc: CasoDocument) => {
    if (doc.url) {
      window.open(doc.url, '_blank');
    } else {
      alert(`Vista previa no disponible para: ${doc.nombre}`);
    }
  };

  const handleDownloadDocument = (doc: CasoDocument) => {
    if (doc.url) {
      // Create a link and trigger download
      const a = document.createElement('a');
      a.href = doc.url;
      a.download = doc.nombre;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      alert(`Descarga no disponible para: ${doc.nombre}`);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!caso) {
    return (
      <Layout>
        <div className="p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Caso no encontrado</h1>
            <Link href="/cases">
              <Button>Volver a SICAS</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  // Get data with fallbacks
  const activities = caso.actividades || [];
  const notes = caso.notas || [];
  const documents = caso.documentos || [];
  const hasInformeMedico = documents.some(d => d.tipo === 'INFORME_MEDICO');
  const hasAvisoAccidente = documents.some(d => d.tipo === 'AVISO_ACCIDENTE');
  const canGenerateDictamen = !caso.dictamenId;

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex justify-between items-start">
              <div>
                <Link 
                  href="/cases" 
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Volver a SICAS
                </Link>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  {caso.numeroAutorizacion || `Caso ${caso.id}`}
                  <Badge className={cn("text-sm", getEstadoColor(caso.estado))}>
                    {caso.estado.replace(/_/g, ' ')}
                  </Badge>
                  <CaseLifecycleTimer
                    createdAt={caso.createdAt}
                    closedAt={caso.closedAt}
                    variant="default"
                  />
                </h1>
                <div className="flex items-center gap-4 mt-1 text-gray-500">
                  <span>Póliza: {caso.poliza}</span>
                  <span>•</span>
                  <span>Creado: {new Date(caso.createdAt).toLocaleDateString('es-MX')}</span>
                  {caso.tiempoLlamada && caso.tiempoLlamada > 0 && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-blue-600">
                        <Phone className="h-3.5 w-3.5" />
                        <span className="font-mono font-bold">{formatTime(caso.tiempoLlamada)}</span>
                        <span className="text-gray-400 text-xs">llamada</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Tabs for Timeline, Notes, Email */}
              <Card>
                <Tabs defaultValue="timeline" className="w-full">
                  <CardHeader className="pb-0">
                    <TabsList className="w-full justify-start">
                      <TabsTrigger value="timeline" className="flex items-center gap-1">
                        <Activity className="h-4 w-4" />
                        Actividad
                      </TabsTrigger>
                      <TabsTrigger value="notes" className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        Notas ({notes.length})
                      </TabsTrigger>
                      <TabsTrigger value="comunicacion" className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        Comunicación
                      </TabsTrigger>
                      {(['PAGOS', 'POR_AUDITAR', 'REMESA', 'CERRADO'].includes(caso.estado)) && (
                        <TabsTrigger value="billing" className="flex items-center gap-1">
                          <Receipt className="h-4 w-4" />
                          Facturación
                        </TabsTrigger>
                      )}
                    </TabsList>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <TabsContent value="timeline" className="mt-0">
                      <ActivityTimeline activities={activities} />
                    </TabsContent>
                    <TabsContent value="notes" className="mt-0">
                      <NotesSection 
                        notes={notes} 
                        onAddNote={handleAddNote}
                      />
                    </TabsContent>
                    <TabsContent value="comunicacion" className="mt-0">
                      <CommunicationsPanel 
                        casoId={caso.id}
                        hospitalEmail={caso.hospitalEmail}
                        aseguradoEmail={caso.asegurado?.email}
                        actividades={activities}
                      />
                    </TabsContent>
                    <TabsContent value="billing" className="mt-0">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Card className="border shadow-none">
                            <CardHeader className="py-3 bg-gray-50/50 border-b">
                              <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <Receipt className="h-4 w-4 text-blue-600" />
                                Documentos Fiscales
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4 space-y-2">
                              {documents.filter(d => ['FACTURA_PDF', 'FACTURA_XML', 'DESGLOSE_GASTOS'].includes(d.tipo)).length > 0 ? (
                                documents.filter(d => ['FACTURA_PDF', 'FACTURA_XML', 'DESGLOSE_GASTOS'].includes(d.tipo)).map(doc => (
                                  <div key={doc.id} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded border">
                                    <span className="font-medium">{doc.nombre}</span>
                                    <Button size="sm" variant="ghost" className="h-7 text-blue-600" onClick={() => handleDownloadDocument(doc)}>Descargar</Button>
                                  </div>
                                ))
                              ) : (
                                <p className="text-xs text-gray-400 italic">No hay documentos de facturación cargados aún.</p>
                              )}
                            </CardContent>
                          </Card>
                          <Card className="border shadow-none">
                            <CardHeader className="py-3 bg-gray-50/50 border-b">
                              <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-green-600" />
                                Estatus de Auditoría
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-500">Validación SAT:</span>
                                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">EXITOSA</Badge>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-500">Cruce con Dictamen:</span>
                                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">COINCIDE</Badge>
                                </div>
                                <div className="pt-2 border-t mt-2">
                                  <p className="text-[10px] text-gray-400 italic text-center">Auditoría inteligente impulsada por IA de EHealth</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </TabsContent>
                  </CardContent>
                </Tabs>
              </Card>

              {/* Documents */}
              <Card>
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Folder className="h-5 w-5 text-gray-500" />
                    Expediente Digital
                  </CardTitle>
                  <div className="flex gap-2 items-center">
                    <Badge variant="outline" className="text-[10px]">
                      {documents.length} archivos
                    </Badge>
                    {canGenerateDictamen ? (
                      <Button
                        onClick={generateDictamen}
                        disabled={generatingDictamen}
                        size="sm"
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        {generatingDictamen ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                            Generando...
                          </>
                        ) : (
                          <>
                            <FileText className="h-3.5 w-3.5 mr-1.5" />
                            Generar Borrador de Dictamen
                          </>
                        )}
                      </Button>
                    ) : caso.dictamenId && (
                      <Link
                        href={`/dictamen/${caso.dictamenId}?casoId=${caso.id}`}
                        className={cn(buttonVariants({ size: 'sm' }), "bg-indigo-600 hover:bg-indigo-700 text-white")}
                      >
                        <FileText className="h-3.5 w-3.5 mr-1.5" />
                        Ver Dictamen
                      </Link>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {documents.length > 0 ? (
                    <div className="space-y-6">
                      {/* Área Médica / Hospital Documents */}
                      {(() => {
                        const billingTypes = ['FACTURA_PDF', 'FACTURA_XML', 'DESGLOSE_GASTOS'];
                        const clinicos = documents.filter(d => !billingTypes.includes(d.tipo));
                        const facturacion = documents.filter(d => billingTypes.includes(d.tipo));
                        return (
                          <>
                            {clinicos.length > 0 && (
                              <div>
                                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                  <FileSearch className="h-3 w-3" />
                                  Área Médica / Hospital
                                </h4>
                                <DocumentsPanel
                                  documents={clinicos}
                                  onPreview={handlePreviewDocument}
                                  onDownload={handleDownloadDocument}
                                />
                              </div>
                            )}
                            {facturacion.length > 0 && (
                              <div>
                                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Facturación</h4>
                                <DocumentsPanel
                                  documents={facturacion}
                                  onPreview={handlePreviewDocument}
                                  onDownload={handleDownloadDocument}
                                />
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic text-center py-4">No hay documentos en el expediente</p>
                  )}
                </CardContent>
              </Card>

            </div>

            {/* Sidebar - Case Info */}
            <div>
              <CaseInfoCard caso={caso} onRefresh={fetchCase} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
