'use client';

import { useState, useEffect, useMemo } from 'react';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Hospital, HospitalEmailData, Asegurado, DatosPoliza, DatosSiniestro, DatosReporte } from '@/types/domain';
import {
  MapPin,
  Building2,
  Search,
  Loader2,
  Phone,
  Clock,
  Stethoscope,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiGetHospitales } from '@/lib/static-api';

interface HospitalEmailProps {
  data: Partial<HospitalEmailData>;
  onChange: (data: Partial<HospitalEmailData>) => void;
  errors: Record<string, string>;
  // Case context for email generation
  casoId?: string;
  asegurado?: Partial<Asegurado>;
  datosPoliza?: Partial<DatosPoliza>;
  datosSiniestro?: Partial<DatosSiniestro>;
  datosReporte?: Partial<DatosReporte>;
}

// Map state abbreviations from Step 1 to full names used in hospital data
const ENTIDAD_MAP: Record<string, string> = {
  AGS: 'Aguascalientes', BC: 'Baja California', BCS: 'Baja California Sur',
  CAM: 'Campeche', CHIS: 'Chiapas', CHIH: 'Chihuahua', COAH: 'Coahuila',
  COL: 'Colima', CDMX: 'Ciudad de México', DGO: 'Durango', GTO: 'Guanajuato',
  GRO: 'Guerrero', HGO: 'Hidalgo', JAL: 'Jalisco', MEX: 'Estado de México',
  MICH: 'Michoacán', MOR: 'Morelos', NAY: 'Nayarit', NL: 'Nuevo León',
  OAX: 'Oaxaca', PUE: 'Puebla', QRO: 'Querétaro', QROO: 'Quintana Roo',
  SLP: 'San Luis Potosí', SIN: 'Sinaloa', SON: 'Sonora', TAB: 'Tabasco',
  TAM: 'Tamaulipas', TLAX: 'Tlaxcala', VER: 'Veracruz', YUC: 'Yucatán', ZAC: 'Zacatecas',
};

