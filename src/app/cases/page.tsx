'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Caso } from '@/types/domain';
import { Eye, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { apiGetCases } from '@/lib/static-api';

export default function CasesPage() {
  const [casos, setCasos] = useState<Caso[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const data = await apiGetCases();
      setCasos(data);
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoBadge = (estado: string) => {
    const variants: Record<string, any> = {
      'REPORTADO': { variant: 'secondary', label: 'Reportado' },
      'DICTAMEN': { variant: 'info', label: 'Dictamen' },
      'ENVIADO_HOSPITAL': { variant: 'warning', label: 'Enviado' },
      'COSTOS': { variant: 'info', label: 'Costos' },
      'PRICING': { variant: 'warning', label: 'Pricing' },
      'FACTURADO': { variant: 'success', label: 'Facturado' },
      'PAGOS': { variant: 'success', label: 'Pagos' },
      'CERRADO': { variant: 'secondary', label: 'Cerrado' },
      'RECHAZADO': { variant: 'destructive', label: 'Rechazado' }
    };
    
    const config = variants[estado] || { variant: 'secondary', label: estado };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Casos</h1>
              <p className="text-gray-600">Gestión y seguimiento de casos médicos</p>
            </div>
            <Link href="/intake">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Caso
              </Button>
            </Link>
          </div>

          {casos.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                    <Search className="h-12 w-12" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No hay casos disponibles
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Comienza creando un nuevo caso desde la Cabina AI
                  </p>
                  <Link href="/intake">
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Crear Primer Caso
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Lista de Casos ({casos.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Póliza</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Solicitudes</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {casos.map((caso) => (
                      <TableRow key={caso.id}>
                        <TableCell className="font-medium">{caso.id}</TableCell>
                        <TableCell>{caso.poliza}</TableCell>
                        <TableCell>{getEstadoBadge(caso.estado)}</TableCell>
                        <TableCell>
                          {new Date(caso.createdAt).toLocaleDateString('es-MX')}
                        </TableCell>
                        <TableCell>{caso.solicitudes.length}</TableCell>
                        <TableCell>
                          <Link href={`/cases/${caso.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
