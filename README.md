# EHealth AI Platform - Demo

Una plataforma AI-Native para gestión de salud con procesamiento de voz, codificación CIE-10, facturación inteligente y gestión de pagos.

## 🚀 Características Principales

- **Cabina AI**: Procesamiento de voz en tiempo real con transcripción automática
- **Dictamen Inteligente**: Generación automática de dictámenes con códigos CIE-10
- **Facturación IA**: OCR y normalización automática de costos hospitalarios
- **Pagos por Lote**: Flujo de aprobación y órdenes de pago
- **KPIs & Analytics**: Métricas operativas y acciones CAPA

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Radix UI
- **State Management**: React Query
- **Storage**: Local JSON files (demo)
- **AI/ML**: Mock responses con delays realistas

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

## 🎯 Flujo de Demo

1. **Cabina AI** (`/intake`) - Simula una llamada y crea un caso
2. **Gestión de Casos** (`/cases`) - Ve el timeline y genera dictamen
3. **Editor de Dictamen** (`/dictamen/[id]`) - Edita y envía al hospital
4. **Consola de Facturación** (`/billing`) - Sube archivos y procesa costos
5. **Gestión de Pagos** (`/payments`) - Crea y aprueba lotes de pago
6. **Dashboard KPIs** (`/kpis`) - Monitorea métricas y crea CAPA

## 🎨 Hero Screens

### 1. Cabina AI (Intake)
- Waveform animado en tiempo real
- Transcripción incremental con efecto typing
- Validación automática de identidad y cobertura
- Detección de intención con IA
- Sugerencias CIE-10 con scores de confianza

### 2. Editor de Dictamen
- CIE-10 sugeridos por IA con explicabilidad
- Editor de texto rico con campos precargados
- Vista previa de PDF en tiempo real
- Envío al hospital con acuse de recibo

### 3. Consola de Facturación
- Drag & drop de archivos PDF/Excel
- OCR automático con IA
- Tabla de costos normalizados
- Indicadores de variación (verde/amarillo/rojo)
- Mapeo automático a catálogo

### 4. Gestión de Pagos
- Selector de casos con checkboxes
- Composer de lotes con total dinámico
- Flujo de aprobación por roles
- Estados: Borrador → Pendiente → Aprobado → Orden Emitida

### 5. Dashboard KPIs
- Métricas en tiempo real con semáforos
- Indicadores de nivel de servicio
- Análisis de tendencias
- Creación de acciones CAPA

## 🔧 API Endpoints

- `POST /api/voice/intake` - Procesamiento de voz
- `GET /api/cases` - Lista de casos
- `POST /api/dictamen` - Generar dictamen
- `PUT /api/dictamen` - Enviar dictamen
- `POST /api/billing/ingest` - Procesar archivos
- `POST /api/pricing` - Aplicar pricing
- `POST /api/payments/batch` - Crear lote
- `PUT /api/payments/batch` - Aprobar lote
- `GET /api/kpi` - Métricas KPIs

## 🎭 Modo Demo

El sistema incluye:
- Datos mock realistas
- Delays simulados para procesamiento IA
- Animaciones y transiciones suaves
- Estados de carga y feedback visual
- Flujo completo end-to-end

## 📱 Responsive Design

- Optimizado para desktop y tablet
- Navegación lateral con sidebar
- Componentes adaptativos
- Accesibilidad WCAG AA

## 🚀 Próximos Pasos

1. **Fase 1**: Integración real con LLMs (OpenAI/Anthropic)
2. **Fase 2**: OCR real con Tesseract/AWS Textract
3. **Fase 3**: Base de datos PostgreSQL/Supabase
4. **Fase 4**: Integraciones externas (telefonía, timbrado CFDI)

---

**Desarrollado para demostrar capacidades AI-Native en gestión de salud** 🏥✨
