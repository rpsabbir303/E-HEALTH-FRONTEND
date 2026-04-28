'use client';

import { HospitalEmailData } from '@/types/domain';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, CheckCircle, Building2, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmailPreviewProps {
  emailData?: HospitalEmailData;
  className?: string;
}

const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export function EmailPreview({ emailData, className }: EmailPreviewProps) {
  if (!emailData || !emailData.emailEnviado) {
    return (
      <div className={cn("text-center py-6 text-gray-500", className)}>
        <Mail className="h-8 w-8 mx-auto mb-2 text-gray-300" />
        <p className="text-sm">No se ha enviado notificación al hospital</p>
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Mail className="h-4 w-4 text-blue-600" />
            Notificación Hospital
          </CardTitle>
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="h-3 w-3 mr-1" />
            Enviado
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Email metadata */}
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <Building2 className="h-4 w-4 text-gray-400" />
              <span>{emailData.hospitalNombre}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Mail className="h-4 w-4 text-gray-400" />
              <span>{emailData.hospitalEmail}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{formatDate(emailData.emailFechaEnvio)}</span>
            </div>
          </div>

          {/* Email content preview */}
          {emailData.emailContenido && (
            <div className="bg-gray-50 p-3 rounded-lg border">
              <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono">
                {emailData.emailContenido}
              </pre>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
