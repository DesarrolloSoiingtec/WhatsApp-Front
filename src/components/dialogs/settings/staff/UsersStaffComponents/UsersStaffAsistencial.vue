<!-- File: UsersStaffAsistencial.vue -->
<template>
  <VForm @submit.prevent="store">
    <!-- Indicador de pasos -->
    <div class="steps-indicator mb-6">
      <div class="step-progress">
        <div
          class="step-progress-bar"
          :style="{ width: `${(currentStep / totalSteps) * 100}%` }"
        />
      </div>
      <div class="steps-labels">
        <div
          class="step"
          :class="{ active: currentStep >= 1, completed: currentStep > 1 }"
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
          :class="{ active: currentStep >= 2, completed: currentStep > 2 }"
        >
          <div class="step-number">
            2
          </div>
          <div class="step-title">
            Credenciales
          </div>
        </div>
        <div
          class="step"
          :class="{ active: currentStep >= 3 }"
        >
          <div class="step-number">
            3
          </div>
          <div class="step-title">
            Información médica
          </div>
        </div>
      </div>
    </div>

    <!-- Paso 1: Información Personal -->
    <div v-if="currentStep === 1">
      <!-- Sección: Datos Personales -->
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

      <VRow>
        <!-- Campos para nombre y apellidos -->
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
            :rules="[v => !!v || 'El nombre es obligatorio']"
            class="mb-4"
          >
            <template #label>
              Nombre <span class="text-error">*</span>
            </template>
          </VTextField>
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
            class="mb-4" 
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
            :rules="[v => !!v || 'El apellido es obligatorio']"
            class="mb-4"
          >
            <template #label>
              Apellido <span class="text-error">*</span>
            </template>
          </VTextField>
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
            class="mb-4" 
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
            :rules="[v => !!v || 'El teléfono es obligatorio']"
            class="mb-4"
          >
            <template #label>
              Teléfono <span class="text-error">*</span>
            </template>
          </VTextField>
        </VCol>
        <VCol
          cols="12"
          md="4"
        >
          <VSelect 
            v-model="form.type_document" 
            :items="type_documents" 
            placeholder="Seleccionar tipo" 
            prepend-inner-icon="ri-file-list-line" 
            density="comfortable"
            variant="outlined" 
            eager 
            item-title="name" 
            item-value="code" 
            :rules="[v => !!v || 'El tipo de documento es obligatorio']"
            class="mb-4"
          >
            <template #label>
              Tipo de documento <span class="text-error">*</span>
            </template>
          </VSelect>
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
            :rules="[v => !!v || 'El número de documento es obligatorio']"
            class="mb-4"
          >
            <template #label>
              N° de documento <span class="text-error">*</span>
            </template>
          </VTextField>
        </VCol>
      </VRow>

      <!-- Sección: Información Adicional -->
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

      <VRow>
        <!-- Datos adicionales -->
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
            class="mb-4"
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
            hide-details="auto"
            class="mb-4"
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
            hide-details="auto"
            class="mb-4"
          />
        </VCol>
      </VRow>
    </div>

    <!-- Paso 2: Credenciales e Imagen de Perfil -->
    <div v-if="currentStep === 2">
      <!-- Sección: Credenciales de Acceso -->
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

      <VRow>
        <VCol
          cols="12"
          md="6"
        >
          <VTextField 
            v-model="form.email" 
            type="email" 
            placeholder="usuario@email.com"
            prepend-inner-icon="ri-mail-line" 
            density="comfortable" 
            variant="outlined" 
            hide-details="auto"
            class="mb-4"
          >
            <template #label>
              Email <span class="text-error">*</span>
            </template>
          </VTextField>
        </VCol>
        <VCol
          cols="12"
          md="6"
        >
          <VTextField 
            v-model="form.password" 
            placeholder="············"
            :type="isPasswordVisible ? 'text' : 'password'" 
            prepend-inner-icon="ri-lock-password-line"
            :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
            density="comfortable" 
            variant="outlined" 
            hide-details="auto" 
            class="mb-4"
            @click:append-inner="togglePassword"
          >
            <template #label>
              Contraseña <span class="text-error">*</span>
            </template>
          </VTextField>
        </VCol>
      </VRow>

      <!-- Sección: Imagen de Perfil -->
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

      <VRow>
        <!-- Imagen de perfil -->
        <VCol
          cols="12"
          md="6"
        >
          <VFileInput
            label="Seleccionar imagen"
            prepend-inner-icon="ri-upload-2-line"
            accept="image/*"
            density="comfortable"
            variant="outlined"
            placeholder="Seleccionar imagen de perfil"
            hint="Formatos permitidos: JPG, PNG, GIF"
            persistent-hint
            @change="loadFile"
            hide-details="auto"
            class="mb-4"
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
              class="mb-2 border elevation-1"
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
            style="min-height: 150px; width: 100%;"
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
    </div>

    <!-- Paso 3: Información médica -->
    <div v-if="currentStep === 3">
      <!-- Sección: Información Médica -->
      <VCol cols="12">
        <div class="d-flex align-center mb-2">
          <VIcon
            icon="ri-heart-pulse-line"
            class="me-2"
            color="primary"
          />
          <h6 class="text-h6 mb-0">
            Información Médica
          </h6>
        </div>
        <VDivider class="mb-3" />
      </VCol>

      <VRow>
        <!-- Campo para registro médico -->
        <VCol
          cols="12"
          md="6"
        >
          <VTextField
            v-model="form.medical_registration"
            label="Registro Único"
            placeholder="Ej: RM-12345"
            prepend-inner-icon="ri-file-list-3-line"
            density="comfortable"
            variant="outlined"
            hide-details="auto"
            class="mb-4"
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
                Documento médico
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
                Subir documento médico
              </VCardTitle>
              <VCardText>
                <VFileInput
                  v-model="medicalImage"
                  label="Seleccionar imagen"
                  placeholder="Haga clic para seleccionar"
                  prepend-icon="ri-upload-2-line"
                  accept="image/*"
                  density="comfortable"
                  variant="outlined"
                  chips
                  show-size
                  hint="Formatos permitidos: JPG, PNG, PDF"
                  persistent-hint
                  hide-details="auto"
                  class="mb-4"
                  @change="handleMedicalImage"
                />

                <!-- Vista previa de imagen -->
                <div
                  v-if="medicalImagePreview"
                  class="d-flex justify-center mt-4"
                >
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

        <VCol
          cols="12"
          md="6"
        >
          <VSelect
            v-model="form.medical_specialty"
            label="Especialidad Médica"
            placeholder="Seleccionar especialidad"
            prepend-inner-icon="ri-stethoscope-line"
            :items="medicalSpecialties"
            item-title="name"
            item-value="id"
            density="comfortable"
            variant="outlined"
            hide-details="auto"
            class="mb-4"
            multiple
            chips
            closable-chips
            return-object
          />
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
    </div>
    <!-- Botones de navegación -->
    <div class="d-flex justify-end gap-3 mt-6">
      <VBtn
        v-if="currentStep > 1"
        variant="outlined"
        color="secondary"
        class="px-5"
        @click="prevStep"
      >
        <VIcon
          icon="ri-arrow-left-line"
          class="me-1"
        />
        Anterior
      </VBtn>
      <VBtn
        v-if="currentStep < totalSteps"
        color="primary"
        append-icon="ri-arrow-right-line"
        class="px-5"
        @click="nextStep"
      >
        Siguiente
      </VBtn>
      <VBtn
        v-if="currentStep === totalSteps"
        color="primary"
        :loading="loading"
        prepend-icon="ri-save-line"
        class="px-5"
        @click="store"
      >
        Guardar Usuario
      </VBtn>
    </div>
  </VForm>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const emit = defineEmits(['update:isDialogVisible', 'addUser', 'success'])

