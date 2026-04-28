'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { 
  FileText, 
  Search, 
  Users, 
  User,
  AlertTriangle, 
  DollarSign,
  Calendar,
  Building2,
  ClipboardCheck,
  Filter,
  Eye,
  FileCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  Download,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Shield,
  Hash,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiSicasPolizas, apiSicasSiniestros } from '@/lib/static-api';
import Link from 'next/link';

interface Poliza {
  id: string;
  polizaConsecutiva: string;
  polizaUnica: string;
  vigenciaInicio: string;
  vigenciaFin: string;
  producto: string;
  tipoPoliza: string;
  contratante: string;
  estatusPoliza: string;
  asegurados: Asegurado[];
  coberturas: Cobertura[];
}

interface Asegurado {
  id: string;
  numeroEndoso: string;
  nombre: string;
  paterno: string;
  materno: string;
  sexo: string;
  fechaNacimiento: string;
  estatusAsegurado: string;
  subGrupo: string;
}

interface Cobertura {
  codigo: string;
  descripcion: string;
  sumaAsegurada: number;
  moneda: string;
}

interface Siniestro {
  id: string;
  polizaId: string;
  polizaConsecutiva: string;
  contratante: string;
  aseguradoNombre: string;
  numeroReferencia: string;
  tipoSiniestroDescripcion: string;
  causaSiniestro: string;
  causaSiniestroDescripcion: string;
  fechaOcurrencia: string;
  hospitalNombre: string;
  estatusSiniestro: string;
  montoReserva: number;
  montoPagado: number;
  montoPendiente: number;
  descripcion: string;
}

