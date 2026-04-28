'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

interface TranscriptProps {
  isActive: boolean;
  onComplete?: (transcript: string) => void;
}

export function Transcript({ isActive, onComplete }: TranscriptProps) {
  const [currentText, setCurrentText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const mockTranscript = "Hola, buenos días. Mi nombre es María González, tengo la póliza POL-2024-001234 con Thona. Necesito autorización para una consulta médica porque tengo fiebre y tos desde hace tres días. Mi teléfono es 55-1234-5678.";

  useEffect(() => {
    if (!isActive) {
      setCurrentText('');
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    let index = 0;
    const interval = setInterval(() => {
      if (index < mockTranscript.length) {
        setCurrentText(mockTranscript.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
        onComplete?.(mockTranscript);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isActive, onComplete]);

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <h3 className="text-lg font-semibold">Transcripción en Vivo</h3>
        {isTyping && (
          <Badge variant="info" className="pulse-glow">
            Transcribiendo...
          </Badge>
        )}
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4 min-h-[120px]">
        <p className="text-gray-800 leading-relaxed">
          {currentText}
          {isTyping && <span className="animate-pulse">|</span>}
        </p>
      </div>
    </div>
  );
}
