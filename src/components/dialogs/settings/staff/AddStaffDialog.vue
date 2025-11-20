<script setup>
import { ref, onMounted } from 'vue'

// Importar el componente UsersStaffDialog
import UsersStaffDialog from '@/components/dialogs/settings/staff/UsersStaffDialog.vue'
import UsersStaffAsistencial from '@/components/dialogs/settings/staff/UsersStaffComponents/UsersStaffAsistencial.vue'

const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
  roles: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['update:isDialogVisible', 'addUser'])

definePage({
  meta: {
    permisssion: 'create_user',
  },
})

// Función para limpiar el formulario y resetear el estado
const resetForm = () => {
  // Resetear formulario
  form.value = {
    name: '',
    lastname: '',
    second_name: '',
    second_lastname: '',
    email: '',
    phone: '',
    type_document: 'Seleccionar',
    document_number: '',
    birthday: '',
    gender: '',
    role_id: '',
    password: '',
  }

  // Resetear otras variables
  FILE_AVATAR.value = null
  IMAGEN_PREVIZUALIZA.value = null
  warning.value = null
  error_exists.value = null
  error_details.value = null
  success.value = null
  isPasswordVisible.value = false

  // Resetear paso actual
  currentStep.value = 1

  // Resetear tipo de usuario seleccionado
  selectedUserType.value = 'administrativos'
}

// Modificar la función dialogVisibleUpdate para limpiar cuando se cierra
const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val)

  // Si el diálogo se está cerrando, resetear el formulario
  if (val === false) {
    resetForm()
  }
}

const form = ref({
  name: '',
  lastname: '',
  second_name: '',
  second_lastname: '',
  email: '',
  phone: '',
  type_document: 'Seleccionar',
  document_number: '',
  birthday: '',
  gender: '',
  role_id: '',
  password: '',
})

// Changed to ref for reactivity like in EditStaffDialog
const type_documents = ref([])

const genderOptions = [
  { title: 'Masculino', value: 'M' },
  { title: 'Femenino', value: 'F' },
]

const isPasswordVisible = ref(false)
const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)
const error_details = ref(null)
const loading = ref(false)
const FILE_AVATAR = ref(null)
const IMAGEN_PREVIZUALIZA = ref(null)
const roles = ref([])

const url = '/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/create'

// Helper function to convert document type to appropriate code
const getDocumentCode = documentType => {
  switch (documentType) {
  case 'REGISTRO CIVIL':
  case 'R.C.':
    return 'R.C.'
  case 'TARJETA DE IDENTIDAD':
  case 'T.I.':
    return 'T.I.'
  case 'CÉDULA DE CIUDADANÍA':
  case 'C.C.':
    return 'C.C.'
  case 'CÉDULA DE EXTRANJERÍA':
  case 'C.E.':
    return 'C.E.'
  case 'PASAPORTE':
  case 'P.':
    return 'P.'
  case 'PERMISO POR PROTECCIÓN TEMPORAL':
  case 'P.P.T.':
    return 'P.P.T.'
  default:
    return documentType // Return original if no match
  }
}

// Added fetchDocumentTypes function from EditStaffDialog
const fetchDocumentTypes = async () => {
  try {
    const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching document types:', response)
      },
    })

    console.log('Document types response:', response)

    if (response && Array.isArray(response)) {
      // The response is directly an array of document types
      // Convert all document names to uppercase
      type_documents.value = response.map(doc => ({
        ...doc,
        name: doc.name.toUpperCase(),
      }))
    } else {
      console.warn('Unexpected response format for document types:', response)

      // Fallback to default values (in uppercase)
      type_documents.value = [
        { name: 'DNI', code: 'DNI' },
        { name: 'PASAPORTE', code: 'PASAPORTE' },
        { name: 'CARNET DE EXTRANJERIA', code: 'CARNET DE EXTRANJERIA' },
      ].map(doc => ({
        ...doc,
        name: doc.name.toUpperCase(),
      }))
    }
  } catch (error) {
    console.error('Failed to fetch document types:', error)

    // Fallback to default values on error (in uppercase)
    type_documents.value = [
      { name: 'DNI', code: 'DNI' },
      { name: 'PASAPORTE', code: 'PASAPORTE' },
      { name: 'CARNET DE EXTRANJERIA', code: 'CARNET DE EXTRANJERIA' },
    ].map(doc => ({
      ...doc,
      name: doc.name.toUpperCase(),
    }))
  }
}