export default function SICASPage() {
  const [polizas, setPolizas] = useState<Poliza[]>([]);
  const [siniestros, setSiniestros] = useState<Siniestro[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('polizas');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPoliza, setSelectedPoliza] = useState<Poliza | null>(null);
  const [selectedSiniestro, setSelectedSiniestro] = useState<Siniestro | null>(null);
  
  // Dialog states
  const [showPolizaDetail, setShowPolizaDetail] = useState(false);
  const [showAddAsegurado, setShowAddAsegurado] = useState(false);
  const [addingAsegurado, setAddingAsegurado] = useState(false);
  const [aseguradoAdded, setAseguradoAdded] = useState(false);
  
  // New asegurado form state
  const [newAsegurado, setNewAsegurado] = useState({
    nombre: '',
    paterno: '',
    materno: '',
    sexo: 'M',
    fechaNacimiento: '',
    tipoDocumento: 'CURP',
    numeroDocumento: '',
    telefono: '',
    email: '',
    subGrupo: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [polizasData, siniestrosData] = await Promise.all([
        apiSicasPolizas(),
        apiSicasSiniestros(),
      ]);
      setPolizas(polizasData);
      setSiniestros(siniestrosData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAsegurado = async () => {
    if (!selectedPoliza) return;
    
    setAddingAsegurado(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Create new asegurado with generated ID
    const nuevoAsegurado: Asegurado = {
      id: `ASG-${Date.now()}`,
      numeroEndoso: String(Math.floor(Math.random() * 900) + 100),
      nombre: newAsegurado.nombre.toUpperCase(),
      paterno: newAsegurado.paterno.toUpperCase(),
      materno: newAsegurado.materno.toUpperCase(),
      sexo: newAsegurado.sexo,
      fechaNacimiento: newAsegurado.fechaNacimiento,
      estatusAsegurado: 'VIGENTE',
      subGrupo: newAsegurado.subGrupo || selectedPoliza.asegurados[0]?.subGrupo || 'SIN GRUPO'
    };
    
    // Update local state
    const updatedPolizas = polizas.map(p => {
      if (p.id === selectedPoliza.id) {
        return { ...p, asegurados: [...p.asegurados, nuevoAsegurado] };
      }
      return p;
    });
    
    setPolizas(updatedPolizas);
    setSelectedPoliza(updatedPolizas.find(p => p.id === selectedPoliza.id) || null);
    setAddingAsegurado(false);
    setAseguradoAdded(true);
    
    // Reset after showing success
    setTimeout(() => {
      setAseguradoAdded(false);
      setShowAddAsegurado(false);
      setNewAsegurado({
        nombre: '',
        paterno: '',
        materno: '',
        sexo: 'M',
        fechaNacimiento: '',
        tipoDocumento: 'CURP',
        numeroDocumento: '',
        telefono: '',
        email: '',
        subGrupo: ''
      });
    }, 2000);
  };

  const resetAseguradoForm = () => {
    setNewAsegurado({
      nombre: '',
      paterno: '',
      materno: '',
      sexo: 'M',
      fechaNacimiento: '',
      tipoDocumento: 'CURP',
      numeroDocumento: '',
      telefono: '',
      email: '',
      subGrupo: ''
    });
    setAseguradoAdded(false);
  };

  // Calculate stats
  const totalAsegurados = polizas.reduce((acc, p) => acc + p.asegurados.length, 0);
  const totalReservas = siniestros.reduce((acc, s) => acc + s.montoReserva, 0);
  const siniestrosAbiertos = siniestros.filter(s => 
    ['ABIERTO', 'EN_PROCESO', 'PARA_DICTAMEN', 'SOL_INFO_ADICIONAL'].includes(s.estatusSiniestro)
  ).length;

  const getEstatusColor = (estatus: string) => {
    switch (estatus) {
      case 'ABIERTO':
      case 'EN_PROCESO':
        return 'bg-blue-100 text-blue-700';
      case 'PARA_DICTAMEN':
      case 'DICTAMEN':
        return 'bg-amber-100 text-amber-700';
      case 'SOL_INFO_ADICIONAL':
        return 'bg-orange-100 text-orange-700';
      case 'CERRADO':
        return 'bg-green-100 text-green-700';
      case 'RECHAZADO':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getEstatusIcon = (estatus: string) => {
    switch (estatus) {
      case 'ABIERTO':
      case 'EN_PROCESO':
        return <Clock className="h-3 w-3" />;
      case 'PARA_DICTAMEN':
      case 'DICTAMEN':
        return <FileCheck className="h-3 w-3" />;
      case 'SOL_INFO_ADICIONAL':
        return <AlertCircle className="h-3 w-3" />;
      case 'CERRADO':
        return <CheckCircle2 className="h-3 w-3" />;
      case 'RECHAZADO':
        return <XCircle className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const filteredPolizas = polizas.filter(p =>
    p.contratante.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.polizaConsecutiva.includes(searchTerm) ||
    p.polizaUnica.includes(searchTerm)
  );

  const filteredSiniestros = siniestros.filter(s =>
    s.aseguradoNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.numeroReferencia.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.contratante.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="h-7 w-7 text-blue-600" />
                  SICAS
                </h1>
                <p className="text-gray-500 mt-1">
                  Sistema de Control y Administración de Siniestros
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
                <Button 
                  variant="outline" 
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  onClick={() => {
                    resetAseguradoForm();
                    setShowAddAsegurado(true);
                  }}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Agregar Asegurado
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <FileCheck className="h-4 w-4 mr-2" />
                  Nuevo Siniestro
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-600 font-medium">Pólizas Activas</p>
                    <p className="text-2xl font-bold text-gray-900">{polizas.length}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-emerald-600 font-medium">Asegurados</p>
                    <p className="text-2xl font-bold text-gray-900">{totalAsegurados}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Users className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-amber-600 font-medium">Siniestros Abiertos</p>
                    <p className="text-2xl font-bold text-gray-900">{siniestrosAbiertos}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-600 font-medium">Reservas Totales</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${totalReservas.toLocaleString('es-MX', { minimumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-rose-50 to-white border-rose-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-rose-600 font-medium">Pendientes Dictamen</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {siniestros.filter(s => s.estatusSiniestro === 'PARA_DICTAMEN').length}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center">
                    <ClipboardCheck className="h-5 w-5 text-rose-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content with Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex items-center justify-between mb-4">
              <TabsList className="bg-gray-100">
                <TabsTrigger value="polizas" className="data-[state=active]:bg-white">
                  <FileText className="h-4 w-4 mr-2" />
                  Pólizas
                </TabsTrigger>
                <TabsTrigger value="asegurados" className="data-[state=active]:bg-white">
                  <Users className="h-4 w-4 mr-2" />
                  Asegurados
                </TabsTrigger>
                <TabsTrigger value="siniestros" className="data-[state=active]:bg-white">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Siniestros
                </TabsTrigger>
                <TabsTrigger value="reservas" className="data-[state=active]:bg-white">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Reservas
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-1" />
                  Filtros
                </Button>
              </div>
            </div>

            {/* Polizas Tab */}
            <TabsContent value="polizas">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center justify-between">
                        <span>Pólizas ({filteredPolizas.length})</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      {loading ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                        </div>
                      ) : (
                        <div className="divide-y max-h-[500px] overflow-auto">
                          {filteredPolizas.map((poliza) => (
                            <button
                              key={poliza.id}
                              onClick={() => setSelectedPoliza(poliza)}
                              className={cn(
                                'w-full p-4 text-left hover:bg-gray-50 transition-colors',
                                selectedPoliza?.id === poliza.id && 'bg-blue-50 border-l-4 border-blue-500'
                              )}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-gray-900">{poliza.polizaUnica}</span>
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                                      {poliza.producto}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2">{poliza.contratante}</p>
                                  <div className="flex items-center gap-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      Vigencia: {new Date(poliza.vigenciaInicio).toLocaleDateString('es-MX')} - {new Date(poliza.vigenciaFin).toLocaleDateString('es-MX')}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Users className="h-3 w-3" />
                                      {poliza.asegurados.length} asegurados
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge className="bg-green-100 text-green-700">
                                    {poliza.estatusPoliza}
                                  </Badge>
                                  <ChevronRight className="h-4 w-4 text-gray-400" />
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Poliza Detail Panel */}
                <div>
                  {selectedPoliza ? (
                    <Card className="sticky top-6">
                      <CardHeader className="pb-3 bg-gradient-to-r from-blue-50 to-white">
                        <CardTitle className="text-base">
                          Póliza {selectedPoliza.polizaUnica}
                        </CardTitle>
                        <p className="text-sm text-gray-500">{selectedPoliza.contratante}</p>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-4">
                        {/* Policy Info */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-xs text-gray-500">Consecutiva</p>
                            <p className="font-medium">{selectedPoliza.polizaConsecutiva}</p>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-lg">
                            <p className="text-xs text-gray-500">Tipo</p>
                            <p className="font-medium">{selectedPoliza.tipoPoliza}</p>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Vigencia</p>
                          <p className="font-medium text-sm">
                            {new Date(selectedPoliza.vigenciaInicio).toLocaleDateString('es-MX')} — {new Date(selectedPoliza.vigenciaFin).toLocaleDateString('es-MX')}
                          </p>
                        </div>

                        {/* Coberturas */}
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Coberturas</h4>
                          <div className="space-y-2">
                            {selectedPoliza.coberturas.map((cob, idx) => (
                              <div key={idx} className="flex justify-between items-center p-2 bg-blue-50 rounded">
                                <div>
                                  <p className="text-xs font-medium text-blue-900">{cob.codigo}</p>
                                  <p className="text-xs text-blue-700">{cob.descripcion}</p>
                                </div>
                                <span className="text-sm font-semibold text-blue-900">
                                  ${cob.sumaAsegurada.toLocaleString('es-MX')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Asegurados Preview */}
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">
                            Asegurados ({selectedPoliza.asegurados.length})
                          </h4>
                          <div className="space-y-2 max-h-40 overflow-auto">
                            {selectedPoliza.asegurados.map((aseg, idx) => (
                              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <div className="flex items-center gap-2">
                                  <div className={cn(
                                    'h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium',
                                    aseg.sexo === 'F' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                                  )}>
                                    {aseg.nombre.charAt(0)}{aseg.paterno.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">{aseg.nombre} {aseg.paterno}</p>
                                    <p className="text-xs text-gray-500">Endoso: {aseg.numeroEndoso}</p>
                                  </div>
                                </div>
                                <Badge variant="secondary" className="text-xs">
                                  {aseg.estatusAsegurado}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 border-t space-y-2">
                          <Button 
                            className="w-full bg-emerald-500 hover:bg-emerald-600"
                            onClick={() => {
                              resetAseguradoForm();
                              setShowAddAsegurado(true);
                            }}
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                            Agregar Asegurado
                          </Button>
                          <Button 
                            className="w-full" 
                            variant="outline"
                            onClick={() => setShowPolizaDetail(true)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalle Completo
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-gray-50">
                      <CardContent className="p-8 text-center text-gray-500">
                        <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p>Selecciona una póliza para ver sus detalles</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Asegurados Tab */}
            <TabsContent value="asegurados">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Listado de Asegurados</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {polizas.flatMap(p => p.asegurados.map(a => ({ ...a, poliza: p }))).map((aseg, idx) => (
                      <div key={idx} className="py-4 flex items-center justify-between hover:bg-gray-50 px-2 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'h-10 w-10 rounded-full flex items-center justify-center font-medium',
                            aseg.sexo === 'F' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                          )}>
                            {aseg.nombre.charAt(0)}{aseg.paterno.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {aseg.nombre} {aseg.paterno} {aseg.materno}
                            </p>
                            <p className="text-sm text-gray-500">
                              Póliza: {aseg.poliza.polizaUnica} • Endoso: {aseg.numeroEndoso}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm text-gray-600">{aseg.subGrupo}</p>
                            <p className="text-xs text-gray-400">
                              Nacimiento: {new Date(aseg.fechaNacimiento).toLocaleDateString('es-MX')}
                            </p>
                          </div>
                          <Badge className="bg-green-100 text-green-700">{aseg.estatusAsegurado}</Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Siniestros Tab */}
            <TabsContent value="siniestros">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Siniestros ({filteredSiniestros.length})</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="divide-y max-h-[500px] overflow-auto">
                        {filteredSiniestros.map((siniestro) => (
                          <button
                            key={siniestro.id}
                            onClick={() => setSelectedSiniestro(siniestro)}
                            className={cn(
                              'w-full p-4 text-left hover:bg-gray-50 transition-colors',
                              selectedSiniestro?.id === siniestro.id && 'bg-amber-50 border-l-4 border-amber-500'
                            )}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-semibold text-gray-900">{siniestro.numeroReferencia}</span>
                                  <Badge className={cn('text-xs', getEstatusColor(siniestro.estatusSiniestro))}>
                                    {getEstatusIcon(siniestro.estatusSiniestro)}
                                    <span className="ml-1">{siniestro.estatusSiniestro.replace('_', ' ')}</span>
                                  </Badge>
                                </div>
                                <p className="text-sm font-medium text-gray-700 mb-1">{siniestro.aseguradoNombre}</p>
                                <p className="text-xs text-gray-500 mb-2">{siniestro.contratante}</p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <AlertTriangle className="h-3 w-3" />
                                    {siniestro.causaSiniestro}: {siniestro.causaSiniestroDescripcion}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-bold text-gray-900">
                                  ${siniestro.montoReserva.toLocaleString('es-MX')}
                                </p>
                                <p className="text-xs text-gray-500">Reserva</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Siniestro Detail Panel */}
                <div>
                  {selectedSiniestro ? (
                    <Card className="sticky top-6">
                      <CardHeader className="pb-3 bg-gradient-to-r from-amber-50 to-white">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">{selectedSiniestro.numeroReferencia}</CardTitle>
                          <Badge className={cn(getEstatusColor(selectedSiniestro.estatusSiniestro))}>
                            {selectedSiniestro.estatusSiniestro.replace('_', ' ')}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 pt-4">
                        {/* Patient Info */}
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500">Asegurado</p>
                          <p className="font-medium">{selectedSiniestro.aseguradoNombre}</p>
                          <p className="text-xs text-gray-500 mt-1">{selectedSiniestro.contratante}</p>
                        </div>

                        {/* Diagnosis */}
                        <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                          <p className="text-xs text-amber-600 font-medium">Diagnóstico</p>
                          <p className="font-semibold text-amber-900">{selectedSiniestro.causaSiniestro}</p>
                          <p className="text-sm text-amber-700">{selectedSiniestro.causaSiniestroDescripcion}</p>
                        </div>

                        {/* Description */}
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Descripción del Accidente</p>
                          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                            {selectedSiniestro.descripcion}
                          </p>
                        </div>

                        {/* Hospital */}
                        <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                          <Building2 className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="text-xs text-blue-600">Hospital</p>
                            <p className="font-medium text-blue-900">{selectedSiniestro.hospitalNombre}</p>
                          </div>
                        </div>

                        {/* Financial Summary */}
                        <div className="grid grid-cols-3 gap-2">
                          <div className="bg-purple-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-purple-600">Reserva</p>
                            <p className="font-bold text-purple-900">${selectedSiniestro.montoReserva.toLocaleString('es-MX')}</p>
                          </div>
                          <div className="bg-green-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-green-600">Pagado</p>
                            <p className="font-bold text-green-900">${selectedSiniestro.montoPagado.toLocaleString('es-MX')}</p>
                          </div>
                          <div className="bg-red-50 p-3 rounded-lg text-center">
                            <p className="text-xs text-red-600">Pendiente</p>
                            <p className="font-bold text-red-900">${selectedSiniestro.montoPendiente.toLocaleString('es-MX')}</p>
                          </div>
                        </div>

                        <div className="pt-2 border-t space-y-2">
                          <Link href={`/sicas/dictamen/${selectedSiniestro.id}`}>
                            <Button className="w-full bg-amber-500 hover:bg-amber-600">
                              <FileCheck className="h-4 w-4 mr-2" />
                              Generar Carta Dictamen
                            </Button>
                          </Link>
                          <Button className="w-full" variant="outline">
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalle Completo
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-gray-50">
                      <CardContent className="p-8 text-center text-gray-500">
                        <AlertTriangle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p>Selecciona un siniestro para ver sus detalles</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Reservas Tab */}
            <TabsContent value="reservas">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span>Gestión de Reservas</span>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-purple-600">
                        ${totalReservas.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-gray-500">Total Reservas</p>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {siniestros.map((sin) => (
                      <div key={sin.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{sin.numeroReferencia}</span>
                              <Badge className={cn('text-xs', getEstatusColor(sin.estatusSiniestro))}>
                                {sin.estatusSiniestro.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">{sin.aseguradoNombre}</p>
                            <p className="text-xs text-gray-500">{sin.causaSiniestroDescripcion}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900">
                              ${sin.montoReserva.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                            </p>
                            <p className="text-xs text-gray-500">Monto Reserva</p>
                          </div>
                        </div>
                        
                        {/* Progress bar */}
                        <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-400 to-green-500 rounded-full"
                            style={{ width: `${(sin.montoPagado / sin.montoReserva) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between mt-1 text-xs text-gray-500">
                          <span>Pagado: ${sin.montoPagado.toLocaleString('es-MX')}</span>
                          <span>Pendiente: ${sin.montoPendiente.toLocaleString('es-MX')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Poliza Detail Dialog */}
      <Dialog open={showPolizaDetail} onOpenChange={setShowPolizaDetail}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden border-none shadow-2xl">
          <DialogClose className="right-6 top-6 z-10" />
          <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-white mb-1">
                  Póliza {selectedPoliza?.polizaUnica}
                </DialogTitle>
                <p className="text-blue-50 text-sm font-medium">
                  {selectedPoliza?.contratante}
                </p>
              </div>
            </div>
          </DialogHeader>
          
          {selectedPoliza && (
            <div className="p-8 space-y-8">
              {/* Top Summary Grid */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Estatus</p>
                  <Badge className="bg-emerald-500 text-white border-none">{selectedPoliza.estatusPoliza}</Badge>
                </div>
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Consecutiva</p>
                  <p className="font-bold text-gray-900">{selectedPoliza.polizaConsecutiva}</p>
                </div>
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Producto</p>
                  <p className="font-bold text-gray-900">{selectedPoliza.producto}</p>
                </div>
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Moneda</p>
                  <p className="font-bold text-gray-900">MXN</p>
                </div>
              </div>

              {/* Vigencia Section */}
              <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <h4 className="text-sm font-bold text-blue-900 uppercase tracking-wide">Periodo de Vigencia</h4>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-blue-500 font-bold uppercase">Fecha Inicio</p>
                    <p className="text-lg font-bold text-blue-900">
                      {new Date(selectedPoliza.vigenciaInicio).toLocaleDateString('es-MX', { 
                        day: '2-digit', month: 'long', year: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div className="h-px flex-1 mx-8 bg-blue-200 relative">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-blue-400" />
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-xs text-blue-500 font-bold uppercase">Fecha Fin</p>
                    <p className="text-lg font-bold text-blue-900">
                      {new Date(selectedPoliza.vigenciaFin).toLocaleDateString('es-MX', { 
                        day: '2-digit', month: 'long', year: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Coberturas */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <Shield className="h-4 w-4 text-purple-600" />
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Coberturas Contratadas</h4>
                  </div>
                  <div className="space-y-3">
                    {selectedPoliza.coberturas.map((cob, idx) => (
                      <div key={idx} className="group flex items-center justify-between p-4 bg-white border border-gray-100 rounded-2xl hover:border-purple-200 hover:shadow-md transition-all">
                        <div className="space-y-1">
                          <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-none font-bold text-[10px]">
                            {cob.codigo}
                          </Badge>
                          <p className="text-sm font-semibold text-gray-700">{cob.descripcion}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-tight">Suma Asegurada</p>
                          <p className="text-md font-bold text-purple-600">${cob.sumaAsegurada.toLocaleString('es-MX')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Asegurados Summary */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-emerald-600" />
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Asegurados ({selectedPoliza.asegurados.length})</h4>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-emerald-600 font-bold text-xs hover:bg-emerald-50 rounded-lg"
                      onClick={() => {
                        setShowPolizaDetail(false);
                        resetAseguradoForm();
                        setShowAddAsegurado(true);
                      }}
                    >
                      <UserPlus className="h-3.5 w-3.5 mr-1.5" />
                      Agregar
                    </Button>
                  </div>
                  <div className="space-y-3 max-h-[320px] overflow-auto pr-2 custom-scrollbar">
                    {selectedPoliza.asegurados.map((aseg, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50/50 border border-gray-100 rounded-xl hover:bg-white hover:shadow-sm transition-all">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'h-10 w-10 rounded-xl flex items-center justify-center text-xs font-bold shadow-sm',
                            aseg.sexo === 'F' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                          )}>
                            {aseg.nombre.charAt(0)}{aseg.paterno.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900 leading-none mb-1">
                              {aseg.nombre} {aseg.paterno}
                            </p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                              Endoso: {aseg.numeroEndoso} • {aseg.subGrupo}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-700 border-none text-[10px] font-bold">
                          {aseg.estatusAsegurado}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter className="pt-6 border-t gap-3">
                <Button 
                  variant="ghost" 
                  onClick={() => setShowPolizaDetail(false)}
                  className="h-12 px-8 font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl"
                >
                  Cerrar Detalle
                </Button>
                <Button className="h-12 px-10 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-[0.98]">
                  <Download className="h-5 w-5 mr-3" />
                  Descargar Póliza (PDF)
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Asegurado Dialog */}
      <Dialog open={showAddAsegurado} onOpenChange={(open) => {
        setShowAddAsegurado(open);
        if (!open) resetAseguradoForm();
      }}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden border-none shadow-2xl">
          <DialogClose className="right-6 top-6 z-10" />
          
          <DialogHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
                <UserPlus className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-white mb-1">
                  Alta de Asegurado
                </DialogTitle>
                <p className="text-emerald-50 text-sm font-medium">
                  Registro de nuevo miembro en la póliza
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="p-8">
            {aseguradoAdded ? (
              <div className="py-12 text-center animate-in fade-in zoom-in duration-300">
                <div className="h-20 w-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">¡Asegurado Agregado!</h3>
                <p className="text-gray-500 max-w-sm mx-auto">
                  <span className="font-semibold text-emerald-600">{newAsegurado.nombre} {newAsegurado.paterno}</span> ha sido registrado exitosamente en el sistema.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Policy Context */}
                <div className={cn(
                  "flex items-center gap-3 p-4 rounded-xl transition-all duration-300",
                  selectedPoliza 
                    ? "bg-blue-50 border border-blue-100 text-blue-800" 
                    : "bg-amber-50 border border-amber-100 text-amber-800"
                )}>
                  {selectedPoliza ? (
                    <>
                      <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                        <Shield className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-blue-500">Póliza Seleccionada</p>
                        <p className="font-bold text-sm leading-tight">{selectedPoliza.polizaUnica} — {selectedPoliza.contratante}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                      <p className="text-sm font-semibold">
                        ⚠️ Selecciona una póliza en la pestaña de Pólizas para continuar.
                      </p>
                    </>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Section: Personal Info */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                      <User className="h-4 w-4 text-gray-400" />
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Información Personal</h4>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="nombre" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Nombre(s) *</Label>
                        <Input
                          id="nombre"
                          value={newAsegurado.nombre}
                          onChange={(e) => setNewAsegurado({...newAsegurado, nombre: e.target.value})}
                          placeholder="Ej: Juan"
                          className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paterno" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Apellido Paterno *</Label>
                        <Input
                          id="paterno"
                          value={newAsegurado.paterno}
                          onChange={(e) => setNewAsegurado({...newAsegurado, paterno: e.target.value})}
                          placeholder="Ej: Pérez"
                          className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="materno" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Apellido Materno</Label>
                        <Input
                          id="materno"
                          value={newAsegurado.materno}
                          onChange={(e) => setNewAsegurado({...newAsegurado, materno: e.target.value})}
                          placeholder="Ej: García"
                          className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="sexo" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Sexo *</Label>
                        <Select
                          id="sexo"
                          value={newAsegurado.sexo}
                          onChange={(e) => setNewAsegurado({...newAsegurado, sexo: e.target.value})}
                          options={[
                            { value: 'M', label: 'Masculino' },
                            { value: 'F', label: 'Femenino' }
                          ]}
                          className="bg-gray-50/50 border-gray-200 focus:bg-white transition-all rounded-lg h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="fechaNacimiento" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Fecha de Nacimiento *</Label>
                        <div className="relative">
                          <Input
                            id="fechaNacimiento"
                            type="date"
                            value={newAsegurado.fechaNacimiento}
                            onChange={(e) => setNewAsegurado({...newAsegurado, fechaNacimiento: e.target.value})}
                            className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11 pr-4"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tipoDocumento" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Tipo Identificación</Label>
                        <Select
                          id="tipoDocumento"
                          value={newAsegurado.tipoDocumento}
                          onChange={(e) => setNewAsegurado({...newAsegurado, tipoDocumento: e.target.value})}
                          options={[
                            { value: 'CURP', label: 'CURP' },
                            { value: 'INE', label: 'INE' },
                            { value: 'PASAPORTE', label: 'Pasaporte' }
                          ]}
                          className="bg-gray-50/50 border-gray-200 focus:bg-white transition-all rounded-lg h-11"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section: Documentation & Grouping */}
                  <div className="space-y-4 pt-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Documentación y Grupo</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="numeroDocumento" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Número de Documento</Label>
                        <div className="relative">
                          <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="numeroDocumento"
                            value={newAsegurado.numeroDocumento}
                            onChange={(e) => setNewAsegurado({...newAsegurado, numeroDocumento: e.target.value})}
                            placeholder="CURP / INE / Pasaporte"
                            className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11 pl-10"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subGrupo" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">SubGrupo de Asegurado</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="subGrupo"
                            value={newAsegurado.subGrupo}
                            onChange={(e) => setNewAsegurado({...newAsegurado, subGrupo: e.target.value})}
                            placeholder="Ej: 59 - CEAP CETIS 21"
                            className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11 pl-10"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section: Contact */}
                  <div className="space-y-4 pt-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Información de Contacto</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="telefono" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Teléfono</Label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="telefono"
                            value={newAsegurado.telefono}
                            onChange={(e) => setNewAsegurado({...newAsegurado, telefono: e.target.value})}
                            placeholder="(000) 000-0000"
                            className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11 pl-10"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-[11px] font-bold text-gray-500 uppercase tracking-wide ml-1">Correo Electrónico</Label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            value={newAsegurado.email}
                            onChange={(e) => setNewAsegurado({...newAsegurado, email: e.target.value})}
                            placeholder="correo@ejemplo.com"
                            className="bg-gray-50/50 border-gray-200 focus:bg-white focus:ring-emerald-500 focus:border-emerald-500 transition-all rounded-lg h-11 pl-10"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <DialogFooter className="pt-6 gap-3">
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowAddAsegurado(false)}
                    className="h-12 px-8 font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    className="h-12 px-10 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98]"
                    onClick={handleAddAsegurado}
                    disabled={!selectedPoliza || !newAsegurado.nombre || !newAsegurado.paterno || !newAsegurado.fechaNacimiento || addingAsegurado}
                  >
                    {addingAsegurado ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-3"></div>
                        Guardando...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5 mr-3" />
                        Dar de Alta Asegurado
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
