export type Role = 'EJECUTIVO' | 'COORDINADOR' | 'GERENTE';

// Basic person (legacy compatibility)
export interface Persona {
  id: string;
  nombre: string;
  telefono?: string;
  email?: string;
}

// Enhanced Insured Details (Imagen 16)
export interface Asegurado {
  id: string;
  nombre: string;
  paterno: string;
  materno?: string;
  sexo: 'M' | 'F';
  fechaNacimiento: string;
  edadAnios?: number;
  edadMeses?: number;
  telefono?: string;
  email?: string;
  familiarResponsable?: string;
}

// Reporter/Contact Information (Imagen 15)
export type TipoContacto = 'HOSPITAL' | 'BENEFICIARIO' | 'AGENTE_INSTITUCION' | 'OTRO';

export interface DatosReporte {
  reportadoPor: string;
  entidadFederativa: string;
  municipio?: string;
  codigoPostal?: string;
  tipoContacto: TipoContacto;
  telefonoContacto: string;
}

// Policy Types (Imagen 22-23)
export type TipoPoliza = 'ESCUELA_PRIVADA' | 'ESCUELA_PUBLICA' | 'INDIVIDUAL' | 'COLECTIVO';
export type NivelEscolar = 'PREESCOLAR' | 'PRIMARIA' | 'SECUNDARIA' | 'MEDIA_SUPERIOR' | 'POSGRADO' | 'CENTRO_ATENCION';

export interface VerificacionSICAS {
  verificado: boolean;
  fechaVerificacion: string;
  datosCompletos?: Record<string, unknown>;
  pdfUrl?: string;
}

export type ClasificacionPoliza = 'INDIVIDUAL' | 'COLECTIVO' | 'ESCOLAR' | 'GOBIERNO';
export type EstatusAsegurado = 'VIGENTE' | 'CANCELADO' | 'SUSPENDIDO' | 'EN_REVISION';
export type MetodoIdentificacion = 'INE' | 'PASAPORTE' | 'CURP' | 'CREDENCIAL_ESCOLAR' | 'OTRO';

export interface DatosPoliza {
  poliza: string;
  codigoCliente: string;
  contratante: string;
  nombreAgente?: string;
  codigoAsegurado: string;
  tipoPoliza: TipoPoliza;
  nivelEscolar?: NivelEscolar;
  sumaAsegurada?: number;
  deducible?: number;
  restriccionNivelHospitalario?: boolean;
  restriccionNivelDetalle?: string;
  polizaFranquicia?: boolean;
  franquicia?: string;
  clasificacionPoliza?: ClasificacionPoliza;
  estatusAsegurado?: EstatusAsegurado;
  metodoIdentificacion?: MetodoIdentificacion;
  verificadoSICAS?: boolean;
  verificacionSICAS?: VerificacionSICAS;
}

// Injury/Lesion Types (Imagen 25)
export type TipoLesion = 
  | 'ATRAGANTAMIENTO' | 'CONTUSION_GOLPE' | 'DESGARRES'
  | 'DIENTE_FLOJO_CAIDO' | 'ESGUINCE_TORCEDURA' | 'FRACTURA_FISURA'
  | 'INFLAMACION' | 'INGESTA_NARIZ_OIDO' | 'MACHACON_APLASTAMIENTO'
  | 'QUEMADURA' | 'PICADURA_MORDEDURA' | 'TORCEDURA_ESGUINCE'
  | 'INTOXICACION' | 'OTRO';

// Accident/Claim Details (Imagen 24-25)
export interface DatosSiniestro {
  fechaAccidente: string;
  horaAccidente: string;
  descripcion: string;
  tipoLesion: TipoLesion;
}

// Medical Follow-up (Imagen 26-27)
export type TipoAtencion = 'AMBULATORIA' | 'HOSPITALIZACION' | 'URGENCIAS';

export interface DatosSeguimiento {
  medicoTratante?: string;
  habitacion?: string;
  tipoAtencion: TipoAtencion;
  cie10Codes: CIE10Code[];
  cptCodes: string[];
}

