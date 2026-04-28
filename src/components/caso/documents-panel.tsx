'use client';

import { CasoDocument, TipoDocumentoCaso } from '@/types/domain';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Eye,
  Upload,
  Shield,
  Mail,
  ClipboardCheck,
  AlertTriangle,
  File,
  Stethoscope,
  CheckCircle,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DocumentsPanelProps {
  documents: CasoDocument[];
  onUpload?: () => void;
  onPreview?: (doc: CasoDocument) => void;
  onDownload?: (doc: CasoDocument) => void;
  className?: string;
}

const getDocumentIcon = (tipo: TipoDocumentoCaso) => {
  switch (tipo) {
    case 'SICAS_VERIFICACION':
      return Shield;
    case 'DICTAMEN':
      return ClipboardCheck;
    case 'EMAIL_HOSPITAL':
      return Mail;
    case 'AVISO_ACCIDENTE':
      return AlertTriangle;
    case 'INFORME_MEDICO':
      return Stethoscope;
    case 'CARTA_ALTA':
      return CheckCircle;
    case 'IDENTIFICACION':
      return User;
    default:
      return File;
  }
};

const getDocumentTypeLabel = (tipo: TipoDocumentoCaso) => {
  switch (tipo) {
    case 'SICAS_VERIFICACION':
      return 'Verificación SICAS';
    case 'DICTAMEN':
      return 'Dictamen';
    case 'EMAIL_HOSPITAL':
      return 'Email Hospital';
    case 'AVISO_ACCIDENTE':
      return 'Aviso Accidente';
    case 'INFORME_MEDICO':
      return 'Informe Médico';
    case 'CARTA_ALTA':
      return 'Carta de Alta';
    case 'IDENTIFICACION':
      return 'Identificación';
    default:
      return 'Documento';
  }
};

const getDocumentTypeColor = (tipo: TipoDocumentoCaso) => {
  switch (tipo) {
    case 'SICAS_VERIFICACION':
      return 'bg-green-100 text-green-700';
    case 'DICTAMEN':
      return 'bg-orange-100 text-orange-700';
    case 'EMAIL_HOSPITAL':
      return 'bg-blue-100 text-blue-700';
    case 'AVISO_ACCIDENTE':
      return 'bg-yellow-100 text-yellow-700';
    case 'INFORME_MEDICO':
      return 'bg-purple-100 text-purple-700';
    case 'CARTA_ALTA':
      return 'bg-teal-100 text-teal-700';
    case 'IDENTIFICACION':
      return 'bg-indigo-100 text-indigo-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export function DocumentsPanel({ 
  documents, 
  onUpload, 
  onPreview, 
  onDownload,
  className 
}: DocumentsPanelProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Upload button */}
      {onUpload && (
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onUpload}
          className="w-full"
        >
          <Upload className="h-4 w-4 mr-2" />
          Subir Documento
        </Button>
      )}

      {/* Documents list */}
      {documents.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No hay documentos</p>
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => {
            const Icon = getDocumentIcon(doc.tipo);
            return (
              <div
                key={doc.id}
                className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Icon className="h-5 w-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {doc.nombre}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge 
                      variant="secondary" 
                      className={cn("text-xs", getDocumentTypeColor(doc.tipo))}
                    >
                      {getDocumentTypeLabel(doc.tipo)}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(doc.fechaSubida)} • {doc.subidoPor}
                  </p>
                </div>
                <div className="flex gap-1">
                  {onPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onPreview(doc)}
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                  {onDownload && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDownload(doc)}
                      className="h-8 w-8 p-0"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
