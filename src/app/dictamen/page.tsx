'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Activity,
  Search,
  FileText,
  User,
  Hospital,
  Clock,
  ChevronRight,
  Filter,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Lock,
} from 'lucide-react';
import { Caso } from '@/types/domain';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { apiGenerateDictamen, apiGetCases, apiGetDictamenById, apiUpsertCase } from '@/lib/static-api';

export default function DictamenDashboard() {
  const [casosPendientes, setCasosPendientes] = useState<Caso[]>([]);
  const [casosCompletados, setCasosCompletados] = useState<Caso[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(true);
  const [dictamenMeta, setDictamenMeta] = useState<Record<string, { editingBy?: string; editingSince?: string; createdAt?: string }>>({});

  useEffect(() => {
    fetchCases();
    
    // Refresh when page becomes visible (handles back navigation)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchCases();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await apiGetCases();
      
      // Separate pending and completed cases
      const pendientes: Caso[] = [];
      const completados: Caso[] = [];
      
      data.forEach((c: Caso) => {
        // Cases in dictamen workflow states or with draft dictamen not approved
        if (c.estado === 'PARA_DICTAMEN' || c.estado === 'DICTAMEN' || c.estado === 'SOL_INFO_ADICIONAL') {
          pendientes.push(c);
        } else if (c.dictamenId && !['PAGOS', 'CERRADO', 'REMESA', 'POR_AUDITAR', 'FACTURADO'].includes(c.estado)) {
          pendientes.push(c);
        } else if (c.dictamenId && ['PAGOS', 'CERRADO', 'REMESA', 'POR_AUDITAR', 'FACTURADO'].includes(c.estado)) {
          // Cases with approved dictamen
          completados.push(c);
        }
      });
      
      setCasosPendientes(pendientes);
      setCasosCompletados(completados);

      // Fetch dictamen metadata for cases with dictamenId
      const allWithDictamen = [...pendientes, ...completados].filter(c => c.dictamenId);
      const metaMap: Record<string, { editingBy?: string; editingSince?: string; createdAt?: string }> = {};
      await Promise.all(
        allWithDictamen.map(async (c) => {
          try {
            const d = await apiGetDictamenById(c.dictamenId!);
            if (d) {
              metaMap[c.dictamenId!] = {
                createdAt: d.enviadoAt || d.id,
              };
            }
          } catch {}
        })
      );
      setDictamenMeta(metaMap);
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDictamen = async (caso: Caso) => {
    setProcessingId(caso.id);
    try {
      const caseData = {
        casoId: caso.id,
        paciente: caso.asegurado ? {
          nombre: `${caso.asegurado.nombre} ${caso.asegurado.paterno} ${caso.asegurado.materno || ''}`.trim(),
          edad: caso.asegurado.edadAnios,
          sexo: caso.asegurado.sexo,
        } : null,
        poliza: caso.poliza,
        siniestro: caso.datosSiniestro ? {
          fecha: caso.datosSiniestro.fechaAccidente,
          hora: caso.datosSiniestro.horaAccidente,
          descripcion: caso.datosSiniestro.descripcion,
          tipoLesion: caso.datosSiniestro.tipoLesion,
        } : null,
        seguimiento: caso.datosSeguimiento ? {
          tipoAtencion: caso.datosSeguimiento.tipoAtencion,
          medicoTratante: caso.datosSeguimiento.medicoTratante,
          habitacion: caso.datosSeguimiento.habitacion,
          cie10Codes: caso.datosSeguimiento.cie10Codes || [],
          cptCodes: caso.datosSeguimiento.cptCodes || [],
        } : null,
        documentos: caso.documentos?.map(doc => ({ tipo: doc.tipo, nombre: doc.nombre, fechaSubida: doc.fechaSubida })) || [],
        notas: caso.notas?.map(n => n.contenido) || [],
        hospital: caso.hospitalEmail?.hospitalNombre || null,
      };

      const dictamen = await apiGenerateDictamen({ casoId: caso.id });
      if (dictamen?.id) {
        const updatedCase = {
          ...caso,
          estado: 'DICTAMEN' as const,
          dictamenId: dictamen.id,
          updatedAt: new Date().toISOString(),
          actividades: [
            ...(caso.actividades || []),
            {
              id: `ACT_DICT_CREATE_${Date.now()}`,
              casoId: caso.id,
              tipo: 'DICTAMEN' as const,
              descripcion: 'Borrador de dictamen médico generado para revisión.',
              usuario: 'EHealth System',
              fecha: new Date().toISOString(),
            },
          ],
        };

        await apiUpsertCase(updatedCase);
        window.location.href = `/dictamen/${dictamen.id}?casoId=${caso.id}`;
      }
    } catch (error) {
      console.error('Error creating dictamen:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleChangeEstado = async (caso: Caso, newEstado: string) => {
    if (!newEstado || newEstado === caso.estado) return;
    setProcessingId(caso.id);
    try {
      await apiUpsertCase({
        ...caso,
        estado: newEstado as any,
        updatedAt: new Date().toISOString(),
        actividades: [
          ...(caso.actividades || []),
          {
            id: `ACT_STATUS_${Date.now()}`,
            casoId: caso.id,
            tipo: 'ACTUALIZACION' as const,
            descripcion: `Estado cambiado de ${caso.estado} a ${newEstado} desde dictamen.`,
            usuario: 'Área Médica',
            fecha: new Date().toISOString(),
          },
        ],
      });
      await fetchCases();
    } catch (error) {
      console.error('Error changing estado:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleApprove = async (caso: Caso) => {
    setProcessingId(caso.id);
    try {
      const updatedCase = {
        ...caso,
        estado: 'PAGOS' as const,
        updatedAt: new Date().toISOString(),
        actividades: [
          ...(caso.actividades || []),
          {
            id: `ACT_APPROVE_${Date.now()}`,
            casoId: caso.id,
            tipo: 'ACTUALIZACION' as const,
            descripcion: 'Dictamen aprobado rápidamente. Caso listo para facturación.',
            usuario: 'Área Médica (Auto)',
            fecha: new Date().toISOString()
          }
        ]
      };
      
      await apiUpsertCase(updatedCase);
      
      await fetchCases();
    } catch (error) {
      console.error('Error approving case:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const matchesSearch = (c: Caso) => {
    const term = searchTerm.toLowerCase();
    return c.id.toLowerCase().includes(term) ||
      (c.numeroAutorizacion || '').toLowerCase().includes(term) ||
      (c.asegurado?.nombre || '').toLowerCase().includes(term) ||
      (c.asegurado?.paterno || '').toLowerCase().includes(term) ||
      (c.hospitalEmail?.hospitalNombre || '').toLowerCase().includes(term);
  };

  const filteredCasosPendientes = casosPendientes.filter(matchesSearch);
  const filteredCasosCompletados = casosCompletados.filter(matchesSearch);

  const getStatusBadge = (caso: Caso, isCompleted: boolean = false) => {
    if (isCompleted) {
      switch (caso.estado) {
        case 'PAGOS':
          return <Badge className="bg-green-100 text-green-700 border-green-200">Aprobado</Badge>;
        case 'CERRADO':
          return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Cerrado</Badge>;
        case 'REMESA':
          return <Badge className="bg-blue-100 text-blue-700 border-blue-200">En Remesa</Badge>;
        case 'POR_AUDITAR':
          return <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200">En Auditoría</Badge>;
        case 'FACTURADO':
          return <Badge className="bg-purple-100 text-purple-700 border-purple-200">Facturado</Badge>;
        default:
          return <Badge className="bg-green-100 text-green-700 border-green-200">Completado</Badge>;
      }
    }
    
    // If case has dictamenId but is not approved, show as pending
    if (caso.dictamenId && !['PAGOS', 'CERRADO', 'REMESA', 'POR_AUDITAR', 'FACTURADO'].includes(caso.estado)) {
      return <Badge className="bg-orange-100 text-orange-700 border-orange-200">Borrador Pendiente</Badge>;
    }
    
    switch (caso.estado) {
      case 'PARA_DICTAMEN':
        return <Badge className="bg-orange-100 text-orange-700 border-orange-200">Pendiente Revisión</Badge>;
      case 'SOL_INFO_ADICIONAL':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Info. Faltante</Badge>;
      case 'DICTAMEN':
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">En Dictamen</Badge>;
      default:
        return <Badge variant="outline">{caso.estado}</Badge>;
    }
  };

  const renderCaseCard = (caso: Caso, isCompleted: boolean = false) => (
    <Card key={caso.id} className="hover:shadow-md transition-shadow group overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Status bar */}
          <div className={cn(
            "w-full md:w-2 h-2 md:h-auto",
            isCompleted
              ? "bg-green-500" :
            caso.estado === 'PARA_DICTAMEN' || (caso.dictamenId && !['PAGOS', 'CERRADO', 'REMESA', 'POR_AUDITAR', 'FACTURADO'].includes(caso.estado))
              ? "bg-orange-500" :
            caso.estado === 'SOL_INFO_ADICIONAL' ? "bg-red-500" : "bg-blue-500"
          )} />

          <div className="flex-1 p-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-3 min-w-0 flex-1">
                {/* TH Folio + Status badges */}
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-mono font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    {caso.numeroAutorizacion || `#${caso.id}`}
                  </span>
                  {getStatusBadge(caso, isCompleted)}
                  {caso.dictamenId && (
                    <Badge variant="outline" className={cn(
                      "flex items-center gap-1",
                      isCompleted
                        ? "bg-green-50 text-green-700 border-green-100"
                        : "bg-purple-50 text-purple-700 border-purple-100"
                    )}>
                      <FileText className="h-3 w-3" />
                      {isCompleted ? 'Dictamen Aprobado' : 'Borrador Creado'}
                    </Badge>
                  )}
                  {caso.documentos?.some(d => d.tipo === 'INFORME_MEDICO') && (
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-100 flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      Informe Cargado
                    </Badge>
                  )}
                </div>

                {/* Asegurado name */}
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <User className="h-5 w-5 text-gray-400 shrink-0" />
                  <span className="break-words">{caso.asegurado?.nombre} {caso.asegurado?.paterno} {caso.asegurado?.materno}</span>
                </h3>

                {/* Hospital + Fecha de atención */}
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Hospital className="h-4 w-4 text-gray-400 shrink-0" />
                    {caso.hospitalEmail?.hospitalId ? (
                      <Link
                        href={`/redes?hospitalId=${caso.hospitalEmail.hospitalId}`}
                        className="hover:text-indigo-600 hover:underline break-words transition-colors"
                      >
                        {caso.hospitalEmail.hospitalNombre || 'Hospital N/A'}
                      </Link>
                    ) : (
                      <span className="break-words">{caso.hospitalEmail?.hospitalNombre || 'Hospital N/A'}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Clock className="h-4 w-4 text-gray-400 shrink-0" />
                    Fecha de atención: {new Date(caso.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">Diagnóstico Inicial</p>
                  <p className="text-sm text-gray-700 line-clamp-1">
                    {caso.datosSeguimiento?.cie10Codes?.[0]?.descripcion || 'No especificado'}
                  </p>
                </div>

                {/* Dictamen metadata: editing status + creation date */}
                {caso.dictamenId && dictamenMeta[caso.dictamenId] && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    {dictamenMeta[caso.dictamenId].createdAt && (
                      <span className="text-gray-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Dictamen: {new Date(dictamenMeta[caso.dictamenId].createdAt!).toLocaleString('es-MX', {
                          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    )}
                    {dictamenMeta[caso.dictamenId].editingBy && (
                      <span className="text-amber-600 flex items-center gap-1 font-medium">
                        <Lock className="h-3 w-3" />
                        Editando: {dictamenMeta[caso.dictamenId].editingBy}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex md:flex-col gap-2 shrink-0">
                <Link 
                  href={`/cases/${caso.id}`} 
                  className={cn(buttonVariants({ variant: 'outline' }), "w-full justify-between group-hover:border-indigo-200")}
                >
                  Ver Expediente
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Link>
                {!isCompleted && (
                  <>
                    {caso.dictamenId ? (
                      <Link
                        href={`/dictamen/${caso.dictamenId}?casoId=${caso.id}`}
                        className={cn(buttonVariants({ variant: 'default' }), "w-full bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100")}
                      >
                        Continuar Dictamen
                      </Link>
                    ) : (
                      <Button
                        className="w-full bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100"
                        onClick={() => handleCreateDictamen(caso)}
                        disabled={processingId === caso.id}
                      >
                        {processingId === caso.id ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <FileText className="h-4 w-4 mr-2" />
                        )}
                        {caso.estado === 'SOL_INFO_ADICIONAL' ? 'Revisar Info' : 'Realizar Dictamen'}
                      </Button>
                    )}
                    {(caso.estado === 'PARA_DICTAMEN' || (caso.dictamenId && !['PAGOS', 'CERRADO', 'REMESA', 'POR_AUDITAR', 'FACTURADO'].includes(caso.estado))) && (
                      <Button
                        variant="outline"
                        className="w-full text-green-700 border-green-200 hover:bg-green-50"
                        onClick={() => handleApprove(caso)}
                        disabled={processingId === caso.id}
                      >
                        {processingId === caso.id ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <CheckCircle className="h-4 w-4 mr-2" />
                        )}
                        Aprobar Rápido
                      </Button>
                    )}
                    <select
                      className="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 text-gray-600 bg-white hover:border-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-300"
                      value={caso.estado}
                      onChange={(e) => handleChangeEstado(caso, e.target.value)}
                      disabled={processingId === caso.id}
                    >
                      <option value="PARA_DICTAMEN">Pendiente Revisión</option>
                      <option value="DICTAMEN">En Dictamen</option>
                      <option value="SOL_INFO_ADICIONAL">Info. Faltante</option>
                      <option value="PAGOS">Aprobado → Pagos</option>
                    </select>
                  </>
                )}
                {isCompleted && (
                  <Link 
                    href={`/dictamen/${caso.dictamenId}?casoId=${caso.id}`}
                    className={cn(buttonVariants({ variant: 'outline' }), "w-full border-green-200 bg-green-50 hover:bg-green-100 text-green-700")}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Ver Dictamen
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Activity className="h-7 w-7 text-indigo-600" />
                Auditoría Médica - Dictamen Resolutivo
              </h1>
              <p className="text-gray-500">Evaluación de informes médicos para autorización de pagos</p>
            </div>
            <div className="flex items-center gap-2">
              <Card className="shadow-none border-indigo-100 bg-indigo-50/50">
                <CardContent className="p-2 px-4 flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-indigo-600 uppercase">Pendientes</p>
                    <p className="text-xl font-black text-indigo-900 leading-none">
                      {casosPendientes.length}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-indigo-200" />
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-red-600 uppercase">Urgentes</p>
                    <p className="text-xl font-black text-red-900 leading-none">
                      {casosPendientes.filter(c => c.estado === 'SOL_INFO_ADICIONAL').length}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-indigo-200" />
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-green-600 uppercase">Completados</p>
                    <p className="text-xl font-black text-green-900 leading-none">
                      {casosCompletados.length}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Filters */}
          <Card className="shadow-sm border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input 
                    placeholder="Buscar por TH, nombre de paciente u hospital..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filtros Avanzados
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Pending Cases Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Pendientes ({filteredCasosPendientes.length})
              </h2>
            </div>
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mb-4" />
                <p className="text-gray-500 font-medium">Cargando casos para dictamen...</p>
              </div>
            ) : filteredCasosPendientes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                <CheckCircle className="h-10 w-10 text-green-400 mb-3" />
                <h3 className="text-base font-bold text-gray-900">No hay pendientes</h3>
                <p className="text-sm text-gray-500">Todos los casos han sido dictaminados.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredCasosPendientes.map((caso) => renderCaseCard(caso, false))}
              </div>
            )}
          </div>

          {/* Completed Cases Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Completados ({filteredCasosCompletados.length})
              </h2>
              {filteredCasosCompletados.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCompleted(!showCompleted)}
                  className="text-gray-500"
                >
                  {showCompleted ? 'Ocultar' : 'Mostrar'}
                </Button>
              )}
            </div>
            
            {showCompleted && (
              <>
                {filteredCasosCompletados.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <FileText className="h-10 w-10 text-gray-300 mb-3" />
                    <h3 className="text-base font-bold text-gray-900">No hay completados</h3>
                    <p className="text-sm text-gray-500">Aún no se han completado dictámenes.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredCasosCompletados.map((caso) => renderCaseCard(caso, true))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