export interface Aseguradora {
  id: string;
  nombre: string;
  planes: string[];
}

// Hospital Network Types (Redes Module)
export type TipoServicioHospital = 'HOSPITAL' | 'CLINICA' | 'CLINICA_REHABILITACION' | 'TRAUMATOLOGIA_ORTOPEDIA';
export type NivelHospital = 'BASICO' | 'MEDIO' | 'ALTO';
export type OpcionHospital = 'PRIMERA' | 'SEGUNDA' | 'TERCERA';
export type EstatusServicioHospital = 'VIGENTE' | 'SUSPENDIDO' | 'PENDIENTE';
export type TipoDocumentoHospital = 'CONVENIO' | 'TABULADOR' | 'CONTACTO';

export interface HospitalDocument {
  id: string;
  tipo: TipoDocumentoHospital;
  nombre: string;
  url: string;
  fechaSubida: string;
}

export interface Hospital {
  id: string;
  nombre: string;
  estado: string;
  municipio: string;
  direccion: string;
  codigoPostal?: string;
  telefono: string;
  email: string;
  contactoPOC: string;
  tipoServicio: TipoServicioHospital;
  nivel: NivelHospital;
  opcion: OpcionHospital;
  estatusServicio: EstatusServicioHospital;
  convenioActivo: boolean;
  coordenadas?: { lat: number; lng: number };
  horarios?: string;
  especialidades?: string[] | Record<string, boolean>;
  documentos: HospitalDocument[];
}

// Case Activity & Notes Types
export type TipoActividad = 'CREACION' | 'ACTUALIZACION' | 'NOTA' | 'DOCUMENTO' | 'EMAIL' | 'DICTAMEN' | 'HOSPITAL';

export interface CasoActivity {
  id: string;
  casoId: string;
  tipo: TipoActividad;
  descripcion: string;
  usuario: string;
  fecha: string;
  metadata?: Record<string, unknown>;
}

export interface CasoNota {
  id: string;
  casoId: string;
  contenido: string;
  usuario: string;
  fecha: string;
  editado?: boolean;
}

export type TipoDocumentoCaso = 'SICAS_VERIFICACION' | 'DICTAMEN' | 'EMAIL_HOSPITAL' | 'AVISO_ACCIDENTE' | 'INFORME_MEDICO' | 'CARTA_ALTA' | 'IDENTIFICACION' | 'FACTURA_PDF' | 'FACTURA_XML' | 'DESGLOSE_GASTOS' | 'OTRO';

export interface CasoDocument {
  id: string;
  tipo: TipoDocumentoCaso;
  nombre: string;
  url: string;
  fechaSubida: string;
  subidoPor: string;
}

// Hospital Email Data
export interface HospitalEmailData {
  hospitalId: string;
  hospitalNombre: string;
  hospitalEmail: string;
  emailEnviado: boolean;
  emailFechaEnvio?: string;
  emailContenido?: string;
}

export type SolicitudTipo = 'SINIESTRO' | 'PASE_MEDICO' | 'LAB' | 'OTRO';

export interface Solicitud {
  id: string;
  casoId: string;
  tipo: SolicitudTipo;
  fecha: string;
  canal: 'CALL' | 'WHATSAPP' | 'WEB';
  poliza: string;
  asegurado: Persona;
  descripcion?: string;
  estado: 'NUEVA' | 'EN_PROCESO' | 'CERRADA' | 'RECHAZADA';
}

// Case statuses for Cabina workflow
export type CasoEstado =
  | 'PENDIENTE' | 'NO_PROCEDENTE' | 'ASIGNADO_THONA' | 'REPORTADO' | 'EN_PROCESO' | 'DICTAMEN' | 'PARA_DICTAMEN'
  | 'SOL_INFO_ADICIONAL' | 'ENVIADO_HOSPITAL' | 'COSTOS'
  | 'PRICING' | 'FACTURADO' | 'PAGOS' | 'POR_AUDITAR' | 'REMESA' | 'CERRADO' | 'RECHAZADO';

