'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  FileText, 
  ArrowLeft, 
  Download, 
  Send, 
  Printer,
  CheckCircle2,
  Building2,
  User,
  Calendar,
  AlertTriangle,
  DollarSign,
  Clock,
  Shield,
  Edit3,
  Save
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { apiSicasSiniestroById } from '@/lib/static-api';

interface DictamenPageProps {
  params: { id: string };
}

interface ConceptoPago {
  descripcion: string;
  autorizadoParaEvento: number;
  procedimiento: string | null;
}

interface SiniestroData {
  id: string;
  polizaId: string;
  polizaConsecutiva: string;
  polizaUnica: string;
  contratante: string;
  aseguradoNombre: string;
  numeroReferencia: string;
  tipoSiniestroDescripcion: string;
  causaSiniestro: string;
  causaSiniestroDescripcion: string;
  fechaOcurrencia: string;
  horaAccidente: string;
  hospitalNombre: string;
  hospitalId: string;
  tipoAtencion: string;
  tipoAtencionDescripcion: string;
  medicoTratante: string;
  habitacion: string | null;
  estatusSiniestro: string;
  montoReserva: number;
  descripcion: string;
  lugarAccidente: {
    paisNombre: string;
    estadoNombre: string;
    municipioNombre: string;
  };
  conceptosPago: ConceptoPago[];
}

