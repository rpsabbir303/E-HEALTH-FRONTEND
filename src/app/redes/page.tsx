'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Hospital, HospitalDocument } from '@/types/domain';
import {
  Building2,
  Search,
  MapPin,
  Phone,
  Mail,
  FileText,
  User,
  Filter,
  Download,
  X,
  Plus,
  FileSpreadsheet,
  Upload,
  Loader2,
  ExternalLink,
  ShieldCheck,
  ArrowLeft,
  Save,
  Clock,
  Stethoscope,
  Globe,
  Edit2,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiGetHospitales } from '@/lib/static-api';

type ViewMode = 'list' | 'detail';

const tipoServicioOptions = [
  { value: '', label: 'Todos los tipos' },
  { value: 'HOSPITAL', label: 'Hospital' },
  { value: 'CLINICA', label: 'Clínica' },
  { value: 'CLINICA_REHABILITACION', label: 'Rehabilitación' },
  { value: 'TRAUMATOLOGIA_ORTOPEDIA', label: 'Traumatología/Ortopedia' },
];

const nivelOptions = [
  { value: '', label: 'Todos los niveles' },
  { value: 'BASICO', label: 'Básico' },
  { value: 'MEDIO', label: 'Medio' },
  { value: 'ALTO', label: 'Alto' },
];

const opcionOptions = [
  { value: 'PRIMERA', label: 'Primera Opción' },
  { value: 'SEGUNDA', label: 'Segunda Opción' },
  { value: 'TERCERA', label: 'Tercera Opción' },
];

const estatusOptions = [
  { value: 'VIGENTE', label: 'Vigente' },
  { value: 'SUSPENDIDO', label: 'Suspendido' },
  { value: 'PENDIENTE', label: 'Pendiente' },
];

const tipoServicioEditOptions = [
  { value: 'HOSPITAL', label: 'Hospital' },
  { value: 'CLINICA', label: 'Clínica' },
  { value: 'CLINICA_REHABILITACION', label: 'Rehabilitación' },
  { value: 'TRAUMATOLOGIA_ORTOPEDIA', label: 'Traumatología/Ortopedia' },
];

const nivelEditOptions = [
  { value: 'BASICO', label: 'Básico' },
  { value: 'MEDIO', label: 'Medio' },
  { value: 'ALTO', label: 'Alto' },
];