const store = async () => {
  warning.value = null
  error_exists.value = null
  error_details.value = null
  loading.value = true

  // Validaciones básicas
  if (!form.value.name) {
    warning.value = "Se debe llenar el nombre del usuario"
    loading.value = false
    
    return
  }
  if (!form.value.lastname) {
    warning.value = "Se debe llenar el apellido del usuario"
    loading.value = false
    
    return
  }
  if (!form.value.email) {
    warning.value = "Se debe llenar el email del usuario"
    loading.value = false
    
    return
  }
  if (!form.value.phone) {
    warning.value = "Se debe llenar el teléfono del usuario"
    loading.value = false
    
    return
  }
  if (!form.value.gender) {
    warning.value = "Se debe llenar el género del usuario"
    loading.value = false
    
    return
  }
  if (!form.value.role_id) {
    warning.value = "Se debe seleccionar un rol para el usuario"
    loading.value = false
    
    return
  }
  if (!form.value.password) {
    warning.value = "Se debe digitar una contraseña para el usuario"
    loading.value = false
    
    return
  }
  if (!FILE_AVATAR.value) {
    warning.value = "Se debe seleccionar un avatar para el usuario"
    loading.value = false
    
    return
  }

  let formData = new FormData()

  formData.append("name", form.value.name)
  formData.append("lastname", form.value.lastname)

  // Add second name and second lastname to the form data
  if (form.value.second_name) {
    formData.append("second_name", form.value.second_name)
  }
  if (form.value.second_lastname) {
    formData.append("second_lastname", form.value.second_lastname)
  }
  formData.append("email", form.value.email)
  if (form.value.type_document) {
    // Convert document type to appropriate code
    const documentCode = getDocumentCode(form.value.type_document)

    formData.append("type_document", documentCode)
  }
  if (form.value.document_number) {
    formData.append("document_number", form.value.document_number)
  }
  formData.append("phone", form.value.phone)
  formData.append("gender", form.value.gender)
  formData.append("password", form.value.password)
  formData.append("role_id", form.value.role_id)
  if (form.value.birthday) {
    formData.append("birthday", form.value.birthday)
  }
  if (FILE_AVATAR.value) {
    formData.append("imagen", FILE_AVATAR.value)
  }

  try {
    success.value = null // Reset success message

    const resp = await $api(url, {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        console.log(response)
        error_exists.value = "Error en el servidor al procesar la solicitud"
        if (response && response._data) {
          if (typeof response._data === 'object') {
            error_details.value = JSON.stringify(response._data, null, 2)
          } else if (typeof response._data === 'string') {
            const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/)
            if (errorMatch && errorMatch[1]) {
              error_details.value = errorMatch[1].trim()
            } else {
              error_details.value = response._data.substring(0, 500) + '...'
            }
          }
        }
      },
    })

    console.log("Full server response:", resp)

    if (resp.message == 403) {
      warning.value = resp.message_text
    } else {
      success.value = "El usuario se ha creado correctamente"
      setTimeout(() => {
        // Check if resp contains user data directly or in a different property
        let userData = null
        if (resp.user && resp.user.id) {
          userData = resp.user
        } else if (resp.data && resp.data.id) {
          userData = resp.data
        } else if (resp.id) {
          userData = resp
        }

        if (userData) {
          emit('addUser', resp.user)
          emit('update:isDialogVisible', false)

          // Limpiar formulario
          form.value = {
            name: '',
            lastname: '',
            second_name: '',
            second_lastname: '',
            email: '',
            phone: '',
            type_document: 'Seleccionar',
            document_number: '',
            birthday: '',
            gender: '',
            role_id: '',
            password: '',
          }
          FILE_AVATAR.value = null
          IMAGEN_PREVIZUALIZA.value = null
          warning.value = null
          error_exists.value = null
          success.value = null
        } else {
          console.error('Response user data is invalid:', resp)
          error_exists.value = "Error: Los datos del usuario recibidos son inválidos"
          loading.value = false
        }
      }, 1500)
    }
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al procesar la solicitud"
    if (error.response && error.response._data) {
      error_details.value =
        typeof error.response._data === 'object'
          ? JSON.stringify(error.response._data, null, 2)
          : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  } finally {
    loading.value = false
  }
}

