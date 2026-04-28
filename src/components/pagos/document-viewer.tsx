'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Download, 
  Printer, 
  ZoomIn, 
  ZoomOut,
  CheckCircle,
  FileText,
  Shield,
  Receipt,
  UserCheck,
  Building2
} from 'lucide-react';
import { CasoDocument, Caso } from '@/types/domain';
import { cn } from '@/lib/utils';

interface DocumentViewerProps {
  open: boolean;
  onClose: () => void;
  document: CasoDocument | null;
  caso?: Caso;
}

export function DocumentViewer({ open, onClose, document, caso }: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100);

  if (!document) return null;

  const renderMockContent = () => {
    switch (document.tipo) {
      case 'SICAS_VERIFICACION':
        return <SicasVerificationMock caso={caso} />;
      case 'IDENTIFICACION':
        return <IdentificacionMock caso={caso} />;
      case 'DICTAMEN':
        return <DictamenMock caso={caso} />;
      case 'DESGLOSE_GASTOS':
        return <DesgloseGastosMock caso={caso} />;
      case 'FACTURA_PDF':
        return <FacturaPDFMock caso={caso} />;
      case 'FACTURA_XML':
        return <FacturaXMLMock caso={caso} />;
      case 'INFORME_MEDICO':
        return <InformeMedicoMock caso={caso} />;
      default:
        return <GenericDocMock document={document} />;
    }
  };

  const getDocIcon = () => {
    switch (document.tipo) {
      case 'SICAS_VERIFICACION': return <Shield className="h-5 w-5" />;
      case 'IDENTIFICACION': return <UserCheck className="h-5 w-5" />;
      case 'DICTAMEN': return <FileText className="h-5 w-5" />;
      case 'FACTURA_PDF':
      case 'FACTURA_XML':
      case 'DESGLOSE_GASTOS': return <Receipt className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl h-[85vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 py-4 border-b bg-gray-50 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                {getDocIcon()}
              </div>
              <div>
                <DialogTitle className="text-lg">{document.nombre}</DialogTitle>
                <p className="text-xs text-gray-500">
                  Subido por {document.subidoPor} • {new Date(document.fechaSubida).toLocaleDateString('es-MX')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setZoom(Math.max(50, zoom - 10))}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium w-12 text-center">{zoom}%</span>
              <Button variant="outline" size="sm" onClick={() => setZoom(Math.min(150, zoom + 10))}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-gray-200 mx-2" />
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Descargar
              </Button>
              <Button variant="outline" size="sm">
                <Printer className="h-4 w-4 mr-2" />
                Imprimir
              </Button>
              <div className="w-px h-6 bg-gray-200 mx-2" />
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={onClose}
                className="h-8 w-8 rounded-full hover:bg-gray-200"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto bg-gray-100 p-6">
          <div 
            className="mx-auto bg-white shadow-lg rounded-sm"
            style={{ 
              transform: `scale(${zoom / 100})`, 
              transformOrigin: 'top center',
              width: '210mm',
              minHeight: '297mm',
              padding: '20mm'
            }}
          >
            {renderMockContent()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Mock document contents

function SicasVerificationMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-sans text-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-blue-800 pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-800">SICAS</h1>
          <p className="text-xs text-gray-500">Sistema de Control de Asegurados</p>
        </div>
        <div className="text-right">
          <Badge className="bg-green-600 text-white mb-2">VERIFICADO ✓</Badge>
          <p className="text-xs text-gray-500">Folio: SICAS-{caso?.id || 'XXXX'}</p>
          <p className="text-xs text-gray-500">{new Date().toLocaleDateString('es-MX')}</p>
        </div>
      </div>

      {/* Verification Details */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 text-green-700 font-bold mb-2">
          <CheckCircle className="h-5 w-5" />
          PÓLIZA VIGENTE Y VERIFICADA
        </div>
        <p className="text-xs text-green-600">
          La verificación fue realizada exitosamente contra la base de datos central de SICAS.
        </p>
      </div>

      {/* Policy Info */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 border-b pb-1">DATOS DE LA PÓLIZA</h3>
          <InfoRow label="Número de Póliza" value={caso?.poliza || 'POL-2024-XXXXX'} />
          <InfoRow label="Contratante" value={caso?.datosPoliza?.contratante || 'Contratante Demo'} />
          <InfoRow label="Tipo de Póliza" value={caso?.datosPoliza?.tipoPoliza?.replace(/_/g, ' ') || 'ESCOLAR'} />
          <InfoRow label="Código Cliente" value={caso?.datosPoliza?.codigoCliente || 'CLI-XXXXX'} />
        </div>
        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 border-b pb-1">VIGENCIA</h3>
          <InfoRow label="Inicio" value="01/01/2024" />
          <InfoRow label="Fin" value="31/12/2024" />
          <InfoRow label="Estado" value="VIGENTE" highlight />
          <InfoRow label="Suma Asegurada" value="$500,000.00 MXN" />
        </div>
      </div>

      {/* Insured Info */}
      <div className="space-y-3 mb-6">
        <h3 className="font-bold text-gray-700 border-b pb-1">DATOS DEL ASEGURADO</h3>
        <div className="grid grid-cols-2 gap-4">
          <InfoRow label="Nombre" value={`${caso?.asegurado?.nombre || 'Nombre'} ${caso?.asegurado?.paterno || ''} ${caso?.asegurado?.materno || ''}`} />
          <InfoRow label="Código Asegurado" value={caso?.datosPoliza?.codigoAsegurado || 'ASG-XXXXX'} />
          <InfoRow label="Fecha Nacimiento" value={caso?.asegurado?.fechaNacimiento || '01/01/2010'} />
          <InfoRow label="Edad" value={`${caso?.asegurado?.edadAnios || 10} años`} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t text-center text-xs text-gray-400">
        <p>Este documento es una verificación oficial del sistema SICAS.</p>
        <p>Válido únicamente para el expediente {caso?.id}</p>
      </div>
    </div>
  );
}

function IdentificacionMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-sans text-sm">
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold text-gray-800">COPIA DE IDENTIFICACIÓN OFICIAL</h1>
        <p className="text-xs text-gray-500">Expediente: {caso?.id}</p>
      </div>

      <div className="border-2 border-gray-300 rounded-lg p-6 mb-6">
        <div className="flex gap-6">
          <div className="w-32 h-40 bg-gray-200 rounded flex items-center justify-center text-gray-400">
            <UserCheck className="h-12 w-12" />
          </div>
          <div className="flex-1 space-y-3">
            <h3 className="font-bold text-blue-800">INE / IFE - INSTITUTO NACIONAL ELECTORAL</h3>
            <InfoRow label="Nombre" value={caso?.asegurado?.familiarResponsable || 'TITULAR RESPONSABLE'} />
            <InfoRow label="CURP" value="XXXX000000XXXXXX00" />
            <InfoRow label="Clave de Elector" value="XXXXXX00X0000X00" />
            <InfoRow label="Vigencia" value="2020 - 2030" />
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded p-4 text-xs text-blue-700">
        <p className="font-bold mb-1">Nota:</p>
        <p>Este documento fue cargado por el asegurado/familiar a través del portal de autoservicio como comprobante de identidad.</p>
      </div>
    </div>
  );
}

function DictamenMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-sans text-sm">
      <div className="flex items-center justify-between border-b-2 border-purple-800 pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-purple-800">DICTAMEN MÉDICO</h1>
          <p className="text-xs text-gray-500">Área de Dictaminación Médica</p>
        </div>
        <div className="text-right">
          <Badge className="bg-purple-600 text-white mb-2">AUTORIZADO</Badge>
          <p className="text-xs text-gray-500">Folio: DIC-{caso?.id || 'XXXX'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 border-b pb-1">DATOS DEL CASO</h3>
          <InfoRow label="No. Expediente" value={caso?.id || 'CASO_XXX'} />
          <InfoRow label="Asegurado" value={`${caso?.asegurado?.nombre || ''} ${caso?.asegurado?.paterno || ''}`} />
          <InfoRow label="Póliza" value={caso?.poliza || 'POL-XXX'} />
        </div>
        <div className="space-y-3">
          <h3 className="font-bold text-gray-700 border-b pb-1">DIAGNÓSTICO</h3>
          <InfoRow label="CIE-10" value={caso?.datosSeguimiento?.cie10Codes?.[0]?.codigo || 'S93.4'} />
          <InfoRow label="Descripción" value={caso?.datosSeguimiento?.cie10Codes?.[0]?.descripcion || 'Esguince de tobillo'} />
        </div>
      </div>

      <div className="bg-gray-50 border rounded p-4 mb-6">
        <h3 className="font-bold text-gray-700 mb-2">PROCEDIMIENTOS AUTORIZADOS</h3>
        <table className="w-full text-xs">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 text-left">CPT</th>
              <th className="p-2 text-left">Descripción</th>
              <th className="p-2 text-right">Monto Autorizado</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="p-2">99284</td>
              <td className="p-2">Atención en urgencias (moderada complejidad)</td>
              <td className="p-2 text-right">$8,500.00</td>
            </tr>
            <tr className="border-b">
              <td className="p-2">73610</td>
              <td className="p-2">Radiografía de tobillo</td>
              <td className="p-2 text-right">$1,200.00</td>
            </tr>
            <tr className="border-b">
              <td className="p-2">29540</td>
              <td className="p-2">Férula de tobillo</td>
              <td className="p-2 text-right">$2,800.00</td>
            </tr>
          </tbody>
          <tfoot className="font-bold bg-purple-50">
            <tr>
              <td colSpan={2} className="p-2 text-right">TOTAL AUTORIZADO:</td>
              <td className="p-2 text-right text-purple-700">$12,500.00</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex justify-between items-end mt-8 pt-4 border-t">
        <div className="text-xs text-gray-500">
          <p>Fecha de Dictamen: {new Date().toLocaleDateString('es-MX')}</p>
          <p>Válido para el expediente indicado</p>
        </div>
        <div className="text-center">
          <div className="border-t border-gray-400 pt-1 w-48">
            <p className="text-xs text-gray-600">Dra. Ana Martínez López</p>
            <p className="text-[10px] text-gray-400">Médico Dictaminador</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DesgloseGastosMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-sans text-sm">
      <div className="flex items-center justify-between border-b-2 border-green-700 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-green-700" />
          <div>
            <h1 className="text-xl font-bold text-green-800">DESGLOSE DE GASTOS MÉDICOS</h1>
            <p className="text-xs text-gray-500">{caso?.hospitalEmail?.hospitalNombre || 'Hospital'}</p>
          </div>
        </div>
        <div className="text-right text-xs text-gray-500">
          <p>Expediente: {caso?.id}</p>
          <p>Fecha: {new Date().toLocaleDateString('es-MX')}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-bold text-gray-700 mb-3">DETALLE DE SERVICIOS</h3>
        <table className="w-full text-xs border">
          <thead className="bg-green-50">
            <tr>
              <th className="p-2 text-left border">Concepto</th>
              <th className="p-2 text-center border">Cantidad</th>
              <th className="p-2 text-right border">P. Unitario</th>
              <th className="p-2 text-right border">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-2 border">Consulta de Urgencias</td>
              <td className="p-2 text-center border">1</td>
              <td className="p-2 text-right border">$1,500.00</td>
              <td className="p-2 text-right border">$1,500.00</td>
            </tr>
            <tr>
              <td className="p-2 border">Atención Médica (CPT 99284)</td>
              <td className="p-2 text-center border">1</td>
              <td className="p-2 text-right border">$5,000.00</td>
              <td className="p-2 text-right border">$5,000.00</td>
            </tr>
            <tr>
              <td className="p-2 border">Radiografía AP y Lateral</td>
              <td className="p-2 text-center border">2</td>
              <td className="p-2 text-right border">$600.00</td>
              <td className="p-2 text-right border">$1,200.00</td>
            </tr>
            <tr>
              <td className="p-2 border">Material de Curación</td>
              <td className="p-2 text-center border">1</td>
              <td className="p-2 text-right border">$420.00</td>
              <td className="p-2 text-right border">$420.00</td>
            </tr>
            <tr>
              <td className="p-2 border">Férula Tipo Walker</td>
              <td className="p-2 text-center border">1</td>
              <td className="p-2 text-right border">$2,800.00</td>
              <td className="p-2 text-right border">$2,800.00</td>
            </tr>
            <tr>
              <td className="p-2 border">Medicamentos</td>
              <td className="p-2 text-center border">1</td>
              <td className="p-2 text-right border">$1,500.00</td>
              <td className="p-2 text-right border">$1,500.00</td>
            </tr>
          </tbody>
          <tfoot>
            <tr className="bg-gray-50">
              <td colSpan={3} className="p-2 text-right border font-bold">Subtotal:</td>
              <td className="p-2 text-right border">$12,420.00</td>
            </tr>
            <tr className="bg-gray-50">
              <td colSpan={3} className="p-2 text-right border font-bold">IVA (16%):</td>
              <td className="p-2 text-right border">$1,987.20</td>
            </tr>
            <tr className="bg-gray-50">
              <td colSpan={3} className="p-2 text-right border font-bold">Retención:</td>
              <td className="p-2 text-right border">-$987.20</td>
            </tr>
            <tr className="bg-green-100 font-bold">
              <td colSpan={3} className="p-2 text-right border">TOTAL A PAGAR:</td>
              <td className="p-2 text-right border text-green-700">$13,420.00</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function FacturaPDFMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-sans text-sm">
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="h-10 w-10 text-blue-700" />
            <div>
              <h1 className="text-lg font-bold">{caso?.hospitalEmail?.hospitalNombre || 'Hospital'}</h1>
              <p className="text-xs text-gray-500">RFC: HSP000000XX0</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">Av. Principal #123, Col. Centro</p>
          <p className="text-xs text-gray-500">C.P. 20000, Aguascalientes, AGS</p>
        </div>
        <div className="text-right">
          <div className="bg-blue-600 text-white px-4 py-2 rounded mb-2">
            <p className="text-xs">FACTURA</p>
            <p className="font-bold">A-00{Math.floor(Math.random() * 9000 + 1000)}</p>
          </div>
          <p className="text-xs text-gray-500">Fecha: {new Date().toLocaleDateString('es-MX')}</p>
          <p className="text-xs text-gray-500">UUID: {Math.random().toString(36).substring(2, 10).toUpperCase()}-...</p>
        </div>
      </div>

      <div className="border rounded p-4 mb-6 bg-gray-50">
        <h3 className="font-bold text-gray-700 text-xs mb-2">DATOS DEL RECEPTOR</h3>
        <p className="text-sm">THONA SEGUROS, S.A. DE C.V.</p>
        <p className="text-xs text-gray-600">RFC: TSE000000XX0</p>
        <p className="text-xs text-gray-600">Uso CFDI: D01 - Honorarios médicos, dentales y gastos hospitalarios</p>
      </div>

      <table className="w-full text-xs border mb-6">
        <thead className="bg-blue-50">
          <tr>
            <th className="p-2 text-left border">Descripción</th>
            <th className="p-2 text-center border">Cant.</th>
            <th className="p-2 text-right border">P. Unit.</th>
            <th className="p-2 text-right border">Importe</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-2 border">
              <p className="font-medium">Servicios médicos hospitalarios</p>
              <p className="text-gray-500">Expediente: {caso?.id}</p>
              <p className="text-gray-500">Paciente: {caso?.asegurado?.nombre} {caso?.asegurado?.paterno}</p>
            </td>
            <td className="p-2 text-center border">1</td>
            <td className="p-2 text-right border">$13,293.10</td>
            <td className="p-2 text-right border">$13,293.10</td>
          </tr>
        </tbody>
        <tfoot>
          <tr className="bg-gray-50">
            <td colSpan={3} className="p-2 text-right border">Subtotal:</td>
            <td className="p-2 text-right border">$13,293.10</td>
          </tr>
          <tr className="bg-gray-50">
            <td colSpan={3} className="p-2 text-right border">IVA 16%:</td>
            <td className="p-2 text-right border">$2,126.90</td>
          </tr>
          <tr className="bg-blue-100 font-bold">
            <td colSpan={3} className="p-2 text-right border">TOTAL:</td>
            <td className="p-2 text-right border text-blue-700">$15,420.00</td>
          </tr>
        </tfoot>
      </table>

      <div className="flex gap-4 mt-8">
        <div className="flex-1 border rounded p-3">
          <p className="text-[10px] text-gray-500 mb-1">SELLO DIGITAL DEL CFDI:</p>
          <p className="text-[8px] font-mono text-gray-400 break-all">
            JGSVGCPmKwikI+DNJQNb...WePDIvJUTpg9iuPMX7nG8...
          </p>
        </div>
        <div className="w-24 h-24 bg-gray-100 rounded flex items-center justify-center">
          <div className="text-center text-gray-400">
            <p className="text-[8px]">QR</p>
            <p className="text-[8px]">CFDI</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FacturaXMLMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-mono text-xs bg-gray-900 text-green-400 p-4 rounded">
      <pre className="whitespace-pre-wrap overflow-auto">
{`<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante 
  xmlns:cfdi="http://www.sat.gob.mx/cfd/4"
  Version="4.0"
  Serie="A"
  Folio="${Math.floor(Math.random() * 9000 + 1000)}"
  Fecha="${new Date().toISOString()}"
  SubTotal="13293.10"
  Total="15420.00"
  Moneda="MXN"
  TipoDeComprobante="I"
  MetodoPago="PPD"
  LugarExpedicion="20000">
  
  <cfdi:Emisor 
    Rfc="HSP000000XX0"
    Nombre="${caso?.hospitalEmail?.hospitalNombre || 'HOSPITAL SA DE CV'}"
    RegimenFiscal="601"/>
  
  <cfdi:Receptor 
    Rfc="TSE000000XX0"
    Nombre="THONA SEGUROS SA DE CV"
    UsoCFDI="D01"
    DomicilioFiscalReceptor="06600"
    RegimenFiscalReceptor="601"/>
  
  <cfdi:Conceptos>
    <cfdi:Concepto 
      ClaveProdServ="85121800"
      Cantidad="1"
      ClaveUnidad="E48"
      Descripcion="SERVICIOS MEDICOS HOSPITALARIOS - EXP: ${caso?.id}"
      ValorUnitario="13293.10"
      Importe="13293.10">
      <cfdi:Impuestos>
        <cfdi:Traslados>
          <cfdi:Traslado 
            Base="13293.10"
            Impuesto="002"
            TipoFactor="Tasa"
            TasaOCuota="0.160000"
            Importe="2126.90"/>
        </cfdi:Traslados>
      </cfdi:Impuestos>
    </cfdi:Concepto>
  </cfdi:Conceptos>
  
  <cfdi:Impuestos TotalImpuestosTrasladados="2126.90">
    <cfdi:Traslados>
      <cfdi:Traslado 
        Impuesto="002"
        TipoFactor="Tasa"
        TasaOCuota="0.160000"
        Importe="2126.90"/>
    </cfdi:Traslados>
  </cfdi:Impuestos>
  
  <cfdi:Complemento>
    <tfd:TimbreFiscalDigital 
      xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital"
      Version="1.1"
      UUID="${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 14).toUpperCase()}"
      FechaTimbrado="${new Date().toISOString()}"
      RfcProvCertif="SAT970701NN3"/>
  </cfdi:Complemento>
  
</cfdi:Comprobante>`}
      </pre>
      <div className="mt-4 p-3 bg-green-900/50 rounded border border-green-600">
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-400" />
          <span className="text-green-300 font-bold">VALIDACIÓN SAT: CFDI VÁLIDO</span>
        </div>
        <p className="text-green-400/70 text-[10px] mt-1">
          El XML ha sido validado exitosamente contra el servicio del SAT.
        </p>
      </div>
    </div>
  );
}

function InformeMedicoMock({ caso }: { caso?: Caso }) {
  return (
    <div className="font-sans text-sm">
      <div className="text-center border-b-2 border-teal-600 pb-4 mb-6">
        <h1 className="text-xl font-bold text-teal-800">INFORME MÉDICO</h1>
        <p className="text-xs text-gray-500">{caso?.hospitalEmail?.hospitalNombre || 'Hospital'}</p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="space-y-2">
          <InfoRow label="Paciente" value={`${caso?.asegurado?.nombre || ''} ${caso?.asegurado?.paterno || ''}`} />
          <InfoRow label="Expediente" value={caso?.id || 'CASO_XXX'} />
          <InfoRow label="Fecha Ingreso" value={caso?.datosSiniestro?.fechaAccidente || new Date().toLocaleDateString('es-MX')} />
        </div>
        <div className="space-y-2">
          <InfoRow label="Médico Tratante" value={caso?.datosSeguimiento?.medicoTratante || 'Dr. Especialista'} />
          <InfoRow label="Servicio" value={caso?.datosSeguimiento?.tipoAtencion || 'Urgencias'} />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="font-bold text-gray-700 mb-2">MOTIVO DE CONSULTA</h3>
          <p className="text-gray-600 bg-gray-50 p-3 rounded border">
            {caso?.datosSiniestro?.descripcion || 'Paciente acude a urgencias por lesión durante actividad escolar.'}
          </p>
        </div>

        <div>
          <h3 className="font-bold text-gray-700 mb-2">DIAGNÓSTICO</h3>
          <div className="bg-teal-50 p-3 rounded border border-teal-200">
            {caso?.datosSeguimiento?.cie10Codes?.map((cie, i) => (
              <p key={i} className="text-teal-800">
                <span className="font-mono font-bold">{cie.codigo}</span> - {cie.descripcion}
              </p>
            )) || <p>S93.4 - Esguince de tobillo</p>}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-gray-700 mb-2">TRATAMIENTO</h3>
          <ul className="list-disc list-inside text-gray-600 space-y-1">
            <li>Inmovilización con férula tipo walker</li>
            <li>Antiinflamatorios no esteroideos (AINES)</li>
            <li>Reposo relativo por 2 semanas</li>
            <li>Control en 7 días</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 pt-4 border-t flex justify-end">
        <div className="text-center">
          <div className="border-t border-gray-400 pt-1 w-48">
            <p className="text-xs text-gray-600">{caso?.datosSeguimiento?.medicoTratante || 'Dr. Médico Tratante'}</p>
            <p className="text-[10px] text-gray-400">Cédula Profesional: 12345678</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GenericDocMock({ document }: { document: CasoDocument }) {
  return (
    <div className="font-sans text-sm text-center py-12">
      <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <h2 className="text-lg font-bold text-gray-700">{document.nombre}</h2>
      <p className="text-gray-500">Tipo: {document.tipo}</p>
      <p className="text-gray-400 text-xs mt-4">Vista previa no disponible para este tipo de documento.</p>
    </div>
  );
}

function InfoRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between text-xs">
      <span className="text-gray-500">{label}:</span>
      <span className={cn("font-medium", highlight ? "text-green-600" : "text-gray-800")}>{value}</span>
    </div>
  );
}
