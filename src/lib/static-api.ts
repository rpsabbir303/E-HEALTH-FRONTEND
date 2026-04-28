import type {
  Caso,
  CIE10Code,
  Dictamen,
  EntidadFederativa,
  Hospital,
  KPI,
  PricingResultado,
  VerificacionSICAS,
} from '@/types/domain';

// NOTE: This module replaces all /api/* calls with static data.
// It keeps the same shapes the UI expects, but stores mutations in localStorage.

// JSON seed data (bundled at build time)
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedCasos from '../../data/casos.json';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedHospitales from '../../data/hospitales.json';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedEntidades from '../../data/entidades.json';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedCie10 from '../../data/cie10.json';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedCpt from '../../data/cpt.json';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedPolizas from '../../data/polizas.json';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import seedSiniestros from '../../data/siniestros.json';

const LS_KEY = 'ehealth_demo_static_store_v1';

type StaticStore = {
  casos: Caso[];
  dictamenes: Dictamen[];
  uploads: Array<{ id: string; casoId: string; docType: string; fileName: string; createdAt: string }>;
};

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function safeParseJson<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function buildSeedCasos(): Caso[] {
  // data/casos.json already matches the domain shape used by the UI
  return (seedCasos as unknown as Caso[]) ?? [];
}

function buildSeedHospitales(): Hospital[] {
  // hospitales.json is used by the former API routes; keep it lenient here
  const raw = seedHospitales as unknown as any[];
  if (!Array.isArray(raw)) return [];
  return raw.map((h) => ({
    id: String(h.id ?? ''),
    nombre: String(h.nombre ?? ''),
    estado: String(h.estado ?? h.entidadFederativa ?? ''),
    municipio: String(h.municipio ?? ''),
    direccion: String(h.direccion ?? ''),
    codigoPostal: h.codigoPostal ? String(h.codigoPostal) : undefined,
    telefono: String(h.telefono ?? ''),
    email: String(h.email ?? ''),
    contactoPOC: String(h.contactoPOC ?? h.contacto_poc ?? ''),
    tipoServicio: (h.tipoServicio ?? h.tipo_servicio ?? 'HOSPITAL') as Hospital['tipoServicio'],
    nivel: (h.nivel ?? 'MEDIO') as Hospital['nivel'],
    opcion: (h.opcion ?? 'PRIMERA') as Hospital['opcion'],
    estatusServicio: (h.estatusServicio ?? 'VIGENTE') as Hospital['estatusServicio'],
    convenioActivo: Boolean(h.convenioActivo ?? h.convenio_activo ?? true),
    coordenadas: h.coordenadas && typeof h.coordenadas === 'object' ? h.coordenadas : undefined,
    horarios: h.horarios ? String(h.horarios) : undefined,
    especialidades: h.especialidades ?? [],
    documentos: Array.isArray(h.documentos) ? h.documentos : [],
  }));
}

function getStore(): StaticStore {
  const fallback: StaticStore = {
    casos: buildSeedCasos(),
    dictamenes: [],
    uploads: [],
  };

  if (!isBrowser()) return fallback;

  const parsed = safeParseJson<StaticStore>(window.localStorage.getItem(LS_KEY));
  if (!parsed || !Array.isArray(parsed.casos)) {
    window.localStorage.setItem(LS_KEY, JSON.stringify(fallback));
    return fallback;
  }

  return {
    casos: parsed.casos,
    dictamenes: Array.isArray(parsed.dictamenes) ? parsed.dictamenes : [],
    uploads: Array.isArray(parsed.uploads) ? parsed.uploads : [],
  };
}

function setStore(next: StaticStore) {
  if (!isBrowser()) return;
  window.localStorage.setItem(LS_KEY, JSON.stringify(next));
}

function nowIso() {
  return new Date().toISOString();
}

