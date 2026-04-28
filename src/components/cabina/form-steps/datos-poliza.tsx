'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { DatosPoliza, TipoPoliza, NivelEscolar, ClasificacionPoliza, EstatusAsegurado, MetodoIdentificacion } from '@/types/domain';
import { Search, CheckCircle, XCircle, AlertCircle, FileText, Download, Loader2, ChevronDown, ChevronUp, Edit2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiSicasPdf, apiSicasVerify } from '@/lib/static-api';

interface DatosPolizaProps {
  data: Partial<DatosPoliza>;
  onChange: (data: Partial<DatosPoliza>) => void;
  errors: Record<string, string>;
}

interface VerificationResult {
  found: boolean;
  verified: boolean;
  data?: SICASPoliza;
  source?: string;
  message: string;
}

interface SICASPoliza {
  poliza: string;
  estado: string;
  compania: string;
  tipoPoliza: string;
  contratante: {
    codigo: string;
    nombre: string;
    rfc: string;
  };
  asegurado: {
    codigo: string;
    nombre: string;
    fechaNacimiento: string;
    parentesco: string;
  };
  coberturas: Array<{
    tipo: string;
    sumaAsegurada: number;
    deducible: number;
  }>;
  clausulas: Array<{
    codigo: string;
    tipo: string;
    descripcion: string;
    vigencia: string;
  }>;
  vigencia: {
    inicio: string;
    fin: string;
  };
  datosEscolares?: {
    subgrupo: string;
    planPagos: string;
    categoria: string;
    descripcion: string;
    nombreEscuela: string;
    nivel: string;
    grado: string;
    grupo: string;
  };
  primaTotal: number;
  moneda: string;
  verificadoEn: string;
}

const tipoPolizaOptions = [
  { value: '', label: 'Seleccione tipo de póliza' },
  { value: 'ESCUELA_PRIVADA', label: 'Escuela Privada' },
  { value: 'ESCUELA_PUBLICA', label: 'Escuela Pública' },
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'COLECTIVO', label: 'Colectivo' },
];

const nivelEscolarOptions = [
  { value: '', label: 'Seleccione nivel escolar' },
  { value: 'PREESCOLAR', label: 'Preescolar' },
  { value: 'PRIMARIA', label: 'Primaria' },
  { value: 'SECUNDARIA', label: 'Secundaria' },
  { value: 'MEDIA_SUPERIOR', label: 'Media Superior' },
  { value: 'POSGRADO', label: 'Posgrado' },
  { value: 'CENTRO_ATENCION', label: 'Centro de Atención' },
];

const clasificacionPolizaOptions = [
  { value: '', label: 'Seleccione clasificación' },
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'COLECTIVO', label: 'Colectivo' },
  { value: 'ESCOLAR', label: 'Escolar' },
  { value: 'GOBIERNO', label: 'Gobierno' },
];

const estatusAseguradoOptions = [
  { value: '', label: 'Seleccione estatus' },
  { value: 'VIGENTE', label: 'Vigente' },
  { value: 'CANCELADO', label: 'Cancelado' },
  { value: 'SUSPENDIDO', label: 'Suspendido' },
  { value: 'EN_REVISION', label: 'En Revisión' },
];

