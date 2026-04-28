'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import {
  FileText,
  Upload,
  CheckCircle,
  Download,
  Clock,
  Shield,
  Hospital,
  AlertCircle,
  Loader2,
  User,
  Activity,
  DollarSign,
  Receipt,
  Send,
  Lock,
  ChevronDown,
  ChevronUp,
  File,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiPortalGetByToken, apiPortalUpdate, apiUpload } from '@/lib/static-api';

// Document checklist for Área Médica / Hospital
const MEDICAL_DOCS = [
  { key: 'AVISO_ACCIDENTE', label: 'Aviso de Accidente', required: true },
  { key: 'INFORME_MEDICO', label: 'Informe Médico', required: true },
  { key: 'DESGLOSE_PRELIMINAR', label: 'Desglose Preliminar', required: true },
  { key: 'DESGLOSE_FINAL', label: 'Desglose Final', required: true },
  { key: 'COTIZACION', label: 'Cotización', required: false },
  { key: 'NOTAS_MEDICAS', label: 'Notas Médicas', required: false },
  { key: 'RECETAS', label: 'Recetas', required: false },
  { key: 'INTERPRETACION_ESTUDIOS', label: 'Interpretación de Estudios', required: false },
  { key: 'NOTAS_EVOLUCION', label: 'Notas de Evolución', required: false },
  { key: 'NOTA_ALTA', label: 'Nota de Alta', required: false },
  { key: 'IMAGENES', label: 'Imágenes', required: false },
  { key: 'INFORME_INTERCONSULTANTE', label: 'Informe Médico del Interconsultante', required: false },
  { key: 'IDENTIFICACIONES', label: 'Identificaciones', required: false },
];

interface UploadedFile {
  name: string;
  size: string;
  date: string;
  docKey: string;
}

