'use client';

import { useState } from 'react';
import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileUpload } from '@/components/billing/file-upload';
import { CostTable } from '@/components/billing/cost-table';
import { 
  Upload, 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

interface CostItem {
  id: string;
  descripcionOriginal: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
  catalogoId?: string;
  tabuladorCodigo?: string;
  variacionPct?: number;
}

export default function BillingPage() {
  const [costItems, setCostItems] = useState<CostItem[]>([]);
  const [hasProcessedFiles, setHasProcessedFiles] = useState(false);

  const handleFilesProcessed = (items: CostItem[]) => {
    setCostItems(items);
    setHasProcessedFiles(true);
  };

  const handleItemsChange = (items: CostItem[]) => {
    setCostItems(items);
  };

  const getSummaryStats = () => {
    const total = costItems.reduce((sum, item) => sum + item.total, 0);
    const overpriced = costItems.filter(item => (item.variacionPct || 0) > 10).length;
    const normal = costItems.filter(item => (item.variacionPct || 0) === 0).length;
    const needsReview = costItems.filter(item => {
      const variation = item.variacionPct || 0;
      return variation > 0 && variation <= 10;
    }).length;

    return { total, overpriced, normal, needsReview };
  };

  const stats = getSummaryStats();

  return (
    <Layout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Consola de Facturación</h1>
            <p className="text-gray-600">Procesamiento inteligente de costos hospitalarios con OCR e IA</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* File Upload */}
              <FileUpload onFilesProcessed={handleFilesProcessed} />

              {/* Cost Table */}
              {hasProcessedFiles && (
                <CostTable 
                  items={costItems}
                  onItemsChange={handleItemsChange}
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Summary Stats */}
              {costItems.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Resumen de Procesamiento</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Total Procesado</span>
                      <span className="font-semibold">${stats.total.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Items Normales</span>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="font-semibold text-green-600">{stats.normal}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Requieren Revisión</span>
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        <span className="font-semibold text-yellow-600">{stats.needsReview}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Sobreprecio</span>
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-red-500" />
                        <span className="font-semibold text-red-600">{stats.overpriced}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Processing Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Estado del Procesamiento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${hasProcessedFiles ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="text-sm">Archivos Subidos</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${costItems.length > 0 ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="text-sm">OCR Completado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${costItems.some(item => item.variacionPct !== undefined) ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="text-sm">Pricing Aplicado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${stats.overpriced === 0 ? 'bg-green-500' : 'bg-yellow-500'}`} />
                    <span className="text-sm">Listo para Facturación</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Acciones Rápidas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start" disabled={costItems.length === 0}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Generar Factura
                  </Button>
                  <Button variant="outline" className="w-full justify-start" disabled={costItems.length === 0}>
                    <Upload className="mr-2 h-4 w-4" />
                    Exportar Excel
                  </Button>
                  <Button variant="outline" className="w-full justify-start" disabled={costItems.length === 0}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Validar Tabulador
                  </Button>
                </CardContent>
              </Card>

              {/* Help */}
              <Card>
                <CardHeader>
                  <CardTitle>Ayuda</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-gray-600">
                  <p>• Arrastra archivos PDF o Excel para procesar automáticamente</p>
                  <p>• La IA extrae y normaliza los costos contra el tabulador</p>
                  <p>• Revisa las variaciones antes de generar la factura</p>
                  <p>• Los items con sobreprecio requieren aprobación</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
