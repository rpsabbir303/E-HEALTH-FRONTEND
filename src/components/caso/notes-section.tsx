'use client';

import { useState } from 'react';
import { CasoNota } from '@/types/domain';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  MessageSquare, 
  Plus, 
  User, 
  Edit2, 
  Trash2,
  Send,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotesSectionProps {
  notes: CasoNota[];
  onAddNote?: (contenido: string) => void;
  onEditNote?: (id: string, contenido: string) => void;
  onDeleteNote?: (id: string) => void;
  className?: string;
  currentUser?: string;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    time: date.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
};

export function NotesSection({ 
  notes, 
  onAddNote, 
  onEditNote, 
  onDeleteNote,
  className,
  currentUser = 'Usuario Demo'
}: NotesSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleAdd = () => {
    if (newNote.trim() && onAddNote) {
      onAddNote(newNote.trim());
      setNewNote('');
      setIsAdding(false);
    }
  };

  const handleEdit = (note: CasoNota) => {
    setEditingId(note.id);
    setEditContent(note.contenido);
  };

  const handleSaveEdit = () => {
    if (editingId && editContent.trim() && onEditNote) {
      onEditNote(editingId, editContent.trim());
      setEditingId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  // Sort notes by date, newest first
  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  return (
    <div className={cn("space-y-4", className)}>
      {/* Add note button/form */}
      {onAddNote && (
        <div>
          {isAdding ? (
            <Card>
              <CardContent className="p-3">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Escribe una nota..."
                  className="w-full min-h-[80px] p-2 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
                <div className="flex justify-end gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsAdding(false);
                      setNewNote('');
                    }}
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleAdd}
                    disabled={!newNote.trim()}
                  >
                    <Send className="h-4 w-4 mr-1" />
                    Agregar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAdding(true)}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar Nota
            </Button>
          )}
        </div>
      )}

      {/* Notes list */}
      {sortedNotes.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <MessageSquare className="h-8 w-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No hay notas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedNotes.map((note) => {
            const { date, time } = formatDate(note.fecha);
            const isEditing = editingId === note.id;

            return (
              <Card key={note.id} className="overflow-hidden">
                <CardContent className="p-3">
                  {isEditing ? (
                    <div>
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full min-h-[60px] p-2 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                      <div className="flex justify-end gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCancelEdit}
                        >
                          Cancelar
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSaveEdit}
                          disabled={!editContent.trim()}
                        >
                          Guardar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {note.contenido}
                      </p>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <User className="h-3 w-3" />
                          <span>{note.usuario}</span>
                          <span>•</span>
                          <span>{date} {time}</span>
                          {note.editado && (
                            <span className="italic">(editado)</span>
                          )}
                        </div>
                        {(onEditNote || onDeleteNote) && (
                          <div className="flex gap-1">
                            {onEditNote && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(note)}
                                className="h-6 w-6 p-0"
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                            )}
                            {onDeleteNote && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onDeleteNote(note.id)}
                                className="h-6 w-6 p-0 text-red-500 hover:text-red-600"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
