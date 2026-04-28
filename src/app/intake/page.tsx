'use client';

import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/layout';
import { Button } from '@/components/ui/button';
import { StatsBar } from '@/components/cabina/stats-bar';
import { CaseFilters, DateRange } from '@/components/cabina/case-filters';
import { CaseCard } from '@/components/cabina/case-card';
import { CaseList } from '@/components/cabina/case-list';
import { AtencionForm } from '@/components/cabina/atencion-form';
import { Plus, Search } from 'lucide-react';
import { Caso, CasoEstado } from '@/types/domain';
import { apiGetCases } from '@/lib/static-api';

export default function IntakePage() {
  const [casos, setCasos] = useState<Caso[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAtencionForm, setShowAtencionForm] = useState(false);
  const [editingCaso, setEditingCaso] = useState<Caso | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CasoEstado | 'TODOS'>('TODOS');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');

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

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('TODOS');
    setDateRange('all');
  };

  const handleEditCaso = (caso: Caso) => {
    setEditingCaso(caso);
    setShowAtencionForm(true);
  };

  const handleFormClose = () => {
    setShowAtencionForm(false);
    setEditingCaso(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    fetchCases();
  };

  // Date range helper
  const isWithinDateRange = (dateString: string, range: DateRange): boolean => {
    if (range === 'all') return true;
    
    const date = new Date(dateString);
    const now = new Date();
    
    // Reset time to start of day for comparison
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const caseDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    switch (range) {
      case 'today':
        return caseDate.getTime() === today.getTime();
      case 'week': {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return caseDate >= weekAgo;
      }
      case 'month': {
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return caseDate >= monthAgo;
      }
      default:
        return true;
    }
  };

  // Filter cases
  const filteredCasos = casos.filter((caso) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const aseguradoNombre = caso.asegurado
        ? `${caso.asegurado.nombre} ${caso.asegurado.paterno} ${caso.asegurado.materno || ''}`.toLowerCase()
        : caso.solicitudes[0]?.asegurado?.nombre?.toLowerCase() || '';
      const matchesSearch =
        caso.id.toLowerCase().includes(query) ||
        caso.poliza.toLowerCase().includes(query) ||
        aseguradoNombre.includes(query) ||
        (caso.numeroAutorizacion?.toLowerCase().includes(query) ?? false);
      if (!matchesSearch) return false;
    }

    // Status filter (from stats bar)
    if (statusFilter !== 'TODOS') {
      // Special case: DICTAMEN includes PARA_DICTAMEN
      if (statusFilter === 'DICTAMEN') {
        if (caso.estado !== 'DICTAMEN' && caso.estado !== 'PARA_DICTAMEN') {
          return false;
        }
      } else if (caso.estado !== statusFilter) {
        return false;
      }
    }

    // Date range filter
    if (!isWithinDateRange(caso.createdAt, dateRange)) {
      return false;
    }

    return true;
  });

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
      <div className="p-6 bg-gray-50 min-h-full">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Cabina de Atención</h1>
              <p className="text-gray-600">Gestión de casos y atención de siniestros</p>
            </div>
            <Button 
              onClick={() => setShowAtencionForm(true)}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="mr-2 h-5 w-5" />
              Iniciar Atención
            </Button>
          </div>

          {/* Stats Bar - Now clickable filters */}
          <StatsBar 
            casos={casos} 
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />

          {/* Filters */}
          <CaseFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onReset={handleResetFilters}
          />

          {/* Case Display */}
          {filteredCasos.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay casos disponibles
              </h3>
              <p className="text-gray-500 mb-6">
                {casos.length === 0
                  ? 'Comienza creando un nuevo caso con el botón "Iniciar Atención"'
                  : 'No se encontraron casos con los filtros aplicados'}
              </p>
              {casos.length === 0 && (
                <Button onClick={() => setShowAtencionForm(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Iniciar Atención
                </Button>
              )}
            </div>
          ) : viewMode === 'card' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCasos.map((caso) => (
                <CaseCard 
                  key={caso.id} 
                  caso={caso} 
                  onEdit={handleEditCaso} 
                  onRefresh={fetchCases}
                />
              ))}
            </div>
          ) : (
            <CaseList 
              casos={filteredCasos} 
              onEdit={handleEditCaso} 
              onRefresh={fetchCases}
            />
          )}

          {/* Results count */}
          {filteredCasos.length > 0 && (
            <div className="text-sm text-gray-500 text-center">
              Mostrando {filteredCasos.length} de {casos.length} casos
            </div>
          )}
        </div>
      </div>

      {/* Atención Form Modal */}
      <AtencionForm
        open={showAtencionForm}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        initialData={editingCaso}
      />

    </Layout>
  );
}