// Enhanced Case with all form data
export interface Caso {
  id: string;
  numeroAutorizacion?: string;
  numeroSiniestro?: string;
  createdAt: string;
  updatedAt: string;
  closedAt?: string; // When case was closed
  operadorId?: string;
  aseguradoraId: string;
  hospitalId?: string;
  poliza: string;
  estado: CasoEstado;
  portalToken?: string; // Legacy field
  insuredToken?: string; // Unique token for insured portal
  doctorToken?: string; // Unique token for doctor/hospital portal
  tiempoLlamada?: number; // Call duration in seconds when case was created
  // Form sections
  datosReporte?: DatosReporte;
  asegurado?: Asegurado;
  datosPoliza?: DatosPoliza;
  datosSiniestro?: DatosSiniestro;
  datosSeguimiento?: DatosSeguimiento;
  // Hospital & Email
  hospitalEmail?: HospitalEmailData;
  // Activity tracking
  actividades?: CasoActivity[];
  notas?: CasoNota[];
  documentos?: CasoDocument[];
  // Legacy
  solicitudes: Solicitud[];
  dictamenId?: string;
  facturaId?: string;
}

// Catalog types for dropdowns
export interface EntidadFederativa {
  id: string;
  nombre: string;
  abreviatura: string;
}

export interface Municipio {
  id: string;
  nombre: string;
  entidadId: string;
}

export interface CIE10Code {
  codigo: string;
  descripcion: string;
}

export interface Dictamen {
  id: string;
  casoId: string;
  cie10: Array<{ code: CIE10Code; score: number }>;
  texto: string;
  autorId: string;
  version: number;
  pdfUrl?: string;
  enviado: boolean;
  enviadoAt?: string;
}

export interface CatalogoItem {
  id: string;
  tipo: 'PROCEDIMIENTO' | 'INSUMO' | 'ESTUDIO';
  codigo: string;
  descripcion: string;
}

export interface CostoItem {
  id: string;
  casoId: string;
  fuente: 'HOSPITAL_PDF' | 'EXCEL' | 'EMAIL';
  descripcionOriginal: string;
  cantidad: number;
  precioUnitario: number;
  total: number;
  catalogoId?: string;
  tabuladorCodigo?: string;
  variacionPct?: number;
}

export interface TabuladorEntrada {
  codigo: string;
  tipo: CatalogoItem['tipo'];
  precio: number;
  paquete?: string;
}

export interface PricingResultado {
  casoId: string;
  items: Array<{
    costoId: string;
    tabuladorCodigo: string;
    precioTabulador: number;
    diferencia: number;
    aprobado: boolean;
  }>;
  totalSugerido: number;
  notas?: string;
}

export interface Factura {
  id: string;
  casoId: string;
  aseguradoraId: string;
  total: number;
  moneda: 'MXN' | 'USD';
  pdfUrl?: string;
  estado: 'BORRADOR' | 'ENVIADA' | 'PAGADA';
}

export interface LotePago {
  id: string;
  createdAt: string;
  creadorId: string;
  casos: string[];
  total: number;
  estado: 'BORRADOR' | 'PEND_APROB' | 'APROBADO' | 'ORDEN_EMITIDA';
}

export interface KPI {
  nivelServicioSeg: number;
  abandonadasPct: number;
  nivelAtencionPct: number;
  siniestros: number;
  reservas: number;
  pases: number;
  tareas: number;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  accion: string;
  target: string;
  at: string;
  meta?: Record<string, any>;
}

// Additional types for UI
export interface VoiceTranscript {
  text: string;
  confidence: number;
  timestamp: number;
}

export interface IntentDetection {
  intent: string;
  confidence: number;
  entities: Record<string, string>;
}

export interface ValidationResult {
  field: string;
  valid: boolean;
  message?: string;
}

export interface WaveformData {
  amplitude: number;
  timestamp: number;
}
