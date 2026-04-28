'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  MessageCircle,
  Hash,
  Users,
  Send,
  Search,
  Plus,
  Circle,
  ExternalLink,
  Smile,
  AtSign,
  Paperclip,
  ChevronDown,
  Bell,
  Settings,
  Megaphone,
  HelpCircle,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES
// ============================================================================

interface TeamMember {
  id: string;
  nombre: string;
  avatar: string;
  rol: string;
  status: 'online' | 'away' | 'offline';
  unread?: number;
}

interface Channel {
  id: string;
  nombre: string;
  tipo: 'channel' | 'announcement';
  descripcion?: string;
  unread?: number;
  mention?: boolean;
}

interface ChatMessage {
  id: string;
  autor: TeamMember;
  contenido: string;
  fecha: string;
  tipo: 'mensaje' | 'sistema';
}

type ChatTarget = { type: 'channel'; channel: Channel } | { type: 'dm'; member: TeamMember };

// ============================================================================
// MOCK DATA
// ============================================================================

const mockTeamMembers: TeamMember[] = [
  { id: 'U1', nombre: 'Ana Ejecutivo', avatar: 'AE', rol: 'Ejecutivo de Atención', status: 'online' },
  { id: 'U2', nombre: 'Carlos Supervisor', avatar: 'CS', rol: 'Supervisor Cabina', status: 'online', unread: 2 },
  { id: 'U3', nombre: 'Marta Gerente', avatar: 'MG', rol: 'Gerente de Operaciones', status: 'away' },
  { id: 'U4', nombre: 'Dr. Jorge Auditor', avatar: 'JA', rol: 'Auditor Médico', status: 'online' },
  { id: 'U5', nombre: 'Laura Pagos', avatar: 'LP', rol: 'Analista de Pagos', status: 'offline' },
  { id: 'U6', nombre: 'Pedro Redes', avatar: 'PR', rol: 'Coordinador de Redes', status: 'online' },
];

const mockChannels: Channel[] = [
  { id: 'general', nombre: 'general', tipo: 'channel', descripcion: 'Comunicación general del equipo', unread: 3 },
  { id: 'anuncios', nombre: 'anuncios', tipo: 'announcement', descripcion: 'Anuncios importantes', mention: true },
  { id: 'urgentes', nombre: 'casos-urgentes', tipo: 'channel', descripcion: 'Casos que requieren atención inmediata' },
  { id: 'soporte', nombre: 'soporte-tecnico', tipo: 'channel', descripcion: 'Ayuda técnica con la plataforma' },
];

