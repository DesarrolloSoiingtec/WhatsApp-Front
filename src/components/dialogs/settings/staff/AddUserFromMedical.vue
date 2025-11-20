<template>
  <VDialog
    :model-value="isDialogVisible"
    max-width="600px"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex align-center">
        <VIcon
          icon="ri-sticky-note-add-line"
          class="me-2"
          color="primary"
        />
        Agregar Usuario desde Información Médica
        <VSpacer />
        <VBtn
          icon
          variant="text"
          @click="closeDialog"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VCardText>
        <VRow>
          <!-- Información del usuario -->
          <VCol cols="12">
            <VCard
              variant="outlined"
              class="mb-4"
            >
              <VCardTitle class="text-h6">
                <VIcon
                  icon="ri-user-line"
                  class="me-2"
                />
                Información del Usuario
              </VCardTitle>
              <VCardText>
                <VRow>
                  <VCol
                    cols="12"
                    md="6"
                  >
                    <VTextField
                      :model-value="userSelected?.userInfo?.full_name || 'N/A'"
                      label="Nombre Completo"
                      readonly
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="6"
                  >
                    <VTextField
                      :model-value="userSelected?.userInfo?.email || 'N/A'"
                      label="Correo Electrónico"
                      readonly
                      density="comfortable"
                      variant="outlined"
                      hide-details="auto"
                    />
                  </VCol>
                </VRow>
              </VCardText>
            </VCard>
          </VCol>

          <!-- Mensaje informativo -->
          <VCol cols="12">
            <VAlert
              color="info"
              variant="tonal"
              icon="ri-information-line"
              density="comfortable"
              class="mb-4"
            >
              <div>
                <strong>Información:</strong> Este usuario no tiene información médica registrada. 
                Puedes agregarlo como usuario de tipo asistencial.
              </div>
            </VAlert>
          </VCol>

          <!-- Formulario para agregar información médica -->
          <VCol
            cols="12"
            md="6"
          >
            <VTextField 
              v-model="form.medical_registration" 
              label="Registro Único *" 
              placeholder="Ej: RM-12345"
              prepend-inner-icon="ri-file-list-3-line" 
              density="comfortable" 
              variant="outlined" 
              hide-details="auto"
              required
              persistent-hint
            />
          </VCol>

          <VCol
            cols="12"
            md="6"
          >
            <VSelect
              v-model="form.medical_specialty"
              label="Especialidad Médica *"
              placeholder="Seleccionar especialidad"
              prepend-inner-icon="ri-stethoscope-line"
              :items="medicalSpecialties"
              item-title="name"
              item-value="id"
              density="comfortable"
              variant="outlined"
              hide-details="auto"
              multiple
              chips
              closable-chips
              return-object
              required
              persistent-hint
            />
          </VCol>

          <!-- Componente dropdown para carga de imágenes médicas -->
          <VCol
            cols="12"
            md="6"
          >
            <VMenu
              v-model="menuMedicalImages"
              :close-on-content-click="false"
              location="bottom"
            >
              <template #activator="{ props }">
                <VBtn
                  v-bind="props"
                  prepend-icon="ri-image-add-line"
                  variant="outlined"
                  color="primary"
                  class="w-100"
                >
                  Documento médico *
                  <VChip
                    v-if="medicalImageFile"
                    size="small"
                    color="primary"
                    class="ms-2"
                  >
                    1
                  </VChip>
                </VBtn>
              </template>
              <VCard
                min-width="350"
                class="pa-4"
              >
                <VCardTitle class="d-flex align-center">
                  <VIcon
                    icon="ri-file-upload-line"
                    class="me-2"
                  />
                  Subir documento médico (Obligatorio)
                </VCardTitle>
                <VCardText>
                  <VFileInput 
                    v-model="medicalImage" 
                    label="Seleccionar imagen *" 
                    placeholder="Haga clic para seleccionar"
                    prepend-icon="ri-upload-2-line" 
                    accept=".jpg,.jpeg,.png,.gif,.webp" 
                    density="comfortable" 
                    variant="outlined" 
                    chips
                    show-size 
                    hint="Formatos permitidos: JPG, PNG, GIF, WEBP (Campo obligatorio)" 
                    persistent-hint 
                    hide-details="auto" 
                    class="mb-4"
                    required
                    @update:model-value="handleMedicalImage"
                    @change="handleMedicalImage" 
                  />

                  <!-- Vista previa de imagen -->
                  <div
                    v-if="medicalImagePreview"
                    class="d-flex justify-center mt-4"
                  >
                    <div class="position-relative">
                      <VImg
                        :src="medicalImagePreview"
                        width="120"
                        height="120"
                        cover
                        class="rounded border"
                      />
                    </div>
                  </div>
                  <div
                    v-else
                    class="text-center pa-4 rounded border border-dashed"
                  >
                    <VIcon
                      icon="ri-image-add-line"
                      size="large"
                      color="grey"
                    />
                    <div class="text-caption text-grey mt-2">
                      No hay imagen seleccionada
                    </div>
                  </div>
                </VCardText>
                <VCardActions>
                  <VSpacer />
                  <VBtn
                    color="primary"
                    variant="text"
                    @click="menuMedicalImages = false"
                  >
                    Cerrar
                  </VBtn>
                </VCardActions>
              </VCard>
            </VMenu>
          </VCol>

          <!-- Indicador de imagen cargada -->
          <VCol
            v-if="medicalImageFile"
            cols="12"
          >
            <VAlert
              color="info"
              variant="tonal"
              icon="ri-information-line"
              density="comfortable"
              class="mb-4"
            >
              <div class="d-flex align-center">
                <div>
                  Documento médico seleccionado: <strong>{{ medicalImageFile.name }}</strong>
                </div>
                <VSpacer />
                <VBtn
                  size="small"
                  variant="text"
                  color="info"
                  @click="menuMedicalImages = true"
                >
                  Ver documento
                </VBtn>
              </div>
            </VAlert>
          </VCol>

          <!-- Alerta de estado (éxito/error) -->
          <VCol
            v-if="alert.show"
            cols="12"
          >
            <VAlert
              :color="alert.color"
              :icon="alert.icon"
              variant="tonal"
              closable
              class="mb-4"
              @click:close="alert.show = false"
            >
              {{ alert.text }}
            </VAlert>
          </VCol>
        </VRow>
      </VCardText>

      <VCardActions>
        <VSpacer />
        <VBtn
          color="secondary"
          variant="text"
          @click="closeDialog"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          :loading="isLoading"
          @click="saveAction"
        >
          Agregar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