export default function RedesPageWrapper() {
  return (
    <Suspense fallback={<Layout><div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin text-indigo-600" /></div></Layout>}>
      <RedesPage />
    </Suspense>
  );
}

function RedesPage() {
  const searchParams = useSearchParams();
  const [hospitales, setHospitales] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [deepLinkHandled, setDeepLinkHandled] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    estado: '',
    tipoServicio: '',
    nivel: '',
    convenioActivo: '',
  });

  // Detail view states
  const [editData, setEditData] = useState<Partial<Hospital>>({});
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isMigratingDrive, setIsMigratingDrive] = useState(false);

  useEffect(() => {
    fetchHospitales();
  }, [filters]);

  // Deep-link: auto-open hospital detail from ?hospitalId= query param
  useEffect(() => {
    if (deepLinkHandled || loading || hospitales.length === 0) return;
    const hospitalId = searchParams.get('hospitalId');
    if (hospitalId) {
      const found = hospitales.find(h => h.id === hospitalId);
      if (found) {
        setSelectedHospital(found);
        setEditData({ ...found });
        setIsEditing(false);
        setViewMode('detail');
      }
      setDeepLinkHandled(true);
    }
  }, [hospitales, loading, deepLinkHandled, searchParams]);

  // Build estado options dynamically from data
  const estadoOptions = useMemo(() => {
    const unique = Array.from(new Set(hospitales.map(h => h.estado).filter(Boolean))).sort();
    return [{ value: '', label: 'Todos los estados' }, ...unique.map(e => ({ value: e, label: e }))];
  }, [hospitales]);

  const fetchHospitales = async () => {
    try {
      const all = await apiGetHospitales();
      const filtered = all.filter((h) => {
        if (filters.estado && h.estado !== filters.estado) return false;
        if (filters.tipoServicio && h.tipoServicio !== (filters.tipoServicio as any)) return false;
        if (filters.nivel && h.nivel !== (filters.nivel as any)) return false;
        if (filters.convenioActivo) {
          const want = filters.convenioActivo === 'true';
          if (h.convenioActivo !== want) return false;
        }
        return true;
      });
      setHospitales(filtered);
    } catch (error) {
      console.error('Error fetching hospitales:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setEditData({ ...hospital });
    setIsEditing(false);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setViewMode('list');
    setIsEditing(false);
  };

  const handleSaveHospital = async () => {
    if (!selectedHospital) return;
    setIsSaving(true);
    try {
      const updated = { ...selectedHospital, ...editData } as Hospital;
      setSelectedHospital(updated);
      setIsEditing(false);
      setHospitales((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
    } catch (error) {
      console.error('Error saving hospital:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddHospital = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setShowAddModal(false);
    fetchHospitales();
  };

  const handleImportCSV = async () => {
    setIsImporting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsImporting(false);
    setShowImportModal(false);
    fetchHospitales();
  };

  const handleMigrateDrive = async () => {
    if (!selectedHospital) return;
    setIsMigratingDrive(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    const migratedDocs: HospitalDocument[] = [
      { id: 'mig-1', nombre: 'Convenio_2023_Firmado.pdf', tipo: 'CONVENIO', url: '/files/convenio.pdf', fechaSubida: new Date().toISOString().split('T')[0] },
      { id: 'mig-2', nombre: 'Tabulador_Precios_V2.xlsx', tipo: 'TABULADOR', url: '/files/tabulador.xlsx', fechaSubida: new Date().toISOString().split('T')[0] },
    ];
    setSelectedHospital({
      ...selectedHospital,
      documentos: [...selectedHospital.documentos, ...migratedDocs]
    });
    setIsMigratingDrive(false);
  };

  const filteredHospitales = hospitales.filter(h =>
    h.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.municipio.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'ALTO': return 'bg-orange-100 text-orange-700';
      case 'MEDIO': return 'bg-green-100 text-green-700';
      case 'BASICO': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case 'HOSPITAL': return 'Hospital';
      case 'CLINICA': return 'Clínica';
      case 'CLINICA_REHABILITACION': return 'Rehabilitación';
      case 'TRAUMATOLOGIA_ORTOPEDIA': return 'Traumatología';
      default: return tipo;
    }
  };

  // Parse especialidades from object or array
  const getEspecialidades = (hospital: Hospital): string[] => {
    if (!hospital.especialidades) return [];
    if (Array.isArray(hospital.especialidades)) return hospital.especialidades;
    return Object.entries(hospital.especialidades as Record<string, boolean>)
      .filter(([, v]) => v)
      .map(([k]) => k.replace(/_/g, ' '));
  };

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">

          {viewMode === 'detail' && selectedHospital ? (
            /* ================================================================
               DETAIL VIEW
               ================================================================ */
            <div>
              {/* Back + Header */}
              <div className="flex items-center gap-4 mb-6">
                <Button variant="outline" size="sm" onClick={handleBackToList} className="h-9">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Volver a la Red
                </Button>
                <div className="flex-1">
                  <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-blue-600" />
                    {selectedHospital.nombre}
                  </h1>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3" />
                    {selectedHospital.municipio}, {selectedHospital.estado}
                  </p>
                </div>
                <div className="flex gap-2">
                  {isEditing ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => { setIsEditing(false); setEditData({ ...selectedHospital }); }}>
                        Cancelar
                      </Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSaveHospital} disabled={isSaving}>
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
                        Guardar
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                      <Edit2 className="h-4 w-4 mr-1" />
                      Editar Hospital
                    </Button>
                  )}
                </div>
              </div>

              {/* Status Badges Row */}
              <div className="flex gap-2 mb-6 flex-wrap">
                <Badge className={cn('text-xs font-bold border-none', getNivelColor(selectedHospital.nivel))}>
                  Nivel {selectedHospital.nivel}
                </Badge>
                <Badge variant="outline" className="text-xs font-medium">
                  {getTipoLabel(selectedHospital.tipoServicio)}
                </Badge>
                <Badge variant="outline" className="text-xs font-medium">
                  {selectedHospital.opcion} Opción
                </Badge>
                <Badge
                  className={cn(
                    "text-xs font-bold",
                    selectedHospital.estatusServicio === 'VIGENTE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  )}
                >
                  {selectedHospital.estatusServicio}
                </Badge>
                {selectedHospital.convenioActivo && (
                  <Badge className="bg-green-100 text-green-700 text-xs font-bold">
                    <ShieldCheck className="h-3 w-3 mr-1" />
                    Convenio Activo
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEFT: Main Info */}
                <div className="lg:col-span-2 space-y-6">

                  {/* General Info */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider">Información General</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {isEditing ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5 md:col-span-2">
                            <Label className="text-xs">Nombre</Label>
                            <Input value={editData.nombre || ''} onChange={(e) => setEditData({ ...editData, nombre: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Estado</Label>
                            <Input value={editData.estado || ''} onChange={(e) => setEditData({ ...editData, estado: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Municipio</Label>
                            <Input value={editData.municipio || ''} onChange={(e) => setEditData({ ...editData, municipio: e.target.value })} />
                          </div>
                          <div className="space-y-1.5 md:col-span-2">
                            <Label className="text-xs">Dirección</Label>
                            <Input value={editData.direccion || ''} onChange={(e) => setEditData({ ...editData, direccion: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Código Postal</Label>
                            <Input value={editData.codigoPostal || ''} onChange={(e) => setEditData({ ...editData, codigoPostal: e.target.value })} maxLength={5} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Teléfono</Label>
                            <Input value={editData.telefono || ''} onChange={(e) => setEditData({ ...editData, telefono: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Email</Label>
                            <Input type="email" value={editData.email || ''} onChange={(e) => setEditData({ ...editData, email: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Contacto POC</Label>
                            <Input value={editData.contactoPOC || ''} onChange={(e) => setEditData({ ...editData, contactoPOC: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Tipo de Servicio</Label>
                            <Select options={tipoServicioEditOptions} value={editData.tipoServicio || ''} onChange={(e) => setEditData({ ...editData, tipoServicio: e.target.value as Hospital['tipoServicio'] })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Nivel</Label>
                            <Select options={nivelEditOptions} value={editData.nivel || ''} onChange={(e) => setEditData({ ...editData, nivel: e.target.value as Hospital['nivel'] })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Opción</Label>
                            <Select options={opcionOptions} value={editData.opcion || ''} onChange={(e) => setEditData({ ...editData, opcion: e.target.value as Hospital['opcion'] })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Estatus del Servicio</Label>
                            <Select options={estatusOptions} value={editData.estatusServicio || ''} onChange={(e) => setEditData({ ...editData, estatusServicio: e.target.value as Hospital['estatusServicio'] })} />
                          </div>
                          <div className="space-y-1.5 md:col-span-2">
                            <Label className="text-xs">Horarios de Atención</Label>
                            <Input value={editData.horarios || ''} onChange={(e) => setEditData({ ...editData, horarios: e.target.value })} placeholder="Ej. Lun-Vie 8:00-20:00, Sáb 9:00-14:00" />
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <InfoRow icon={<MapPin className="h-4 w-4" />} label="Dirección" value={selectedHospital.direccion} />
                          <InfoRow icon={<Globe className="h-4 w-4" />} label="Ubicación" value={`${selectedHospital.municipio}, ${selectedHospital.estado}`} />
                          <InfoRow icon={<Phone className="h-4 w-4" />} label="Teléfono" value={selectedHospital.telefono} />
                          <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={selectedHospital.email} />
                          <InfoRow icon={<User className="h-4 w-4" />} label="Contacto POC" value={selectedHospital.contactoPOC || 'No asignado'} />
                          <InfoRow icon={<Clock className="h-4 w-4" />} label="Horarios" value={selectedHospital.horarios || 'No especificado'} />
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Especialidades */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                        <Stethoscope className="h-4 w-4" />
                        Especialidades
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const specs = getEspecialidades(selectedHospital);
                        if (specs.length === 0) {
                          return (
                            <p className="text-sm text-gray-400 italic">No se han registrado especialidades para este hospital.</p>
                          );
                        }
                        return (
                          <div className="flex flex-wrap gap-2">
                            {specs.map((esp, i) => (
                              <Badge key={i} variant="outline" className="text-xs capitalize font-medium px-2.5 py-1">
                                {esp}
                              </Badge>
                            ))}
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>

                  {/* Notas / Observaciones */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider">Observaciones</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        placeholder="Agregar notas sobre el hospital, acuerdos especiales, contactos adicionales..."
                        className="min-h-[80px] text-sm"
                        disabled={!isEditing}
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* RIGHT: Documents + Actions */}
                <div className="space-y-6">
                  {/* Documents */}
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-bold text-gray-700 uppercase tracking-wider">Expediente</CardTitle>
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600 font-bold hover:bg-blue-50">
                          <Plus className="h-3 w-3 mr-1" />
                          Subir Documento
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {selectedHospital.documentos.length > 0 ? (
                        <div className="space-y-2">
                          {selectedHospital.documentos.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-white rounded shadow-sm">
                                  <FileText className="h-4 w-4 text-blue-500" />
                                </div>
                                <div>
                                  <div className="text-xs font-bold text-gray-900 leading-none">{doc.nombre}</div>
                                  <div className="text-[10px] text-gray-500 mt-1 flex items-center gap-2">
                                    <Badge variant="outline" className="text-[8px] h-4 px-1 py-0 border-gray-200 uppercase font-bold">
                                      {doc.tipo}
                                    </Badge>
                                    <span>{doc.fechaSubida}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                  <Download className="h-3.5 w-3.5 text-blue-600" />
                                </Button>
                                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                          <Upload className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                          <p className="text-[10px] text-gray-500 font-bold uppercase">No hay documentos</p>
                          <p className="text-[9px] text-gray-400 mt-1">Sube convenios, tabuladores o contactos</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Google Drive Migration */}
                  <Card className="border-yellow-100">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-yellow-700 font-bold text-[10px] uppercase mb-1">
                        <ExternalLink className="h-3 w-3" />
                        Histórico Google Drive
                      </div>
                      <p className="text-[10px] text-yellow-600 leading-tight">
                        Este hospital tiene {selectedHospital.documentos.length < 3 ? '12' : '0'} archivos adicionales en el Drive antiguo.
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Button
                          variant="ghost"
                          className="h-6 p-0 text-[10px] font-bold text-yellow-700 hover:bg-yellow-100 underline"
                          onClick={() => window.open('https://drive.google.com', '_blank')}
                        >
                          Abrir Carpeta
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-[10px] font-bold bg-white border-yellow-200 text-yellow-800 hover:bg-yellow-100"
                          onClick={handleMigrateDrive}
                          disabled={isMigratingDrive || selectedHospital.documentos.length >= 5}
                        >
                          {isMigratingDrive ? (
                            <><Loader2 className="mr-1 h-3 w-3 animate-spin" /> Migrando...</>
                          ) : (
                            <><Download className="mr-1 h-3 w-3" /> Migrar Todo</>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quick Actions */}
                  <Card>
                    <CardContent className="p-4 space-y-2">
                      <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-10 text-sm">
                        <Mail className="h-4 w-4 mr-2" />
                        Enviar Notificación
                      </Button>
                      <Button variant="outline" className="w-full font-bold text-xs h-9 text-red-600 hover:bg-red-50 border-red-100">
                        Suspender Hospital
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          ) : (
            /* ================================================================
               LIST VIEW
               ================================================================ */
            <div>
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Building2 className="h-7 w-7 text-blue-600" />
                    Red de Hospitales
                  </h1>
                  <p className="text-gray-500 mt-1">
                    Catálogo de hospitales y convenios de la red EHealth
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="border-blue-200 text-blue-700 hover:bg-blue-50"
                    onClick={() => setShowImportModal(true)}
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Importar CSV
                  </Button>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar Hospital
                  </Button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-gray-900">{hospitales.length}</div>
                    <div className="text-sm text-gray-500">Total Hospitales</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">
                      {hospitales.filter(h => h.convenioActivo).length}
                    </div>
                    <div className="text-sm text-gray-500">Con Convenio</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">
                      {hospitales.filter(h => h.estatusServicio === 'VIGENTE').length}
                    </div>
                    <div className="text-sm text-gray-500">Servicio Vigente</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-purple-600">
                      {new Set(hospitales.map(h => h.estado)).size}
                    </div>
                    <div className="text-sm text-gray-500">Estados</div>
                  </CardContent>
                </Card>
              </div>

              {/* Filters */}
              <Card className="mb-6">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex-1 min-w-[200px]">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Buscar hospital o municipio..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <Select
                      options={estadoOptions}
                      value={filters.estado}
                      onChange={(e) => setFilters({ ...filters, estado: e.target.value })}
                      className="w-48"
                    />
                    <Select
                      options={tipoServicioOptions}
                      value={filters.tipoServicio}
                      onChange={(e) => setFilters({ ...filters, tipoServicio: e.target.value })}
                      className="w-48"
                    />
                    <Select
                      options={nivelOptions}
                      value={filters.nivel}
                      onChange={(e) => setFilters({ ...filters, nivel: e.target.value })}
                      className="w-40"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setFilters({ estado: '', tipoServicio: '', nivel: '', convenioActivo: '' });
                        setSearchTerm('');
                      }}
                    >
                      <Filter className="h-4 w-4 mr-1" />
                      Limpiar
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Hospital List */}
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base font-bold">
                        Directorio de la Red ({filteredHospitales.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      {loading ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                        </div>
                      ) : (
                        <div className="divide-y max-h-[600px] overflow-auto">
                          {filteredHospitales.map((hospital) => (
                            <button
                              key={hospital.id}
                              onClick={() => handleOpenDetail(hospital)}
                              className={cn(
                                'w-full p-4 text-left hover:bg-gray-50 transition-colors group',
                                selectedHospital?.id === hospital.id && 'bg-blue-50'
                              )}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{hospital.nombre}</span>
                                    {hospital.convenioActivo && (
                                      <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px] uppercase font-bold border-green-200">
                                        <ShieldCheck className="h-3 w-3 mr-1" />
                                        Convenio
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="text-sm text-gray-500 flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {hospital.municipio}, {hospital.estado}
                                  </div>
                                  <div className="flex gap-2 mt-2">
                                    <Badge variant="outline" className="text-[10px] font-medium border-gray-200">
                                      {getTipoLabel(hospital.tipoServicio)}
                                    </Badge>
                                    <Badge className={cn('text-[10px] font-bold border-none', getNivelColor(hospital.nivel))}>
                                      Nivel {hospital.nivel}
                                    </Badge>
                                    <Badge variant="outline" className="text-[10px] font-medium border-gray-200">
                                      {hospital.opcion} Opción
                                    </Badge>
                                  </div>
                                </div>
                                <div className="text-right flex flex-col items-end gap-2">
                                  <Badge
                                    variant={hospital.estatusServicio === 'VIGENTE' ? 'secondary' : 'outline'}
                                    className={cn(
                                      "text-[10px] font-bold uppercase",
                                      hospital.estatusServicio === 'VIGENTE' ? 'bg-green-100 text-green-700 border-green-200' : 'text-gray-400'
                                    )}
                                  >
                                    {hospital.estatusServicio}
                                  </Badge>
                                  <div className="flex gap-1">
                                    {hospital.documentos.length > 0 && (
                                      <div className="flex -space-x-1 overflow-hidden" title={`${hospital.documentos.length} documentos cargados`}>
                                        <FileText className="h-4 w-4 text-blue-400" />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Summary Panel */}
                <div>
                  <Card className="border-dashed bg-gray-50/50">
                    <CardContent className="p-12 text-center">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <Building2 className="h-8 w-8 text-gray-200" />
                      </div>
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Detalles del Hospital</h3>
                      <p className="text-xs text-gray-400 mt-2 max-w-[200px] mx-auto leading-relaxed">Haz clic en un hospital para ver su ficha completa</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Hospital Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-2xl overflow-hidden p-0">
          <div className="h-2 bg-blue-600" />
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-2xl font-bold">Agregar Nuevo Hospital</DialogTitle>
            <DialogDescription>
              Completa los datos básicos del hospital para integrarlo a la red EHealth.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddHospital}>
            <div className="p-6 grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="name">Nombre del Hospital</Label>
                <Input id="name" placeholder="Ej. Hospital San Ángel" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estado">Estado</Label>
                <Select options={estadoOptions.filter(o => o.value)} placeholder="Seleccionar..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="municipio">Municipio</Label>
                <Input id="municipio" placeholder="Ej. Zapopan" />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="address">Dirección Completa</Label>
                <Input id="address" placeholder="Calle, número, colonia..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email de Contacto</Label>
                <Input id="email" type="email" placeholder="recepcion@hospital.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" placeholder="33 1234 5678" />
              </div>
            </div>
            <DialogFooter className="p-6 bg-gray-50 border-t">
              <Button type="button" variant="ghost" onClick={() => setShowAddModal(false)}>Cancelar</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar Hospital'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Import CSV Modal */}
      <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
        <DialogContent className="max-w-md overflow-hidden p-0">
          <div className="h-2 bg-green-600" />
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <FileSpreadsheet className="h-6 w-6 text-green-600" />
              Importar Catálogo Masivo
            </DialogTitle>
            <DialogDescription>
              Sube tu archivo .csv o .xlsx para actualizar la red de hospitales.
            </DialogDescription>
          </DialogHeader>
          <div className="p-8">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-10 text-center hover:border-green-300 transition-colors bg-gray-50/50">
              <Upload className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-sm font-bold text-gray-600">Suelta tu archivo aquí</p>
              <p className="text-xs text-gray-400 mt-1">O haz clic para explorar tus archivos</p>
              <Input type="file" className="hidden" id="csv-upload" accept=".csv,.xlsx" />
              <Button variant="outline" className="mt-6 border-gray-200 h-9 text-xs font-bold" asChild>
                <label htmlFor="csv-upload" className="cursor-pointer">Explorar Archivos</label>
              </Button>
            </div>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1">Nota sobre el formato</p>
              <p className="text-[10px] text-blue-600 leading-tight">
                El archivo debe contener columnas para: Nombre, Estado, Municipio, Dirección, Email, Teléfono, Nivel y Convenio.
              </p>
              <Button variant="link" className="h-auto p-0 text-[10px] font-bold text-blue-700 mt-2 underline">Descargar Plantilla Demo</Button>
            </div>
          </div>
          <DialogFooter className="p-6 bg-gray-50 border-t">
            <Button type="button" variant="ghost" onClick={() => setShowImportModal(false)}>Cerrar</Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white px-8"
              onClick={handleImportCSV}
              disabled={isImporting}
            >
              {isImporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
              Procesar Importación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}

// Small helper component for read-only info rows
function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-gray-50 rounded border border-gray-100 text-blue-600 shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</div>
        <div className="text-sm text-gray-700 mt-0.5 break-words">{value || '—'}</div>
      </div>
    </div>
  );
}
