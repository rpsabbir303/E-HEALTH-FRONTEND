'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { CIE10Code, Caso, CasoDocument } from '@/types/domain';
import { apiGetCaseById, apiGetDictamenById, apiSendDictamen, apiUpdateDictamen, apiUpsertCase } from '@/lib/static-api';
import {
  FileText,
  Download,
  CheckCircle,
  ArrowLeft,
  Loader2,
  Stethoscope,
  Eye,
  Save,
  Clock,
  User,
  Shield,
  Hospital,
  File,
  AlertCircle,
  History,
  Lock,
  MessageSquare,
  Send,
} from 'lucide-react';
import Link from 'next/link';

interface DictamenData {
  id: string;
  casoId: string;
  cie10: Array<{ code: CIE10Code; score: number }>;
  texto: string;
  version: number;
  autorId: string;
  autorNombre?: string;
  createdAt?: string;
  updatedAt?: string;
  editingBy?: string | null;
  editingSince?: string | null;
  notas: DictamenNote[];
}

interface DictamenNote {
  id: string;
  usuario: string;
  texto: string;
  fecha: string;
}

interface ModificationEntry {
  usuario: string;
  fecha: string;
  version: number;
  accion: string;
}

const DOC_TYPE_LABELS: Record<string, string> = {
  'AVISO_ACCIDENTE': 'Aviso de Accidente',
  'INFORME_MEDICO': 'Informe Médico',
  'DESGLOSE_PRELIMINAR': 'Desglose Preliminar',
  'DESGLOSE_FINAL': 'Desglose Final',
  'COTIZACION': 'Cotización',
  'NOTAS_MEDICAS': 'Notas Médicas',
  'RECETAS': 'Recetas',
  'INTERPRETACION_ESTUDIOS': 'Interpretación de Estudios',
  'NOTAS_EVOLUCION': 'Notas de Evolución',
  'NOTA_ALTA': 'Nota de Alta',
  'IMAGENES': 'Imágenes',
  'INFORME_INTERCONSULTANTE': 'Informe del Interconsultante',
  'IDENTIFICACIONES': 'Identificaciones',
  'IDENTIFICACION': 'Identificación',
  'CARTA_ALTA': 'Carta de Alta',
  'DICTAMEN': 'Dictamen',
  'SICAS_VERIFICACION': 'Verificación SICAS',
  'FACTURA_PDF': 'Factura PDF',
  'FACTURA_XML': 'Factura XML',
  'DESGLOSE_GASTOS': 'Desglose de Gastos',
};

const CURRENT_USER = 'Usuario Demo';

function DictamenContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const casoId = searchParams.get('casoId');

  const [dictamen, setDictamen] = useState<DictamenData | null>(null);
  const [caso, setCaso] = useState<Caso | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [approving, setApproving] = useState(false);
  const [approved, setApproved] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [modifications, setModifications] = useState<ModificationEntry[]>([]);
  const [lockedBy, setLockedBy] = useState<string | null>(null);
  const [isLockOwner, setIsLockOwner] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const lockAcquired = useRef(false);

  useEffect(() => {
    if (casoId) fetchData();
  }, [id, casoId]);

  // Release lock on unmount / navigation
  useEffect(() => {
    return () => {
      lockAcquired.current = false;
    };
  }, [id]);

  const fetchData = async () => {
    try {
      // Fetch case
      const foundCase = casoId ? await apiGetCaseById(casoId) : null;
      setCaso(foundCase);

      // Fetch dictamen from DB
      const d = await apiGetDictamenById(id);
      if (d) {
        setDictamen({
          id: d.id,
          casoId: d.casoId,
          cie10: d.cie10 || [],
          texto: d.texto,
          version: d.version,
          autorId: d.autorId,
          autorNombre: 'Sistema',
          createdAt: d.enviadoAt || new Date().toISOString(),
          updatedAt: d.enviadoAt || new Date().toISOString(),
          editingBy: null,
          editingSince: null,
          notas: [],
        });

        // Build initial modification log
        const mods: ModificationEntry[] = [
          {
            usuario: 'Sistema',
            fecha: new Date().toISOString(),
            version: 1,
            accion: 'Borrador creado',
          },
        ];
        if (d.version > 1) {
          mods.push({
            usuario: 'Editor',
            fecha: new Date().toISOString(),
            version: d.version,
            accion: 'Última modificación',
          });
        }
        setModifications(mods);

        // Try to acquire lock
        await acquireLock();
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const acquireLock = async () => {
    setLockedBy(null);
    setIsLockOwner(true);
    lockAcquired.current = true;
  };

  const handleSave = async () => {
    if (!dictamen || !isLockOwner) return;
    setSaving(true);
    try {
      const nextVersion = (dictamen.version || 1) + 1;
      const updatedAt = new Date().toISOString();
      await apiUpdateDictamen({
        id: dictamen.id,
        casoId: dictamen.casoId,
        cie10: dictamen.cie10,
        texto: dictamen.texto,
        autorId: dictamen.autorId,
        version: nextVersion,
        enviado: false,
      });

      setDictamen(prev => prev ? { ...prev, version: nextVersion, updatedAt } : null);
      setLastSaved(new Date().toLocaleString('es-MX'));
      setHasUnsavedChanges(false);
      setModifications(prev => [
        ...prev,
        {
          usuario: CURRENT_USER,
          fecha: updatedAt,
          version: nextVersion,
          accion: 'Texto modificado y guardado',
        },
      ]);
    } catch (error) {
      console.error('Error saving dictamen:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async () => {
    if (!dictamen || !newNote.trim()) return;
    setAddingNote(true);
    try {
      const nota: DictamenNote = {
        id: `NOTE_${Date.now()}`,
        usuario: CURRENT_USER,
        texto: newNote.trim(),
        fecha: new Date().toISOString(),
      };
      setDictamen(prev => prev ? { ...prev, notas: [...(prev.notas || []), nota] } : null);
      setNewNote('');
    } catch (error) {
      console.error('Error adding note:', error);
    } finally {
      setAddingNote(false);
    }
  };

  const handleApproveDictamen = async () => {
    if (!caso || !dictamen) return;
    setApproving(true);
    try {
      // Save latest text first
      await handleSave();
      await apiSendDictamen(dictamen.id);
      lockAcquired.current = false;

      // Update case status
      await apiUpsertCase({
        ...caso,
        estado: 'PAGOS',
        dictamenId: dictamen.id,
        updatedAt: new Date().toISOString(),
        actividades: [
          ...(caso.actividades || []),
          {
            id: `ACT_DICTAMEN_${Date.now()}`,
            casoId: caso.id,
            tipo: 'DICTAMEN',
            descripcion: 'Dictamen médico aprobado. Caso enviado a fase de facturación y pagos.',
            usuario: 'Dra. Ana Auditora',
            fecha: new Date().toISOString(),
          },
        ],
      });

      setApproved(true);
      setTimeout(() => router.push('/dictamen'), 2000);
    } catch (error) {
      console.error('Error approving dictamen:', error);
    } finally {
      setApproving(false);
    }
  };

  const handleTextChange = (newText: string) => {
    setDictamen(prev => prev ? { ...prev, texto: newText } : null);
    setHasUnsavedChanges(true);
  };

  const nombreAsegurado = caso?.asegurado
    ? `${caso.asegurado.nombre || ''} ${caso.asegurado.paterno || ''} ${caso.asegurado.materno || ''}`.trim()
    : '';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!dictamen) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Dictamen no encontrado</h1>
        <Link href="/dictamen"><Button>Volver a Dictámenes</Button></Link>
      </div>
    );
  }

  const documents = caso?.documentos || [];
  const isReadOnly = !isLockOwner;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <Link
              href="/dictamen"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), "flex items-center mb-2")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver al Listado
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Stethoscope className="h-7 w-7 text-blue-600" />
              Editor de Dictamen Médico
            </h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
              <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                {caso?.numeroAutorizacion || casoId}
              </span>
              <span>{nombreAsegurado}</span>
              {caso?.hospitalEmail?.hospitalNombre && (
                <span className="flex items-center gap-1">
                  <Hospital className="h-3.5 w-3.5" />
                  {caso.hospitalEmail.hospitalNombre}
                </span>
              )}
              <Badge variant="outline" className="text-[10px]">v{dictamen.version}</Badge>
              {dictamen.createdAt && (
                <span className="text-[10px] text-gray-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Creado: {new Date(dictamen.createdAt).toLocaleString('es-MX', {
                    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Lock indicator */}
            {lockedBy && !isLockOwner && (
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-md px-3 py-1.5">
                <Lock className="h-3.5 w-3.5 text-red-500" />
                <span className="text-xs text-red-700 font-medium">
                  Editando: {lockedBy}
                </span>
              </div>
            )}
            {isLockOwner && (
              <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-md px-3 py-1.5">
                <Lock className="h-3.5 w-3.5 text-green-500" />
                <span className="text-xs text-green-700 font-medium">Editando</span>
              </div>
            )}
            {hasUnsavedChanges && (
              <span className="text-xs text-amber-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                Sin guardar
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleSave}
              disabled={saving || !hasUnsavedChanges || isReadOnly}
              className="border-blue-200 text-blue-700 hover:bg-blue-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
              Guardar
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main: Dictamen Editor */}
        <div className="lg:col-span-2 space-y-4">
          {/* Read-only banner */}
          {isReadOnly && lockedBy && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
              <Lock className="h-4 w-4 text-red-500 shrink-0" />
              <p className="text-sm text-red-700">
                <strong>{lockedBy}</strong> está editando este dictamen. Solo lectura hasta que finalice.
              </p>
            </div>
          )}

          <Card className="shadow-lg border-2 border-blue-100">
            <CardHeader className="bg-blue-50/50 border-b py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="h-5 w-5 text-blue-600" />
                  Informe de Dictamen Resolutivo
                </CardTitle>
                {lastSaved && (
                  <span className="text-[10px] text-gray-400">Guardado: {lastSaved}</span>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Textarea
                value={dictamen.texto}
                onChange={(e) => handleTextChange(e.target.value)}
                className={cn(
                  "min-h-[550px] font-mono text-sm leading-relaxed p-6 bg-white border-0 focus-visible:ring-0 rounded-none",
                  isReadOnly && "opacity-60 cursor-not-allowed"
                )}
                placeholder="Escribe el dictamen médico aquí..."
                readOnly={isReadOnly}
              />
            </CardContent>
          </Card>

          {/* Notes Section */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-indigo-500" />
                Notas del Dictamen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Add note */}
              <div className="flex gap-2">
                <Input
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Escribir nota para el equipo..."
                  className="flex-1 text-sm"
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddNote(); } }}
                />
                <Button
                  size="sm"
                  onClick={handleAddNote}
                  disabled={addingNote || !newNote.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 shrink-0"
                >
                  {addingNote ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>

              {/* Notes list */}
              {dictamen.notas.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {[...dictamen.notas].reverse().map((note) => (
                    <div key={note.id} className="bg-gray-50 border border-gray-100 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-gray-700 flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {note.usuario}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {new Date(note.fecha).toLocaleString('es-MX', {
                            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{note.texto}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic text-center py-2">
                  Sin notas. Agrega una nota para comunicarte con el equipo.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Approve / Approved */}
          {!approved ? (
            <Card className="border-green-200 bg-green-50 shadow-md">
              <CardHeader className="py-3">
                <CardTitle className="text-green-900 text-sm">Aprobar y Finalizar</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-green-700 text-xs mb-4">
                  Al aprobar, el caso pasará a Facturación y Pagos.
                </p>
                <Button
                  onClick={handleApproveDictamen}
                  disabled={approving || isReadOnly}
                  className="w-full bg-green-600 hover:bg-green-700 h-10 text-sm font-bold shadow-lg"
                >
                  {approving ? (
                    <Loader2 className="animate-spin h-4 w-4" />
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Aprobar Dictamen
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6 pb-6 text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <h3 className="text-base font-bold text-green-900 mb-1">Dictamen Aprobado</h3>
                <p className="text-green-700 text-xs">Redirigiendo...</p>
              </CardContent>
            </Card>
          )}

          {/* Patient Info */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                Paciente
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              <div>
                <p className="text-[10px] text-gray-400">Nombre</p>
                <p className="font-bold text-sm">{nombreAsegurado || 'N/A'}</p>
              </div>
              <div className="flex gap-4">
                <div>
                  <p className="text-[10px] text-gray-400">Póliza</p>
                  <p className="font-medium text-xs">{caso?.poliza || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400">TH</p>
                  <p className="font-medium text-xs">{caso?.numeroAutorizacion || 'N/A'}</p>
                </div>
              </div>
              {caso?.hospitalEmail?.hospitalNombre && (
                <div>
                  <p className="text-[10px] text-gray-400">Hospital</p>
                  <p className="font-medium text-xs">{caso.hospitalEmail.hospitalNombre}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                <File className="h-3.5 w-3.5" />
                Documentos del Expediente ({documents.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {documents.length > 0 ? (
                <div className="space-y-1.5 max-h-[300px] overflow-y-auto">
                  {documents.map((doc: CasoDocument) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded border border-gray-100"
                    >
                      <div className="min-w-0 flex-1 mr-2">
                        <p className="font-medium text-gray-800 truncate">{doc.nombre}</p>
                        <p className="text-[10px] text-gray-400">
                          {DOC_TYPE_LABELS[doc.tipo] || doc.tipo}
                          {doc.subidoPor && ` · ${doc.subidoPor}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {doc.fechaSubida && (
                          <span className="text-[9px] text-gray-400">
                            {new Date(doc.fechaSubida).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                          </span>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => {
                            if (doc.url && doc.url !== '#') {
                              window.open(doc.url, '_blank');
                            } else {
                              alert(`Vista previa: ${doc.nombre}`);
                            }
                          }}
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No hay documentos cargados</p>
              )}
            </CardContent>
          </Card>

          {/* Modification Log */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                <History className="h-3.5 w-3.5" />
                Historial de Modificaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {modifications.length > 0 ? (
                <div className="space-y-2">
                  {[...modifications].reverse().map((mod, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <div className="mt-1 h-2 w-2 rounded-full bg-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800">{mod.accion}</p>
                        <p className="text-[10px] text-gray-400">
                          {mod.usuario} · v{mod.version} · {new Date(mod.fecha).toLocaleString('es-MX', {
                            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">Sin modificaciones</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DictamenPageWrapper({ params }: { params: { id: string } }) {
  return (
    <Layout>
      <div className="p-6">
        <Suspense fallback={<div>Cargando editor...</div>}>
          <DictamenContent id={params.id} />
        </Suspense>
      </div>
    </Layout>
  );
}