export default function PortalPage() {
  const { token } = useParams();
  const [caso, setCaso] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [expandedDocs, setExpandedDocs] = useState<string[]>([]);
  const [isDischarged, setIsDischarged] = useState(false);
  const [isFacturado, setIsFacturado] = useState(false);
  const [demoUnlockBilling, setDemoUnlockBilling] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingDocKey, setPendingDocKey] = useState<string | null>(null);

  useEffect(() => {
    fetchCaso();
  }, [token]);

  const fetchCaso = async () => {
    try {
      const data = await apiPortalGetByToken(String(token));
      const c = (data as any)?.caso ?? null;
      if (c) {
        setCaso(c);
        if (['PARA_DICTAMEN', 'DICTAMEN', 'PAGOS', 'POR_AUDITAR', 'REMESA', 'CERRADO'].includes(c.estado)) {
          setIsDischarged(true);
        }
        if (['POR_AUDITAR', 'REMESA', 'CERRADO'].includes(c.estado)) {
          setIsFacturado(true);
        }
        if (c.documentos?.length) {
          setCompleted(c.documentos.map((d: any) => d.tipo));
        }
      }
    } catch (error) {
      console.error('Portal error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = (docKey: string) => {
    setPendingDocKey(docKey);
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pendingDocKey) return;

    const docKey = pendingDocKey;
    setPendingDocKey(null);
    // Reset input so same file can be re-selected
    e.target.value = '';

    setUploading(docKey);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    try {
      // 1. Upload actual file to disk (svault)
      const formData = new FormData();
      formData.append('file', file);
      formData.append('casoId', caso?.id || 'unknown');
      formData.append('docType', docKey);

      const uploadData = await apiUpload(file.name, caso?.id || 'unknown', docKey);

      // 2. Register document in case record
      await apiPortalUpdate({
        token,
        action: 'upload',
        filename: file.name,
        fileType: docKey,
        filePath: (uploadData as any)?.path || `/docs/${file.name}`,
      });
      {
        setCompleted(prev => prev.includes(docKey) ? prev : [...prev, docKey]);
        const sizeStr = file.size < 1024 * 1024
          ? `${(file.size / 1024).toFixed(0)} KB`
          : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
        setUploadedFiles(prev => [...prev, {
          name: file.name,
          size: sizeStr,
          date: new Date().toLocaleString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
          docKey,
        }]);
        setExpandedDocs(prev => prev.includes(docKey) ? prev : [...prev, docKey]);
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(null);
    }
  };

  const toggleExpand = (docKey: string) => {
    setExpandedDocs(prev => prev.includes(docKey) ? prev.filter(k => k !== docKey) : [...prev, docKey]);
  };

  const handleDischarge = async () => {
    setLoading(true);
    try {
      await apiPortalUpdate({ token, action: 'discharge' });
      setIsDischarged(true);
      setCaso((prev: any) => ({ ...prev, estado: 'PARA_DICTAMEN' }));
    } catch (error) {
      console.error('Discharge error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBilling = async () => {
    setLoading(true);
    try {
      await apiPortalUpdate({ token, action: 'billing' });
      setIsFacturado(true);
      setCaso((prev: any) => ({ ...prev, estado: 'POR_AUDITAR' }));
    } catch (error) {
      console.error('Billing error:', error);
    } finally {
      setLoading(false);
    }
  };

  const requiredDocs = MEDICAL_DOCS.filter(d => d.required).map(d => d.key);
  const allRequiredUploaded = requiredDocs.every(key => completed.includes(key));
  const dictamenApproved = caso?.dictamenAprobado === true || demoUnlockBilling;

  const nombreAsegurado = caso?.asegurado
    ? `${caso.asegurado.nombre || ''} ${caso.asegurado.paterno || ''} ${caso.asegurado.materno || ''}`.trim()
    : '';

  if (loading && !caso) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando portal de autoservicio...</p>
        </div>
      </div>
    );
  }

  if (!caso) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-red-100 shadow-lg">
          <CardContent className="pt-8 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Acceso Denegado</h2>
            <p className="text-gray-500 mb-6">El enlace de acceso es inválido o ha expirado. Por favor contacte a EHealth para recibir uno nuevo.</p>
            <Button className="w-full bg-blue-600">Contactar Soporte</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 md:py-12">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.xml,.xlsx,.doc,.docx"
        onChange={handleFileSelected}
      />

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">EH</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 tracking-tight">Portal Hospitalario</h1>
              <p className="text-xs text-gray-500">Gestión de Siniestros</p>
            </div>
          </div>
          <Badge className={cn("px-3 py-1", isDischarged ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700")}>
            {isDischarged ? 'EN REVISIÓN MÉDICA' : 'ATENCIÓN ACTIVA'}
          </Badge>
        </div>

        {/* Welcome + Case Info */}
        <Card className="border-none shadow-lg overflow-hidden">
          <div className="h-2 bg-blue-600" />
          <CardHeader className="bg-white overflow-hidden pb-2">
            <CardTitle className="text-lg">
              {caso.role === 'DOCTOR' ? 'Portal del Proveedor' : `Hola, ${caso.asegurado?.nombre || ''}`}
            </CardTitle>
            <CardDescription className="text-xs">
              {caso.role === 'DOCTOR'
                ? <span className="block">Atención para: <span className="font-medium text-gray-700">{nombreAsegurado}</span></span>
                : 'Bienvenido a su portal de atención.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="bg-white grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50 border border-gray-100 min-w-0">
              <Shield className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[9px] text-gray-500 font-semibold uppercase tracking-wider">Folio TH</p>
                <p className="text-xs font-bold text-gray-900 break-words">{caso.numeroAutorizacion || caso.id}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50 border border-gray-100 min-w-0">
              <User className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[9px] text-gray-500 font-semibold uppercase tracking-wider">Asegurado</p>
                <p className="text-xs font-medium text-gray-900 break-words">{nombreAsegurado || 'No asignado'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-gray-50 border border-gray-100 min-w-0">
              <Hospital className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[9px] text-gray-500 font-semibold uppercase tracking-wider">Hospital</p>
                <p className="text-xs font-medium text-gray-900 break-words">{caso.hospitalNombre || 'Asignado'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Insured Role View */}
        {caso.role === 'INSURED' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-md hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Aviso de Accidente
                </CardTitle>
                <CardDescription className="text-xs">
                  Descargue e imprima este documento para presentarlo en el hospital.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full border-blue-200 text-blue-700 hover:bg-blue-50 group">
                  <Download className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                  Descargar Documento
                </Button>
              </CardContent>
            </Card>

            <Card className="shadow-md hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-600" />
                  Identificación (INE)
                </CardTitle>
                <CardDescription className="text-xs">
                  Cargue una foto de su identificación oficial para validar cobertura.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {completed.includes('IDENTIFICACION') ? (
                  <div className="flex items-center justify-center gap-2 py-2 px-4 bg-green-50 text-green-700 rounded-md border border-green-100 font-medium text-sm">
                    <CheckCircle className="h-4 w-4" />
                    <span>Documento Cargado</span>
                  </div>
                ) : (
                  <Button
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    onClick={() => handleUploadClick('IDENTIFICACION')}
                    disabled={!!uploading}
                  >
                    {uploading === 'IDENTIFICACION' ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="mr-2 h-4 w-4" />
                    )}
                    Subir Identificación
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Doctor Role: Área Médica / Hospital */}
        {caso.role === 'DOCTOR' && (
          <Card className="shadow-lg border-indigo-100 overflow-hidden bg-white">
            <div className="bg-indigo-600 px-6 py-3 flex items-center gap-2">
              <Activity className="h-5 w-5 text-white" />
              <h3 className="text-white font-bold text-sm uppercase tracking-widest">Área Médica / Hospital</h3>
            </div>
            <CardContent className="p-6">
              <div className="space-y-2">
                {/* Sent banner */}
                {isDischarged && (
                  <div className="flex items-center gap-2 p-3 mb-2 bg-indigo-50 border border-indigo-100 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-indigo-600 shrink-0" />
                    <p className="text-xs text-indigo-700">
                      Documentos enviados al área de dictamen. Puede seguir cargando documentos adicionales.
                    </p>
                  </div>
                )}

                {/* Document Checklist */}
                {MEDICAL_DOCS.map((doc) => {
                  const isUploaded = completed.includes(doc.key);
                  const isUploading = uploading === doc.key;
                  const docFiles = uploadedFiles.filter(f => f.docKey === doc.key);
                  const isExpanded = expandedDocs.includes(doc.key);

                  return (
                    <div key={doc.key}>
                      <div
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border transition-all",
                          isUploaded
                            ? "bg-green-50 border-green-200"
                            : "bg-white border-gray-200 hover:border-indigo-200",
                          isExpanded && docFiles.length > 0 && "rounded-b-none"
                        )}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden">
                          {/* Expand arrow (if has files) */}
                          {docFiles.length > 0 ? (
                            <button
                              type="button"
                              onClick={() => toggleExpand(doc.key)}
                              className="shrink-0 p-0.5 hover:bg-gray-200 rounded transition-colors"
                            >
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4 text-gray-500" />
                              ) : (
                                <ChevronDown className="h-4 w-4 text-gray-500" />
                              )}
                            </button>
                          ) : (
                            <div className="w-5 shrink-0" />
                          )}
                          {isUploaded ? (
                            <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-gray-300 shrink-0" />
                          )}
                          <div className="min-w-0 truncate">
                            <span className={cn(
                              "text-xs font-medium",
                              isUploaded ? "text-green-800" : "text-gray-700"
                            )}>
                              {doc.label}
                            </span>
                            {doc.required && !isUploaded && (
                              <Badge variant="outline" className="ml-2 text-[9px] py-0 px-1 h-4 border-red-200 text-red-600 font-bold align-middle">
                                OBLIGATORIO
                              </Badge>
                            )}
                            {docFiles.length > 0 && (
                              <span className="ml-2 text-[10px] text-gray-400">
                                ({docFiles.length})
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="shrink-0 ml-2">
                          {isUploading ? (
                            <div className="flex items-center gap-2">
                              <Progress value={progress} className="h-1.5 w-16" />
                              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className={cn(
                                "h-7 text-xs",
                                isUploaded
                                  ? "border-green-300 text-green-700 hover:bg-green-100"
                                  : "border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                              )}
                              onClick={() => handleUploadClick(doc.key)}
                              disabled={!!uploading}
                            >
                              <Upload className="h-3 w-3 mr-1" />
                              {isUploaded ? 'Otro' : 'Subir'}
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Expanded file list */}
                      {isExpanded && docFiles.length > 0 && (
                        <div className="border border-t-0 border-gray-200 rounded-b-lg bg-gray-50 px-4 py-2 space-y-1.5">
                          {docFiles.map((f, i) => (
                            <div key={i} className="flex items-center gap-3 text-xs text-gray-600 py-1">
                              <File className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                              <span className="font-medium truncate flex-1">{f.name}</span>
                              <span className="text-gray-400 shrink-0">{f.size}</span>
                              <span className="text-gray-400 shrink-0">{f.date}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Submit */}
                {!isDischarged && (
                  <div className="pt-4 border-t border-gray-100 flex flex-col md:flex-row items-center gap-4 mt-4">
                    <div className="flex-1 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs mb-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        IMPORTANTE
                      </div>
                      Una vez enviados los documentos obligatorios, el caso pasará al área de dictamen médico para su revisión y autorización.
                    </div>
                    <Button
                      size="lg"
                      className="w-full md:w-auto px-10 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 h-12 text-sm font-bold transition-all hover:scale-105 active:scale-95"
                      disabled={!allRequiredUploaded || loading}
                      onClick={handleDischarge}
                    >
                      {loading ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      ) : (
                        <Send className="mr-2 h-5 w-5" />
                      )}
                      Enviar Documentos
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Hospital Billing Section (Doctor role only) */}
        {caso.role === 'DOCTOR' && (
          <Card className={cn(
            "shadow-lg overflow-hidden bg-white",
            dictamenApproved ? "border-green-100" : "border-gray-200 opacity-75"
          )}>
            <div className={cn(
              "px-6 py-3 flex items-center justify-between",
              dictamenApproved ? "bg-green-600" : "bg-gray-400"
            )}>
              <div className="flex items-center gap-2">
                {dictamenApproved ? (
                  <DollarSign className="h-5 w-5 text-white" />
                ) : (
                  <Lock className="h-5 w-5 text-white" />
                )}
                <h3 className="text-white font-bold text-sm uppercase tracking-widest">Facturación Hospitalaria</h3>
              </div>
              {/* Demo unlock button */}
              {!dictamenApproved && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-[10px] text-white/70 hover:text-white hover:bg-white/10"
                  onClick={() => setDemoUnlockBilling(true)}
                >
                  <Sparkles className="h-3 w-3 mr-1" />
                  Demo: Desbloquear
                </Button>
              )}
            </div>
            <CardContent className="p-6">
              {!dictamenApproved ? (
                <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                  <Lock className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-gray-500 mb-2">Sección no disponible</h3>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto">
                    La facturación estará habilitada una vez que el área de dictamen médico haya aprobado el caso. Recibirá una notificación cuando pueda cargar sus documentos fiscales.
                  </p>
                </div>
              ) : isFacturado ? (
                <div className="text-center py-10 bg-green-50 rounded-xl border border-green-100">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <CheckCircle className="h-10 w-10 text-green-600" />
                  </div>
                  <h3 className="text-base font-bold text-green-900 mb-2">Facturación Recibida</h3>
                  <p className="text-green-700 text-xs max-w-sm mx-auto mb-6">
                    Los documentos fiscales han sido recibidos. El caso se encuentra en Auditoría de Pagos.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsFacturado(false)}
                    className="border-green-200 text-green-700 hover:bg-green-100"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Cargar facturas adicionales
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Factura PDF */}
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-gray-600 uppercase">Factura PDF (CFDI)</Label>
                      <div className={cn(
                        "border-2 border-dashed rounded-lg p-4 text-center transition-all",
                        completed.includes('FACTURA_PDF') ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                      )}>
                        {completed.includes('FACTURA_PDF') ? (
                          <CheckCircle className="h-6 w-6 text-green-600 mx-auto" />
                        ) : uploading === 'FACTURA_PDF' ? (
                          <Loader2 className="h-6 w-6 animate-spin text-green-600 mx-auto" />
                        ) : (
                          <button onClick={() => handleUploadClick('FACTURA_PDF')} className="text-gray-400 hover:text-green-600">
                            <Upload className="h-6 w-6 mx-auto mb-1" />
                            <p className="text-[10px]">Subir PDF</p>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Factura XML */}
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-gray-600 uppercase">Factura XML</Label>
                      <div className={cn(
                        "border-2 border-dashed rounded-lg p-4 text-center transition-all",
                        completed.includes('FACTURA_XML') ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                      )}>
                        {completed.includes('FACTURA_XML') ? (
                          <CheckCircle className="h-6 w-6 text-green-600 mx-auto" />
                        ) : uploading === 'FACTURA_XML' ? (
                          <Loader2 className="h-6 w-6 animate-spin text-green-600 mx-auto" />
                        ) : (
                          <button onClick={() => handleUploadClick('FACTURA_XML')} className="text-gray-400 hover:text-green-600">
                            <Upload className="h-6 w-6 mx-auto mb-1" />
                            <p className="text-[10px]">Subir XML</p>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Desglose de Gastos */}
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-gray-600 uppercase">Desglose de Gastos</Label>
                      <div className={cn(
                        "border-2 border-dashed rounded-lg p-4 text-center transition-all",
                        completed.includes('DESGLOSE_GASTOS') ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                      )}>
                        {completed.includes('DESGLOSE_GASTOS') ? (
                          <CheckCircle className="h-6 w-6 text-green-600 mx-auto" />
                        ) : uploading === 'DESGLOSE_GASTOS' ? (
                          <Loader2 className="h-6 w-6 animate-spin text-green-600 mx-auto" />
                        ) : (
                          <button onClick={() => handleUploadClick('DESGLOSE_GASTOS')} className="text-gray-400 hover:text-green-600">
                            <Upload className="h-6 w-6 mx-auto mb-1" />
                            <p className="text-[10px]">Subir Desglose</p>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex flex-col md:flex-row items-center gap-4">
                    <div className="flex-1 text-xs text-gray-500 bg-green-50 p-3 rounded-lg border border-green-100">
                      <p className="font-bold text-green-800 mb-1">AUDITORÍA AUTOMÁTICA</p>
                      El sistema validará el XML contra el SAT y cruzará el importe con el dictamen médico autorizado.
                    </div>
                    <Button
                      size="lg"
                      className="w-full md:w-auto px-12 bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200 h-12 text-sm font-bold"
                      disabled={!completed.includes('FACTURA_PDF') || !completed.includes('FACTURA_XML') || loading}
                      onClick={handleBilling}
                    >
                      {loading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Receipt className="mr-2 h-4 w-4" />
                      )}
                      Enviar Facturación
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center py-6">
          <p className="text-xs text-gray-400">
            Este portal es para uso exclusivo del personal médico autorizado.
            Todas las cargas de documentos son auditadas por el sistema de EHealth.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 text-[10px] text-gray-400 font-medium">
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Soporte 24/7</span>
            <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> Conexión Segura</span>
          </div>
        </div>
      </div>
    </div>
  );
}
