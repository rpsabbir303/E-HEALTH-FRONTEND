'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Waveform } from './waveform';
import { Transcript } from './transcript';
import { IntentDetection } from './intent-detection';
import { Validation } from './validation';
import { 
  Bot, 
  ChevronRight, 
  ChevronLeft, 
  Phone, 
  PhoneOff, 
  Sparkles,
  Mic,
  MicOff,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CIE10Code } from '@/types/domain';

interface AIAssistantProps {
  onCIE10Suggestion?: (codes: CIE10Code[]) => void;
}

export function AIAssistant({ onCIE10Suggestion }: AIAssistantProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [intent, setIntent] = useState('');
  const [suggestedCodes, setSuggestedCodes] = useState<CIE10Code[]>([]);

  const handleTranscriptComplete = (text: string) => {
    setTranscript(text);
  };

  const handleIntentDetected = (detectedIntent: string) => {
    setIntent(detectedIntent);
    // Simulate CIE-10 suggestions based on detected intent
    if (detectedIntent) {
      const mockSuggestions: CIE10Code[] = [
        { codigo: 'S93.4', descripcion: 'Esguince y torcedura del tobillo' },
        { codigo: 'S82.0', descripcion: 'Fractura de la rótula' },
      ];
      setSuggestedCodes(mockSuggestions);
    }
  };

  const handleApplySuggestions = () => {
    if (onCIE10Suggestion && suggestedCodes.length > 0) {
      onCIE10Suggestion(suggestedCodes);
    }
  };

  const startCall = () => {
    setIsCallActive(true);
    setTranscript('');
    setIntent('');
    setSuggestedCodes([]);
  };

  const endCall = () => {
    setIsCallActive(false);
  };

  if (!isExpanded) {
    return (
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40">
        <Button
          onClick={() => setIsExpanded(true)}
          className="rounded-l-lg rounded-r-none h-32 w-10 flex flex-col gap-2 bg-gradient-to-b from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
        >
          <Bot className="h-5 w-5" />
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 shadow-xl z-40 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          <span className="font-semibold">Asistente IA</span>
          <Badge variant="secondary" className="bg-white/20 text-white text-xs">
            Beta
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(false)}
          className="text-white hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Voice Controls */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Mic className="h-4 w-4 text-blue-500" />
              Captura de Voz
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Waveform isActive={isCallActive} className="justify-center" />
            
            <div className="flex justify-center">
              {!isCallActive ? (
                <Button 
                  onClick={startCall}
                  size="sm"
                  className="bg-green-500 hover:bg-green-600"
                >
                  <Phone className="mr-2 h-4 w-4" />
                  Iniciar Grabación
                </Button>
              ) : (
                <Button 
                  onClick={endCall}
                  variant="destructive"
                  size="sm"
                >
                  <PhoneOff className="mr-2 h-4 w-4" />
                  Detener
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Transcript */}
        {isCallActive && (
          <Card>
            <CardContent className="pt-4">
              <Transcript 
                isActive={isCallActive}
                onComplete={handleTranscriptComplete}
              />
            </CardContent>
          </Card>
        )}

        {/* Intent Detection */}
        {transcript && (
          <Card>
            <CardContent className="pt-4">
              <IntentDetection 
                transcript={transcript}
                onIntentDetected={handleIntentDetected}
              />
            </CardContent>
          </Card>
        )}

        {/* CIE-10 Suggestions */}
        {suggestedCodes.length > 0 && (
          <Card className="border-purple-200 bg-purple-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2 text-purple-900">
                <Sparkles className="h-4 w-4 text-purple-500" />
                Sugerencias CIE-10
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggestedCodes.map((code) => (
                <div
                  key={code.codigo}
                  className="p-2 bg-white rounded border border-purple-200"
                >
                  <span className="font-mono text-sm font-medium text-purple-700">
                    {code.codigo}
                  </span>
                  <p className="text-xs text-gray-600 mt-1">{code.descripcion}</p>
                </div>
              ))}
              <Button 
                size="sm" 
                className="w-full mt-2 bg-purple-600 hover:bg-purple-700"
                onClick={handleApplySuggestions}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Aplicar Sugerencias
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Tips */}
        <Card className="bg-gray-50">
          <CardContent className="pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Consejos</h4>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• Inicia la grabación mientras hablas con el paciente</li>
              <li>• El asistente detectará automáticamente el tipo de lesión</li>
              <li>• Las sugerencias CIE-10 se basan en la transcripción</li>
              <li>• Puedes editar o rechazar las sugerencias</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="p-4 border-t bg-gray-50">
        <p className="text-xs text-gray-400 text-center">
          Powered by EHealth AI
        </p>
      </div>
    </div>
  );
}