// Variables reactivas
const currentStep = ref(1)
const totalSteps = ref(3)
const loading = ref(false)

const medicalImage = ref(null)
const medicalImagePreview = ref(null)
const medicalImageFile = ref(null)
const medicalSpecialties = ref([])

// Configuración para la alerta
const alert = ref({
  show: false,
  text: '',
  color: 'success',
  icon: 'ri-checkbox-circle-line',
})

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
  medical_registration: '',
  medical_specialty: [],
})

const type_documents = ref([])

const genderOptions = [
  { title: 'Masculino', value: 'M' },
  { title: 'Femenino', value: 'F' },
]

const roles = ref([])

const isPasswordVisible = ref(false)
const togglePassword = () => { isPasswordVisible.value = !isPasswordVisible.value }

const IMAGEN_PREVIZUALIZA = ref(null)
const FILE_AVATAR = ref(null)

// Nuevas variables para imágenes médicas
const medicalImages = ref([])
const medicalImagesPreviews = ref([])
const medicalImagesFiles = ref([])
const menuMedicalImages = ref(false)

const initRoles = async () => {
  try {
    const response = await $api('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/list', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener roles:', response)
      },
    })
    
    console.log('Respuesta de roles:', response)
    
    if (response && Array.isArray(response)) {
      roles.value = response
    } else if (response?.roles && Array.isArray(response.roles)) {
      roles.value = response.roles
    } else if (response?.data && Array.isArray(response.data)) {
      roles.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para roles:', response)
      roles.value = [
        { id: 1, name: 'Administrador' },
        { id: 2, name: 'Médico' },
        { id: 3, name: 'Enfermero/a' },
        { id: 4, name: 'Recepcionista' },
      ]
    }
  } catch (error) {
    console.error('Error al obtener roles:', error)
    roles.value = [
      { id: 1, name: 'Administrador' },
      { id: 2, name: 'Médico' },
      { id: 3, name: 'Enfermero/a' },
      { id: 4, name: 'Recepcionista' },
    ]
  }
}