export function HospitalEmail({
  data,
  onChange,
  errors,
  casoId = 'CASO_NUEVO',
  asegurado,
  datosPoliza,
  datosSiniestro,
  datosReporte
}: HospitalEmailProps) {
  const [allHospitals, setAllHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [filterMunicipio, setFilterMunicipio] = useState('');

  useEffect(() => {
    fetchHospitals();
  }, []);

  useEffect(() => {
    if (data.hospitalId && allHospitals.length > 0) {
      const found = allHospitals.find(h => h.id === data.hospitalId);
      if (found) {
        setSelectedHospital(found);
        setSearchQuery(found.nombre);
      }
    }
  }, [data.hospitalId, allHospitals]);

  // Auto-populate filters from Step 1 (Datos del Reporte) when hospitals load
  const [filtersInitialized, setFiltersInitialized] = useState(false);
  useEffect(() => {
    if (filtersInitialized || allHospitals.length === 0 || data.hospitalId) return;
    setFiltersInitialized(true);

    if (datosReporte?.entidadFederativa) {
      const estadoFull = ENTIDAD_MAP[datosReporte.entidadFederativa] || '';
      // Only set if the state exists in hospital data
      const hasEstado = allHospitals.some(h => h.estado === estadoFull);
      if (hasEstado) {
        setFilterEstado(estadoFull);
        // Try to match municipio from Step 1 (uppercase free text) to hospital data
        if (datosReporte.municipio) {
          const reportMun = datosReporte.municipio.toLowerCase();
          const matchedMun = allHospitals.find(
            h => h.estado === estadoFull && h.municipio.toLowerCase() === reportMun
          );
          if (matchedMun) {
            setFilterMunicipio(matchedMun.municipio);
          }
        }
      }
    }
  }, [allHospitals, datosReporte, filtersInitialized, data.hospitalId]);

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const hospitals = await apiGetHospitales({ convenioActivo: true });
      setAllHospitals(hospitals || []);
    } catch (error) {
      console.error('Error fetching hospitals:', error);
      setAllHospitals([]);
    } finally {
      setLoading(false);
    }
  };

  // Unique states and cities for filters
  const estados = useMemo(() => {
    const unique = Array.from(new Set(allHospitals.map(h => h.estado).filter(Boolean))).sort();
    return [{ value: '', label: 'Todos los estados' }, ...unique.map(e => ({ value: e, label: e }))];
  }, [allHospitals]);

  const municipios = useMemo(() => {
    const filtered = filterEstado
      ? allHospitals.filter(h => h.estado === filterEstado)
      : allHospitals;
    const unique = Array.from(new Set(filtered.map(h => h.municipio).filter(Boolean))).sort();
    return [{ value: '', label: 'Todos los municipios' }, ...unique.map(m => ({ value: m, label: m }))];
  }, [allHospitals, filterEstado]);

  // Filter and sort: city/CP matches first, then state, then rest
  const filteredHospitals = useMemo(() => {
    let results = allHospitals;

    // Apply state filter
    if (filterEstado) {
      results = results.filter(h => h.estado === filterEstado);
    }

    // Apply city filter
    if (filterMunicipio) {
      results = results.filter(h => h.municipio === filterMunicipio);
    }

    // Apply text search
    if (searchQuery && searchQuery.length >= 2) {
      const query = searchQuery.toLowerCase();
      results = results.filter(h =>
        h.nombre.toLowerCase().includes(query) ||
        h.municipio?.toLowerCase().includes(query) ||
        h.estado?.toLowerCase().includes(query) ||
        h.direccion?.toLowerCase().includes(query) ||
        h.codigoPostal?.includes(query)
      );
    }

    // Sort: city matches first (if municipio from datosReporte context), then by name
    // Priority: PRIMERA > SEGUNDA > TERCERA
    const opcionOrder: Record<string, number> = { PRIMERA: 0, SEGUNDA: 1, TERCERA: 2 };
    results.sort((a, b) => {
      const oa = opcionOrder[a.opcion] ?? 3;
      const ob = opcionOrder[b.opcion] ?? 3;
      if (oa !== ob) return oa - ob;
      return a.nombre.localeCompare(b.nombre);
    });

    return results;
  }, [searchQuery, allHospitals, filterEstado, filterMunicipio]);

  const handleSelectHospital = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setSearchQuery(hospital.nombre);
    onChange({
      hospitalId: hospital.id,
      hospitalNombre: hospital.nombre,
      hospitalEmail: hospital.email,
      emailEnviado: data.emailEnviado || false,
    });
  };

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'ALTO': return 'bg-orange-100 text-orange-700';
      case 'MEDIO': return 'bg-green-100 text-green-700';
      case 'BASICO': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getOpcionColor = (opcion: string) => {
    switch (opcion) {
      case 'PRIMERA': return 'border-blue-300 text-blue-700 bg-blue-50';
      case 'SEGUNDA': return 'border-yellow-300 text-yellow-700 bg-yellow-50';
      case 'TERCERA': return 'border-gray-300 text-gray-600 bg-gray-50';
      default: return '';
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Selección de Hospital</h3>
        <p className="text-sm text-gray-500">Busque y seleccione el hospital para la atención del asegurado</p>
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <Label htmlFor="filter-estado" className="text-xs font-medium text-gray-600 mb-1 block">Estado</Label>
          <Select
            id="filter-estado"
            options={estados}
            value={filterEstado}
            onChange={(e) => {
              setFilterEstado(e.target.value);
              setFilterMunicipio(''); // Reset city when state changes
            }}
          />
        </div>
        <div>
          <Label htmlFor="filter-municipio" className="text-xs font-medium text-gray-600 mb-1 block">Ciudad / Municipio</Label>
          <Select
            id="filter-municipio"
            options={municipios}
            value={filterMunicipio}
            onChange={(e) => setFilterMunicipio(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="hospital-search" className="text-xs font-medium text-gray-600 mb-1 block">Buscar</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input
              id="hospital-search"
              type="text"
              placeholder="Nombre, dirección o CP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          <span className="ml-2 text-sm text-gray-500">Cargando hospitales...</span>
        </div>
      )}

      {/* Results count */}
      {!loading && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            {filteredHospitals.length} hospital{filteredHospitals.length !== 1 ? 'es' : ''} encontrado{filteredHospitals.length !== 1 ? 's' : ''}
          </p>
          {(filterEstado || filterMunicipio || searchQuery) && (
            <button
              type="button"
              className="text-xs text-blue-600 hover:underline"
              onClick={() => { setFilterEstado(''); setFilterMunicipio(''); setSearchQuery(''); }}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Hospital List */}
      {!loading && (
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {filteredHospitals.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              No se encontraron hospitales con los filtros aplicados.
            </div>
          ) : (
            filteredHospitals.map((hospital) => (
              <Card
                key={hospital.id}
                className={cn(
                  "cursor-pointer transition-all border shadow-none",
                  selectedHospital?.id === hospital.id
                    ? "ring-1 ring-blue-500 bg-blue-50/50 border-blue-200"
                    : "hover:bg-gray-50 border-gray-100"
                )}
                onClick={() => handleSelectHospital(hospital)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      {/* Row 1: Name + Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-900 text-sm">{hospital.nombre}</span>
                        <Badge className={cn("text-[9px] px-1.5 py-0 h-4", getNivelColor(hospital.nivel))}>
                          {hospital.nivel}
                        </Badge>
                        <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0 h-4", getOpcionColor(hospital.opcion))}>
                          {hospital.opcion}
                        </Badge>
                      </div>

                      {/* Row 2: Location */}
                      <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>
                          {hospital.municipio && hospital.estado
                            ? `${hospital.municipio}, ${hospital.estado}`
                            : hospital.estado || hospital.municipio || 'Ubicación no disponible'}
                        </span>
                      </div>

                      {/* Row 3: Address */}
                      {hospital.direccion && (
                        <div className="text-xs text-gray-400 mt-0.5 ml-4">
                          {hospital.direccion}
                        </div>
                      )}

                      {/* Row 4: Phone + Details */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5">
                        {hospital.telefono && (
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Phone className="h-3 w-3 shrink-0" />
                            {hospital.telefono}
                          </div>
                        )}
                        {hospital.horarios && (
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="h-3 w-3 shrink-0" />
                            {hospital.horarios}
                          </div>
                        )}
                      </div>

                      {/* Row 5: Especialidades */}
                      {hospital.especialidades && (() => {
                        // Handle both array format and object format {key: boolean}
                        const specs: string[] = Array.isArray(hospital.especialidades)
                          ? hospital.especialidades
                          : Object.entries(hospital.especialidades as unknown as Record<string, boolean>)
                              .filter(([, v]) => v)
                              .map(([k]) => k.replace(/_/g, ' '));
                        if (specs.length === 0) return null;
                        return (
                          <div className="flex items-start gap-1 mt-1.5">
                            <Stethoscope className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
                            <div className="flex flex-wrap gap-1">
                              {specs.slice(0, 5).map((esp, i) => (
                                <span key={i} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded capitalize">
                                  {esp}
                                </span>
                              ))}
                              {specs.length > 5 && (
                                <span className="text-[10px] text-gray-400">+{specs.length - 5} más</span>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {errors.hospitalId && (
        <p className="text-xs text-red-500 mt-1">{errors.hospitalId}</p>
      )}

      {/* Selected Hospital Summary */}
      {selectedHospital && (
        <Card className="bg-blue-50/50 border-blue-100">
          <CardContent className="p-3">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-blue-600 font-medium">Hospital seleccionado</p>
                <p className="text-sm font-semibold text-blue-900">{selectedHospital.nombre}</p>
                <p className="text-xs text-blue-700 mt-0.5">
                  {selectedHospital.municipio}, {selectedHospital.estado} — Tel: {selectedHospital.telefono}
                </p>
                <p className="text-xs text-blue-600 mt-0.5">{selectedHospital.direccion}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
