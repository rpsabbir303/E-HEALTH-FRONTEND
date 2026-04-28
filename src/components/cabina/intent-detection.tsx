'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Brain, AlertCircle } from 'lucide-react';

interface IntentDetectionProps {
  transcript: string;
  onIntentDetected?: (intent: string) => void;
}

export function IntentDetection({ transcript, onIntentDetected }: IntentDetectionProps) {
  const [intent, setIntent] = useState<string>('');
  const [confidence, setConfidence] = useState<number>(0);
  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    if (!transcript) return;

    setIsDetecting(true);
    
    // Simulate intent detection
    setTimeout(() => {
      const mockIntent = 'SINIESTRO';
      const mockConfidence = 0.92;
      
      setIntent(mockIntent);
      setConfidence(mockConfidence);
      setIsDetecting(false);
      onIntentDetected?.(mockIntent);
    }, 2000);
  }, [transcript, onIntentDetected]);

  if (!transcript) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Brain className="h-5 w-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Detección de Intención</h3>
        {isDetecting && (
          <Badge variant="info" className="animate-pulse">
            Analizando...
          </Badge>
        )}
      </div>

      {intent && (
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-blue-900">Intención Detectada</p>
              <p className="text-sm text-blue-700">Tipo de solicitud identificado</p>
            </div>
            <Badge variant="info" className="text-lg px-3 py-1">
              {intent}
            </Badge>
          </div>
          <div className="mt-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Confianza:</span>
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium">{Math.round(confidence * 100)}%</span>
            </div>
          </div>
        </div>
      )}

      {isDetecting && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
            <span className="text-sm text-gray-600">Procesando con IA...</span>
          </div>
        </div>
      )}
    </div>
  );
}
