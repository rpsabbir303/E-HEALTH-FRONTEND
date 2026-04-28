'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { DatosReporte, TipoContacto } from '@/types/domain';

interface DatosGeneralesProps {
  data: Partial<DatosReporte>;
  onChange: (data: Partial<DatosReporte>) => void;
  errors: Record<string, string>;
}

const tipoContactoOptions = [
  { value: 'HOSPITAL', label: 'Hospital' },
  { value: 'BENEFICIARIO', label: 'Beneficiario' },
  { value: 'AGENTE_INSTITUCION', label: 'Agente o Institución' },
  { value: 'OTRO', label: 'Otro' },
];

const entidadOptions = [
  { value: '', label: 'Seleccione una entidad' },
  { value: 'AGS', label: 'Aguascalientes' },
  { value: 'BC', label: 'Baja California' },
  { value: 'BCS', label: 'Baja California Sur' },
  { value: 'CAM', label: 'Campeche' },
  { value: 'CHIS', label: 'Chiapas' },
  { value: 'CHIH', label: 'Chihuahua' },
  { value: 'COAH', label: 'Coahuila' },
  { value: 'COL', label: 'Colima' },
  { value: 'CDMX', label: 'Ciudad de México' },
  { value: 'DGO', label: 'Durango' },
  { value: 'GTO', label: 'Guanajuato' },
  { value: 'GRO', label: 'Guerrero' },
  { value: 'HGO', label: 'Hidalgo' },
  { value: 'JAL', label: 'Jalisco' },
  { value: 'MEX', label: 'Estado de México' },
  { value: 'MICH', label: 'Michoacán' },
  { value: 'MOR', label: 'Morelos' },
  { value: 'NAY', label: 'Nayarit' },
  { value: 'NL', label: 'Nuevo León' },
  { value: 'OAX', label: 'Oaxaca' },
  { value: 'PUE', label: 'Puebla' },
  { value: 'QRO', label: 'Querétaro' },
  { value: 'QROO', label: 'Quintana Roo' },
  { value: 'SLP', label: 'San Luis Potosí' },
  { value: 'SIN', label: 'Sinaloa' },
  { value: 'SON', label: 'Sonora' },
  { value: 'TAB', label: 'Tabasco' },
  { value: 'TAM', label: 'Tamaulipas' },
  { value: 'TLAX', label: 'Tlaxcala' },
  { value: 'VER', label: 'Veracruz' },
  { value: 'YUC', label: 'Yucatán' },
  { value: 'ZAC', label: 'Zacatecas' },
];

export function DatosGenerales({ data, onChange, errors }: DatosGeneralesProps) {
  const handleChange = (field: keyof DatosReporte, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleTextChange = (field: keyof DatosReporte, value: string) => {
    onChange({ ...data, [field]: value.toUpperCase() });
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Datos Generales</h3>
        <p className="text-sm text-gray-500">Información del reporte y contacto</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Reportado Por */}
        <div className="space-y-2">
          <Label htmlFor="reportadoPor" required>Reportado por</Label>
          <Input
            id="reportadoPor"
            placeholder="NOMBRE DE QUIEN REPORTA"
            value={data.reportadoPor || ''}
            onChange={(e) => handleTextChange('reportadoPor', e.target.value)}
            className={`uppercase ${errors.reportadoPor ? 'border-red-500' : ''}`}
          />
          {errors.reportadoPor && (
            <p className="text-xs text-red-500">{errors.reportadoPor}</p>
          )}
        </div>

        {/* Tipo de Contacto */}
        <div className="space-y-2">
          <Label htmlFor="tipoContacto" required>Tipo de contacto</Label>
          <Select
            id="tipoContacto"
            options={tipoContactoOptions}
            value={data.tipoContacto || ''}
            onChange={(e) => handleChange('tipoContacto', e.target.value as TipoContacto)}
            placeholder="Seleccione tipo"
            className={errors.tipoContacto ? 'border-red-500' : ''}
          />
          {errors.tipoContacto && (
            <p className="text-xs text-red-500">{errors.tipoContacto}</p>
          )}
        </div>

        {/* Teléfono de Contacto */}
        <div className="space-y-2">
          <Label htmlFor="telefonoContacto" required>Teléfono de contacto</Label>
          <Input
            id="telefonoContacto"
            type="tel"
            placeholder="55 1234 5678"
            value={data.telefonoContacto || ''}
            onChange={(e) => handleChange('telefonoContacto', e.target.value)}
            className={errors.telefonoContacto ? 'border-red-500' : ''}
          />
          {errors.telefonoContacto && (
            <p className="text-xs text-red-500">{errors.telefonoContacto}</p>
          )}
        </div>

        {/* Entidad Federativa */}
        <div className="space-y-2">
          <Label htmlFor="entidadFederativa" required>Entidad Federativa</Label>
          <Select
            id="entidadFederativa"
            options={entidadOptions}
            value={data.entidadFederativa || ''}
            onChange={(e) => handleChange('entidadFederativa', e.target.value)}
            className={errors.entidadFederativa ? 'border-red-500' : ''}
          />
          {errors.entidadFederativa && (
            <p className="text-xs text-red-500">{errors.entidadFederativa}</p>
          )}
        </div>

        {/* Municipio */}
        <div className="space-y-2">
          <Label htmlFor="municipio">Municipio</Label>
          <Input
            id="municipio"
            placeholder="MUNICIPIO O DELEGACIÓN"
            value={data.municipio || ''}
            onChange={(e) => handleTextChange('municipio', e.target.value)}
            className={`uppercase ${errors.municipio ? 'border-red-500' : ''}`}
          />
          {errors.municipio && (
            <p className="text-xs text-red-500">{errors.municipio}</p>
          )}
        </div>

        {/* Código Postal */}
        <div className="space-y-2">
          <Label htmlFor="codigoPostal">Código Postal</Label>
          <Input
            id="codigoPostal"
            placeholder="00000"
            maxLength={5}
            value={data.codigoPostal || ''}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 5);
              handleChange('codigoPostal', val);
            }}
          />
        </div>
      </div>
    </div>
  );
}