// Updated loadFile function to match EditCredentialsDialog implementation
const loadFile = $event => {
  if ($event.target.files[0].type.indexOf("image") < 0) {
    FILE_AVATAR.value = null
    IMAGEN_PREVIZUALIZA.value = null
    warning.value = "SOLAMENTE PUEDEN SER ARCHIVOS DE TIPO IMAGEN"
    
    return
  }
  warning.value = ''
  FILE_AVATAR.value = $event.target.files[0]
  let reader = new FileReader()
  reader.readAsDataURL(FILE_AVATAR.value)
  reader.onloadend = () => IMAGEN_PREVIZUALIZA.value = reader.result
}

// Añadir referencia para el tipo de usuario seleccionado
const selectedUserType = ref('administrativos')

// Opciones de tipo de usuario
const userTypeOptions = [
  { title: 'Administrativos', value: 'administrativos' },
  { title: 'Asistencial', value: 'medicos' },
  { title: 'Pacientes', value: 'usuarios' },
]

// Control de pasos del formulario
const currentStep = ref(1)
const totalSteps = 2

// Función para validar el primer paso antes de continuar
const validateFirstStep = () => {
  warning.value = null

  if (!form.value.name) {
    warning.value = "Se debe llenar el nombre del usuario"
    
    return false
  }
  if (!form.value.lastname) {
    warning.value = "Se debe llenar el apellido del usuario"
    
    return false
  }
  if (!form.value.phone) {
    warning.value = "Se debe llenar el teléfono del usuario"
    
    return false
  }
  if (!form.value.gender) {
    warning.value = "Se debe seleccionar el género del usuario"
    
    return false
  }
  if (!form.value.role_id) {
    warning.value = "Se debe seleccionar un rol para el usuario"
    
    return false
  }

  return true
}

// Función para avanzar al siguiente paso
const nextStep = () => {
  if (currentStep.value < totalSteps) {
    if (currentStep.value === 1 && !validateFirstStep()) {
      return
    }
    currentStep.value++
  }
}

// Función para regresar al paso anterior
const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

