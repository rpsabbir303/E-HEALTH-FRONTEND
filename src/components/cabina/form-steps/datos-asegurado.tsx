'use client';

import { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Asegurado } from '@/types/domain';

interface DatosAseguradoProps {
  data: Partial<Asegurado>;
  onChange: (data: Partial<Asegurado>) => void;
  errors: Record<string, string>;
}

function calculateAge(birthDate: string): { years: number; months: number } {
  if (!birthDate) return { years: 0, months: 0 };
  
  const birth = new Date(birthDate);
  const today = new Date();
  
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  
  if (months < 0) {
    years--;
    months += 12;
  }
  
  if (today.getDate() < birth.getDate()) {
    months--;
    if (months < 0) {
      years--;
      months += 12;
    }
  }
  
  return { years, months: years * 12 + months };
}

export function DatosAsegurado({ data, onChange, errors }: DatosAseguradoProps) {
  const handleChange = (field: keyof Asegurado, value: string) => {
    const newData = { ...data, [field]: value };

    // Auto-calculate age when birth date changes
    if (field === 'fechaNacimiento' && value) {
      const { years, months } = calculateAge(value);
      newData.edadAnios = years;
      newData.edadMeses = months;
    }

    onChange(newData);
  };

  const handleTextChange = (field: keyof Asegurado, value: string) => {
    handleChange(field, value.toUpperCase());
  };

  const age = data.fechaNacimiento ? calculateAge(data.fechaNacimiento) : null;

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Datos del Asegurado</h3>
        <p className="text-sm text-gray-500">Información personal del beneficiario</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Nombre */}
        <div className="space-y-2">
          <Label htmlFor="nombre" required>Nombre(s)</Label>
          <Input
            id="nombre"
            placeholder="NOMBRE(S)"
            value={data.nombre || ''}
            onChange={(e) => handleTextChange('nombre', e.target.value)}
            className={`uppercase ${errors.nombre ? 'border-red-500' : ''}`}
          />
          {errors.nombre && (
            <p className="text-xs text-red-500">{errors.nombre}</p>
          )}
        </div>

        {/* Paterno */}
        <div className="space-y-2">
          <Label htmlFor="paterno" required>Apellido Paterno</Label>
          <Input
            id="paterno"
            placeholder="APELLIDO PATERNO"
            value={data.paterno || ''}
            onChange={(e) => handleTextChange('paterno', e.target.value)}
            className={`uppercase ${errors.paterno ? 'border-red-500' : ''}`}
          />
          {errors.paterno && (
            <p className="text-xs text-red-500">{errors.paterno}</p>
          )}
        </div>

        {/* Materno */}
        <div className="space-y-2">
          <Label htmlFor="materno">Apellido Materno</Label>
          <Input
            id="materno"
            placeholder="APELLIDO MATERNO"
            value={data.materno || ''}
            onChange={(e) => handleTextChange('materno', e.target.value)}
            className="uppercase"
          />
        </div>

        {/* Sexo */}
        <div className="space-y-2">
          <Label required>Sexo</Label>
          <div className="flex gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="sexo"
                value="M"
                checked={data.sexo === 'M'}
                onChange={() => handleChange('sexo', 'M')}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm">Masculino</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="sexo"
                value="F"
                checked={data.sexo === 'F'}
                onChange={() => handleChange('sexo', 'F')}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm">Femenino</span>
            </label>
          </div>
          {errors.sexo && (
            <p className="text-xs text-red-500">{errors.sexo}</p>
          )}
        </div>

        {/* Fecha Nacimiento */}
        <div className="space-y-2">
          <Label htmlFor="fechaNacimiento" required>Fecha de Nacimiento</Label>
          <Input
            id="fechaNacimiento"
            type="date"
            value={data.fechaNacimiento || ''}
            onChange={(e) => handleChange('fechaNacimiento', e.target.value)}
            className={errors.fechaNacimiento ? 'border-red-500' : ''}
          />
          {errors.fechaNacimiento && (
            <p className="text-xs text-red-500">{errors.fechaNacimiento}</p>
          )}
        </div>

        {/* Edad (calculated) */}
        <div className="space-y-2">
          <Label>Edad</Label>
          <div className="h-10 px-3 py-2 bg-gray-100 rounded-md text-sm text-gray-700 flex items-center">
            {age ? (
              age.years > 0 
                ? `${age.years} año${age.years > 1 ? 's' : ''}`
                : `${age.months} meses`
            ) : (
              <span className="text-gray-400">Se calculará automáticamente</span>
            )}
          </div>
        </div>

        {/* Teléfono */}
        <div className="space-y-2">
          <Label htmlFor="telefono">Teléfono</Label>
          <Input
            id="telefono"
            type="tel"
            placeholder="Teléfono del asegurado"
            value={data.telefono || ''}
            onChange={(e) => handleChange('telefono', e.target.value)}
          />
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="correo@ejemplo.com"
            value={data.email || ''}
            onChange={(e) => handleChange('email', e.target.value)}
          />
        </div>

        {/* Familiar Responsable */}
        <div className="space-y-2">
          <Label htmlFor="familiarResponsable">Familiar Responsable</Label>
          <Input
            id="familiarResponsable"
            placeholder="NOMBRE DEL FAMILIAR RESPONSABLE"
            value={data.familiarResponsable || ''}
            onChange={(e) => handleTextChange('familiarResponsable', e.target.value)}
            className="uppercase"
          />
        </div>
      </div>
    </div>
  );
}
