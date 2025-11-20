<template>
  <VDialog
    v-model="dialogModel"
    max-width="600px"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center">
        <span>Añadir Convenio a: {{ apb?.name || '' }}</span>
        <VBtn
          icon
          variant="text"
          @click="closeDialog"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pt-5">
        <VForm
          ref="form"
          @submit.prevent="saveActivity"
        >
          <VRow>
            <VCol cols="12">
              <VTextField
                v-model="formData.nombre"
                label="Nombre"
                variant="outlined"
                :rules="[
                  v => !!v || 'El nombre es requerido',
                  v => (v && v.length <= 255) || 'El nombre no puede exceder los 255 caracteres'
                ]"
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.numero_contrato"
                label="Número de Contrato"
                variant="outlined"
                :rules="[
                  v => !!v || 'El número de contrato es requerido',
                  v => (v && v.length <= 255) || 'El número no puede exceder los 255 caracteres'
                ]"
              />
            </VCol>
                        
            <VCol cols="6">
              <VSelect
                v-model="formData.tipo"
                label="Tipo"
                :items="tiposConvenio"
                item-title="title"
                item-value="value"
                variant="outlined"
                :rules="[
                  v => !!v || 'El tipo de convenio es requerido',
                  v => (v && v.length <= 50) || 'El tipo no puede exceder los 50 caracteres'
                ]"
              />
            </VCol>
                        
            <VCol cols="12">
              <VTextField
                v-model="formData.codigo_resp"
                label="Código Resp"
                variant="outlined"
                :rules="[
                  v => !!v || 'El código REPS es requerido',
                  v => (v && v.length <= 100) || 'El código no puede exceder los 100 caracteres'
                ]"
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.fecha_inicio"
                type="date"
                label="Fecha Inicio"
                placeholder="YYYY-MM-DD"
                prepend-inner-icon="ri-calendar-line"
                density="comfortable"
                variant="outlined"
                :rules="[v => !!v || 'La fecha de inicio es requerida']"
                required
                @mousedown.stop
                @keydown.stop
                @focus.stop
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.fecha_fin"
                type="date"
                label="Fecha Fin"
                placeholder="YYYY-MM-DD"
                prepend-inner-icon="ri-calendar-line"
                density="comfortable"
                variant="outlined"
                :rules="[
                  v => !!v || 'La fecha de fin es requerida',
                  v => {
                    if (!v || !formData.fecha_inicio) return true
                    return new Date(v) >= new Date(formData.fecha_inicio) || 'La fecha de fin debe ser posterior o igual a la fecha de inicio'
                  }
                ]"
                required
                @mousedown.stop
                @keydown.stop
                @focus.stop
              />
            </VCol>
                        
            <VCol cols="12">
              <VSelect
                v-model="formData.servicios_contratados"
                label="Servicios contratados"
                :items="serviciosContratados"
                item-title="title"
                item-value="value"
                variant="outlined"
                multiple
                chips
                :rules="[v => (v && v.length > 0) || 'Debe seleccionar al menos un servicio']"
              />
            </VCol>

            <VCol cols="6">
              <VTextField
                v-model="formData.valor_convenio"
                label="Valor del Convenio"
                variant="outlined"
                type="number"
                :rules="[v => !!v || 'El valor del convenio es requerido']"
              />
            </VCol>

            <VCol cols="6">
              <VSelect
                v-model="formData.periodicidad_facturacion"
                label="Periodicidad de facturación"
                :items="periodicidadFacturacion"
                item-title="title"
                item-value="value"
                variant="outlined"
                :rules="[v => !!v || 'La periodicidad de facturación es requerida']"
              />
            </VCol>

            <VCol cols="6">
              <VSelect
                v-model="formData.modalidad_contratacion"
                label="Modalidad de contratación"
                :items="modalidadesContratacion"
                item-title="title"
                item-value="value"
                variant="outlined"
                :rules="[v => !!v || 'La modalidad de contratación es requerida']"
              />
            </VCol>

            <VCol cols="6">
              <VSelect
                v-model="formData.nivel_complejidad"
                label="Nivel de complejidad"
                :items="nivelesComplejidad"
                item-title="title"
                item-value="value"
                variant="outlined"
                :rules="[v => !!v || 'El nivel de complejidad es requerido']"
              />
            </VCol>

            <VCol cols="12">
              <VTextarea
                v-model="formData.descripcion"
                label="Objeto del contrato"
                variant="outlined"
                rows="3"
              />
            </VCol>
          </VRow>
        </VForm>
      </VCardText>

      <VCardActions class="pt-0 pb-4 px-6">
        <VSpacer />
        <VBtn
          variant="text"
          color="default"
          @click="closeDialog"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          :loading="isLoading"
          @click="saveActivity"
        >
          Guardar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'

