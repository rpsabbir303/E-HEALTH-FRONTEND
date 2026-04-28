'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DatosGenerales } from './form-steps/datos-generales';
import { DatosAsegurado } from './form-steps/datos-asegurado';
import { DatosPoliza } from './form-steps/datos-poliza';
import { DatosSiniestro } from './form-steps/datos-siniestro';
import { SeguimientoClinico } from './form-steps/seguimiento-clinico';
import { HospitalEmail } from './form-steps/hospital-email';
import { EmailPreview } from '@/components/caso/email-preview';
import { EmailEditor } from './email-editor';
import { 
  Caso,
  CasoEstado,
  DatosReporte,
  Asegurado,
  DatosPoliza as DatosPolizaType,
  DatosSiniestro as DatosSiniestroType,
  DatosSeguimiento,
  HospitalEmailData
} from '@/types/domain';
import { 
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Save,
  Check, 
  Sparkles, 
  Mail, 
  ArrowRight,
  Send,
  Loader2,
  CheckCircle,
  X,
  Phone,
  Timer,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CallTimer } from '@/components/ui/call-timer';
import { apiGetNextFolio, apiUpsertCase } from '@/lib/static-api';

interface AtencionFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Caso | null;
}

interface FormData {
  datosReporte: Partial<DatosReporte>;
  asegurado: Partial<Asegurado>;
  datosPoliza: Partial<DatosPolizaType>;
  datosSiniestro: Partial<DatosSiniestroType>;
  datosSeguimiento: Partial<DatosSeguimiento>;
  hospitalEmail: Partial<HospitalEmailData>;
}

const STEPS = [
  { id: 'generales', title: 'Datos Generales', shortTitle: 'Generales' },
  { id: 'asegurado', title: 'Datos del Asegurado', shortTitle: 'Asegurado' },
  { id: 'poliza', title: 'Datos de Póliza', shortTitle: 'Póliza' },
  { id: 'siniestro', title: 'Datos del Siniestro', shortTitle: 'Siniestro' },
  { id: 'seguimiento', title: 'Seguimiento Clínico', shortTitle: 'Seguimiento' },
  { id: 'hospital', title: 'Hospital', shortTitle: 'Hospital' },
];

const STORAGE_KEY = 'atencion-form-draft';

const SAVE_STATUS_OPTIONS: { value: CasoEstado; label: string; color: string }[] = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'text-yellow-700 bg-yellow-50' },
  { value: 'NO_PROCEDENTE', label: 'No Procedente', color: 'text-red-700 bg-red-50' },
  { value: 'EN_PROCESO', label: 'En Proceso', color: 'text-blue-700 bg-blue-50' },
  { value: 'ASIGNADO_THONA', label: 'Asignar a Thona', color: 'text-purple-700 bg-purple-50' },
  { value: 'RECHAZADO', label: 'Rechazado', color: 'text-red-700 bg-red-50' },
];

