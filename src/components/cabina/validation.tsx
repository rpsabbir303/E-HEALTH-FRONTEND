'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface ValidationResult {
  field: string;
  valid: boolean;
  message?: string;
  checking?: boolean;
}

interface ValidationProps {
  transcript: string;
  onValidationComplete?: (results: ValidationResult[]) => void;
}

export function Validation({ transcript, onValidationComplete }: ValidationProps) {
  const [validations, setValidations] = useState<ValidationResult[]>([]);

  useEffect(() => {
    if (!transcript) return;

    const mockValidations: ValidationResult[] = [
      { field: 'poliza', valid: false, checking: true, message: 'Validando póliza...' },
      { field: 'identidad', valid: false, checking: true, message: 'Verificando identidad...' },
      { field: 'cobertura', valid: false, checking: true, message: 'Revisando cobertura...' }
    ];

    setValidations(mockValidations);

    // Simulate validation process
    const timeouts = mockValidations.map((validation, index) => 
      setTimeout(() => {
        setValidations(prev => {
          const updated = [...prev];
          updated[index] = {
            ...validation,
            checking: false,
            valid: Math.random() > 0.2, // 80% success rate
            message: validation.valid ? 'Validado' : 'Requiere revisión'
          };
          return updated;
        });
      }, (index + 1) * 1000)
    );

    // Complete all validations
    setTimeout(() => {
      onValidationComplete?.(validations);
    }, 4000);

    return () => timeouts.forEach(clearTimeout);
  }, [transcript, onValidationComplete]);

  const getIcon = (validation: ValidationResult) => {
    if (validation.checking) return <Clock className="h-4 w-4 animate-spin" />;
    if (validation.valid) return <CheckCircle className="h-4 w-4 text-green-500" />;
    return <XCircle className="h-4 w-4 text-red-500" />;
  };

  const getVariant = (validation: ValidationResult) => {
    if (validation.checking) return 'secondary';
    if (validation.valid) return 'success';
    return 'destructive';
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Validación Automática</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {validations.map((validation) => (
          <div key={validation.field} className="flex items-center space-x-2 p-3 bg-white rounded-lg border">
            {getIcon(validation)}
            <div className="flex-1">
              <p className="font-medium capitalize">{validation.field}</p>
              <p className="text-sm text-gray-600">{validation.message}</p>
            </div>
            <Badge variant={getVariant(validation)}>
              {validation.checking ? 'Verificando' : validation.valid ? 'Válido' : 'Error'}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