onMounted(() => {
  fetchDocumentTypes() // Call the new function to fetch document types
  roles.value = props.roles
})
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="850"
    persistent
    @update:model-value="dialogVisibleUpdate"
  >
    <VCard class="add-staff-dialog">
      <!-- Botón para cerrar el diálogo -->
      <DialogCloseBtn
        variant="text"
        size="default"
        @click="() => { emit('update:isDialogVisible', false); resetForm(); }"
      />

      <VCardItem class="pb-0">
        <VCardTitle class="text-h4 text-center mb-2">
          <VIcon
            icon="ri-user-add-line"
            size="large"
            class="me-2"
          />
          Añadir Nuevo Usuario
        </VCardTitle>
      </VCardItem>

      <VDivider class="my-3" />

      <VCardText>
        <!-- Selector de tipo de usuario -->
        <VRow>
          <VCol cols="12">
            <div class="d-flex align-center mb-2">
              <VIcon
                icon="ri-user-settings-line"
                class="me-2"
                color="primary"
              />
              <h6 class="text-h6 mb-0">
                Tipo de Usuario
              </h6>
            </div>
            <VDivider class="mb-3" />
          </VCol>
          <VCol cols="12">
            <div class="user-type-selector">
              <div
                v-for="option in userTypeOptions"
                :key="option.value"
                class="user-type-option"
                :class="{ 'active': selectedUserType === option.value }"
                @click="selectedUserType = option.value"
              >
                <div class="icon-container">
                  <VIcon
                    :icon="option.value === 'administrativos' ? 'ri-user-settings-line' : option.value === 'medicos' ? 'ri-health-book-line' : 'ri-user-line'"
                    size="large"
                  />
                </div>
                <div class="option-title">
                  {{ option.title }}
                </div>
              </div>
            </div>
          </VCol>
        </VRow>

        <!-- Formulario para Administrativos -->
        <VForm
          v-if="selectedUserType === 'administrativos'"
          @submit.prevent="store"
        >
          <!-- Indicador de pasos -->
          <div class="steps-indicator mb-4">
            <div class="step-progress">
              <div
                class="step-progress-bar"
                :style="{ width: `${(currentStep / totalSteps) * 100}%` }"
              />
            </div>
            <div class="steps-labels">
              <div
                class="step"
                :class="{ 'active': currentStep >= 1, 'completed': currentStep > 1 }"
              >
                <div class="step-number">
                  1
                </div>
                <div class="step-title">
                  Información Personal
                </div>
              </div>
              <div
                class="step"
                :class="{ 'active': currentStep >= 2 }"
              >
                <div class="step-number">
                  2
                </div>
                <div class="step-title">
                  Credenciales
                </div>
              </div>
            </div>
          </div>

          <!-- Paso 1: Información Personal y Datos Adicionales -->
          <div v-if="currentStep === 1">
            <VRow>
              <!-- Sección de información personal -->
              <VCol cols="12">
                <div class="d-flex align-center mb-2">
                  <VIcon
                    icon="ri-profile-line"
                    class="me-2"
                    color="primary"
                  />
                  <h6 class="text-h6 mb-0">
                    Información Personal
                  </h6>
                </div>
                <VDivider class="mb-3" />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.name"
                  label="Nombre"
                  placeholder="Ej: Rafael"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.second_name"
                  label="Segundo Nombre"
                  placeholder="Ej: Antonio"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.lastname"
                  label="Apellido"
                  placeholder="Ej: Mendoza"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.second_lastname"
                  label="Segundo Apellido"
                  placeholder="Ej: García"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="form.phone"
                  label="Teléfono"
                  type="number"
                  placeholder="Ej: 99999999"
                  prepend-inner-icon="ri-phone-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VSelect
                  v-model="form.type_document"
                  :items="type_documents"
                  label="Tipo de documento"
                  placeholder="Seleccionar tipo"
                  prepend-inner-icon="ri-file-list-line"
                  density="comfortable"
                  variant="outlined"
                  eager
                  item-title="name"
                  item-value="code"
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="form.document_number"
                  label="N° de documento"
                  type="number"
                  placeholder="Ej: 12345678"
                  prepend-inner-icon="ri-file-text-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <!-- Sección de datos adicionales -->
              <VCol cols="12">
                <div class="d-flex align-center mb-2 mt-3">
                  <VIcon
                    icon="ri-information-line"
                    class="me-2"
                    color="primary"
                  />
                  <h6 class="text-h6 mb-0">
                    Datos Adicionales
                  </h6>
                </div>
                <VDivider class="mb-3" />
              </VCol>

              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="form.birthday"
                  type="date"
                  label="Fecha de Nacimiento"
                  placeholder="YYYY-MM-DD"
                  prepend-inner-icon="ri-calendar-line"
                  density="comfortable"
                  variant="outlined"
                  :rules="[v => !!v || 'La fecha de nacimiento es requerida']"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VSelect
                  v-model="form.gender"
                  :items="genderOptions"
                  label="Género"
                  item-title="title"
                  item-value="value"
                  placeholder="Seleccionar género"
                  prepend-inner-icon="ri-men-line"
                  density="comfortable"
                  variant="outlined"
                  eager
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VSelect
                  v-model="form.role_id"
                  :items="roles"
                  label="Rol"
                  item-title="name"
                  item-value="id"
                  placeholder="Seleccionar Rol"
                  prepend-inner-icon="ri-shield-user-line"
                  density="comfortable"
                  variant="outlined"
                  eager
                />
              </VCol>
            </VRow>
            <!-- Eliminado el botón de Siguiente de aquí -->
          </div>

          <!-- Paso 2: Credenciales e Imagen de Perfil -->
          <div v-if="currentStep === 2">
            <VRow>
              <!-- Sección de credenciales -->
              <VCol cols="12">
                <div class="d-flex align-center mb-2">
                  <VIcon
                    icon="ri-lock-line"
                    class="me-2"
                    color="primary"
                  />
                  <h6 class="text-h6 mb-0">
                    Credenciales de Acceso
                  </h6>
                </div>
                <VDivider class="mb-3" />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.email"
                  label="Email"
                  type="email"
                  placeholder="usuario@email.com"
                  prepend-inner-icon="ri-mail-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.password"
                  label="Contraseña"
                  placeholder="············"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  prepend-inner-icon="ri-lock-password-line"
                  :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
                  density="comfortable"
                  variant="outlined"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                />
              </VCol>

              <!-- Sección de imagen de perfil -->
              <VCol cols="12">
                <div class="d-flex align-center mb-2 mt-3">
                  <VIcon
                    icon="ri-image-line"
                    class="me-2"
                    color="primary"
                  />
                  <h6 class="text-h6 mb-0">
                    Imagen de Perfil
                  </h6>
                </div>
                <VDivider class="mb-3" />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VFileInput
                  label="Seleccionar imagen"
                  prepend-icon=""
                  prepend-inner-icon="ri-upload-2-line"
                  accept="image/*"
                  density="comfortable"
                  variant="outlined"
                  placeholder="Seleccionar imagen de perfil"
                  hint="Formatos permitidos: JPG, PNG, GIF"
                  @change="loadFile($event)"
                  persistent-hint
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
                class="d-flex justify-center align-center"
              >
                <div
                  v-if="IMAGEN_PREVIZUALIZA"
                  class="text-center"
                >
                  <VAvatar
                    size="120"
                    class="mb-2 border"
                  >
                    <VImg
                      :src="IMAGEN_PREVIZUALIZA"
                      cover
                    />
                  </VAvatar>
                  <div class="text-caption text-center">
                    Vista previa
                  </div>
                </div>
                <div
                  v-else
                  class="text-center pa-6 rounded border border-dashed d-flex flex-column align-center justify-center"
                  style="min-height: 150px; width: 100%"
                >
                  <VIcon
                    icon="ri-image-add-line"
                    size="large"
                    color="grey"
                  />
                  <span class="text-caption text-grey mt-2">No hay imagen seleccionada</span>
                </div>
              </VCol>
            </VRow>
            <!-- Eliminado el botón de Anterior de aquí -->
          </div>
        </VForm>

        <!-- Formulario para Médicos -->
        <VForm
          v-else-if="selectedUserType === 'medicos'"
          @submit.prevent
        >
          <VRow>
            <VCol cols="12">
              <div>
                <UsersStaffAsistencial 
                  @update:is-dialog-visible="dialogVisibleUpdate"
                  @success="() => { emit('addUser'); dialogVisibleUpdate(false); }"
                />
              </div>
            </VCol>
          </VRow>
        </VForm>

        <!-- Formulario para Usuarios (pacientes) -->
        <VForm
          v-else-if="selectedUserType === 'usuarios'"
          @submit.prevent
        >
          <VRow>
            <VCol cols="12">
              <!-- Reemplazar el contenido de alerta por el componente importado -->
              <UsersStaffDialog />
            </VCol>
          </VRow>
        </VForm>

        <!-- Alertas -->
        <VAlert
          v-if="warning"
          type="warning"
          class="mt-5"
          variant="tonal"
          closable
        >
          <template #prepend>
            <VIcon icon="ri-error-warning-line" />
          </template>
          <strong>{{ warning }}</strong>
        </VAlert>
        <VAlert
          v-if="error_exists"
          type="error"
          class="mt-5"
          variant="tonal"
          closable
        >
          <template #prepend>
            <VIcon icon="ri-error-warning-line" />
          </template>
          <strong>{{ error_exists }}</strong>
          <VExpansionPanels
            v-if="error_details"
            variant="accordion"
            class="mt-2"
          >
            <VExpansionPanel title="Ver detalles del error">
              <VExpansionPanelText>
                <pre class="error-details">{{ error_details }}</pre>
              </VExpansionPanelText>
            </VExpansionPanel>
          </VExpansionPanels>
        </VAlert>
        <VAlert
          v-if="success"
          type="success"
          class="mt-5"
          variant="tonal"
          closable
        >
          <template #prepend>
            <VIcon icon="ri-checkbox-circle-line" />
          </template>
          <strong>{{ success }}</strong>
        </VAlert>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-5 d-flex justify-space-between">
        <!-- Botón de Cancelar siempre visible -->
        <VBtn
          variant="outlined"
          color="secondary"
          @click="() => { emit('update:isDialogVisible', false); resetForm(); }"
        >
          <VIcon
            icon="ri-close-line"
            start
            class="me-1"
          />
          Cancelar
        </VBtn>

        <div class="d-flex">
          <!-- Botón de Anterior (solo visible en paso 2) -->
          <VBtn
            v-if="selectedUserType === 'administrativos' && currentStep === 2"
            variant="outlined"
            color="secondary"
            class="me-3"
            prepend-icon="ri-arrow-left-line"
            @click="prevStep"
          >
            Anterior
          </VBtn>

          <!-- Botón de Siguiente (solo visible en paso 1) -->
          <VBtn
            v-if="selectedUserType === 'administrativos' && currentStep === 1"
            color="primary"
            append-icon="ri-arrow-right-line"
            @click="nextStep"
          >
            Siguiente
          </VBtn>

          <!-- Botón de Guardar Usuario (solo visible en paso 2) -->
          <VBtn
            v-if="selectedUserType === 'administrativos' && currentStep === 2"
            color="primary"
            :loading="loading"
            prepend-icon="ri-save-line"
            @click="store"
          >
            Guardar Usuario
          </VBtn>
        </div>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.add-staff-dialog {
  .v-card-title {
    font-weight: 600;
  }

  .v-text-field,
  .v-select,
  .v-file-input {
    .v-field__prepend-inner {
      padding-inline-end: 8px;
      opacity: 0.7;
    }
  }

  .border-dashed {
    border-style: dashed !important;
    border-width: 2px !important;
    border-color: rgba(var(--v-theme-on-surface), 0.15) !important;
  }

  .error-details {
    white-space: pre-wrap;
    word-break: break-word;
    max-height: 300px;
    overflow-y: auto;
    background-color: rgba(0, 0, 0, 0.05);
    padding: 8px;
    border-radius: 4px;
    font-family: monospace;
    font-size: 12px;
  }

  // Estilos para el selector de tipo de usuario
  .user-type-selector {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 20px;

    .user-type-option {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 12px 10px;
      border-radius: 8px;
      border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background-color: rgba(var(--v-theme-primary), 0.05);
        transform: translateY(-2px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      }

      &.active {
        background-color: rgba(var(--v-theme-primary), 0.1);
        border-color: rgb(var(--v-theme-primary));
        box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.15);

        .icon-container {
          background-color: rgb(var(--v-theme-primary));
          color: rgb(var(--v-theme-on-primary));
        }

        .option-title {
          color: rgb(var(--v-theme-primary));
          font-weight: 600;
        }
      }

      .icon-container {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background-color: rgba(var(--v-theme-on-surface), 0.05);
        margin-bottom: 8px;
        transition: all 0.2s ease;
      }

      .option-title {
        font-size: 14px;
        font-weight: 500;
        text-align: center;
      }
    }
  }

  // Estilos para el indicador de pasos
  .steps-indicator {
    margin-bottom: 24px;

    .step-progress {
      height: 4px;
      background-color: rgba(var(--v-theme-on-surface), 0.1);
      border-radius: 2px;
      margin-bottom: 16px;

      .step-progress-bar {
        height: 100%;
        background-color: rgb(var(--v-theme-primary));
        border-radius: 2px;
        transition: width 0.3s ease;
      }
    }

    .steps-labels {
      display: flex;
      justify-content: space-between;

      .step {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 50%;
        position: relative;

        &:not(:last-child):after {
          content: '';
          position: absolute;
          top: 16px;
          right: -50%;
          width: 100%;
          height: 1px;
          background-color: rgba(var(--v-theme-on-surface), 0.1);
          z-index: 0;
        }

        .step-number {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: #e0e0e0;
          /* Color sólido en lugar de transparente */
          color: #757575;
          /* Color de texto más oscuro para mejor contraste */
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          margin-bottom: 8px;
          position: relative;
          z-index: 2;
          transition: all 0.3s ease;
        }

        .step-title {
          font-size: 14px;
          color: #757575;
          /* Color sólido para el texto */
          transition: all 0.3s ease;
        }

        &.active {
          .step-number {
            background-color: rgb(var(--v-theme-primary));
            color: rgb(var(--v-theme-on-primary));
          }

          .step-title {
            color: rgb(var(--v-theme-primary));
            font-weight: 600;
          }
        }

        &.completed {

          // Modificado para que el paso completado tenga un color sólido
          .step-number {
            background-color: #e0e0e0;
            /* Color sólido en lugar de transparente */
            color: #757575;
            /* Color de texto más oscuro */
          }

          .step-title {
            color: #757575;
            /* Color sólido para el texto */
            font-weight: 400;
          }
        }
      }
    }
  }
}
</style>
