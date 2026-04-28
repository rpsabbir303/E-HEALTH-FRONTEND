'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Send,
  Loader2,
  CheckCircle,
  Building2,
  Mail,
} from 'lucide-react';
import { Caso, HospitalEmailData } from '@/types/domain';

interface EmailEditorProps {
  caso: Caso;
  thFolio?: string | null;
  onSend: (updatedEmailData: HospitalEmailData, type: 'hospital' | 'insured') => Promise<void>;
  isSending: boolean;
  isSent: boolean;
}

export function EmailEditor({ caso, thFolio, onSend, isSending, isSent }: EmailEditorProps) {
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    if (caso) {
      const nombreAsegurado = caso.asegurado
        ? `${caso.asegurado.nombre || ''} ${caso.asegurado.paterno || ''} ${caso.asegurado.materno || ''}`.trim()
        : 'Nombre del Asegurado';

      const hospitalNombre = caso.hospitalEmail?.hospitalNombre || 'Hospital';
      const folio = thFolio || caso.numeroAutorizacion || caso.id;
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const doctorLink = `${baseUrl}/portal/${caso.doctorToken || 'DOCTOR_TOKEN'}`;
      const deducible = caso.datosPoliza?.deducible;
      const deducibleLine = deducible != null ? `DEDUCIBLE: $${Number(deducible).toLocaleString('es-MX')} MXN` : '';

      setSubject(`NOTIFICACIÓN DE INGRESO // ${hospitalNombre} // FOLIO: ${folio} // ASEGURADO: ${nombreAsegurado}`);
      setContent(`Estimado proveedor hospitalario — ${hospitalNombre}:

Confirmamos el ingreso de nuestro asegurado para su atención médica.

FOLIO THONA: ${folio}
ASEGURADO: ${nombreAsegurado}
HOSPITAL: ${hospitalNombre}
PÓLIZA: ${caso.datosPoliza?.poliza || ''}
CONTRATANTE: ${caso.datosPoliza?.contratante || ''}${deducibleLine ? '\n' + deducibleLine : ''}

--- PORTAL DEL PROVEEDOR ---
Para cargar el Informe Médico, Nota de Egreso y otros documentos clínicos, utilice el siguiente enlace seguro:
${doctorLink}

Atentamente,
EHealth Platform
Área de Coordinación Médica`);
      setTo(caso.hospitalEmail?.hospitalEmail || '');
    }
  }, [caso, thFolio]);

  const handleSend = async () => {
    if (!caso.hospitalEmail) return;

    const updatedEmailData: HospitalEmailData = {
      ...caso.hospitalEmail,
      hospitalEmail: to,
      emailContenido: content,
    };

    await onSend(updatedEmailData, 'hospital');
  };

  if (isSent) {
    return (
      <Card className="border shadow-none overflow-hidden flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center">
          <div className="py-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-green-900 mb-2">¡Notificación Enviada!</h3>
            <p className="text-green-700">El correo se ha enviado correctamente a {to}.</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="border shadow-none overflow-hidden flex flex-col h-full">
      <div className="flex items-center gap-2 px-6 py-3 border-b bg-gray-50/50">
        <Mail className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-bold text-gray-700">Notificación al Hospital</span>
      </div>
      <div className="p-6 space-y-4 flex flex-col flex-1 min-h-0 overflow-y-auto">
        <div className="grid grid-cols-1 gap-4 flex-shrink-0">
          <div className="space-y-2">
            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Destinatario (Hospital)</Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input value={to} onChange={(e) => setTo(e.target.value)} className="pl-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Asunto</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="space-y-2 flex-1 min-h-0 flex flex-col">
            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Cuerpo</Label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="font-mono text-sm flex-1 min-h-[200px] max-h-[350px] resize-none"
            />
          </div>
        </div>
        <div className="flex justify-end flex-shrink-0 pt-2">
          <Button onClick={handleSend} disabled={isSending} className="bg-blue-600">
            {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Enviar al Hospital
          </Button>
        </div>
      </div>
    </Card>
  );
}