function uuid() {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  return `demo_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function demoDelay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

// =============================================================================
// Auth (static)
// =============================================================================

export const staticUser = {
  name: 'Demo User',
  role: 'Admin',
};

// =============================================================================
// Cases
// =============================================================================

export async function apiGetCases(): Promise<Caso[]> {
  await demoDelay(150);
  return getStore().casos;
}

export async function apiGetCaseById(id: string): Promise<Caso | null> {
  await demoDelay(120);
  const c = getStore().casos.find((x) => x.id === id);
  return c ?? null;
}

export async function apiUpsertCase(caso: Caso): Promise<Caso> {
  await demoDelay(250);
  const store = getStore();
  const idx = store.casos.findIndex((c) => c.id === caso.id);
  const nextCaso: Caso = {
    ...caso,
    updatedAt: caso.updatedAt || nowIso(),
    createdAt: caso.createdAt || nowIso(),
  };
  const next = [...store.casos];
  if (idx >= 0) next[idx] = nextCaso;
  else next.unshift(nextCaso);
  setStore({ ...store, casos: next });
  return nextCaso;
}

export async function apiDeleteCase(id: string): Promise<boolean> {
  await demoDelay(200);
  const store = getStore();
  const next = store.casos.filter((c) => c.id !== id);
  setStore({ ...store, casos: next });
  return next.length !== store.casos.length;
}

export async function apiGetNextFolio(): Promise<{ folio: string }> {
  await demoDelay(80);
  const store = getStore();
  const n = store.casos.length + 1;
  return { folio: `TH-${String(n).padStart(6, '0')}` };
}

// =============================================================================
// Catalogs
// =============================================================================

export async function apiGetEntidades(): Promise<EntidadFederativa[]> {
  await demoDelay(80);
  return (seedEntidades as unknown as EntidadFederativa[]) ?? [];
}

export async function apiSearchCie10(query?: string): Promise<CIE10Code[]> {
  await demoDelay(120);
  const all = (seedCie10 as unknown as CIE10Code[]) ?? [];
  if (!query) return all.slice(0, 20);
  const q = query.toLowerCase();
  return all
    .filter((c) => c.codigo.toLowerCase().includes(q) || c.descripcion.toLowerCase().includes(q))
    .slice(0, 20);
}

export async function apiSearchCpt(query?: string): Promise<Array<{ codigo: string; descripcion: string }>> {
  await demoDelay(120);
  const all = (seedCpt as unknown as Array<{ codigo: string; descripcion: string }>) ?? [];
  if (!query) return all.slice(0, 20);
  const q = query.toLowerCase();
  return all
    .filter((c) => c.codigo.toLowerCase().includes(q) || c.descripcion.toLowerCase().includes(q))
    .slice(0, 20);
}

// =============================================================================
// Hospitales
// =============================================================================

export async function apiGetHospitales(params?: { convenioActivo?: boolean }): Promise<Hospital[]> {
  await demoDelay(120);
  const hospitales = buildSeedHospitales();
  if (params?.convenioActivo == null) return hospitales;
  return hospitales.filter((h) => h.convenioActivo === params.convenioActivo);
}

export async function apiGetHospitalById(id: string): Promise<Hospital | null> {
  await demoDelay(120);
  const hospitales = buildSeedHospitales();
  return hospitales.find((h) => h.id === id) ?? null;
}

// =============================================================================
// Dictamen
// =============================================================================

export async function apiGetDictamenById(id: string): Promise<Dictamen | null> {
  await demoDelay(150);
  const store = getStore();
  return store.dictamenes.find((d) => d.id === id) ?? null;
}

export async function apiGenerateDictamen(input: { casoId: string }): Promise<Dictamen> {
  await demoDelay(900);
  const store = getStore();
  const caso = store.casos.find((c) => c.id === input.casoId);

  const id = uuid();
  const dictamen: Dictamen = {
    id,
    casoId: input.casoId,
    cie10: [
      {
        code: { codigo: 'S09.90', descripcion: 'Traumatismo superficial de la cabeza, parte no especificada' },
        score: 0.86,
      },
      {
        code: { codigo: 'W19', descripcion: 'Caída no especificada' },
        score: 0.72,
      },
    ],
    texto:
      caso?.datosSiniestro?.descripcion ||
      'Dictamen generado en modo demo. Contenido editable por el usuario.',
    autorId: caso?.operadorId || '00000000-0000-0000-0000-000000000001',
    version: 1,
    enviado: false,
  };

  const nextDictamenes = [dictamen, ...store.dictamenes];
  const nextCasos = store.casos.map((c) =>
    c.id === input.casoId ? { ...c, dictamenId: id, estado: 'DICTAMEN' as const } : c
  );
  setStore({ ...store, dictamenes: nextDictamenes, casos: nextCasos });
  return dictamen;
}

export async function apiUpdateDictamen(dictamen: Dictamen): Promise<Dictamen> {
  await demoDelay(250);
  const store = getStore();
  const idx = store.dictamenes.findIndex((d) => d.id === dictamen.id);
  const next = [...store.dictamenes];
  if (idx >= 0) next[idx] = dictamen;
  else next.unshift(dictamen);
  setStore({ ...store, dictamenes: next });
  return dictamen;
}

export async function apiSendDictamen(dictamenId: string): Promise<{ sent: true; timestamp: string }> {
  await demoDelay(700);
  const store = getStore();
  const next = store.dictamenes.map((d) =>
    d.id === dictamenId
      ? { ...d, enviado: true, enviadoAt: nowIso() }
      : d
  );
  setStore({ ...store, dictamenes: next });
  return { sent: true, timestamp: nowIso() };
}

// =============================================================================
// Billing / Pricing / Upload
// =============================================================================

export async function apiBillingIngest(_payload: unknown): Promise<any> {
  await demoDelay(1000);
  // Keep shape flexible: UI uses whatever the old endpoint returned
  return {
    success: true,
    items: [
      {
        id: uuid(),
        descripcionOriginal: 'Urgencias / Consulta inicial',
        cantidad: 1,
        precioUnitario: 1200,
        total: 1200,
        fuente: 'HOSPITAL_PDF',
      },
      {
        id: uuid(),
        descripcionOriginal: 'Radiografía',
        cantidad: 1,
        precioUnitario: 850,
        total: 850,
        fuente: 'HOSPITAL_PDF',
      },
    ],
  };
}

export async function apiPricing(_payload: unknown): Promise<PricingResultado> {
  await demoDelay(900);
  return {
    casoId: 'DEMO',
    items: [
      {
        costoId: uuid(),
        tabuladorCodigo: 'CPT-71020',
        precioTabulador: 800,
        diferencia: 50,
        aprobado: true,
      },
    ],
    totalSugerido: 2050,
    notas: 'Resultado demo (pricing estático).',
  };
}

export async function apiUpload(fileName: string, casoId: string, docType: string) {
  await demoDelay(600);
  const store = getStore();
  const upload = { id: uuid(), casoId, docType, fileName, createdAt: nowIso() };
  setStore({ ...store, uploads: [upload, ...store.uploads] });
  return { success: true, upload };
}

// =============================================================================
// SICAS (demo)
// =============================================================================

export async function apiSicasVerify(_payload: unknown): Promise<VerificacionSICAS> {
  await demoDelay(900);
  return {
    verificado: true,
    fechaVerificacion: nowIso(),
    datosCompletos: { proveedor: 'SICAS', modo: 'demo' },
  };
}

export async function apiSicasPdf(_payload: unknown): Promise<{ pdfUrl: string }> {
  await demoDelay(700);
  return { pdfUrl: 'about:blank' };
}

export async function apiSicasPolizas(): Promise<any[]> {
  await demoDelay(250);
  return (seedPolizas as unknown as any[]) ?? [];
}

export async function apiSicasSiniestros(): Promise<any[]> {
  await demoDelay(250);
  return (seedSiniestros as unknown as any[]) ?? [];
}

export async function apiSicasSiniestroById(id: string): Promise<any | null> {
  await demoDelay(200);
  const all = (seedSiniestros as unknown as any[]) ?? [];
  return all.find((s) => String(s.id) === String(id)) ?? null;
}

// =============================================================================
// Portal & Payments
// =============================================================================

export async function apiPortalGetByToken(token: string): Promise<any> {
  await demoDelay(200);
  const store = getStore();
  const caso =
    store.casos.find((c) => c.portalToken === token || c.insuredToken === token || c.doctorToken === token) ?? null;
  if (!caso) return { error: 'Case not found' };
  return { caso };
}

export async function apiPortalUpdate(_payload: unknown): Promise<any> {
  await demoDelay(350);
  return { success: true };
}

export async function apiPaymentsBatchCreate(_payload: unknown): Promise<any> {
  await demoDelay(700);
  return { success: true, id: uuid(), createdAt: nowIso() };
}

export async function apiPaymentsBatchApprove(_payload: unknown): Promise<any> {
  await demoDelay(700);
  return { success: true, approvedAt: nowIso() };
}

// =============================================================================
// KPI
// =============================================================================

export async function apiGetKpis(): Promise<KPI[]> {
  await demoDelay(120);
  return [
    {
      nivelServicioSeg: 13,
      abandonadasPct: 2.1,
      nivelAtencionPct: 97.4,
      siniestros: 28,
      reservas: 11,
      pases: 19,
      tareas: 7,
    },
  ];
}

