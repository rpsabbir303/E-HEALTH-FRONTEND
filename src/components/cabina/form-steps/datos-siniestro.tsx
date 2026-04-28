'use client';

import { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { DatosSiniestro, TipoLesion } from '@/types/domain';

interface DatosSiniestroProps {
  data: Partial<DatosSiniestro>;
  onChange: (data: Partial<DatosSiniestro>) => void;
  errors: Record<string, string>;
}

const tipoLesionOptions = [
  { value: '', label: 'Seleccione tipo de lesión' },
  { value: 'ATRAGANTAMIENTO', label: 'Atragantamiento' },
  { value: 'CONTUSION_GOLPE', label: 'Contusión / Golpe' },
  { value: 'DESGARRES', label: 'Desgarres' },
  { value: 'DIENTE_FLOJO_CAIDO', label: 'Diente Flojo / Caído' },
  { value: 'ESGUINCE_TORCEDURA', label: 'Esguince / Torcedura' },
  { value: 'FRACTURA_FISURA', label: 'Fractura / Fisura' },
  { value: 'INFLAMACION', label: 'Inflamación' },
  { value: 'INGESTA_NARIZ_OIDO', label: 'Ingesta Nariz / Oído' },
  { value: 'MACHACON_APLASTAMIENTO', label: 'Machacón / Aplastamiento' },
  { value: 'QUEMADURA', label: 'Quemadura' },
  { value: 'PICADURA_MORDEDURA', label: 'Picadura / Mordedura' },
  { value: 'TORCEDURA_ESGUINCE', label: 'Torcedura / Esguince' },
  { value: 'INTOXICACION', label: 'Intoxicación' },
  { value: 'OTRO', label: 'Otro' },
];

export function DatosSiniestro({ data, onChange, errors }: DatosSiniestroProps) {
  const handleChange = (field: keyof DatosSiniestro, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleTextChange = (field: keyof DatosSiniestro, value: string) => {
    handleChange(field, value.toUpperCase());
  };

  // Default tipoLesion to CONTUSION_GOLPE
  useEffect(() => {
    if (!data.tipoLesion) {
      onChange({ ...data, tipoLesion: 'CONTUSION_GOLPE' });
    }
  }, []);

  // Get today's date for max date validation
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Datos del Siniestro</h3>
        <p className="text-sm text-gray-500">Información del accidente o incidente</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fecha del Accidente */}
        <div className="space-y-2">
          <Label htmlFor="fechaAccidente" required>Fecha del Accidente</Label>
          <Input
            id="fechaAccidente"
            type="date"
            max={today}
            value={data.fechaAccidente || ''}
            onChange={(e) => handleChange('fechaAccidente', e.target.value)}
            className={errors.fechaAccidente ? 'border-red-500' : ''}
          />
          {errors.fechaAccidente && (
            <p className="text-xs text-red-500">{errors.fechaAccidente}</p>
          )}
        </div>

        {/* Hora del Accidente */}
        <div className="space-y-2">
          <Label htmlFor="horaAccidente" required>Hora del Accidente</Label>
          <Input
            id="horaAccidente"
            type="time"
            value={data.horaAccidente || ''}
            onChange={(e) => handleChange('horaAccidente', e.target.value)}
            className={errors.horaAccidente ? 'border-red-500' : ''}
          />
          {errors.horaAccidente && (
            <p className="text-xs text-red-500">{errors.horaAccidente}</p>
          )}
        </div>

        {/* Tipo de Lesión */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="tipoLesion" required>Tipo de Lesión</Label>
          <Select
            id="tipoLesion"
            options={tipoLesionOptions}
            value={data.tipoLesion || ''}
            onChange={(e) => handleChange('tipoLesion', e.target.value as TipoLesion)}
            className={errors.tipoLesion ? 'border-red-500' : ''}
          />
          {errors.tipoLesion && (
            <p className="text-xs text-red-500">{errors.tipoLesion}</p>
          )}
        </div>

        {/* Descripción del Siniestro */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="descripcion" required>Descripción del Siniestro</Label>
          <Textarea
            id="descripcion"
            placeholder="DESCRIBA DETALLADAMENTE CÓMO OCURRIÓ EL ACCIDENTE, INCLUYENDO LUGAR, CIRCUNSTANCIAS Y LESIONES OBSERVADAS..."
            value={data.descripcion || ''}
            onChange={(e) => handleTextChange('descripcion', e.target.value)}
            className={`min-h-[120px] uppercase ${errors.descripcion ? 'border-red-500' : ''}`}
            maxLength={500}
          />
          <div className="flex justify-between text-xs">
            {errors.descripcion ? (
              <p className="text-red-500">{errors.descripcion}</p>
            ) : (
              <span></span>
            )}
            <span className="text-gray-400">
              {data.descripcion?.length || 0} / 500 caracteres
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