const initDocumentTypes = async () => {
  try {
    const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener tipos de documentos:', response)
      },
    })
    
    console.log('Respuesta de tipos de documentos:', response)
    
    if (response && Array.isArray(response)) {
      // Convertir los nombres a mayúsculas
      type_documents.value = response.map(doc => ({
        ...doc,
        name: doc.name.toUpperCase(),
      }))
    } else if (response?.documents && Array.isArray(response.documents)) {
      type_documents.value = response.documents.map(doc => ({
        ...doc,
        name: doc.name.toUpperCase(),
      }))
    } else if (response?.data && Array.isArray(response.data)) {
      type_documents.value = response.data.map(doc => ({
        ...doc,
        name: doc.name.toUpperCase(),
      }))
    } else {
      console.warn('Formato de respuesta inesperado para tipos de documentos:', response)
      type_documents.value = [
        { code: 'DNI', name: 'DNI' },
        { code: 'PASSPORT', name: 'PASAPORTE' },
        { code: 'RESIDENCE', name: 'CARNET DE EXTRANJERÍA' },
        { code: 'OTHER', name: 'OTRO' },
      ]
    }
  } catch (error) {
    console.error('Error al obtener tipos de documentos:', error)
    type_documents.value = [
      { code: 'DNI', name: 'DNI' },
      { code: 'PASSPORT', name: 'PASAPORTE' },
      { code: 'RESIDENCE', name: 'CARNET DE EXTRANJERÍA' },
      { code: 'OTHER', name: 'OTRO' },
    ]
  }
}

try {
  const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/specialties', {
    method: 'GET',
    onResponseError({ response }) {
      console.error('Error al obtener especialidades:', response)
    },
  })
    
  console.log('Respuesta de especialidades:', response)
    
  if (response && Array.isArray(response)) {
    // La respuesta es directamente un array de especialidades
    medicalSpecialties.value = response
  } else if (response && response.specialties && Array.isArray(response.specialties)) {
    // La respuesta tiene las especialidades en la propiedad specialties
    medicalSpecialties.value = response.specialties
  } else if (response && response.data && Array.isArray(response.data)) {
    // La respuesta tiene las especialidades en la propiedad data
    medicalSpecialties.value = response.data
  } else {
    console.warn('Formato de respuesta inesperado para especialidades:', response)

    // Valores predeterminados en caso de error
    medicalSpecialties.value = [
      { id: 1, name: 'Medicina General' },
      { id: 2, name: 'Pediatría' },
      { id: 3, name: 'Ginecología' },
      { id: 4, name: 'Cardiología' },
    ]
  }
} catch (error) {
  console.error('Error al obtener especialidades:', error)

  // Valores predeterminados en caso de error
  medicalSpecialties.value = [
    { id: 1, name: 'Medicina General' },
    { id: 2, name: 'Pediatría' },
    { id: 3, name: 'Ginecología' },
    { id: 4, name: 'Cardiología' },
  ]
}