export default function CartaDictamenPage({ params }: DictamenPageProps) {
  const [siniestro, setSiniestro] = useState<SiniestroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [observaciones, setObservaciones] = useState('');

  useEffect(() => {
    fetchSiniestro();
  }, [params.id]);

  const fetchSiniestro = async () => {
    try {
      const data = await apiSicasSiniestroById(params.id);
      if (data) {
        setSiniestro(data);
        setObservaciones((data as any).observaciones || '');
      }
    } catch (error) {
      console.error('Error fetching siniestro:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendDictamen = async () => {
    setSending(true);
    // Simulate sending
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSent(true);
    setSending(false);
  };

  const totalAutorizado = siniestro?.conceptosPago.reduce(
    (acc, c) => acc + c.autorizadoParaEvento, 0
  ) || 0;

  if (loading) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!siniestro) {
    return (
      <Layout>
        <div className="p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Siniestro no encontrado</h1>
            <Link href="/sicas">
              <Button>Volver a SICAS</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/sicas">
                  <Button variant="outline" size="sm">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Volver a SICAS
                  </Button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Carta Dictamen</h1>
                  <p className="text-gray-500">
                    Autorización médica para siniestro {siniestro.numeroReferencia}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!sent ? (
                  <>
                    <Button variant="outline">
                      <Printer className="h-4 w-4 mr-2" />
                      Imprimir
                    </Button>
                    <Button variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Descargar PDF
                    </Button>
                    <Button 
                      onClick={handleSendDictamen}
                      disabled={sending}
                      className="bg-amber-500 hover:bg-amber-600"
                    >
                      {sending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Enviar al Hospital
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <Badge className="bg-green-100 text-green-700 px-4 py-2">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Dictamen Enviado
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Dictamen Document */}
            <div className="lg:col-span-2">
              <Card className="shadow-lg">
                {/* Document Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 bg-white rounded-lg flex items-center justify-center">
                        <Shield className="h-8 w-8 text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">THONA SEGUROS</h2>
                        <p className="text-blue-100 text-sm">Carta Dictamen Médico</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-blue-100 text-sm">PROCESO</span>
                        <Badge className="bg-green-500 text-white">SI</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-blue-100 text-sm">N° AUTORIZACIÓN</span>
                        <Badge className="bg-white text-blue-700 font-mono">
                          {siniestro.numeroReferencia}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <CardContent className="p-6">
                  {/* Policy & Claim Info */}
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-500">N° PÓLIZA:</span>
                        <span className="font-semibold">{siniestro.polizaUnica}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-500">FECHA DE ATENCIÓN:</span>
                        <span className="font-semibold">
                          {new Date(siniestro.fechaOcurrencia).toLocaleDateString('es-MX', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary" className="text-lg px-4 py-2">
                        {siniestro.estatusSiniestro === 'DICTAMEN' ? 'VIGENTE' : 'EN PROCESO'}
                      </Badge>
                    </div>
                  </div>

                  {/* Attention Data Section */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      DATOS DE LA ATENCIÓN
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">HOSPITAL</p>
                        <p className="font-semibold text-blue-700">{siniestro.hospitalNombre}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">SIAT</p>
                        <p className="font-semibold">{siniestro.habitacion || '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">NOMBRE DEL ASEGURADO</p>
                        <p className="font-semibold">{siniestro.aseguradoNombre}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">MÉDICO TRATANTE</p>
                        <p className="font-semibold">{siniestro.medicoTratante}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">FECHA DE ACCIDENTE</p>
                        <p className="font-semibold">
                          {new Date(siniestro.fechaOcurrencia).toLocaleDateString('es-MX')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">HORA</p>
                        <p className="font-semibold">{siniestro.horaAccidente}</p>
                      </div>
                    </div>
                  </div>

                  {/* Diagnosis Section */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      DIAGNÓSTICO
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <p className="text-xs text-amber-600">CÓDIGO CIE-10</p>
                        <p className="text-lg font-bold text-amber-800">{siniestro.causaSiniestro}</p>
                        <p className="text-sm text-amber-700">{siniestro.causaSiniestroDescripcion}</p>
                      </div>
                      <div>
                        <p className="text-xs text-amber-600">TIPO DE ATENCIÓN</p>
                        <p className="font-semibold text-amber-800">
                          {siniestro.tipoAtencion} - {siniestro.tipoAtencionDescripcion}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Accident Location */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-blue-900 mb-3">LUGAR DEL ACCIDENTE</h3>
                    <p className="text-blue-800">
                      {siniestro.lugarAccidente.municipioNombre}, {siniestro.lugarAccidente.estadoNombre}, {siniestro.lugarAccidente.paisNombre}
                    </p>
                  </div>

                  {/* Description */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-2">DESCRIPCIÓN DEL ACCIDENTE</h3>
                    <div className="bg-gray-50 p-4 rounded-lg border">
                      <p className="text-gray-700 leading-relaxed">{siniestro.descripcion}</p>
                    </div>
                  </div>

                  {/* Costs Section */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      CONCEPTOS CUBIERTOS POR LA ASEGURADORA
                    </h3>
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="text-left p-3 text-sm font-medium text-gray-600">TRAMO</th>
                            <th className="text-right p-3 text-sm font-medium text-gray-600">AUTORIZADO PARA EL EVENTO</th>
                            <th className="text-left p-3 text-sm font-medium text-gray-600">PROCEDIMIENTO</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {siniestro.conceptosPago.map((concepto, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="p-3 text-sm font-medium">{concepto.descripcion}</td>
                              <td className="p-3 text-right font-semibold text-green-700">
                                ${concepto.autorizadoParaEvento.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="p-3 text-sm text-gray-600">{concepto.procedimiento || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-green-50">
                          <tr>
                            <td className="p-3 font-bold text-green-800">TOTAL AUTORIZADO</td>
                            <td className="p-3 text-right font-bold text-xl text-green-700">
                              ${totalAutorizado.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="p-3"></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 italic">
                      * Los montos están expresados en pesos mexicanos (MXN)
                    </p>
                  </div>

                  {/* Observaciones */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">OBSERVACIONES</h3>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setEditMode(!editMode)}
                      >
                        {editMode ? (
                          <>
                            <Save className="h-4 w-4 mr-1" />
                            Guardar
                          </>
                        ) : (
                          <>
                            <Edit3 className="h-4 w-4 mr-1" />
                            Editar
                          </>
                        )}
                      </Button>
                    </div>
                    {editMode ? (
                      <Textarea
                        value={observaciones}
                        onChange={(e) => setObservaciones(e.target.value)}
                        className="min-h-[100px]"
                        placeholder="Agregar observaciones..."
                      />
                    ) : (
                      <div className="bg-gray-50 p-4 rounded-lg border min-h-[60px]">
                        <p className="text-gray-700">
                          {observaciones || 'Sin observaciones adicionales.'}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>

                {/* Document Footer */}
                <div className="bg-gray-100 px-6 py-4 rounded-b-lg border-t">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Documento generado el {new Date().toLocaleDateString('es-MX')} a las {new Date().toLocaleTimeString('es-MX')}</span>
                    <span>EHealth & Well-Being Services, S.A. de C.V.</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Status Card */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Estado del Dictamen</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'h-10 w-10 rounded-full flex items-center justify-center',
                        sent ? 'bg-green-100' : 'bg-amber-100'
                      )}>
                        {sent ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-amber-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">
                          {sent ? 'Enviado' : 'Pendiente de Envío'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {sent ? 'Dictamen enviado al hospital' : 'Listo para enviar'}
                        </p>
                      </div>
                    </div>

                    {sent && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <p className="text-sm text-green-700">
                          El dictamen fue enviado exitosamente a {siniestro.hospitalNombre}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Info */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Información Rápida</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm text-gray-500">Referencia</span>
                    <span className="font-mono font-medium">{siniestro.numeroReferencia}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm text-gray-500">Póliza</span>
                    <span className="font-mono font-medium">{siniestro.polizaUnica}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="text-sm text-gray-500">Total Autorizado</span>
                    <span className="font-bold text-green-600">
                      ${totalAutorizado.toLocaleString('es-MX')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-sm text-gray-500">Fecha Accidente</span>
                    <span className="font-medium">
                      {new Date(siniestro.fechaOcurrencia).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Acciones</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    Ver Historial de Cambios
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <User className="h-4 w-4 mr-2" />
                    Ver Datos del Asegurado
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Building2 className="h-4 w-4 mr-2" />
                    Ver Info del Hospital
                  </Button>
                </CardContent>
              </Card>

              {/* Version Info */}
              <Card className="bg-gray-50">
                <CardContent className="p-4 text-xs text-gray-500">
                  <p>Versión: 01</p>
                  <p>Código: FTO-SGC-001-006</p>
                  <p>Origen: PRO-SGC-001</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
