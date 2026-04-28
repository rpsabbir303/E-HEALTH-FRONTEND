'use client';

import { useState } from 'react';
import { HospitalEmailData, CasoActivity } from '@/types/domain';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mail, 
  CheckCircle, 
  Building2, 
  User, 
  Inbox,
  Send,
  Paperclip,
  FileText,
  ChevronRight,
  Stethoscope,
  MessageCircle,
  Users,
  Hash,
  ExternalLink,
  Smile,
  AtSign,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES
// ============================================================================

interface CommunicationEmail {
  id: string;
  tipo: 'ENVIADO' | 'RECIBIDO';
  destinatario: 'HOSPITAL' | 'ASEGURADO' | 'MEDICO';
  asunto: string;
  de: string;
  para: string;
  fecha: string;
  contenido?: string;
  adjuntos?: Array<{ nombre: string; tipo: string }>;
  leido?: boolean;
}

interface ChatMessage {
  id: string;
  autor: {
    id: string;
    nombre: string;
    avatar: string;
    rol: string;
  };
  contenido: string;
  fecha: string;
  tipo: 'mensaje' | 'sistema';
}

interface CommunicationsPanelProps {
  casoId: string;
  hospitalEmail?: HospitalEmailData;
  aseguradoEmail?: string;
  actividades?: CasoActivity[];
  className?: string;
}

// ============================================================================
// HELPERS
// ============================================================================