// Demo data for each step
const DEMO_DATA_SETS = [
  {
    datosReporte: {
      reportadoPor: 'María García López',
      tipoContacto: 'HOSPITAL' as const,
      telefonoContacto: '449 123 4567',
      emailContacto: 'maria.garcia@hospital.mx',
      entidadFederativa: 'AGS',
      municipio: 'Aguascalientes',
      hospitalId: 'HOSP_001',
      fechaReporte: new Date().toISOString().split('T')[0],
      horaReporte: new Date().toTimeString().slice(0, 5),
      observaciones: 'Paciente ingresó por urgencias, se requiere autorización para procedimiento.',
    },
    asegurado: {
      nombre: 'Carlos Eduardo',
      paterno: 'Martínez',
      materno: 'Hernández',
      sexo: 'M' as const,
      fechaNacimiento: '2010-05-15',
      edad: 15,
      curp: 'MAHC100515HJCRRD01',
      telefono: '449 987 6543',
      email: 'carlos.martinez@email.com',
      direccion: 'Av. Universidad 500, Col. San Cayetano',
      codigoPostal: '20110',
    },
    datosPoliza: {
      poliza: 'POL-2024-001234',
      codigoCliente: 'CLI-5678',
      contratante: 'Instituto Educativo Aguascalientes',
      codigoAsegurado: 'ASG-9012',
      tipoPoliza: 'ESCUELA_PRIVADA' as const,
      nivelEscolar: 'SECUNDARIA' as const,
      grado: '3',
      grupo: 'A',
      vigenciaInicio: '2024-01-01',
      vigenciaFin: '2024-12-31',
      sumaAsegurada: 500000,
    },
    datosSiniestro: {
      fechaAccidente: new Date().toISOString().split('T')[0],
      horaAccidente: '10:30',
      lugarAccidente: 'Cancha de futbol de la escuela',
      tipoLesion: 'FRACTURA_FISURA' as const,
      descripcion: 'El estudiante sufrió una caída durante la clase de educación física mientras jugaba futbol. Presenta dolor intenso en el tobillo derecho con inflamación visible.',
      parteCuerpoAfectada: 'Tobillo derecho',
      causaAccidente: 'Caída durante actividad deportiva',
      testigos: 'Prof. Roberto Sánchez (maestro de educación física)',
    },
    datosSeguimiento: {
      tipoAtencion: 'AMBULATORIA' as const,
      medicoTratante: 'N/A',
      cie10Codes: [
        { codigo: 'S93.4', descripcion: 'Esguince y torcedura del tobillo' },
      ],
      cptCodes: [
        '99284 - Atención en el servicio de urgencias (moderada complejidad)',
      ],
    },
    hospitalEmail: {
      hospitalId: 'HOSP_001',
      hospitalNombre: 'Hospital MAC Aguascalientes',
      hospitalEmail: 'urgencias@hospitalmacsags.com',
      emailEnviado: false,
    },
  },
  {
    datosReporte: {
      reportadoPor: 'Roberto Valdés',
      tipoContacto: 'BENEFICIARIO' as const,
      telefonoContacto: '449 555 0199',
      emailContacto: 'r.valdes@empresa.com',
      entidadFederativa: 'AGS',
      municipio: 'Jesús María',
      hospitalId: 'HOSP_002',
      fechaReporte: new Date().toISOString().split('T')[0],
      horaReporte: new Date().toTimeString().slice(0, 5),
      observaciones: 'Dolor abdominal agudo, posible apendicitis.',
    },
    asegurado: {
      nombre: 'Ana Sofía',
      paterno: 'Rodríguez',
      materno: 'Pérez',
      sexo: 'F' as const,
      fechaNacimiento: '1995-08-22',
      edad: 28,
      curp: 'ROPA950822MDFRRN05',
      telefono: '449 111 2233',
      email: 'ana.sofia@gmail.com',
      direccion: 'Fracc. Campestre, Calle Roble 123',
      codigoPostal: '20110',
    },
    datosPoliza: {
      poliza: 'GM-99-008877',
      codigoCliente: 'EMPRESA-XYZ',
      contratante: 'Servicios Logísticos S.A. de C.V.',
      codigoAsegurado: 'EMP-4455',
      tipoPoliza: 'COLECTIVO' as const,
      vigenciaInicio: '2024-01-01',
      vigenciaFin: '2024-12-31',
      sumaAsegurada: 2000000,
    },
    datosSiniestro: {
      fechaAccidente: new Date().toISOString().split('T')[0],
      horaAccidente: '08:15',
      lugarAccidente: 'Oficina',
      tipoLesion: 'OTRO' as const,
      descripcion: 'La asegurada comenzó con dolor abdominal intenso mientras trabajaba. No hubo golpe traumático.',
      parteCuerpoAfectada: 'Abdomen',
      causaAccidente: 'Enfermedad aguda',
      testigos: 'Compañeros de oficina',
    },
    datosSeguimiento: {
      tipoAtencion: 'URGENCIAS' as const,
      medicoTratante: 'N/A',
      cie10Codes: [
        { codigo: 'R10.0', descripcion: 'Abdomen agudo' },
      ],
      cptCodes: [
        '99284 - Atención en el servicio de urgencias (moderada complejidad)',
      ],
    },
    hospitalEmail: {
      hospitalId: 'HOSP_002',
      hospitalNombre: 'Star Médica Aguascalientes',
      hospitalEmail: 'admisiones@starmedica.com',
      emailEnviado: false,
    },
  },
  {
    datosReporte: {
      reportadoPor: 'Luis Torres',
      tipoContacto: 'OTRO' as const,
      telefonoContacto: '449 444 8877',
      emailContacto: 'l.torres@emergencias.mx',
      entidadFederativa: 'AGS',
      municipio: 'Aguascalientes',
      hospitalId: 'HOSP_004',
      fechaReporte: new Date().toISOString().split('T')[0],
      horaReporte: new Date().toTimeString().slice(0, 5),
      observaciones: 'Accidente automovilístico, traumatismo craneoencefálico leve.',
    },
    asegurado: {
      nombre: 'Javier',
      paterno: 'Gómez',
      materno: 'Sosa',
      sexo: 'M' as const,
      fechaNacimiento: '1982-11-03',
      edad: 41,
      curp: 'GOSJ821103HDFRRZ09',
      telefono: '449 777 6655',
      email: 'javier.gomez@prodigy.net.mx',
      direccion: 'Col. Gremial, Calle Victoria 456',
      codigoPostal: '20030',
    },
    datosPoliza: {
      poliza: 'IND-55-11-22',
      codigoCliente: 'IND-990',
      contratante: 'Javier Gómez Sosa',
      codigoAsegurado: 'TIT-001',
      tipoPoliza: 'INDIVIDUAL' as const,
      vigenciaInicio: '2023-06-01',
      vigenciaFin: '2024-06-01',
      sumaAsegurada: 1500000,
    },
    datosSiniestro: {
      fechaAccidente: new Date().toISOString().split('T')[0],
      horaAccidente: '19:45',
      lugarAccidente: 'Av. Primer Anillo y López Mateos',
      tipoLesion: 'CONTUSION_GOLPE' as const,
      descripcion: 'Choque por alcance. El asegurado refiere golpe en la cabeza contra el volante. No perdió el conocimiento pero se encuentra desorientado.',
      parteCuerpoAfectada: 'Cabeza y cuello',
      causaAccidente: 'Colisión vehicular',
      testigos: 'Agentes de tránsito unidad 452',
    },
    datosSeguimiento: {
      tipoAtencion: 'AMBULATORIA' as const,
      medicoTratante: 'N/A',
      cie10Codes: [
        { codigo: 'S06.0', descripcion: 'Concusión cerebral' },
      ],
      cptCodes: [
        '99284 - Atención en el servicio de urgencias (moderada complejidad)',
      ],
    },
    hospitalEmail: {
      hospitalId: 'HOSP_004',
      hospitalNombre: 'Clínica Guadalupe',
      hospitalEmail: 'recepcion@cguadalupe.com',
      emailEnviado: false,
    },
  }
];

