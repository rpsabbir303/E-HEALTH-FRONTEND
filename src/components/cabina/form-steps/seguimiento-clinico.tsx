'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DatosSeguimiento, TipoAtencion, CIE10Code } from '@/types/domain';
import { X, Search, Edit2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SeguimientoClinicoProps {
  data: Partial<DatosSeguimiento>;
  onChange: (data: Partial<DatosSeguimiento>) => void;
  errors: Record<string, string>;
}

const tipoAtencionOptions = [
  { value: 'AMBULATORIA', label: 'Ambulatoria' },
  { value: 'HOSPITALIZACION', label: 'Hospitalización' },
  { value: 'URGENCIAS', label: 'Urgencias' },
];

// Default CPT code for urgencias
const DEFAULT_CPT = {
  codigo: '99284',
  descripcion: 'Atención en el servicio de urgencias (moderada complejidad)',
};

// Mock CIE-10 codes for demo
const mockCIE10Codes: CIE10Code[] = [
  { codigo: 'S92.0', descripcion: 'Fractura del calcáneo' },
  { codigo: 'S93.4', descripcion: 'Esguince y torcedura del tobillo' },
  { codigo: 'S82.0', descripcion: 'Fractura de la rótula' },
  { codigo: 'S83.0', descripcion: 'Luxación de la rótula' },
  { codigo: 'S61.0', descripcion: 'Herida del dedo de la mano' },
  { codigo: 'S00.0', descripcion: 'Traumatismo superficial del cuero cabelludo' },
  { codigo: 'S02.0', descripcion: 'Fractura de la bóveda del cráneo' },
  { codigo: 'S06.0', descripcion: 'Conmoción cerebral' },
  { codigo: 'S42.0', descripcion: 'Fractura de la clavícula' },
  { codigo: 'S52.0', descripcion: 'Fractura de la cabeza del radio' },
  { codigo: 'T14.0', descripcion: 'Traumatismo superficial de región no especificada' },
  { codigo: 'T14.1', descripcion: 'Herida de región del cuerpo no especificada' },
  { codigo: 'S90.0', descripcion: 'Contusión del tobillo' },
  { codigo: 'S90.3', descripcion: 'Contusión de otras partes y las no especificadas del pie' },
  { codigo: 'S99.7', descripcion: 'Traumatismos múltiples del pie y del tobillo' },
];

export function SeguimientoClinico({ data, onChange, errors }: SeguimientoClinicoProps) {
  const [cie10Search, setCie10Search] = useState('');
  const [showCie10List, setShowCie10List] = useState(false);
  const [isEditingMedico, setIsEditingMedico] = useState(false);
  const [medicoInput, setMedicoInput] = useState('');

  // Set defaults on mount
  useEffect(() => {
    const updates: Partial<DatosSeguimiento> = {};
    
    // Default tipoAtencion to AMBULATORIA
    if (!data.tipoAtencion) {
      updates.tipoAtencion = 'AMBULATORIA';
    }
    
    // Default medicoTratante to N/A
    if (!data.medicoTratante) {
      updates.medicoTratante = 'N/A';
    }
    
    // Default CPT code
    if (!data.cptCodes || data.cptCodes.length === 0) {
      updates.cptCodes = [`${DEFAULT_CPT.codigo} - ${DEFAULT_CPT.descripcion}`];
    }
    
    if (Object.keys(updates).length > 0) {
      onChange({ ...data, ...updates });
    }
  }, []);

  const handleChange = (field: keyof DatosSeguimiento, value: unknown) => {
    onChange({ ...data, [field]: value });
  };

  const addCIE10Code = (code: CIE10Code) => {
    const currentCodes = data.cie10Codes || [];
    if (!currentCodes.find(c => c.codigo === code.codigo)) {
      handleChange('cie10Codes', [...currentCodes, code]);
    }
    setCie10Search('');
    setShowCie10List(false);
  };

  const removeCIE10Code = (codigo: string) => {
    const currentCodes = data.cie10Codes || [];
    handleChange('cie10Codes', currentCodes.filter(c => c.codigo !== codigo));
  };

  const handleEditMedico = () => {
    setMedicoInput(data.medicoTratante === 'N/A' ? '' : data.medicoTratante || '');
    setIsEditingMedico(true);
  };

  const handleSaveMedico = () => {
    handleChange('medicoTratante', (medicoInput.trim() || 'N/A').toUpperCase());
    setIsEditingMedico(false);
  };

  const filteredCIE10 = mockCIE10Codes.filter(
    c => 
      c.codigo.toLowerCase().includes(cie10Search.toLowerCase()) ||
      c.descripcion.toLowerCase().includes(cie10Search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Seguimiento Clínico</h3>
        <p className="text-sm text-gray-500">Información médica y codificación</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Médico Tratante - Default N/A with Edit button */}
        <div className="space-y-2">
          <Label htmlFor="medicoTratante">Médico Tratante</Label>
          {isEditingMedico ? (
            <div className="flex gap-2">
              <Input
                id="medicoTratante"
                placeholder="NOMBRE DEL MÉDICO"
                value={medicoInput}
                onChange={(e) => setMedicoInput(e.target.value.toUpperCase())}
                className="uppercase"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveMedico()}
                autoFocus
              />
              <Button type="button" size="sm" onClick={handleSaveMedico}>
                <Check className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className={cn(
                "flex-1 px-3 py-2 rounded-md border bg-gray-50",
                data.medicoTratante === 'N/A' ? 'text-gray-500 italic' : 'text-gray-900'
              )}>
                {data.medicoTratante || 'N/A'}
              </div>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={handleEditMedico}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            </div>
          )}
          <p className="text-xs text-gray-500">
            Se asigna N/A ya que se asigna un hospital, no un médico particular
          </p>
        </div>

        {/* Habitación */}
        <div className="space-y-2">
          <Label htmlFor="habitacion">Habitación</Label>
          <Input
            id="habitacion"
            placeholder="NÚMERO DE HABITACIÓN (OPCIONAL)"
            value={data.habitacion || ''}
            onChange={(e) => handleChange('habitacion', (e.target.value).toUpperCase())}
            className="uppercase"
          />
        </div>

        {/* Tipo de Atención - Default AMBULATORIA */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="tipoAtencion" required>Tipo de Atención</Label>
          <Select
            id="tipoAtencion"
            options={tipoAtencionOptions}
            value={data.tipoAtencion || 'AMBULATORIA'}
            onChange={(e) => handleChange('tipoAtencion', e.target.value as TipoAtencion)}
            className={errors.tipoAtencion ? 'border-red-500' : ''}
          />
          {errors.tipoAtencion && (
            <p className="text-xs text-red-500">{errors.tipoAtencion}</p>
          )}
        </div>

        {/* CIE-10 Codes */}
        <div className="space-y-2 md:col-span-2">
          <Label required>Códigos CIE-10</Label>
          <p className="text-xs text-gray-500 mb-2">
            Agregue la parte lesionada, seleccione lo similar al accidente
          </p>
          
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar código CIE-10..."
              value={cie10Search}
              onChange={(e) => {
                setCie10Search(e.target.value);
                setShowCie10List(e.target.value.length > 0);
              }}
              onFocus={() => cie10Search && setShowCie10List(true)}
              className="pl-10"
            />
            
            {/* Dropdown */}
            {showCie10List && (
              <div className="absolute z-[200] w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                {filteredCIE10.length > 0 ? (
                  filteredCIE10.map((code) => (
                    <button
                      key={code.codigo}
                      type="button"
                      className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                      onClick={() => addCIE10Code(code)}
                    >
                      <span className="font-mono text-sm font-medium text-blue-600">{code.codigo}</span>
                      <span className="text-sm text-gray-600">{code.descripcion}</span>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-2 text-sm text-gray-500">
                    No se encontraron códigos
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selected Codes */}
          <div className="flex flex-wrap gap-2 mt-2">
            {(data.cie10Codes || []).map((code) => (
              <Badge key={code.codigo} variant="secondary" className="px-3 py-1">
                <span className="font-mono font-medium">{code.codigo}</span>
                <span className="mx-1 text-gray-400">-</span>
                <span className="text-xs">{code.descripcion}</span>
                <button
                  type="button"
                  onClick={() => removeCIE10Code(code.codigo)}
                  className="ml-2 hover:text-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          
          {errors.cie10Codes && (
            <p className="text-xs text-red-500">{errors.cie10Codes}</p>
          )}
        </div>

        {/* CPT Code - Fixed value */}
        <div className="space-y-2 md:col-span-2">
          <Label>Código CPT</Label>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-bold text-blue-700">{DEFAULT_CPT.codigo}</span>
              <span className="text-sm text-blue-800">{DEFAULT_CPT.descripcion}</span>
            </div>
            <p className="text-xs text-blue-600 mt-1">
              CPT asignado automáticamente para urgencias de moderada complejidad
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
