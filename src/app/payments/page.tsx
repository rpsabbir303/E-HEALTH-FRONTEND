'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  CreditCard, 
  Plus, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  DollarSign,
  Users,
  Send
} from 'lucide-react';

interface Case {
  id: string;
  poliza: string;
  estado: string;
  total: number;
  hospital: string;
  fecha: string;
}

interface Batch {
  id: string;
  casos: string[];
  total: number;
  estado: string;
  createdAt: string;
  creadorId: string;
}

export default function PaymentsPage() {
  const [selectedCases, setSelectedCases] = useState<string[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [creatingBatch, setCreatingBatch] = useState(false);
  const [batchAction, setBatchAction] = useState<string | null>(null);

  useEffect(() => {
    // Mock cases data
    const mockCases: Case[] = [
      {
        id: 'CASO_001',
        poliza: 'POL-2024-001234',
        estado: 'FACTURADO',
        total: 15000,
        hospital: 'Hospital Central',
        fecha: '2024-01-15'
      },
      {
        id: 'CASO_002',
        poliza: 'POL-2024-001235',
        estado: 'FACTURADO',
        total: 25000,
        hospital: 'Clínica San José',
        fecha: '2024-01-16'
      },
      {
        id: 'CASO_003',
        poliza: 'POL-2024-001236',
        estado: 'FACTURADO',
        total: 18000,
        hospital: 'Hospital Central',
        fecha: '2024-01-17'
      }
    ];
    setCases(mockCases);

    // Mock batches data
    const mockBatches: Batch[] = [
      {
        id: 'LOTE_001',
        casos: ['CASO_001', 'CASO_002'],
        total: 40000,
        estado: 'APROBADO',
        createdAt: '2024-01-18',
        creadorId: 'U1'
      }
    ];
    setBatches(mockBatches);
  }, []);

  const handleCaseSelection = (caseId: string, checked: boolean) => {
    if (checked) {
      setSelectedCases(prev => [...prev, caseId]);
    } else {
      setSelectedCases(prev => prev.filter(id => id !== caseId));
    }
  };

  const createBatch = async () => {
    if (selectedCases.length === 0) return;

    setCreatingBatch(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const total = selectedCases.reduce((sum, caseId) => {
        const caso = cases.find(c => c.id === caseId);
        return sum + (caso?.total || 0);
      }, 0);

      const newBatch: Batch = {
        id: `LOTE_${Date.now()}`,
        casos: selectedCases,
        total,
        estado: 'BORRADOR',
        createdAt: new Date().toISOString(),
        creadorId: 'U1',
      };
      setBatches(prev => [newBatch, ...prev]);
      setSelectedCases([]);
    } catch (error) {
      console.error('Error creating batch:', error);
    } finally {
      setCreatingBatch(false);
    }
  };

  const handleBatchAction = async (batchId: string, action: string) => {
    setBatchAction(batchId);
    try {
      await new Promise((r) => setTimeout(r, 700));
      const nextEstado =
        action === 'submit' ? 'PEND_APROB'
        : action === 'approve' ? 'APROBADO'
        : action === 'emit' ? 'ORDEN_EMITIDA'
        : undefined;

      if (nextEstado) {
        setBatches(prev => prev.map(batch =>
          batch.id === batchId ? { ...batch, estado: nextEstado } : batch
        ));
      }
    } catch (error) {
      console.error('Error processing batch:', error);
    } finally {
      setBatchAction(null);
    }
  };

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, any> = {
      'BORRADOR': { variant: 'secondary', label: 'Borrador' },
      'PEND_APROB': { variant: 'warning', label: 'Pendiente Aprobación' },
      'APROBADO': { variant: 'success', label: 'Aprobado' },
      'ORDEN_EMITIDA': { variant: 'info', label: 'Orden Emitida' }
    };
    
    const config = variants[estado] || { variant: 'secondary', label: estado };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case 'BORRADOR': return <Clock className="h-4 w-4 text-gray-500" />;
      case 'PEND_APROB': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'APROBADO': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'ORDEN_EMITIDA': return <Send className="h-4 w-4 text-blue-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const selectedTotal = selectedCases.reduce((sum, caseId) => {
    const caso = cases.find(c => c.id === caseId);
    return sum + (caso?.total || 0);
  }, 0);

  const availableCases = cases.filter(caso => caso.estado === 'FACTURADO');

  return (
    <Layout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Pagos</h1>
            <p className="text-gray-600">Creación y aprobación de lotes de pago</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Case Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5" />
                    <span>Seleccionar Casos para Lote</span>
                    {selectedCases.length > 0 && (
                      <Badge variant="info">{selectedCases.length} seleccionados</Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">Seleccionar</TableHead>
                          <TableHead>ID Caso</TableHead>
                          <TableHead>Póliza</TableHead>
                          <TableHead>Hospital</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Fecha</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {availableCases.map((caso) => (
                          <TableRow key={caso.id}>
                            <TableCell>
                              <Checkbox
                                checked={selectedCases.includes(caso.id)}
                                onChange={(e) => 
                                  handleCaseSelection(caso.id, e.target.checked)
                                }
                              />
                            </TableCell>
                            <TableCell className="font-medium">{caso.id}</TableCell>
                            <TableCell>{caso.poliza}</TableCell>
                            <TableCell>{caso.hospital}</TableCell>
                            <TableCell className="font-semibold">
                              ${caso.total.toLocaleString()}
                            </TableCell>
                            <TableCell>{caso.fecha}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    {selectedCases.length > 0 && (
                      <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                        <div>
                          <h3 className="font-semibold text-blue-900">
                            Total del Lote: ${selectedTotal.toLocaleString()}
                          </h3>
                          <p className="text-sm text-blue-700">
                            {selectedCases.length} casos seleccionados
                          </p>
                        </div>
                        <Button 
                          onClick={createBatch}
                          disabled={creatingBatch}
                          className="bg-blue-500 hover:bg-blue-600"
                        >
                          {creatingBatch ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Creando...
                            </>
                          ) : (
                            <>
                              <Plus className="mr-2 h-4 w-4" />
                              Crear Lote
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Existing Batches */}
              <Card>
                <CardHeader>
                  <CardTitle>Lotes de Pago Existentes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {batches.map((batch) => (
                      <div key={batch.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold">{batch.id}</h3>
                            <p className="text-sm text-gray-600">
                              Creado: {new Date(batch.createdAt).toLocaleDateString('es-MX')}
                            </p>
                            <p className="text-sm text-gray-600">
                              {batch.casos.length} casos • ${batch.total.toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getEstadoIcon(batch.estado)}
                            {getEstadoBadge(batch.estado)}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          {batch.estado === 'BORRADOR' && (
                            <Button
                              size="sm"
                              onClick={() => handleBatchAction(batch.id, 'ENVIAR_APROB')}
                              disabled={batchAction === batch.id}
                            >
                              Enviar a Aprobación
                            </Button>
                          )}
                          {batch.estado === 'PEND_APROB' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleBatchAction(batch.id, 'APROBAR')}
                              disabled={batchAction === batch.id}
                            >
                              Aprobar
                            </Button>
                          )}
                          {batch.estado === 'APROBADO' && (
                            <Button
                              size="sm"
                              className="bg-green-500 hover:bg-green-600"
                              onClick={() => handleBatchAction(batch.id, 'EMITIR_ORDEN')}
                              disabled={batchAction === batch.id}
                            >
                              Emitir Orden de Pago
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Resumen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Casos Disponibles</span>
                    <span className="font-semibold">{availableCases.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Lotes Creados</span>
                    <span className="font-semibold">{batches.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Pendiente</span>
                    <span className="font-semibold">
                      ${availableCases.reduce((sum, c) => sum + c.total, 0).toLocaleString()}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Approval Workflow */}
              <Card>
                <CardHeader>
                  <CardTitle>Flujo de Aprobación</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-gray-300" />
                    <span className="text-sm">Borrador</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span className="text-sm">Pendiente Aprobación</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm">Aprobado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm">Orden Emitida</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Acciones Rápidas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" disabled={selectedCases.length === 0}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Calcular Total
                  </Button>
                  <Button variant="outline" className="w-full justify-start" disabled={batches.length === 0}>
                    <Users className="mr-2 h-4 w-4" />
                    Ver Aprobadores
                  </Button>
                  <Button variant="outline" className="w-full justify-start" disabled={batches.length === 0}>
                    <Send className="mr-2 h-4 w-4" />
                    Exportar Lotes
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