// Props
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    default: false,
  },
  userSelected: {
    type: Object,
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:isDialogVisible', 'saveAction', 'success'])

// Variables reactivas
const isLoading = ref(false)
const menuMedicalImages = ref(false)
const medicalImage = ref(null)
const medicalImageFile = ref(null)
const medicalImagePreview = ref(null)
const medicalSpecialties = ref([]) // Variable para almacenar especialidades de la API

// Formulario
const form = ref({
  medical_registration: '',
  medical_specialty: [],
})

// Alerta
const alert = ref({
  show: false,
  color: 'success',
  icon: 'ri-check-line',
  text: '',
})

// Función para obtener especialidades médicas
const fetchMedicalSpecialties = async () => {
  try {
    const response = await $api('f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/specialties', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener especialidades médicas:', response)
      },
    })

    console.log('Especialidades médicas:', response)

    // Guardar las especialidades médicas en la variable
    medicalSpecialties.value = response.data || response || []
    
    // Si ya hay un usuario seleccionado y el diálogo está abierto, actualizar el formulario
    if (props.userSelected && props.isDialogVisible) {
      console.log('Especialidades cargadas, actualizando formulario para usuario existente')
      resetForm()
    }
  } catch (error) {
    console.error('Error al obtener especialidades médicas:', error)
    medicalSpecialties.value = []
  }
}

// Métodos
const closeDialog = () => {
  emit('update:isDialogVisible', false)
  resetForm()
}

const resetForm = () => {
  console.log('resetForm - userSelected:', props.userSelected)
  
  // Resetear formulario para nuevo usuario
  form.value = {
    medical_registration: '',
    medical_specialty: [],
  }
  
  medicalImage.value = null
  medicalImageFile.value = null
  medicalImagePreview.value = null
  alert.value.show = false
}

const handleMedicalImage = () => {
  console.log('=== handleMedicalImage llamado ===')

  // Obtener el archivo desde la variable reactiva
  const file = medicalImage.value

  console.log('Archivo recibido:', file)

  // Limpiar datos previos si no hay archivo
  if (!file) {
    console.log('❌ No hay archivo seleccionado')
    medicalImageFile.value = null
    medicalImagePreview.value = null
    
    return
  }

  console.log('Archivo seleccionado:', file)
  console.log('Tipo de archivo:', file.type || 'desconocido')
  console.log('Tamaño del archivo:', file.size || 'desconocido')
  console.log('Nombre del archivo:', file.name)

  // Obtener la extensión de forma segura
  const fileExtension = file.name.split('.').pop().toLowerCase()

  console.log('Extensión del archivo:', fileExtension)

  // Validar tipo de archivo - solo imágenes
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/x-png',
    'image/pjpeg',
  ]

  // Validar por extensión
  const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp']

  // Verificar si el tipo y extensión son válidos
  if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
    console.log('❌ Tipo de archivo no válido')
    alert.value = {
      show: true,
      color: 'error',
      icon: 'ri-error-warning-line',
      text: 'Solo se permiten archivos de imagen (JPG, PNG, GIF, WEBP).',
    }
    medicalImage.value = null
    
    return
  }

  // Guardar el archivo y crear una vista previa
  medicalImageFile.value = file

  const reader = new FileReader()

  reader.onload = e => {
    medicalImagePreview.value = e.target.result
  }
  reader.readAsDataURL(file)
}