const formatShortDate = (dateString?: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  
  if (isToday) {
    return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
};

const formatChatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('es-MX', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

// ============================================================================
// MOCK DATA FOR INTERNAL CHAT
// ============================================================================

const getMockChatMessages = (casoId: string): ChatMessage[] => [
  {
    id: '1',
    autor: { id: 'U1', nombre: 'Ana Ejecutivo', avatar: 'AE', rol: 'Ejecutivo' },
    contenido: `Caso ${casoId} creado. Hospital ya fue notificado.`,
    fecha: new Date(Date.now() - 3600000 * 2).toISOString(),
    tipo: 'mensaje',
  },
  {
    id: '2',
    autor: { id: 'U4', nombre: 'Dr. Jorge Auditor', avatar: 'JA', rol: 'Auditor Médico' },
    contenido: '¿Ya tenemos el informe médico? Necesito revisar para el dictamen.',
    fecha: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    tipo: 'mensaje',
  },
  {
    id: '3',
    autor: { id: 'U1', nombre: 'Ana Ejecutivo', avatar: 'AE', rol: 'Ejecutivo' },
    contenido: 'El médico tratante ya subió el informe al portal. Puedes revisarlo en el expediente.',
    fecha: new Date(Date.now() - 3600000).toISOString(),
    tipo: 'mensaje',
  },
  {
    id: '4',
    autor: { id: 'U3', nombre: 'Marta Gerente', avatar: 'MG', rol: 'Gerente' },
    contenido: '@Jorge por favor prioriza este caso, el asegurado necesita la aprobación urgente.',
    fecha: new Date(Date.now() - 1800000).toISOString(),
    tipo: 'mensaje',
  },
  {
    id: '5',
    autor: { id: 'U4', nombre: 'Dr. Jorge Auditor', avatar: 'JA', rol: 'Auditor Médico' },
    contenido: 'Entendido, lo reviso ahora mismo. El diagnóstico se ve claro, no debería haber problema. ✓',
    fecha: new Date(Date.now() - 900000).toISOString(),
    tipo: 'mensaje',
  },
];

// ============================================================================
// INTERNAL CHAT COMPONENT
// ============================================================================

function InternalChat({ casoId }: { casoId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>(getMockChatMessages(casoId));
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    const message: ChatMessage = {
      id: `msg_${Date.now()}`,
      autor: { id: 'U1', nombre: 'Ana Ejecutivo', avatar: 'AE', rol: 'Ejecutivo' },
      contenido: newMessage,
      fecha: new Date().toISOString(),
      tipo: 'mensaje',
    };
    
    setMessages([...messages, message]);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[450px]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Hash className="h-4 w-4 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900">caso-{casoId.toLowerCase()}</h4>
            <p className="text-[10px] text-gray-500">4 miembros</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Users className="h-4 w-4 text-gray-500" />
          </Button>
          <a 
            href="https://chat.google.com" 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-gray-500">
              <ExternalLink className="h-3 w-3" />
              Abrir en Google Chat
            </Button>
          </a>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-3">
        <div className="space-y-4">
          {messages.map((msg, index) => {
            const isCurrentUser = msg.autor.id === 'U1';
            const showAvatar = index === 0 || messages[index - 1].autor.id !== msg.autor.id;
            
            return (
              <div 
                key={msg.id} 
                className={cn(
                  "flex gap-3",
                  !showAvatar && "pl-11"
                )}
              >
                {showAvatar && (
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                    isCurrentUser 
                      ? "bg-blue-100 text-blue-700" 
                      : msg.autor.rol === 'Auditor Médico'
                        ? "bg-orange-100 text-orange-700"
                        : msg.autor.rol === 'Gerente'
                          ? "bg-purple-100 text-purple-700"
                          : "bg-gray-100 text-gray-700"
                  )}>
                    {msg.autor.avatar}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  {showAvatar && (
                    <div className="flex items-baseline gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-gray-900">
                        {msg.autor.nombre}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {formatChatTime(msg.fecha)}
                      </span>
                    </div>
                  )}
                  <p className="text-sm text-gray-700 break-words">
                    {msg.contenido}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="px-4 py-3 border-t bg-white">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              className="pr-20 bg-gray-50 border-gray-200"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600">
                <AtSign className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gray-400 hover:text-gray-600">
                <Smile className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-gray-400 mt-2 text-center">
          Conectado a Google Chat • Los mensajes se sincronizan automáticamente
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// EXTERNAL INBOX COMPONENT
// ============================================================================

function ExternalInbox({ 
  hospitalEmail, 
  aseguradoEmail, 
  actividades 
}: { 
  hospitalEmail?: HospitalEmailData;
  aseguradoEmail?: string;
  actividades?: CasoActivity[];
}) {
  // Build list of communications
  const communications: CommunicationEmail[] = [];

  if (hospitalEmail?.emailEnviado) {
    communications.push({
      id: 'hospital-email',
      tipo: 'ENVIADO',
      destinatario: 'HOSPITAL',
      asunto: `Notificación de Caso - ${hospitalEmail.hospitalNombre}`,
      de: 'EHealth Platform',
      para: hospitalEmail.hospitalEmail,
      fecha: hospitalEmail.emailFechaEnvio || new Date().toISOString(),
      contenido: hospitalEmail.emailContenido,
    });
  }

  const aseguradoEmailActivity = actividades?.find(a => 
    a.descripcion.toLowerCase().includes('notificación enviada al asegurado')
  );
  if (aseguradoEmailActivity && aseguradoEmail) {
    communications.push({
      id: 'asegurado-email',
      tipo: 'ENVIADO',
      destinatario: 'ASEGURADO',
      asunto: 'Notificación de Caso - Portal de Autoservicio',
      de: 'EHealth Platform',
      para: aseguradoEmail,
      fecha: aseguradoEmailActivity.fecha,
      contenido: 'Se ha compartido el enlace al portal de autoservicio.',
    });
  }

  communications.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  const getDestinatarioIcon = (destinatario: string) => {
    switch (destinatario) {
      case 'HOSPITAL': return Building2;
      case 'ASEGURADO': return User;
      case 'MEDICO': return Stethoscope;
      default: return Mail;
    }
  };

  const getDestinatarioColor = (destinatario: string) => {
    switch (destinatario) {
      case 'HOSPITAL': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'ASEGURADO': return 'bg-green-100 text-green-700 border-green-200';
      case 'MEDICO': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (communications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-gray-500">
        <Inbox className="h-12 w-12 text-gray-300 mb-3" />
        <p className="text-sm font-medium">No hay comunicaciones externas</p>
        <p className="text-xs text-gray-400 mt-1">
          Los emails enviados a hospitales y asegurados aparecerán aquí
        </p>
      </div>
    );
  }

  return (
    <div className="h-[450px] flex flex-col">
      {/* Stats */}
      <div className="flex gap-4 px-4 py-3 border-b bg-gray-50/50 text-xs">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Send className="h-3.5 w-3.5" />
          <span className="font-medium">{communications.filter(c => c.tipo === 'ENVIADO').length} enviados</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-500">
          <Inbox className="h-3.5 w-3.5" />
          <span className="font-medium">{communications.filter(c => c.tipo === 'RECIBIDO').length} recibidos</span>
        </div>
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {communications.map((comm) => {
            const Icon = getDestinatarioIcon(comm.destinatario);
            return (
              <Card 
                key={comm.id} 
                className="hover:shadow-md transition-shadow cursor-pointer group"
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg border bg-green-50 border-green-100 shrink-0">
                      <Send className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {comm.asunto}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge 
                              variant="outline" 
                              className={cn("text-[10px] px-1.5 py-0", getDestinatarioColor(comm.destinatario))}
                            >
                              <Icon className="h-2.5 w-2.5 mr-1" />
                              {comm.destinatario}
                            </Badge>
                            <span className="text-xs text-gray-500 truncate">
                              Para: {comm.para}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs text-gray-400">
                            {formatShortDate(comm.fecha)}
                          </span>
                          <div className="mt-1">
                            <Badge className="bg-green-50 text-green-600 border-green-200 text-[9px]">
                              <CheckCircle className="h-2.5 w-2.5 mr-0.5" />
                              Enviado
                            </Badge>
                          </div>
                        </div>
                      </div>
                      {comm.contenido && (
                        <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                          {comm.contenido}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 shrink-0" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      {/* Future Integration Note */}
      <div className="px-4 py-3 border-t bg-gray-50/50">
        <p className="text-[10px] text-gray-400 text-center">
          📬 Próximamente: Inbox inteligente con emails entrantes de médicos y hospitales
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function CommunicationsPanel({ 
  casoId,
  hospitalEmail, 
  aseguradoEmail,
  actividades,
  className 
}: CommunicationsPanelProps) {
  return (
    <div className={cn("", className)}>
      <Tabs defaultValue="interno" className="w-full">
        <TabsList className="w-full grid grid-cols-2 mb-4">
          <TabsTrigger value="interno" className="flex items-center gap-1.5">
            <MessageCircle className="h-4 w-4" />
            Chat Interno
          </TabsTrigger>
          <TabsTrigger value="externo" className="flex items-center gap-1.5">
            <Mail className="h-4 w-4" />
            Inbox Externo
          </TabsTrigger>
        </TabsList>

        <TabsContent value="interno" className="mt-0">
          <Card className="border shadow-sm overflow-hidden">
            <InternalChat casoId={casoId} />
          </Card>
        </TabsContent>

        <TabsContent value="externo" className="mt-0">
          <Card className="border shadow-sm overflow-hidden">
            <ExternalInbox 
              hospitalEmail={hospitalEmail}
              aseguradoEmail={aseguradoEmail}
              actividades={actividades}
            />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
