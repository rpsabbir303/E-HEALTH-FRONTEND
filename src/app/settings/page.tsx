'use client';

import { Layout } from '@/components/layout/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Settings, 
  Users, 
  DollarSign, 
  Database,
  Plus,
  Edit,
  Trash2,
  Save
} from 'lucide-react';

export default function SettingsPage() {
  const mockTabulador = [
    { codigo: 'RX_TORAX', tipo: 'ESTUDIO', precio: 800 },
    { codigo: 'CONS_EXT', tipo: 'PROCEDIMIENTO', precio: 650 },
    { codigo: 'LAB_HEMO', tipo: 'ESTUDIO', precio: 450 },
    { codigo: 'CIRU_APEN', tipo: 'PROCEDIMIENTO', precio: 25000 },
    { codigo: 'MED_ANTI', tipo: 'INSUMO', precio: 120 }
  ];

  const mockUsuarios = [
    { id: 'U1', nombre: 'Ana Ejecutivo', rol: 'EJECUTIVO', email: 'ana@ehealth.demo' },
    { id: 'U2', nombre: 'Luis Coordinador', rol: 'COORDINADOR', email: 'luis@ehealth.demo' },
    { id: 'U3', nombre: 'Marta Gerente', rol: 'GERENTE', email: 'marta@ehealth.demo' }
  ];

  const mockAseguradoras = [
    { id: 'THONA', nombre: 'Thona', planes: ['PLAN_BASICO', 'PLAN_PREMIUM'] },
    { id: 'PLANSEGURO', nombre: 'Plan Seguro', planes: ['PLAN_ESTANDAR', 'PLAN_GOLD'] }
  ];

  const getRolBadge = (rol: string) => {
    const variants: Record<string, any> = {
      'EJECUTIVO': { variant: 'secondary', label: 'Ejecutivo' },
      'COORDINADOR': { variant: 'warning', label: 'Coordinador' },
      'GERENTE': { variant: 'success', label: 'Gerente' },
      'AUDITOR': { variant: 'info', label: 'Auditor Médico' }
    };
    
    const config = variants[rol] || { variant: 'secondary', label: rol };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <Layout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Administración del Sistema</h1>
            <p className="text-gray-600">Gestión de tabuladores, equipo de trabajo y configuraciones generales</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Tabulador */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                  <span>Tabulador de Precios</span>
                  <Button size="sm" className="ml-auto" variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    Agregar
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/50">
                      <TableHead className="text-[10px] font-bold uppercase tracking-wider">Código</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase tracking-wider">Tipo</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase tracking-wider">Precio</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase tracking-wider text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockTabulador.map((item) => (
                      <TableRow key={item.codigo} className="group">
                        <TableCell className="font-bold text-sm">{item.codigo}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-none">{item.tipo}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">${item.precio.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Usuarios */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-indigo-600" />
                  <span>Equipo de Trabajo</span>
                  <Button size="sm" className="ml-auto" variant="outline">
                    <Plus className="h-4 w-4 mr-1" />
                    Invitar
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { id: 'U1', nombre: 'Ana Ejecutivo', rol: 'EJECUTIVO', email: 'ana@ehealth.demo', avatar: 'AE' },
                    { id: 'U2', nombre: 'Luis Coordinador', rol: 'COORDINADOR', email: 'luis@ehealth.demo', avatar: 'LC' },
                    { id: 'U3', nombre: 'Marta Gerente', rol: 'GERENTE', email: 'marta@ehealth.demo', avatar: 'MG' },
                    { id: 'U4', nombre: 'Jorge Auditor', rol: 'AUDITOR', email: 'jorge@ehealth.demo', avatar: 'JA' }
                  ].map((usuario) => (
                    <div key={usuario.id} className="flex items-center justify-between p-3 border rounded-xl bg-white hover:border-indigo-200 transition-colors shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
                          {usuario.avatar}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{usuario.nombre}</h4>
                          <p className="text-[10px] text-gray-500">{usuario.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getRolBadge(usuario.rol)}
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Aseguradoras */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Database className="h-5 w-5" />
                  <span>Aseguradoras</span>
                  <Button size="sm" className="ml-auto">
                    <Plus className="h-4 w-4 mr-1" />
                    Agregar
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAseguradoras.map((aseguradora) => (
                    <div key={aseguradora.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{aseguradora.nombre}</h4>
                          <p className="text-sm text-gray-600">ID: {aseguradora.id}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Planes:</p>
                        <div className="flex flex-wrap gap-1">
                          {aseguradora.planes.map((plan) => (
                            <Badge key={plan} variant="secondary" className="text-xs">
                              {plan}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* System Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>Configuración del Sistema</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Tiempo Máximo de Llamada (segundos)</label>
                  <Input type="number" defaultValue="300" className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Umbral de Abandono (%)</label>
                  <Input type="number" defaultValue="2" className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Nivel de Servicio Objetivo (segundos)</label>
                  <Input type="number" defaultValue="20" className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Email de Notificaciones</label>
                  <Input type="email" defaultValue="notificaciones@ehealth.demo" className="mt-1" />
                </div>
                <Button className="w-full">
                  <Save className="mr-2 h-4 w-4" />
                  Guardar Configuración
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