export function AtencionForm({ open, onClose, onSuccess, initialData }: AtencionFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [demoIndex, setDemoIndex] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    datosReporte: {},
    asegurado: {},
    datosPoliza: {},
    datosSiniestro: {},
    datosSeguimiento: { cie10Codes: [], cptCodes: [] },
    hospitalEmail: {},
  });
  const [errors, setErrors] = useState<Record<string, Record<string, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [savedCase, setSavedCase] = useState<Caso | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [insuredEmailSent, setInsuredEmailSent] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [formStartTime] = useState(Date.now());
  const [thFolio, setThFolio] = useState<string | null>(null);

  // Load initial data or draft
  useEffect(() => {
    if (open) {
      let restoredStep = 0;
      let restoredFolio: string | null = null;

      if (initialData) {
        // Editing existing case
        setFormData({
          datosReporte: initialData.datosReporte || {},
          asegurado: initialData.asegurado || {},
          datosPoliza: initialData.datosPoliza || {},
          datosSiniestro: initialData.datosSiniestro || {},
          datosSeguimiento: initialData.datosSeguimiento || { cie10Codes: [], cptCodes: [] },
          hospitalEmail: initialData.hospitalEmail || {},
        });
        restoredFolio = initialData.numeroAutorizacion || null;
      } else {
        // Always start fresh for new cases
        setFormData({
          datosReporte: {},
          asegurado: {},
          datosPoliza: {},
          datosSiniestro: {},
          datosSeguimiento: { cie10Codes: [], cptCodes: [] },
          hospitalEmail: {},
        });
        localStorage.removeItem(STORAGE_KEY);
      }

      setCurrentStep(restoredStep);
      setThFolio(restoredFolio);
      setDemoIndex(Math.floor(Math.random() * DEMO_DATA_SETS.length));
      setErrors({});
      setSavedCase(null);
      setEmailSent(false);
      setInsuredEmailSent(false);
    }
  }, [open, initialData]);

  // Auto-save draft to localStorage every 30 seconds
  useEffect(() => {
    if (open && hasUnsavedChanges && !initialData && !savedCase) {
      const timer = setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ step: currentStep, thFolio, data: formData }));
      }, 30000);
      return () => clearTimeout(timer);
    }
  }, [formData, open, hasUnsavedChanges, initialData, savedCase, currentStep, thFolio]);

  const validateStep = (stepIndex: number): boolean => {
    const stepErrors: Record<string, string> = {};

    switch (stepIndex) {
      case 0: // Datos Generales
        if (!formData.datosReporte.reportadoPor) stepErrors.reportadoPor = 'Campo requerido';
        if (!formData.datosReporte.tipoContacto) stepErrors.tipoContacto = 'Campo requerido';
        if (!formData.datosReporte.telefonoContacto) stepErrors.telefonoContacto = 'Campo requerido';
        if (!formData.datosReporte.entidadFederativa) stepErrors.entidadFederativa = 'Campo requerido';
        break;
      case 1: // Datos Asegurado
        if (!formData.asegurado.nombre) stepErrors.nombre = 'Campo requerido';
        if (!formData.asegurado.paterno) stepErrors.paterno = 'Campo requerido';
        if (!formData.asegurado.sexo) stepErrors.sexo = 'Campo requerido';
        if (!formData.asegurado.fechaNacimiento) stepErrors.fechaNacimiento = 'Campo requerido';
        break;
      case 2: // Datos Póliza
        if (!formData.datosPoliza.poliza) stepErrors.poliza = 'Campo requerido';
        if (!formData.datosPoliza.codigoCliente) stepErrors.codigoCliente = 'Campo requerido';
        if (!formData.datosPoliza.contratante) stepErrors.contratante = 'Campo requerido';
        if (!formData.datosPoliza.codigoAsegurado) stepErrors.codigoAsegurado = 'Campo requerido';
        if (!formData.datosPoliza.tipoPoliza) stepErrors.tipoPoliza = 'Campo requerido';
        if (formData.datosPoliza.tipoPoliza?.startsWith('ESCUELA') && !formData.datosPoliza.nivelEscolar) {
          stepErrors.nivelEscolar = 'Campo requerido para pólizas escolares';
        }
        break;
      case 3: // Datos Siniestro
        if (!formData.datosSiniestro.fechaAccidente) stepErrors.fechaAccidente = 'Campo requerido';
        if (!formData.datosSiniestro.horaAccidente) stepErrors.horaAccidente = 'Campo requerido';
        if (!formData.datosSiniestro.tipoLesion) stepErrors.tipoLesion = 'Campo requerido';
        if (!formData.datosSiniestro.descripcion) stepErrors.descripcion = 'Campo requerido';
        break;
      case 4: // Seguimiento Clínico
        if (!formData.datosSeguimiento.tipoAtencion) stepErrors.tipoAtencion = 'Campo requerido';
        if (!formData.datosSeguimiento.cie10Codes?.length) stepErrors.cie10Codes = 'Agregue al menos un código CIE-10';
        break;
      case 5: // Hospital
        if (!formData.hospitalEmail.hospitalId) stepErrors.hospitalId = 'Seleccione un hospital';
        break;
    }

    setErrors((prev) => ({ ...prev, [STEPS[stepIndex].id]: stepErrors }));
    return Object.keys(stepErrors).length === 0;
  };

  // Save draft to localStorage on step changes
  const saveDraftLocal = () => {
    if (!initialData && !savedCase) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step: currentStep, thFolio, data: formData }));
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < STEPS.length - 1) {
        saveDraftLocal();
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      saveDraftLocal();
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSaveDraft = async (estado: CasoEstado = 'PENDIENTE') => {
    setShowStatusMenu(false);

    // Validate current step before saving
    if (!validateStep(currentStep)) return;

    setIsSavingDraft(true);
    try {
      // Generate TH folio if not yet assigned
      let folio = thFolio;
      if (!folio && !initialData) {
        const data = await apiGetNextFolio();
        if (data?.folio) {
          folio = data.folio;
          setThFolio(folio);
        }
      }

      const caseId = initialData?.id || `CASO_${Date.now()}`;
      const now = new Date().toISOString();
      const estadoLabel = SAVE_STATUS_OPTIONS.find(o => o.value === estado)?.label || estado;

      const payload = {
        ...formData,
        poliza: formData.datosPoliza.poliza || 'PENDIENTE',
        id: caseId,
        numeroAutorizacion: folio || undefined,
        createdAt: initialData?.createdAt || now,
        updatedAt: now,
        estado,
        operadorId: initialData?.operadorId || '00000000-0000-0000-0000-000000000001',
        aseguradoraId: initialData?.aseguradoraId || 'THONA',
        solicitudes: initialData?.solicitudes || [],
        insuredToken: initialData?.insuredToken || `INS_${Math.random().toString(36).substring(2, 10)}`,
        doctorToken: initialData?.doctorToken || `DOC_${Math.random().toString(36).substring(2, 10)}`,
        actividades: initialData?.actividades || [{
          id: `ACT_${Date.now()}_1`,
          casoId: caseId,
          tipo: 'CREACION',
          descripcion: `Caso guardado como ${estadoLabel} desde Cabina`,
          usuario: 'Operador Cabina',
          fecha: now,
        }],
        notas: initialData?.notas || [],
        documentos: initialData?.documentos || [],
        tiempoLlamada: initialData?.tiempoLlamada || callDuration,
      };

      await apiUpsertCase(payload as Caso);
      localStorage.removeItem(STORAGE_KEY);
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('Error saving draft:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error al guardar. Intente de nuevo.';
      alert(errorMessage);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async () => {
    // Validate all steps
    let allValid = true;
    for (let i = 0; i < STEPS.length; i++) {
      if (!validateStep(i)) {
        allValid = false;
        setCurrentStep(i);
        break;
      }
    }

    if (!allValid) return;

    setIsSubmitting(true);
    try {
      // Generate TH folio if not yet assigned
      let folio = thFolio;
      if (!folio && !initialData) {
        const data = await apiGetNextFolio();
        if (data?.folio) {
          folio = data.folio;
          setThFolio(folio);
        }
      }

      const caseId = initialData?.id || `CASO_${Date.now()}`;
      const now = new Date().toISOString();
      const insuredToken = initialData?.insuredToken || `INS_${Math.random().toString(36).substring(2, 10)}`;
      const doctorToken = initialData?.doctorToken || `DOC_${Math.random().toString(36).substring(2, 10)}`;

      // Build initial activities
      const initialActivities = [
        {
          id: `ACT_${Date.now()}_1`,
          casoId: caseId,
          tipo: 'CREACION',
          descripcion: 'Caso creado desde Cabina',
          usuario: 'Operador Cabina',
          fecha: now,
        },
      ];

      // Add SICAS verification activity if verified
      if (formData.datosPoliza.verificadoSICAS) {
        initialActivities.push({
          id: `ACT_${Date.now()}_2`,
          casoId: caseId,
          tipo: 'DOCUMENTO',
          descripcion: `Verificación SICAS completada - Póliza ${formData.datosPoliza.poliza}`,
          usuario: 'Sistema SICAS',
          fecha: now,
        });
      }

      // Build initial documents
      const initialDocuments: any[] = [];
      if (formData.datosPoliza.verificacionSICAS?.pdfUrl) {
        initialDocuments.push({
          id: `DOC_${Date.now()}_SICAS`,
          tipo: 'SICAS_VERIFICACION',
          nombre: `Verificación SICAS ${formData.datosPoliza.poliza}`,
          url: formData.datosPoliza.verificacionSICAS.pdfUrl,
          fechaSubida: now,
          subidoPor: 'Sistema SICAS',
        });
      }

      const payload = {
        ...formData,
        poliza: formData.datosPoliza.poliza,
        id: caseId,
        numeroAutorizacion: folio || undefined,
        createdAt: initialData?.createdAt || now,
        updatedAt: now,
        estado: initialData?.estado || 'REPORTADO',
        operadorId: initialData?.operadorId || '00000000-0000-0000-0000-000000000001', // Default operator (Ana Ejecutivo)
        aseguradoraId: initialData?.aseguradoraId || 'THONA',
        solicitudes: initialData?.solicitudes || [],
        insuredToken,
        doctorToken,
        actividades: initialData?.actividades || initialActivities,
        notas: initialData?.notas || [],
        documentos: initialData?.documentos || initialDocuments,
        tiempoLlamada: initialData?.tiempoLlamada || callDuration,
      };

      const saved = await apiUpsertCase(payload as Caso);
      // Clear draft
      localStorage.removeItem(STORAGE_KEY);
      setSavedCase(saved || (payload as Caso));
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('Error saving case:', error);
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      const errorMessage = error instanceof Error ? error.message : 'Error al guardar el caso. Por favor intente de nuevo.';
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendEmail = async (updatedEmailData: HospitalEmailData, type: 'hospital' | 'insured') => {
    if (!savedCase || !savedCase.hospitalEmail) return;
    
    setIsSendingEmail(true);
    try {
      // Simulate email sending API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const emailToUse = updatedEmailData || savedCase.hospitalEmail;
      const now = new Date().toISOString();

      const updatedEmail = {
        ...emailToUse,
        emailEnviado: type === 'hospital' ? true : savedCase.hospitalEmail.emailEnviado,
        emailFechaEnvio: type === 'hospital' ? now : savedCase.hospitalEmail.emailFechaEnvio,
      };

      // Add email activity
      const emailActivity = {
        id: `ACT_EMAIL_${Date.now()}`,
        casoId: savedCase.id,
        tipo: 'EMAIL',
        descripcion: type === 'hospital' 
          ? `Notificación enviada al hospital: ${savedCase.hospitalEmail.hospitalNombre}`
          : `Notificación enviada al asegurado`,
        usuario: 'Operador Cabina',
        fecha: now,
      };
      
      const updatedCase = {
        ...savedCase,
        hospitalEmail: updatedEmail,
        estado: 'ENVIADO_HOSPITAL' as const,
        actividades: [...(savedCase.actividades || []), emailActivity],
      };
      
      // Update case in storage
      await apiUpsertCase(updatedCase as Caso);
      
      setSavedCase(updatedCase as Caso);
      if (type === 'hospital') setEmailSent(true);
      else setInsuredEmailSent(true);
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Error al enviar el correo.');
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleClose = () => {
    if (hasUnsavedChanges && !savedCase) {
      const confirmClose = window.confirm(
        '¿Está seguro de que desea cerrar? Los cambios no guardados se perderán.'
      );
      if (!confirmClose) return;
    }
    
    if (savedCase) {
      onSuccess();
    }
    onClose();
  };

  const updateFormData = <K extends keyof FormData>(section: K, data: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [section]: data }));
    setHasUnsavedChanges(true);
    // Clear errors for this section when data changes
    setErrors((prev) => ({ ...prev, [STEPS[currentStep].id]: {} }));
  };

  // Fill current step with demo data
  const fillDemoData = () => {
    const currentDemo = DEMO_DATA_SETS[demoIndex];
    
    switch (currentStep) {
      case 0:
        updateFormData('datosReporte', currentDemo.datosReporte);
        break;
      case 1:
        updateFormData('asegurado', currentDemo.asegurado);
        break;
      case 2:
        updateFormData('datosPoliza', currentDemo.datosPoliza);
        break;
      case 3:
        updateFormData('datosSiniestro', currentDemo.datosSiniestro);
        break;
      case 4:
        updateFormData('datosSeguimiento', currentDemo.datosSeguimiento);
        break;
      case 5:
        updateFormData('hospitalEmail', currentDemo.hospitalEmail);
        break;
    }
  };

  const currentStepErrors = errors[STEPS[currentStep]?.id] || {};

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className={cn(
        "max-h-[95vh] h-[90vh] p-0 overflow-hidden transition-all duration-300 flex flex-col",
        savedCase ? "max-w-6xl" : "max-w-5xl"
      )}>
        <DialogClose />
        
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <DialogTitle className="text-xl">
                {savedCase 
                  ? 'Resumen del Caso y Notificaciones' 
                  : initialData ? 'Editar Caso' : 'Iniciar Atención'}
              </DialogTitle>
              {!savedCase && (
                <>
                  {thFolio && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-bold rounded-full">
                      {thFolio}
                    </span>
                  )}
                  <CallTimer
                    autoStart={!initialData}
                    variant="badge"
                    onTimeUpdate={setCallDuration}
                    warningThreshold={180}
                  />
                </>
              )}
            </div>
            {!savedCase && (
              <Button
                variant="outline"
                size="sm"
                onClick={fillDemoData}
                className="text-purple-600 border-purple-300 hover:bg-purple-50 hover:text-purple-700"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                Demo
              </Button>
            )}
          </div>
          
          {/* Step Indicator */}
          {!savedCase && (
            <div className="flex items-center justify-center mt-4 mx-6">
              {STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center shrink min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (index < currentStep || validateStep(currentStep)) {
                        setCurrentStep(index);
                      }
                    }}
                    className={cn(
                      'flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-medium transition-colors shrink-0',
                      index === currentStep
                        ? 'bg-blue-600 text-white'
                        : index < currentStep
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    )}
                  >
                    {index < currentStep ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      index + 1
                    )}
                  </button>
                  <span className={cn(
                    'ml-1.5 text-[11px] hidden md:block truncate',
                    index === currentStep ? 'font-medium text-gray-900' : 'text-gray-500'
                  )}>
                    {step.shortTitle}
                  </span>
                  {index < STEPS.length - 1 && (
                    <div className={cn(
                      'w-6 h-0.5 mx-1.5 shrink',
                      index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    )} />
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogHeader>

        {/* Form Content or Email Editor */}
        <div className="px-6 py-4 flex-1 min-h-0 overflow-hidden flex flex-col">
          {savedCase ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-2 flex-1 min-h-0 overflow-hidden">
              {/* Left Column: Info Summary */}
              <div className="lg:col-span-4 space-y-4 overflow-y-auto pr-2">
                <div className="flex flex-col items-center text-center p-4 bg-green-50 border border-green-100 rounded-xl">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  {thFolio && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-bold rounded-full mb-1">
                      {thFolio}
                    </span>
                  )}
                  <h3 className="text-base font-bold text-green-900">Caso Guardado</h3>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Asegurado</h4>
                    <p className="text-sm font-medium">{savedCase.asegurado?.nombre} {savedCase.asegurado?.paterno}</p>
                    {savedCase.asegurado?.telefono && (
                      <p className="text-xs text-gray-500 flex items-center gap-1"><Phone className="h-3 w-3" />{savedCase.asegurado.telefono}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Póliza</h4>
                    <p className="text-sm font-medium">{savedCase.datosPoliza?.poliza}</p>
                    <p className="text-xs text-gray-500">{savedCase.datosPoliza?.contratante}</p>
                    {savedCase.datosPoliza?.deducible != null && (
                      <p className="text-xs text-gray-500">Deducible: <span className="font-medium text-gray-700">${Number(savedCase.datosPoliza.deducible).toLocaleString('es-MX')} MXN</span></p>
                    )}
                    {savedCase.datosPoliza?.sumaAsegurada != null && (
                      <p className="text-xs text-gray-500">Suma Aseg.: <span className="font-medium text-gray-700">${Number(savedCase.datosPoliza.sumaAsegurada).toLocaleString('es-MX')} MXN</span></p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Hospital</h4>
                    <p className="text-sm font-medium">{savedCase.hospitalEmail?.hospitalNombre}</p>
                    <p className="text-xs text-gray-500">{savedCase.hospitalEmail?.hospitalEmail}</p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Siniestro</h4>
                    <p className="text-xs text-gray-500">
                      {savedCase.datosSiniestro?.fechaAccidente} — {savedCase.datosSiniestro?.tipoLesion?.replace(/_/g, ' ')}
                    </p>
                  </div>
                </div>

                {/* Verify / Modify Button */}
                <Button
                  variant="outline"
                  className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
                  onClick={() => {
                    setSavedCase(null);
                    setCurrentStep(0);
                  }}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Verificar / Modificar Datos
                </Button>

                {/* Doctor Portal Link */}
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                  <div className="text-[10px] space-y-1">
                    <p className="text-blue-700 font-bold uppercase">Portal Médico</p>
                    <div className="flex gap-1 items-center">
                      <code className="flex-1 p-1.5 bg-white border border-blue-200 rounded text-blue-600 text-[9px] overflow-x-auto whitespace-nowrap">
                        {typeof window !== 'undefined' ? window.location.origin : ''}/portal/{savedCase.doctorToken}
                      </code>
                      <a href={`/portal/${savedCase.doctorToken}`} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="h-6 w-6 p-0 shrink-0">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Email Editor (Hospital only) */}
              <div className="lg:col-span-8 flex flex-col min-h-0 overflow-hidden">
                <EmailEditor
                  caso={savedCase}
                  thFolio={thFolio}
                  onSend={handleSendEmail}
                  isSending={isSendingEmail}
                  isSent={emailSent}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400 pr-2">
              {currentStep === 0 && (
                <DatosGenerales
                  data={formData.datosReporte}
                  onChange={(data) => updateFormData('datosReporte', data)}
                  errors={currentStepErrors}
                />
              )}
              {currentStep === 1 && (
                <DatosAsegurado
                  data={formData.asegurado}
                  onChange={(data) => updateFormData('asegurado', data)}
                  errors={currentStepErrors}
                />
              )}
              {currentStep === 2 && (
                <DatosPoliza
                  data={formData.datosPoliza}
                  onChange={(data) => updateFormData('datosPoliza', data)}
                  errors={currentStepErrors}
                />
              )}
              {currentStep === 3 && (
                <DatosSiniestro
                  data={formData.datosSiniestro}
                  onChange={(data) => updateFormData('datosSiniestro', data)}
                  errors={currentStepErrors}
                />
              )}
              {currentStep === 4 && (
                <SeguimientoClinico
                  data={formData.datosSeguimiento}
                  onChange={(data) => updateFormData('datosSeguimiento', data)}
                  errors={currentStepErrors}
                />
              )}
              {currentStep === 5 && (
                <HospitalEmail
                  data={formData.hospitalEmail}
                  onChange={(data) => updateFormData('hospitalEmail', data)}
                  errors={currentStepErrors}
                  casoId={initialData?.id || 'CASO_NUEVO'}
                  asegurado={formData.asegurado}
                  datosPoliza={formData.datosPoliza}
                  datosSiniestro={formData.datosSiniestro}
                  datosReporte={formData.datosReporte}
                />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50 flex-shrink-0">
          {savedCase ? (
            <>
              <Button variant="ghost" onClick={handleClose}>
                Cerrar y ver en Cabina
              </Button>
              {emailSent && (
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={handleClose}
                >
                  Finalizar
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </>
          ) : (
            <>
              <div className="text-sm text-gray-500">
                Paso {currentStep + 1} de {STEPS.length}
              </div>
              <div className="flex gap-3">
                {currentStep > 0 && (
                  <Button variant="outline" onClick={handlePrevious}>
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Anterior
                  </Button>
                )}
                <div className="relative">
                  <Button
                    variant="outline"
                    onClick={() => setShowStatusMenu(!showStatusMenu)}
                    disabled={isSavingDraft || isSubmitting}
                    className="text-green-700 border-green-300 hover:bg-green-50"
                  >
                    {isSavingDraft ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-1" />
                        Guardar
                        <ChevronDown className="h-3 w-3 ml-1" />
                      </>
                    )}
                  </Button>
                  {showStatusMenu && (
                    <div className="absolute bottom-full mb-1 left-0 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 w-52">
                      <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Guardar como...</p>
                      {SAVE_STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          className={cn(
                            'w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2',
                            opt.color
                          )}
                          onClick={() => handleSaveDraft(opt.value)}
                        >
                          <span className="w-2 h-2 rounded-full bg-current shrink-0" />
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {currentStep < STEPS.length - 1 ? (
                  <Button onClick={handleNext}>
                    Siguiente
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                ) : (
                  <Button 
                    onClick={handleSubmit} 
                    disabled={isSubmitting}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-1" />
                        Guardar Caso
                      </>
                    )}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