// Props
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    default: false,
  },
  apb: {
    type: Object,
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:isDialogVisible', 'activityCreated'])

// Estado local
const isLoading = ref(false)
const form = ref(null)

// Datos del formulario
const formData = ref({
  nombre: '',
  numero_contrato: '',
  tipo: '',
  apb_id: null,
  codigo_resp: '',
  fecha_inicio: null,
  fecha_fin: null,
  valor_convenio: null,
  descripcion: '',
  modalidad_contratacion: '',
  servicios_contratados: [],
  nivel_complejidad: '',
  periodicidad_facturacion: '',
  estado: 'activo', // Valor por defecto
})

// Opciones para el select de tipo de convenio
const tiposConvenio = ref([
  { title: 'Subsidiado', value: 'subsidiado' },
  { title: 'Contributivo', value: 'contributivo' },
  { title: 'Fuerzas Militares', value: 'fuerzas_militares' },
  { title: 'Particular', value: 'particular' },
  { title: 'Medicinas Prepagadas', value: 'medicinas_prepagadas' },
  { title: 'Otros', value: 'otros' },
])

// Opciones para los nuevos campos
const modalidadesContratacion = ref([
  { title: 'Capitación', value: 'capitacion' },
  { title: 'Evento', value: 'evento' },
  { title: 'Paquete', value: 'paquete' },
  { title: 'Presupuesto Global Prospectivo', value: 'pgp' },
  { title: 'Mixta', value: 'mixta' },
])

const serviciosContratados = ref([])

// Función para cargar los servicios contratados desde la API
const fetchServicios = async () => {
  try {
    const response = await $api('y2Z3x4-A5B6C7-D8E9F0-G1H2I3-J4K5L6/get/concept/services', {
      method: 'GET',
    })

    if (response && Array.isArray(response)) {
      serviciosContratados.value = response.map(servicio => ({
        title: servicio.name,
        value: servicio.id,
      }))
    } else {
      console.error('Formato de respuesta inesperado para servicios:', response)
    }
  } catch (error) {
    console.error('Error al obtener los servicios:', error)
  }
}

// Cargar los servicios cuando el componente se monta
onMounted(() => {
  fetchServicios()
})

const nivelesComplejidad = ref([
  { title: 'Baja', value: 'baja' },
  { title: 'Media', value: 'media' },
  { title: 'Alta', value: 'alta' },
])

const periodicidadFacturacion = ref([
  { title: 'Quincenal', value: 'quincenal' },
  { title: 'Mensual', value: 'mensual' },
  { title: 'Bimestral', value: 'bimestral' },
  { title: 'Trimestral', value: 'trimestral' },
  { title: 'Semestral', value: 'semestral' },
  { title: 'Anual', value: 'anual' },
  { title: 'Contra prestación', value: 'contra_prestacion' },
])

const estadosConvenio = ref([
  { title: 'Activo', value: 'activo' },
  { title: 'Suspendido', value: 'suspendido' },
  { title: 'Finalizado', value: 'finalizado' },
  { title: 'En renovación', value: 'en_renovacion' },
])

// Computed property para manejar v-model del diálogo
const dialogModel = computed({
  get: () => props.isDialogVisible,
  set: value => emit('update:isDialogVisible', value),
})

// Métodos
const closeDialog = () => {
  resetForm()
  dialogModel.value = false
}

// Prevenir la propagación de eventos desde el selector de fechas
const preventPropagation = event => {
  event.stopPropagation()
}

const saveActivity = async () => {
  const { valid } = await form.value?.validate() || { valid: true }
    
  if (!valid) return
    
  try {
    isLoading.value = true
        
    // Verificar que todos los campos requeridos estén completos y las validaciones
    if (!formData.value.nombre || !formData.value.numero_contrato || !formData.value.tipo || 
            !formData.value.codigo_resp || !formData.value.fecha_inicio || !formData.value.fecha_fin || 
            !formData.value.valor_convenio || !formData.value.modalidad_contratacion ||
            !formData.value.servicios_contratados.length || !formData.value.nivel_complejidad ||
            !formData.value.periodicidad_facturacion || !formData.value.estado) {
      console.error('Faltan campos requeridos')
      
      return
    }

    // Validar que el valor del convenio sea un número válido
    const valorConvenio = parseFloat(formData.value.valor_convenio)
    if (isNaN(valorConvenio)) {
      console.error('El valor del convenio debe ser un número válido')
      
      return
    }
        
    // Validar fechas
    const fechaInicio = new Date(formData.value.fecha_inicio)
    const fechaFin = new Date(formData.value.fecha_fin)
    if (fechaFin < fechaInicio) {
      console.error('La fecha de fin debe ser posterior o igual a la fecha de inicio')
      
      return
    }
        
    // Enviar datos a la API
    const response = await $api('a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/create/agreement', {
      method: 'POST',
      body: {
        nombre: formData.value.nombre,
        numero_contrato: formData.value.numero_contrato,
        tipo: formData.value.tipo,
        apb_id: props.apb?.id,
        codigo_resp: formData.value.codigo_resp,
        fecha_inicio: formData.value.fecha_inicio,
        fecha_fin: formData.value.fecha_fin,
        valor_convenio: valorConvenio,
        descripcion: formData.value.descripcion || null,
        modalidad_contratacion: formData.value.modalidad_contratacion,
        servicios_contratados: formData.value.servicios_contratados,
        nivel_complejidad: formData.value.nivel_complejidad,
        periodicidad_facturacion: formData.value.periodicidad_facturacion,
        estado: formData.value.estado,
      },
    })
        
    console.log('Respuesta de creación de Convenio:', response)
        
    // Si la respuesta es exitosa
    if (response && (response.message === 'Convenio creado exitosamente' || response.data)) {
      // Emitir evento de refresco
      emit('refresh')

      // Limpiar el formulario
      resetForm()

      // Cerrar el diálogo
      closeDialog()
    }
        
  } catch (error) {
    console.error('Error al guardar el convenio:', error)
    if (error.response?.data?.message) {
      console.error('Mensaje del servidor:', error.response.data.message)
    }
  } finally {
    isLoading.value = false
  }
}

const resetForm = () => {
  // Resetear todos los campos del formulario
  formData.value = {
    nombre: '',
    numero_contrato: '',
    tipo: '',
    apb_id: null,
    codigo_resp: '',
    fecha_inicio: null,
    fecha_fin: null,
    valor_convenio: null,
    descripcion: '',
    modalidad_contratacion: '',
    servicios_contratados: [],
    nivel_complejidad: '',
    periodicidad_facturacion: '',
    estado: 'activo',
  }
    
  // Resetear la validación del formulario
  if (form.value) {
    form.value.reset()
  }
}

// Actualizar el nombre del APB cuando cambia el prop
watch(() => props.apb, newValue => {
  if (newValue) {
    formData.value.apb_id = newValue.id
  }
}, { immediate: true })
</script>

<style scoped>
.v-card-title {
    font-size: 1.25rem;
    font-weight: 600;
}

/* Asegurar que el selector de fechas tenga un z-index mayor que otros elementos */
:deep(.v-date-picker) {
    z-index: 1000 !important;
}

/* Evitar que los clics en el selector de fechas se propaguen */
:deep(.v-date-picker__years) {
    pointer-events: auto !important;
}

:deep(.v-date-picker-month) {
    pointer-events: auto !important;
}

:deep(.v-date-picker-controls) {
    pointer-events: auto !important;
}
</style>