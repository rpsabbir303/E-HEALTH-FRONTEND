'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { DollarSign, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { apiPricing } from '@/lib/static-api';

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

interface CostTableProps {
  items: CostItem[];
  onItemsChange: (items: CostItem[]) => void;
}

export function CostTable({ items, onItemsChange }: CostTableProps) {
  const [applyingPricing, setApplyingPricing] = useState(false);

  const applyPricing = async () => {
    setApplyingPricing(true);
    try {
      const result = await apiPricing({
        casoId: 'CASO_DEMO_1',
        items: items,
      });
      
      // Update items with pricing results
      const updatedItems = items.map(item => {
        const pricingItem = result.items.find((p: any) => p.costoId === item.id);
        return {
          ...item,
          tabuladorCodigo: pricingItem?.tabuladorCodigo || item.tabuladorCodigo,
          variacionPct: pricingItem ? ((pricingItem.precioTabulador - item.precioUnitario) / item.precioUnitario) * 100 : 0
        };
      });

      onItemsChange(updatedItems);
    } catch (error) {
      console.error('Error applying pricing:', error);
    } finally {
      setApplyingPricing(false);
    }
  };

  const getVariationIcon = (variation: number) => {
    if (variation > 0) return <TrendingUp className="h-4 w-4 text-red-500" />;
    if (variation < 0) return <TrendingDown className="h-4 w-4 text-green-500" />;
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const getVariationBadge = (variation: number) => {
    if (variation > 10) return <Badge variant="destructive">+{variation.toFixed(1)}%</Badge>;
    if (variation > 0) return <Badge variant="warning">+{variation.toFixed(1)}%</Badge>;
    if (variation < -5) return <Badge variant="success">{variation.toFixed(1)}%</Badge>;
    return <Badge variant="secondary">{variation.toFixed(1)}%</Badge>;
  };

  const totalOriginal = items.reduce((sum, item) => sum + item.total, 0);
  const totalVariation = items.reduce((sum, item) => sum + (item.variacionPct || 0), 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Tabla de Costos Normalizados</CardTitle>
          <Button 
            onClick={applyPricing}
            disabled={applyingPricing || items.length === 0}
            className="bg-blue-500 hover:bg-blue-600"
          >
            {applyingPricing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Aplicando...
              </>
            ) : (
              <>
                <DollarSign className="mr-2 h-4 w-4" />
                Aplicar Pricing
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descripción Original</TableHead>
                <TableHead>Cantidad</TableHead>
                <TableHead>Precio Unitario</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Catálogo</TableHead>
                <TableHead>Variación</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.descripcionOriginal}
                  </TableCell>
                  <TableCell>{item.cantidad}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span>${item.precioUnitario.toLocaleString()}</span>
                      {item.variacionPct !== undefined && getVariationIcon(item.variacionPct)}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    ${item.total.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Input
                      value={item.catalogoId || ''}
                      onChange={(e) => {
                        const updatedItems = items.map(i => 
                          i.id === item.id ? { ...i, catalogoId: e.target.value } : i
                        );
                        onItemsChange(updatedItems);
                      }}
                      placeholder="Código catálogo"
                      className="w-32"
                    />
                  </TableCell>
                  <TableCell>
                    {item.variacionPct !== undefined ? getVariationBadge(item.variacionPct) : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.variacionPct === 0 ? 'success' : item.variacionPct && item.variacionPct > 10 ? 'destructive' : 'warning'}>
                      {item.variacionPct === 0 ? 'Normal' : item.variacionPct && item.variacionPct > 10 ? 'Sobreprecio' : 'Revisar'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Summary */}
          {items.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900">Total Original</h4>
                <p className="text-2xl font-bold text-blue-600">
                  ${totalOriginal.toLocaleString()}
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900">Variación Promedio</h4>
                <p className="text-2xl font-bold text-orange-600">
                  {totalVariation.toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-900">Items Procesados</h4>
                <p className="text-2xl font-bold text-green-600">
                  {items.length}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