const initSpecialties = async () => {
  try {
    const response = await $api('/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/specialties', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener especialidades:', response)
      },
    })
    
    console.log('Respuesta de especialidades:', response)
    
    if (response && Array.isArray(response)) {
      medicalSpecialties.value = response
    } else if (response?.specialties && Array.isArray(response.specialties)) {
      medicalSpecialties.value = response.specialties
    } else if (response?.data && Array.isArray(response.data)) {
      medicalSpecialties.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para especialidades:', response)
      medicalSpecialties.value = [
        { id: 1, name: 'Medicina General' },
        { id: 2, name: 'Pediatría' },
        { id: 3, name: 'Ginecología' },
        { id: 4, name: 'Cardiología' },
      ]
    }
  } catch (error) {
    console.error('Error al obtener especialidades:', error)
    medicalSpecialties.value = [
      { id: 1, name: 'Medicina General' },
      { id: 2, name: 'Pediatría' },
      { id: 3, name: 'Ginecología' },
      { id: 4, name: 'Cardiología' },
    ]
  }
}

const loadFile = event => {
  const file = event.target.files[0]
  if (!file?.type.startsWith("image")) {
    FILE_AVATAR.value = null
    IMAGEN_PREVIZUALIZA.value = null
    alert.value.text = "Solo se permiten archivos de tipo imagen"
    alert.value.show = true
    
    return
  }
  FILE_AVATAR.value = file

  const reader = new FileReader()

  reader.onloadend = () => { IMAGEN_PREVIZUALIZA.value = reader.result }
  reader.readAsDataURL(file)
}

// Función para manejar la carga de imagen médica
const handleMedicalImage = event => {
  const file = event.target.files[0]
  if (!file) {
    medicalImageFile.value = null
    medicalImagePreview.value = null
    
    return
  }

  if (!file.type.startsWith("image/")) {
    medicalImage.value = null
    medicalImageFile.value = null
    medicalImagePreview.value = null
    alert.value.text = "Solo se permiten archivos de tipo imagen"
    alert.value.show = true
    
    return
  }

  medicalImageFile.value = file

  const reader = new FileReader()

  reader.onloadend = () => {
    medicalImagePreview.value = reader.result
  }
  reader.readAsDataURL(file)
}

// Función para eliminar la imagen médica
// Validación
const validateFirstStep = () => {
  const required = [
    { field: 'name', msg: 'Se debe llenar el nombre del usuario' },
    { field: 'lastname', msg: 'Se debe llenar el apellido del usuario' },
    { field: 'phone', msg: 'Se debe llenar el teléfono del usuario' },
    { field: 'type_document', msg: 'Se debe seleccionar el tipo de documento' },
    { field: 'document_number', msg: 'Se debe llenar el número de documento' },
    { field: 'birthday', msg: 'Se debe seleccionar la fecha de nacimiento' },
    { field: 'gender', msg: 'Se debe seleccionar el género del usuario' },
    { field: 'role_id', msg: 'Se debe seleccionar un rol para el usuario' },
  ]
  
  for (const { field, msg } of required) {
    if (!form.value[field]) {
      alert.value.text = msg
      alert.value.show = true
      
      return false
    }
  }
  
  return true
}

// Validación del segundo paso
const validateSecondStep = () => {
  const required = [
    { field: 'email', msg: 'Se debe llenar el correo electrónico' },
    { field: 'password', msg: 'Se debe establecer una contraseña' },
  ]
  
  for (const { field, msg } of required) {
    if (!form.value[field]) {
      alert.value.text = msg
      alert.value.show = true
      
      return false
    }
  }
  
  return true
}

// Modificar la función nextStep para validar cada paso
const nextStep = () => {
  if (currentStep.value === 1 && !validateFirstStep()) return
  if (currentStep.value === 2 && !validateSecondStep()) return
  if (currentStep.value < totalSteps.value) currentStep.value++
}

// Función para retroceder al paso anterior
const prevStep = () => {
  if (currentStep.value > 1) currentStep.value--
}