const metodoIdentificacionOptions = [
  { value: '', label: 'Seleccione método' },
  { value: 'INE', label: 'INE' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
  { value: 'CURP', label: 'CURP' },
  { value: 'CREDENCIAL_ESCOLAR', label: 'Credencial Escolar' },
  { value: 'OTRO', label: 'Otro' },
];

export function DatosPoliza({ data, onChange, errors }: DatosPolizaProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isVerificationExpanded, setIsVerificationExpanded] = useState(true);
  const [isManualEdit, setIsManualEdit] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(false);

  const handleChange = (field: keyof DatosPoliza, value: string | number | boolean | object) => {
    const newData = { ...data, [field]: value };

    // Clear nivelEscolar if tipoPoliza is not school-related
    if (field === 'tipoPoliza' && typeof value === 'string' && !value.startsWith('ESCUELA')) {
      newData.nivelEscolar = undefined;
    }

    // Clear verification when poliza changes
    if (field === 'poliza') {
      setVerificationResult(null);
    }

    onChange(newData);
  };

  const handleTextChange = (field: keyof DatosPoliza, value: string) => {
    handleChange(field, value.toUpperCase());
  };

  const handleVerifyPoliza = async () => {
    if (!data.poliza) return;

    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const ver = await apiSicasVerify({ poliza: data.poliza });
      // Keep the same UI expectations: VerificationResult-like shape
      const result: VerificationResult = {
        found: true,
        verified: ver.verificado,
        data: {
          poliza: data.poliza,
          estado: ver.verificado ? 'VIGENTE' : 'EN_REVISION',
          compania: 'THONA',
          tipoPoliza: String(data.tipoPoliza || 'INDIVIDUAL'),
          contratante: { codigo: String(data.codigoCliente || '0001'), nombre: String(data.contratante || 'Demo Contratante'), rfc: 'XAXX010101000' },
          asegurado: { codigo: String(data.codigoAsegurado || 'A-0001'), nombre: 'DEMO ASEGURADO', fechaNacimiento: '2008-01-01', parentesco: 'TITULAR' },
          coberturas: [{ tipo: 'GASTOS_MEDICOS', sumaAsegurada: 50000, deducible: 0 }],
          clausulas: [],
          vigencia: { inicio: '2026-01-01', fin: '2026-12-31' },
          primaTotal: 50000,
          moneda: 'MXN',
          verificadoEn: ver.fechaVerificacion,
          datosEscolares: data.tipoPoliza?.startsWith('ESCUELA')
            ? {
                subgrupo: 'A',
                planPagos: 'ANUAL',
                categoria: 'ESCOLAR',
                descripcion: 'Póliza escolar demo',
                nombreEscuela: 'ESCUELA DEMO',
                nivel: String(data.nivelEscolar || 'PRIMARIA'),
                grado: '3',
                grupo: 'B',
              }
            : undefined,
        },
        source: 'static',
        message: ver.verificado ? 'Verificación demo exitosa' : 'Verificación demo en revisión',
      };
      setVerificationResult(result);
      setIsVerificationExpanded(true);

      // Auto-fill form with verified data
      if (result.found && result.data) {
        const sicasData = result.data;
        // Create a mock PDF URL for the SICAS verification
        const mockPdfUrl = `about:blank`;
        onChange({
          ...data,
          poliza: sicasData.poliza,
          codigoCliente: sicasData.contratante.codigo,
          contratante: sicasData.contratante.nombre,
          codigoAsegurado: sicasData.asegurado.codigo,
          tipoPoliza: sicasData.tipoPoliza as TipoPoliza,
          nivelEscolar: sicasData.datosEscolares?.nivel as NivelEscolar,
          verificadoSICAS: true,
          verificacionSICAS: {
            verificado: true,
            fechaVerificacion: sicasData.verificadoEn,
            datosCompletos: sicasData as unknown as Record<string, unknown>,
            pdfUrl: mockPdfUrl,
          },
        });
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationResult({
        found: false,
        verified: false,
        message: 'Error al conectar con SICAS',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleGeneratePdf = async () => {
    if (!verificationResult?.data) return;

    setIsGeneratingPdf(true);
    try {
      const { pdfUrl } = await apiSicasPdf({
        polizaData: verificationResult.data,
        casoId: data.poliza,
      });
      // Keep download behavior: we generate a tiny html file locally
      const html = `<html><body><h1>Verificación de póliza (Demo)</h1><p>Poliza: ${data.poliza}</p><p>PDF URL: ${pdfUrl}</p></body></html>`;
      const blob = new Blob([html], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `verificacion_poliza_${data.poliza}.html`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Error al generar PDF');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const isSchoolPolicy = data.tipoPoliza?.startsWith('ESCUELA');

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-900">Datos de Póliza</h3>
        <p className="text-sm text-gray-500">Información de la póliza y aseguradora</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Póliza with Verify Button */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="poliza" required>Número de Póliza</Label>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Input
                id="poliza"
                placeholder="POL-2024-XXXXXX o 60947-00"
                value={data.poliza || ''}
                onChange={(e) => handleChange('poliza', e.target.value)}
                className={cn(
                  errors.poliza ? 'border-red-500' : '',
                  verificationResult?.verified ? 'border-green-500 bg-green-50 pr-10' : ''
                )}
              />
              {verificationResult?.verified && (
                <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-green-500" />
              )}
            </div>
            <Button
              type="button"
              onClick={handleVerifyPoliza}
              disabled={!data.poliza || isVerifying}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Verificando...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Verificar en SICAS
                </>
              )}
            </Button>
          </div>
          {errors.poliza && (
            <p className="text-xs text-red-500">{errors.poliza}</p>
          )}
        </div>

        {/* Collapsible Verification Result Card */}
        {verificationResult && (
          <div className="md:col-span-2">
            <Card className={cn(
              'border-2 overflow-hidden',
              verificationResult.verified 
                ? 'border-green-200 bg-green-50' 
                : 'border-red-200 bg-red-50'
            )}>
              {/* Header - Always visible, clickable to toggle */}
              <button
                type="button"
                onClick={() => setIsVerificationExpanded(!isVerificationExpanded)}
                className="w-full p-4 flex items-center justify-between hover:bg-opacity-80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {verificationResult.verified ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600" />
                  )}
                  <div className="text-left">
                    <h4 className={cn(
                      'font-semibold',
                      verificationResult.verified ? 'text-green-800' : 'text-red-800'
                    )}>
                      {verificationResult.verified ? 'Póliza Verificada' : 'Póliza No Encontrada'}
                    </h4>
                    <p className={cn(
                      'text-sm',
                      verificationResult.verified ? 'text-green-700' : 'text-red-700'
                    )}>
                      {verificationResult.message}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {verificationResult.source && (
                    <span className="text-xs bg-white px-2 py-1 rounded text-gray-600">
                      Fuente: {verificationResult.source}
                    </span>
                  )}
                  {isVerificationExpanded ? (
                    <ChevronUp className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  )}
                </div>
              </button>

              {/* Collapsible Content */}
              {isVerificationExpanded && verificationResult.data && (
                <CardContent className="p-4 pt-0 border-t border-green-200">
                  <div className="space-y-3">
                    {/* Key Policy Info - Compact Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs block">Estado</span>
                        <span className={cn(
                          'font-medium',
                          verificationResult.data.estado === 'VIGENTE' ? 'text-green-600' : 'text-orange-600'
                        )}>
                          {verificationResult.data.estado}
                        </span>
                      </div>
                      <div className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs block">Compañía</span>
                        <span className="font-medium text-gray-900">{verificationResult.data.compania}</span>
                      </div>
                      <div className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs block">Vigencia</span>
                        <span className="font-medium text-gray-900 text-xs">
                          {verificationResult.data.vigencia.inicio} - {verificationResult.data.vigencia.fin}
                        </span>
                      </div>
                      <div className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs block">Suma Asegurada</span>
                        <span className="font-medium text-gray-900">
                          ${verificationResult.data.primaTotal.toLocaleString()} {verificationResult.data.moneda}
                        </span>
                      </div>
                    </div>

                    {/* Contratante & Asegurado - Single Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs block">Contratante</span>
                        <span className="font-medium text-gray-900 text-sm">{verificationResult.data.contratante.nombre}</span>
                        <span className="text-xs text-gray-500 ml-2">RFC: {verificationResult.data.contratante.rfc}</span>
                      </div>
                      <div className="bg-white p-2 rounded">
                        <span className="text-gray-500 text-xs block">Asegurado</span>
                        <span className="font-medium text-gray-900 text-sm">{verificationResult.data.asegurado.nombre}</span>
                        <span className="text-xs text-gray-500 ml-2">Cód: {verificationResult.data.asegurado.codigo}</span>
                      </div>
                    </div>

                    {/* Coberturas - Compact */}
                    <div className="bg-white p-2 rounded">
                      <span className="text-gray-500 text-xs block mb-1">Coberturas</span>
                      <div className="flex flex-wrap gap-2">
                        {verificationResult.data.coberturas.map((cob, idx) => (
                          <span key={idx} className="inline-flex items-center text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                            {cob.tipo}: <strong className="ml-1">${cob.sumaAsegurada.toLocaleString()}</strong>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleGeneratePdf}
                        disabled={isGeneratingPdf}
                        className="text-xs"
                      >
                        {isGeneratingPdf ? (
                          <>
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            Generando...
                          </>
                        ) : (
                          <>
                            <Download className="h-3 w-3 mr-1" />
                            Descargar PDF
                          </>
                        )}
                      </Button>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setIsVerificationExpanded(false)}
                        className="text-xs"
                      >
                        <ChevronUp className="h-3 w-3 mr-1" />
                        Colapsar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        )}

        {/* Alert if not verified */}
        {data.poliza && !verificationResult?.verified && !isVerifying && (
          <div className="md:col-span-2 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm">
              Recuerde verificar la póliza en SICAS antes de continuar
            </span>
          </div>
        )}

        {/* Datos de Verificación — from Thona API or manual */}
        <div className="md:col-span-2 border border-gray-200 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-700">Datos de Verificación</h4>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => { setIsManualEdit(!isManualEdit); setVerificationOpen(true); }}
              className={cn(
                'text-xs',
                isManualEdit ? 'text-blue-700 border-blue-300 bg-blue-50' : ''
              )}
            >
              <Edit2 className="h-3 w-3 mr-1" />
              {isManualEdit ? 'Editando' : 'Editar'}
            </Button>
          </div>
          {!isManualEdit && !data.sumaAsegurada && !data.clasificacionPoliza && (
            <p className="text-xs text-gray-400 italic">
              Se llenará automáticamente al verificar en SICAS / Thona. Presione &quot;Editar&quot; para ingresar manualmente.
            </p>
          )}
          {(verificationOpen || isManualEdit || data.sumaAsegurada || data.deducible || data.clasificacionPoliza || data.estatusAsegurado || data.metodoIdentificacion) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Suma Asegurada */}
              <div className="space-y-1">
                <Label htmlFor="sumaAsegurada" className="text-xs">Suma Asegurada</Label>
                <Input
                  id="sumaAsegurada"
                  type="number"
                  placeholder="$0.00"
                  value={data.sumaAsegurada || ''}
                  onChange={(e) => handleChange('sumaAsegurada', e.target.value ? Number(e.target.value) : '')}
                  disabled={!isManualEdit && !!verificationResult?.verified}
                />
              </div>

              {/* Deducible */}
              <div className="space-y-1">
                <Label htmlFor="deducible" className="text-xs">Deducible</Label>
                <Input
                  id="deducible"
                  type="number"
                  placeholder="$0.00"
                  value={data.deducible || ''}
                  onChange={(e) => handleChange('deducible', e.target.value ? Number(e.target.value) : '')}
                  disabled={!isManualEdit && !!verificationResult?.verified}
                />
              </div>

              {/* Clasificación de la Póliza */}
              <div className="space-y-1">
                <Label htmlFor="clasificacionPoliza" className="text-xs">Clasificación de la Póliza</Label>
                <Select
                  id="clasificacionPoliza"
                  options={clasificacionPolizaOptions}
                  value={data.clasificacionPoliza || ''}
                  onChange={(e) => handleChange('clasificacionPoliza', e.target.value as ClasificacionPoliza)}
                  disabled={!isManualEdit && !!verificationResult?.verified}
                />
              </div>

              {/* Estatus Asegurado */}
              <div className="space-y-1">
                <Label htmlFor="estatusAsegurado" className="text-xs">Estatus Asegurado</Label>
                <Select
                  id="estatusAsegurado"
                  options={estatusAseguradoOptions}
                  value={data.estatusAsegurado || ''}
                  onChange={(e) => handleChange('estatusAsegurado', e.target.value as EstatusAsegurado)}
                  disabled={!isManualEdit && !!verificationResult?.verified}
                />
              </div>

              {/* Método de Identificación */}
              <div className="space-y-1">
                <Label htmlFor="metodoIdentificacion" className="text-xs">Método de Identificación</Label>
                <Select
                  id="metodoIdentificacion"
                  options={metodoIdentificacionOptions}
                  value={data.metodoIdentificacion || ''}
                  onChange={(e) => handleChange('metodoIdentificacion', e.target.value as MetodoIdentificacion)}
                  disabled={!isManualEdit && !!verificationResult?.verified}
                />
              </div>

              {/* Restricción de Nivel Hospitalario */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="restriccionNivelHospitalario"
                    checked={data.restriccionNivelHospitalario || false}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const newData = { ...data, restriccionNivelHospitalario: checked };
                      if (!checked) newData.restriccionNivelDetalle = '';
                      onChange(newData);
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                    disabled={!isManualEdit && !!verificationResult?.verified}
                  />
                  <Label htmlFor="restriccionNivelHospitalario" className="text-xs">Restricción Nivel Hospitalario</Label>
                </div>
                {data.restriccionNivelHospitalario && (
                  <Input
                    id="restriccionNivelDetalle"
                    placeholder="DETALLE DE LA RESTRICCIÓN"
                    value={data.restriccionNivelDetalle || ''}
                    onChange={(e) => handleTextChange('restriccionNivelDetalle', e.target.value)}
                    className="uppercase mt-1"
                    disabled={!isManualEdit && !!verificationResult?.verified}
                  />
                )}
              </div>

              {/* Póliza de Franquicia */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="polizaFranquicia"
                    checked={data.polizaFranquicia || false}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      const newData = { ...data, polizaFranquicia: checked };
                      if (!checked) newData.franquicia = '';
                      onChange(newData);
                    }}
                    className="w-4 h-4 text-blue-600 rounded"
                    disabled={!isManualEdit && !!verificationResult?.verified}
                  />
                  <Label htmlFor="polizaFranquicia" className="text-xs">Póliza de Franquicia</Label>
                </div>
                {data.polizaFranquicia && (
                  <Input
                    id="franquicia"
                    placeholder="NOMBRE DE LA FRANQUICIA"
                    value={data.franquicia || ''}
                    onChange={(e) => handleTextChange('franquicia', e.target.value)}
                    className="uppercase mt-1"
                    disabled={!isManualEdit && !!verificationResult?.verified}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Código Cliente */}
        <div className="space-y-2">
          <Label htmlFor="codigoCliente" required>Código de Cliente</Label>
          <Input
            id="codigoCliente"
            placeholder="Código del cliente"
            value={data.codigoCliente || ''}
            onChange={(e) => handleChange('codigoCliente', e.target.value)}
            className={errors.codigoCliente ? 'border-red-500' : ''}
          />
          {errors.codigoCliente && (
            <p className="text-xs text-red-500">{errors.codigoCliente}</p>
          )}
        </div>

        {/* Contratante */}
        <div className="space-y-2">
          <Label htmlFor="contratante" required>Contratante</Label>
          <Input
            id="contratante"
            placeholder="NOMBRE DEL CONTRATANTE"
            value={data.contratante || ''}
            onChange={(e) => handleTextChange('contratante', e.target.value)}
            className={`uppercase ${errors.contratante ? 'border-red-500' : ''}`}
          />
          {errors.contratante && (
            <p className="text-xs text-red-500">{errors.contratante}</p>
          )}
        </div>

        {/* Código Asegurado */}
        <div className="space-y-2">
          <Label htmlFor="codigoAsegurado" required>Código Asegurado</Label>
          <Input
            id="codigoAsegurado"
            placeholder="Código del asegurado"
            value={data.codigoAsegurado || ''}
            onChange={(e) => handleChange('codigoAsegurado', e.target.value)}
            className={errors.codigoAsegurado ? 'border-red-500' : ''}
          />
          {errors.codigoAsegurado && (
            <p className="text-xs text-red-500">{errors.codigoAsegurado}</p>
          )}
        </div>

        {/* Tipo de Póliza */}
        <div className="space-y-2">
          <Label htmlFor="tipoPoliza" required>Tipo de Póliza</Label>
          <Select
            id="tipoPoliza"
            options={tipoPolizaOptions}
            value={data.tipoPoliza || ''}
            onChange={(e) => handleChange('tipoPoliza', e.target.value as TipoPoliza)}
            className={errors.tipoPoliza ? 'border-red-500' : ''}
          />
          {errors.tipoPoliza && (
            <p className="text-xs text-red-500">{errors.tipoPoliza}</p>
          )}
        </div>

        {/* Nivel Escolar (conditional) */}
        {isSchoolPolicy && (
          <div className="space-y-2">
            <Label htmlFor="nivelEscolar" required>Nivel Escolar</Label>
            <Select
              id="nivelEscolar"
              options={nivelEscolarOptions}
              value={data.nivelEscolar || ''}
              onChange={(e) => handleChange('nivelEscolar', e.target.value as NivelEscolar)}
              className={errors.nivelEscolar ? 'border-red-500' : ''}
            />
            {errors.nivelEscolar && (
              <p className="text-xs text-red-500">{errors.nivelEscolar}</p>
            )}
          </div>
        )}

        {/* Nombre del Agente */}
        <div className="space-y-2">
          <Label htmlFor="nombreAgente">Nombre del Agente</Label>
          <Input
            id="nombreAgente"
            placeholder="NOMBRE DEL AGENTE (OPCIONAL)"
            value={data.nombreAgente || ''}
            onChange={(e) => handleTextChange('nombreAgente', e.target.value)}
            className="uppercase"
          />
        </div>
      </div>
    </div>
  );
}