const saveAction = async () => {
  isLoading.value = true
  
  try {
    console.log('Agregando usuario médico:', props.userSelected)
    console.log('Datos del formulario:', form.value)
    console.log('Archivo médico:', medicalImageFile.value)
    
    // Validar campos obligatorios
    if (!form.value.medical_registration || form.value.medical_registration.trim() === '') {
      alert.value = {
        show: true,
        color: 'error',
        icon: 'ri-error-warning-line',
        text: 'El registro médico es obligatorio.',
      }
      
      return
    }
    
    if (!form.value.medical_specialty || form.value.medical_specialty.length === 0) {
      alert.value = {
        show: true,
        color: 'error',
        icon: 'ri-error-warning-line',
        text: 'Debe seleccionar al menos una especialidad médica.',
      }
      
      return
    }
    
    if (!medicalImageFile.value) {
      alert.value = {
        show: true,
        color: 'error',
        icon: 'ri-error-warning-line',
        text: 'La imagen de firma médica es obligatoria.',
      }
      
      return
    }
    
    // Preparar los datos para enviar
    const formData = new FormData()
    
    // Agregar el ID del usuario
    formData.append('user_id', props.userSelected.userInfo.id)
    
    // Agregar el registro único
    formData.append('medical_record', form.value.medical_registration.trim())
    
    // Agregar las especialidades seleccionadas (solo los IDs)
    const specialtyIds = form.value.medical_specialty.map(specialty => specialty.id)

    formData.append('specialties', JSON.stringify(specialtyIds))
    
    // Agregar la imagen de la firma médica (obligatoria)
    formData.append('signature', medicalImageFile.value)
    
    console.log('Datos preparados para enviar:')
    console.log('- user_id:', props.userSelected.userInfo.id)
    console.log('- medical_record:', form.value.medical_registration.trim())
    console.log('- specialties:', specialtyIds)
    console.log('- signature:', medicalImageFile.value.name)
    
    // Realizar la petición POST a la nueva ruta
    const response = await $api('e8F7g6-H5i4J3-K2l1M0-N9o8P7-Q6r5S4/siau/create/profesional/user', {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        console.error('Error en la respuesta del servidor:', response)
        throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`)
      },
    })
    
    console.log('Respuesta del servidor:', response)
    
    // Verificar que la respuesta sea exitosa (message: 200)
    if (response && response.message === 200) {
      console.log('Petición exitosa con message 200')
      
      // Mostrar mensaje de éxito
      alert.value = {
        show: true,
        color: 'success',
        icon: 'ri-check-line',
        text: response.message_text || 'Usuario agregado correctamente al sistema médico',
      }
      
      // Emitir evento de guardado con los datos enviados
      emit('saveAction', {
        user: props.userSelected,
        formData: form.value,
        medicalFile: medicalImageFile.value,
        response: response,
      })
      
      // Emitir evento de éxito para que el padre actualice la tabla
      emit('success', {
        message: response.message_text,
        user: props.userSelected,
      })
      
      // Cerrar diálogo después de un momento
      setTimeout(() => {
        closeDialog()
      }, 1500)
    } else {
      // Si la respuesta no es exitosa, mostrar error
      throw new Error(`Respuesta inesperada del servidor: ${response?.message || 'Sin message'}`)
    }
    
  } catch (error) {
    console.error('Error al agregar:', error)
    alert.value = {
      show: true,
      color: 'error',
      icon: 'ri-error-warning-line',
      text: `Error al agregar usuario: ${error.message}`,
    }
  } finally {
    isLoading.value = false
  }
}

// Cargar especialidades cuando se monta el componente
onMounted(() => {
  fetchMedicalSpecialties()
})

// Watch para resetear formulario cuando se abre el diálogo o cambia el usuario
watch(() => props.isDialogVisible, newValue => {
  if (newValue) {
    resetForm()
  }
})

// Watch para actualizar formulario cuando cambie el usuario seleccionado
watch(() => props.userSelected, newUser => {
  if (newUser && props.isDialogVisible) {
    resetForm()
  }
}, { deep: true })

// Watch para actualizar formulario cuando se carguen las especialidades
watch(() => medicalSpecialties.value, newSpecialties => {
  if (newSpecialties.length > 0 && props.userSelected && props.isDialogVisible) {
    console.log('Especialidades cargadas, actualizando formulario')
    resetForm()
  }
})
</script>