// Función para mostrar alertas
const showAlert = (message, type = 'success') => {
  alert.value.text = message
  alert.value.show = true
  
  if (type === 'success') {
    alert.value.color = 'success'
    alert.value.icon = 'ri-checkbox-circle-line'
  } else if (type === 'error') {
    alert.value.color = 'error'
    alert.value.icon = 'ri-error-warning-line'
  } else if (type === 'info') {
    alert.value.color = 'info'
    alert.value.icon = 'ri-information-line'
  }
}

// Función para resetear el formulario
const resetForm = () => {
  form.value = {
    name: '',
    lastname: '',
    second_name: '',
    second_lastname: '',
    email: '',
    phone: '',
    type_document: '',
    document_number: '',
    birthday: '',
    gender: '',
    role_id: '',
    password: '',
    medical_registration: '',
    medical_specialty: [],
  }
  
  // Resetear imágenes
  medicalImageFile.value = null
  medicalImagePreview.value = null
  medicalImage.value = null
  menuMedicalImages.value = false
  IMAGEN_PREVIZUALIZA.value = null
  FILE_AVATAR.value = null
  
  // Resetear paso actual
  currentStep.value = 1
}

// Modificar la función store para validar el último paso y usar alertas personalizadas
const store = async () => {
  try {
    loading.value = true
    
    // Crear un nuevo objeto FormData
    const formData = new FormData()
    
    // Agregar todos los campos del formulario
    for (const key in form.value) {
      if (key === 'medical_specialty' && form.value[key]?.length) {
        // Extraer solo los IDs de las especialidades seleccionadas
        const specialtyIds = form.value[key].map(specialty => specialty.id)

        specialtyIds.forEach((id, index) => {
          formData.append(`medical_specialty[${index}]`, id)
        })
      } else if (key === 'type_document') {
        // Enviar el ID del documento seleccionado
        const selectedDocument = type_documents.value.find(doc => doc.code === form.value[key])

        formData.append(key, selectedDocument ? selectedDocument.id.toString() : '')
      } else if (form.value[key] !== null && form.value[key] !== undefined) {
        formData.append(key, form.value[key])
      }
    }
    
    // Agregar la imagen de perfil si existe
    if (FILE_AVATAR.value) {
      formData.append('imagen', FILE_AVATAR.value)
    }
    
    // Agregar la imagen médica si existe
    if (medicalImageFile.value) {
      formData.append('signature', medicalImageFile.value)
    }
    
    // Enviar los datos al backend
    const response = await $api('/u1V2w3-X4y5Z6-A7b8C9-D0e1F2-G3h4I5/staffs/create/assistant', {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        showAlert('Error al guardar el usuario: ' + (response?.message || 'Error desconocido'), 'error')
      },
    })
    
    // Mostrar mensaje de éxito
    showAlert('Usuario guardado correctamente', 'success')
    
    // Limpiar el formulario y resetear estados
    resetForm()

    // Emitir eventos para cerrar el modal y actualizar la lista
    setTimeout(() => {
      emit('success') // Este evento lo usaremos para actualizar la tabla
      emit('update:isDialogVisible', false)
    }, 1500)
    
  } catch (error) {
    console.error('Error al guardar usuario:', error)
    showAlert('Error al guardar el usuario', 'error')
  } finally {
    loading.value = false
  }
}


// Inicialización de datos (simulación, pero preparado para paralelizar si es necesario)
const initData = () => {
  type_documents.value = [
    { name: 'DNI', code: 'DNI' },
    { name: 'PASAPORTE', code: 'PASAPORTE' },
    { name: 'CARNET DE EXTRANJERIA', code: 'CARNET DE EXTRANJERIA' },
  ]
  if (!roles.value.length) {
    roles.value = [
      { id: 1, name: 'Enfermero/a' },
      { id: 2, name: 'Técnico' },
      { id: 3, name: 'Auxiliar' },
    ]
  }
}

onMounted(() => {
  // Si en el futuro necesitas cargar datos de la API, usa Promise.all aquí
  initSpecialties()
  initData()
  initDocumentTypes()
  initRoles()
})
</script>

<style scoped lang="scss">
/* Se pueden reutilizar estilos similares a los del componente de "administrativos" */

/* Indicador de pasos */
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
        color: #757575;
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
        .step-number {
          background-color: #e0e0e0;
          color: #757575;
        }

        .step-title {
          color: #757575;
          font-weight: 400;
        }
      }
    }
  }
}
</style>