const getChannelMessages = (channelId: string): ChatMessage[] => {
  const baseMessages: Record<string, ChatMessage[]> = {
    general: [
      {
        id: '1',
        autor: mockTeamMembers[2], // Marta
        contenido: '¡Buenos días equipo! Recuerden que tenemos junta de revisión a las 11am.',
        fecha: new Date(Date.now() - 7200000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '2',
        autor: mockTeamMembers[1], // Carlos
        contenido: 'Buenos días! Ahí estaré. ¿Es virtual o presencial?',
        fecha: new Date(Date.now() - 6900000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '3',
        autor: mockTeamMembers[2],
        contenido: 'Virtual, les comparto el link en unos minutos.',
        fecha: new Date(Date.now() - 6600000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '4',
        autor: mockTeamMembers[3], // Jorge
        contenido: 'Tengo varios dictámenes listos para revisión. Los marqué como prioritarios.',
        fecha: new Date(Date.now() - 3600000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '5',
        autor: mockTeamMembers[5], // Pedro
        contenido: '@Laura ya envié la documentación del Hospital del Valle para que revises los montos.',
        fecha: new Date(Date.now() - 1800000).toISOString(),
        tipo: 'mensaje',
      },
    ],
    anuncios: [
      {
        id: '1',
        autor: mockTeamMembers[2],
        contenido: '📢 IMPORTANTE: A partir del lunes se implementará el nuevo flujo de verificación SICAS. Todos deben completar la capacitación antes del viernes.',
        fecha: new Date(Date.now() - 86400000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '2',
        autor: mockTeamMembers[2],
        contenido: '🎉 ¡Felicidades al equipo! Logramos reducir el tiempo promedio de dictamen en un 23% este mes.',
        fecha: new Date(Date.now() - 43200000).toISOString(),
        tipo: 'mensaje',
      },
    ],
    urgentes: [
      {
        id: '1',
        autor: mockTeamMembers[1],
        contenido: '🚨 CASO_005 necesita dictamen urgente - paciente en cirugía.',
        fecha: new Date(Date.now() - 1200000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '2',
        autor: mockTeamMembers[3],
        contenido: 'Lo tomo yo. Revisando el expediente ahora.',
        fecha: new Date(Date.now() - 900000).toISOString(),
        tipo: 'mensaje',
      },
    ],
    soporte: [
      {
        id: '1',
        autor: mockTeamMembers[0],
        contenido: '¿Alguien más tiene problemas con el portal del médico?',
        fecha: new Date(Date.now() - 7200000).toISOString(),
        tipo: 'mensaje',
      },
    ],
  };
  return baseMessages[channelId] || [];
};

const getDMMessages = (memberId: string): ChatMessage[] => {
  const currentUser = mockTeamMembers[0];
  const member = mockTeamMembers.find(m => m.id === memberId);
  if (!member) return [];

  if (memberId === 'U2') {
    return [
      {
        id: '1',
        autor: member,
        contenido: 'Ana, ¿puedes revisar el CASO_003? El hospital está pidiendo información adicional.',
        fecha: new Date(Date.now() - 1800000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '2',
        autor: currentUser,
        contenido: 'Claro, lo reviso en 5 minutos.',
        fecha: new Date(Date.now() - 1500000).toISOString(),
        tipo: 'mensaje',
      },
      {
        id: '3',
        autor: member,
        contenido: 'Gracias! También recuerda actualizar el status cuando termines.',
        fecha: new Date(Date.now() - 1200000).toISOString(),
        tipo: 'mensaje',
      },
    ];
  }
  return [];
};

// ============================================================================
// HELPERS
// ============================================================================

const formatChatTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return 'Ayer ' + date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  } else {
    return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  }
};

const getStatusColor = (status: TeamMember['status']) => {
  switch (status) {
    case 'online': return 'bg-green-500';
    case 'away': return 'bg-yellow-500';
    case 'offline': return 'bg-gray-400';
  }
};

// ============================================================================
// COMPONENTS
// ============================================================================

interface TeamChatProps {
  className?: string;
  compact?: boolean;
}

export function TeamChat({ className, compact = false }: TeamChatProps) {
  const [activeTarget, setActiveTarget] = useState<ChatTarget>({ type: 'channel', channel: mockChannels[0] });
  const [messages, setMessages] = useState<ChatMessage[]>(getChannelMessages('general'));
  const [newMessage, setNewMessage] = useState('');
  const [showSidebar, setShowSidebar] = useState(!compact);
  const [searchQuery, setSearchQuery] = useState('');

  const currentUser = mockTeamMembers[0];

  const handleSelectChannel = (channel: Channel) => {
    setActiveTarget({ type: 'channel', channel });
    setMessages(getChannelMessages(channel.id));
  };

  const handleSelectDM = (member: TeamMember) => {
    setActiveTarget({ type: 'dm', member });
    setMessages(getDMMessages(member.id));
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: `msg_${Date.now()}`,
      autor: currentUser,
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

  const chatTitle = activeTarget.type === 'channel' 
    ? `#${activeTarget.channel.nombre}` 
    : activeTarget.member.nombre;

  const chatSubtitle = activeTarget.type === 'channel'
    ? activeTarget.channel.descripcion
    : activeTarget.member.rol;

  return (
    <Card className={cn("border shadow-sm overflow-hidden", className)}>
      <div className={cn("flex", compact ? "h-[500px]" : "h-[600px]")}>
        {/* Sidebar */}
        {showSidebar && (
          <div className="w-64 border-r bg-slate-50 flex flex-col shrink-0">
            {/* Header */}
            <div className="p-3 border-b bg-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
                    <MessageCircle className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">EHealth Chat</h4>
                    <p className="text-[10px] text-gray-500">{mockTeamMembers.filter(m => m.status === 'online').length} en línea</p>
                  </div>
                </div>
                {compact && (
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setShowSidebar(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar..."
                  className="h-8 pl-7 text-xs bg-gray-50"
                />
              </div>
            </div>

            <ScrollArea className="flex-1">
              {/* Channels */}
              <div className="p-2">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Canales</span>
                  <Button variant="ghost" size="sm" className="h-5 w-5 p-0 text-gray-400 hover:text-gray-600">
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <div className="space-y-0.5">
                  {mockChannels.map((channel) => (
                    <button
                      key={channel.id}
                      onClick={() => handleSelectChannel(channel)}
                      className={cn(
                        "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
                        activeTarget.type === 'channel' && activeTarget.channel.id === channel.id
                          ? "bg-blue-100 text-blue-700"
                          : "text-gray-600 hover:bg-gray-100"
                      )}
                    >
                      {channel.tipo === 'announcement' 
                        ? <Megaphone className="h-3.5 w-3.5 shrink-0" />
                        : <Hash className="h-3.5 w-3.5 shrink-0" />
                      }
                      <span className="text-sm font-medium flex-1 truncate">{channel.nombre}</span>
                      {channel.unread && channel.unread > 0 && (
                        <Badge className="h-4 min-w-4 px-1 text-[9px] bg-blue-600">{channel.unread}</Badge>
                      )}
                      {channel.mention && (
                        <Badge className="h-4 min-w-4 px-1 text-[9px] bg-red-500">@</Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Messages */}
              <div className="p-2 border-t">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Mensajes Directos</span>
                  <Button variant="ghost" size="sm" className="h-5 w-5 p-0 text-gray-400 hover:text-gray-600">
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <div className="space-y-0.5">
                  {mockTeamMembers.filter(m => m.id !== currentUser.id).map((member) => (
                    <button
                      key={member.id}
                      onClick={() => handleSelectDM(member)}
                      className={cn(
                        "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors",
                        activeTarget.type === 'dm' && activeTarget.member.id === member.id
                          ? "bg-blue-100 text-blue-700"
                          : "text-gray-600 hover:bg-gray-100"
                      )}
                    >
                      <div className="relative shrink-0">
                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[9px] font-bold">
                          {member.avatar}
                        </div>
                        <div className={cn(
                          "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-50",
                          getStatusColor(member.status)
                        )} />
                      </div>
                      <span className="text-sm font-medium flex-1 truncate">{member.nombre}</span>
                      {member.unread && member.unread > 0 && (
                        <Badge className="h-4 min-w-4 px-1 text-[9px] bg-blue-600">{member.unread}</Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </ScrollArea>

            {/* Current User */}
            <div className="p-3 border-t bg-white">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700">
                    {currentUser.avatar}
                  </div>
                  <div className={cn(
                    "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white",
                    getStatusColor(currentUser.status)
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{currentUser.nombre}</p>
                  <p className="text-[10px] text-gray-500 truncate">{currentUser.rol}</p>
                </div>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gray-400">
                  <Settings className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
            <div className="flex items-center gap-3 min-w-0">
              {!showSidebar && (
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setShowSidebar(true)}>
                  <ChevronDown className="h-4 w-4 rotate-90" />
                </Button>
              )}
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  {activeTarget.type === 'channel' 
                    ? <Hash className="h-4 w-4 text-gray-400" />
                    : <div className={cn("w-2 h-2 rounded-full", getStatusColor(activeTarget.member.status))} />
                  }
                  {chatTitle}
                </h4>
                <p className="text-[10px] text-gray-500 truncate">{chatSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {activeTarget.type === 'channel' && (
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Users className="h-4 w-4 text-gray-500" />
                </Button>
              )}
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <Bell className="h-4 w-4 text-gray-500" />
              </Button>
              <a href="https://chat.google.com" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-gray-500">
                  <ExternalLink className="h-3 w-3" />
                  Google Chat
                </Button>
              </a>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 px-4 py-3">
            <div className="space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                  <MessageCircle className="h-10 w-10 mb-2 text-gray-300" />
                  <p className="text-sm">No hay mensajes aún</p>
                  <p className="text-xs">¡Sé el primero en escribir!</p>
                </div>
              )}
              {messages.map((msg, index) => {
                const isCurrentUser = msg.autor.id === currentUser.id;
                const showAvatar = index === 0 || messages[index - 1].autor.id !== msg.autor.id;

                return (
                  <div
                    key={msg.id}
                    className={cn("flex gap-3", !showAvatar && "pl-11")}
                  >
                    {showAvatar && (
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                        isCurrentUser
                          ? "bg-blue-100 text-blue-700"
                          : msg.autor.rol.includes('Auditor')
                            ? "bg-orange-100 text-orange-700"
                            : msg.autor.rol.includes('Gerente')
                              ? "bg-purple-100 text-purple-700"
                              : msg.autor.rol.includes('Supervisor')
                                ? "bg-green-100 text-green-700"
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
                      <p className="text-sm text-gray-700 break-words whitespace-pre-wrap">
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
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 text-gray-400 hover:text-gray-600 shrink-0">
                <Paperclip className="h-4 w-4" />
              </Button>
              <div className="flex-1 relative">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={`Mensaje a ${chatTitle}...`}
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
                className="bg-blue-600 hover:bg-blue-700 h-9 w-9 p-0 shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 text-center">
              💬 Conectado a Google Chat • Los mensajes se sincronizan en tiempo real
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
