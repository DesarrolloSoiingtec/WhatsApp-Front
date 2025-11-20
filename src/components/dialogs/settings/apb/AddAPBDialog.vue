<template>
  <VDialog
    v-model="dialogModel"
    max-width="600px"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center">
        <span>{{ isEditing ? 'Editar APB' : 'Crear APB' }}</span>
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
                :rules="[v => !!v || 'El nombre es requerido']"
              />
            </VCol>
                        
            <VCol cols="6">
              <VSelect
                v-model="formData.tipoDocumento"
                label="Tipo de Documento"
                :items="tiposDocumento"
                item-title="title"
                item-value="value"
                variant="outlined"
                :rules="[v => !!v || 'El tipo de documento es requerido']"
                :loading="loadingDocumentTypes"
                :disabled="loadingDocumentTypes"
                :return-object="false"
              />
            </VCol>
                        
            <VCol cols="4">
              <VTextField
                v-model="formData.numeroDocumento"
                label="Número de Documento"
                variant="outlined"
                :rules="[v => !!v || 'El número de documento es requerido']"
              />
            </VCol>
                        
            <VCol cols="2">
              <VTextField
                v-model="formData.digitoVerificacion"
                label="DV"
                variant="outlined"
                maxlength="1"
              />
            </VCol>
                        
            <VCol cols="12">
              <VTextField
                v-model="formData.direccion"
                label="Dirección"
                variant="outlined"
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.telefono"
                label="Teléfono"
                variant="outlined"
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.paginaWeb"
                label="Página Web"
                variant="outlined"
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.correoFacturacion"
                label="Correo de Facturación"
                variant="outlined"
                :rules="[
                  v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Correo electrónico inválido'
                ]"
              />
            </VCol>
                        
            <VCol cols="6">
              <VTextField
                v-model="formData.nombreGerente"
                label="Nombre del Gerente"
                variant="outlined"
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
  editData: {
    type: Object,
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:isDialogVisible', 'activityCreated', 'refresh'])

// Estado local
const isLoading = ref(false)
const form = ref(null)
const loadingDocumentTypes = ref(false)

// Datos del formulario
const formData = ref({
  nombre: '',
  tipoDocumento: '',
  numeroDocumento: '',
  digitoVerificacion: '',
  direccion: '',
  telefono: '',
  paginaWeb: '',
  correoFacturacion: '',
  nombreGerente: '',
})

// Función para resetear el formulario
const resetForm = () => {
  formData.value = {
    nombre: '',
    tipoDocumento: '',
    numeroDocumento: '',
    digitoVerificacion: '',
    direccion: '',
    telefono: '',
    paginaWeb: '',
    correoFacturacion: '',
    nombreGerente: '',
  }
  form.value?.reset()
}

// Computed para determinar si estamos editando
const isEditing = computed(() => !!props.editData)

// Watch para cargar datos cuando se abre el diálogo en modo edición
watch(() => props.editData, newValue => {
  if (newValue) {
    formData.value = {
      nombre: newValue.name || '',
      tipoDocumento: newValue.company_type_id || '',
      numeroDocumento: newValue.number || '',
      digitoVerificacion: newValue.verification_digit || '',
      direccion: newValue.address || '',
      telefono: newValue.phone || '',
      paginaWeb: newValue.website || '',
      correoFacturacion: newValue.billing_email || '',
      nombreGerente: newValue.manager_name || '',
    }
  } else {
    resetForm()
  }
}, { immediate: true })

// Opciones para el select de tipo de documento
const tiposDocumento = ref([])

// Computed property para manejar v-model del diálogo
const dialogModel = computed({
  get: () => props.isDialogVisible,
  set: value => emit('update:isDialogVisible', value),
})

// Cargar tipos de documento desde la API
const fetchDocumentTypes = async () => {
  loadingDocumentTypes.value = true
  try {
    const response = await $api('zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents/company/APB', {
      method: 'GET',
    })

    console.log('Respuesta de tipos de documento:', response)

    if (response && Array.isArray(response)) {
      tiposDocumento.value = response.map(item => ({
        title: item.code,
        value: item.id,
      }))
    } else if (response && response.data && Array.isArray(response.data)) {
      tiposDocumento.value = response.data.map(item => ({
        title: item.code,
        value: item.id,
      }))
    } else {
      console.warn('Formato de respuesta inesperado para tipos de documento:', response)
      usarValoresPorDefecto()
    }
  } catch (error) {
    console.error('Error al obtener tipos de documento:', error)
    usarValoresPorDefecto()
  } finally {
    loadingDocumentTypes.value = false
  }
}

const usarValoresPorDefecto = () => {
  tiposDocumento.value = [
    { title: 'Sociedad por Acciones Simplificada', value: 1 },
    { title: 'Sociedad Anónima', value: 2 },
    { title: 'Sociedad de Responsabilidad Limitada', value: 3 },
    { title: 'Sociedad Colectiva', value: 4 },
    { title: 'Sociedad en Comandita Simple', value: 5 },
    { title: 'Sociedad en Comandita por Acciones', value: 6 },
    { title: 'Sociedades de Economía Mixta', value: 7 },
    { title: 'Empresas de Beneficio e Interés Colectivo', value: 8 },
    { title: 'Empresa Unipersonal', value: 9 },
    { title: 'Empresa Individual de Responsabilidad Limitada', value: 10 },
  ]
}

// Métodos
const closeDialog = () => {
  resetForm()
  dialogModel.value = false
}

const saveActivity = async () => {
  const { valid } = await form.value?.validate() || { valid: true }
    
  if (!valid) return
    
  try {
    isLoading.value = true
        
    // Verificar que todos los campos requeridos estén completos
    if (!formData.value.nombre || !formData.value.tipoDocumento || !formData.value.numeroDocumento) {
      console.error('Faltan campos requeridos')
      
      return
    }
        
    const endpoint = isEditing.value 
      ? 'a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/update/apb'
      : 'a2B3c4-D5e6F7-G8h9I0-J1k2L3-M4n5O6/create/apb'
        
    // Preparar datos para enviar
    const requestData = {
      id: props.editData?.id, // Solo se incluye en modo edición
      nombre: formData.value.nombre,
      company_type_id: formData.value.tipoDocumento,
      numero_documento: formData.value.numeroDocumento,
      digito_verificacion: formData.value.digitoVerificacion,
      direccion: formData.value.direccion,
      telefono: formData.value.telefono,
      pagina_web: formData.value.paginaWeb,
      correo_facturacion: formData.value.correoFacturacion,
      nombre_gerente: formData.value.nombreGerente,
    }
        
    // Enviar datos a la API
    const response = await $api(endpoint, {
      method: 'POST',
      body: requestData,
    })
        
    console.log(`Respuesta de ${isEditing.value ? 'edición' : 'creación'} de APB:`, response)
        
    if (response && (response.success || response.id)) {
      // Emitir evento con los datos del formulario
      emit('refresh')
            
      // Limpiar formulario y cerrar diálogo
      resetForm()
      closeDialog()
    } else {
      console.error('Error al procesar APB:', response)
    }
        
  } catch (error) {
    console.error('Error al guardar la actividad económica:', error)
  } finally {
    isLoading.value = false
  }
}

// Cargar tipos de documento cuando el componente se monta
onMounted(() => {
  fetchDocumentTypes()
})

// Watch para detectar cuando se cierra el diálogo
watch(() => props.isDialogVisible, newValue => {
  if (!newValue) {
    resetForm()
  }
})
</script>

<style scoped>
.v-card-title {
    font-size: 1.25rem;
    font-weight: 600;
}
</style>