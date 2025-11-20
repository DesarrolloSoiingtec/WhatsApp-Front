<!-- File: UserStaffModal.vue -->
<template>
  <!-- Botón para cerrar el diálogo -->
  <DialogCloseBtn
    variant="text"
    size="default"
    @click="emit('update:isDialogVisible', false)"
  />

  <VCardText class="pa-5">
    <!-- Sección de Búsqueda del Paciente -->
    <div class="mb-6">
      <p class="mb-2">
        Digite Documento del paciente
      </p>
      <div class="d-flex align-center gap-2">
        <VSelect
          v-model="formData.documentType"
          :items="type_documents"
          item-title="name"
          item-value="id"
          density="compact"
          style="width: 100px"
          placeholder="Tipo"
          prepend-inner-icon="ri-file-list-line"
        />
        <VTextField
          v-model="formData.documentNumber"
          placeholder="Número de documento"
          density="compact"
          prepend-inner-icon="ri-file-text-line"
        />
        <VBtn
          color="primary"
          @click="searchPatient"
        >
          Buscar
        </VBtn>
      </div>
      <VAlert
        v-if="searchMessage"
        :type="patientExists ? 'success' : 'info'"
        variant="tonal"
        class="mt-3"
        density="compact"
      >
        {{ searchMessage }}
      </VAlert>
    </div>

    <!-- Formulario de Datos Básicos e Información del Servicio -->
    <!-- Se muestra si no se encontró información almacenada o se debe completar información -->
    <div v-if="showForm && !patientExists">
      <!-- Paso 1: Datos Básicos -->
      <div v-if="currentStep === 1">
        <VCard
          flat
          border
          title="Datos Básicos"
          class="mb-5"
        >
          <VCardText>
            <VRow>
              <VCol cols="6">
                <VTextField
                  v-model="formData.firstName"
                  label="Primer Nombre"
                  required
                />
              </VCol>
              <VCol cols="6">
                <VTextField
                  v-model="formData.secondName"
                  label="Segundo Nombre"
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="6">
                <VTextField
                  v-model="formData.firstLastName"
                  label="Primer Apellido"
                  required
                />
              </VCol>
              <VCol cols="6">
                <VTextField
                  v-model="formData.secondLastName"
                  label="Segundo Apellido"
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="6">
                <VTextField
                  v-model="formData.email"
                  label="Correo Electrónico"
                  required
                />
              </VCol>
              <VCol cols="6">
                <VTextField
                  v-model="formData.phone"
                  label="Celular"
                  required
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="6">
                <VTextField
                  v-model="formData.birthDate"
                  label="Fecha Nacimiento"
                  type="date"
                  required
                />
              </VCol>
              <VCol cols="6">
                <VSelect
                  v-model="formData.gender"
                  label="Género"
                  :items="[
                    { title: 'Masculino', value: 'M' },
                    { title: 'Femenino', value: 'F' }
                  ]"
                  item-title="title"
                  item-value="value"
                  required
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="6">
                <VSelect
                  v-model="formData.healthProvider"
                  label="APB"
                  :items="['SURA EPS', 'NUEVA EPS', 'SALUD TOTAL', 'SANITAS']"
                  required
                />
              </VCol>
              <VCol cols="6">
                <VSelect
                  v-model="formData.agreement"
                  label="Convenio"
                  :items="['CONTRIBUTIVO', 'SUBSIDIADO', 'PARTICULAR']"
                  required
                />
              </VCol>
            </VRow>
          </VCardText>
        </VCard>
      </div>

      <!-- Paso 2: Información del Servicio -->
      <div v-if="currentStep === 2">
        <VCard
          flat
          border
          title="Información del Servicio"
          class="mb-5"
        >
          <VCardText>
            <VRow>
              <VCol cols="6">
                <VSelect
                  v-model="formData.specialty"
                  label="Especialidad"
                  :items="['OPTOMETRIA', 'MEDICINA GENERAL', 'ODONTOLOGIA']"
                  required
                />
              </VCol>
              <VCol cols="6">
                <VSelect
                  v-model="formData.service"
                  label="Servicio"
                  :items="['Consulta 1ª Vez', 'Control', 'Procedimiento']"
                  required
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="6">
                <VSelect
                  v-model="formData.doctor"
                  label="Médico"
                  :items="['DR - JUAN LUIS GUERRA', 'DRA - MARIA LOPEZ', 'DR - CARLOS VIVES']"
                  required
                />
              </VCol>
              <VCol cols="6">
                <div class="d-flex gap-2">
                  <VTextField
                    v-model="formData.appointmentDate"
                    label="Fecha Cita"
                    type="date"
                    required
                  />
                  <VTextField
                    v-model="formData.appointmentTime"
                    label="Hora"
                    type="time"
                    required
                  />
                </div>
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="12">
                <VTextarea
                  v-model="formData.observation"
                  label="Observación"
                  rows="4"
                  required
                />
              </VCol>
            </VRow>
            <VRow>
              <VCol cols="12">
                <VSelect
                  v-model="formData.sanctionCourse"
                  label="Curso de Capacitación"
                  :items="['Derechos y deberes', 'Uso adecuado de servicios', 'Prevención']"
                  required
                />
              </VCol>
            </VRow>
          </VCardText>
        </VCard>
      </div>

      <!-- Botones de navegación entre pasos -->
      <div class="d-flex justify-end gap-2 mt-5">
        <VBtn
          v-if="currentStep > 1"
          variant="outlined"
          @click="prevStep"
        >
          Atrás
        </VBtn>
        <VBtn
          v-if="currentStep < totalSteps"
          color="primary"
          @click="nextStep"
        >
          Siguiente
        </VBtn>
        <VBtn
          v-if="currentStep === totalSteps"
          color="primary"
          @click="submitForm"
        >
          Finalizar
        </VBtn>
      </div>
    </div>

    <!-- Sección de Información del Paciente delegada al componente PatientInfo -->
    <div v-if="patientExists">
      <PatientInfo 
        :form-data="formData" 
        :type-documents="type_documents" 
        :available-roles="availableRoles" 
        :activate-penalty="activatePenalty"
      />
    </div>
  </VCardText>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import PatientInfo from '@/components/dialogs/settings/staff/UsersStaffComponents/PatientInfo.vue'

// --- Props y eventos ---
const props = defineProps({
  isDialogVisible: { type: Boolean, required: true },
})

const emit = defineEmits(['update:isDialogVisible', 'addSanctioned', 'userExists', 'createUser'])

// Obtener el usuario desde localStorage
const user = JSON.parse(localStorage.getItem("user") || "{}")
const userId = user.id || null

// --- Estados generales ---
const currentStep = ref(1)
const totalSteps = 2
const type_documents = ref([])
const showForm = ref(false)
const searchMessage = ref('')
const patientExists = ref(false)
const isSubmitting = ref(false)

// Datos del formulario (contiene datos para búsqueda, datos básicos, información del servicio y campos de usuario)
const formData = ref({
  documentType: '',
  documentNumber: '',
  firstName: '',
  secondName: '',
  firstLastName: '',
  secondLastName: '',
  email: '',
  phone: '',
  birthDate: '',
  gender: '',
  healthProvider: '',
  agreement: '',
  specialty: '',
  service: '',
  doctor: '',
  appointmentDate: '',
  appointmentTime: '',
  observation: '',
  sanctionCourse: '',
  password: '',
  confirmPassword: '',
  role: '',
  personId: '',
  createdAt: '',
})

// Array de roles disponibles
const availableRoles = ref([
  { title: 'Administrador', value: 'Administrador' },
  { title: 'Médico', value: 'doctor' },
  { title: 'Enfermero/a', value: 'nurse' },
  { title: 'Recepcionista', value: 'receptionist' },
  { title: 'Paciente', value: 'patient' },
])

// --- Helper: Conversión de tipo de documento ---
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
    return documentType
  }
}

// --- API: Obtener tipos de documentos ---
const fetchDocumentTypes = async () => {
  try {
    const response = await $api('/zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents', { method: 'GET' })
    if (response && Array.isArray(response)) {
      type_documents.value = response
    } else {
      type_documents.value = [
        { id: 11, name: 'Registro Civil' },
        { id: 12, name: 'Tarjeta de Identidad' },
        { id: 13, name: 'Cédula de Ciudadanía' },
        { id: 14, name: 'Cédula de Extranjería' },
        { id: 15, name: 'Pasaporte' },
        { id: 16, name: 'Permiso por Protección Temporal' },
      ]
    }
  } catch (error) {
    console.error('Error fetching document types:', error)
    type_documents.value = [
      { id: 11, name: 'Registro Civil' },
      { id: 12, name: 'Tarjeta de Identidad' },
      { id: 13, name: 'Cédula de Ciudadanía' },
      { id: 14, name: 'Cédula de Extranjería' },
      { id: 15, name: 'Pasaporte' },
      { id: 16, name: 'Permiso por Protección Temporal' },
    ]
  }
}

// --- Funciones para navegación entre pasos ---
const nextStep = () => {
  if (currentStep.value < totalSteps) currentStep.value++
}

const prevStep = () => {
  if (currentStep.value > 1) currentStep.value--
}

// --- Función para resetear el formulario ---
const resetForm = () => {
  formData.value = {
    documentType: '',
    documentNumber: '',
    firstName: '',
    secondName: '',
    firstLastName: '',
    secondLastName: '',
    email: '',
    phone: '',
    birthDate: '',
    gender: '',
    healthProvider: '',
    agreement: '',
    specialty: '',
    service: '',
    doctor: '',
    appointmentDate: '',
    appointmentTime: '',
    observation: '',
    sanctionCourse: '',
    password: '',
    confirmPassword: '',
    role: '',
    personId: '',
    createdAt: '',
  }
  currentStep.value = 1
  searchMessage.value = ''
  patientExists.value = false
  showForm.value = false
}

// --- Función para enviar el formulario (crear usuario) ---
const submitForm = async () => {
  const requiredFields = [
    'firstName',
    'firstLastName',
    'email',
    'phone',
    'birthDate',
    'healthProvider',
    'agreement',
    'specialty',
    'service',
    'doctor',
    'appointmentDate',
    'appointmentTime',
    'sanctionCourse',
  ]

  const missingFields = requiredFields.filter(field => !formData.value[field])
  if (missingFields.length > 0) {
    searchMessage.value = 'Por favor complete todos los campos obligatorios'
    
    return
  }
  try {
    isSubmitting.value = true

    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/create/users', {
      method: 'POST',
      body: {
        document_type_id: formData.value.documentType,
        document_number: formData.value.documentNumber,
        first_name: formData.value.firstName,
        second_name: formData.value.secondName,
        first_lastname: formData.value.firstLastName,
        second_lastname: formData.value.secondLastName,
        email_patient: formData.value.email,
        phone: formData.value.phone,
        birth_date: formData.value.birthDate,
        gender: formData.value.gender,
        health_provider: formData.value.healthProvider,
        agreement: formData.value.agreement,
        specialty: formData.value.specialty,
        service: formData.value.service,
        doctor: formData.value.doctor,
        appointment_date: formData.value.appointmentDate,
        appointment_time: formData.value.appointmentTime,
        observation: formData.value.observation,
        sanction_course: formData.value.sanctionCourse,
      },
    })

    if (response && (response.success || response.message === 'Usuario creado correctamente')) {
      resetForm()
      emit('addSanctioned')
      emit('update:isDialogVisible', false)
    } else {
      searchMessage.value = response?.message || 'Error al crear el usuario. Por favor intente nuevamente.'
    }
  } catch (error) {
    console.error('Error en submitForm:', error)
    searchMessage.value = 'Error al crear el usuario. Por favor intente nuevamente.'
  } finally {
    isSubmitting.value = false
  }
}

// --- Funciones para validar y obtener información del paciente ---
const fetchUserValidation = async personId => {
  try {
    return await $api('/u1V2w3-X4y5Z6-A7b8C9-D0e1F2-G3h4I5/staffs/user/validation', {
      method: 'POST',
      body: { id: personId },
    })
  } catch (error) {
    console.error('Error en fetchUserValidation:', error)
    
    return null
  }
}

const fetchCompletePatientInfo = async personId => {
  try {
    return await $api(`/u1V2w3-X4y5Z6-A7b8C9-D0e1F2-G3h4I5/get/info/patient?id=${personId}`, {
      method: 'GET',
    })
  } catch (error) {
    console.error('Error en fetchCompletePatientInfo:', error)
    
    return null
  }
}

// --- Función para buscar paciente ---
const searchPatient = async () => {
  if (!formData.value.documentType || !formData.value.documentNumber) {
    searchMessage.value = 'Por favor ingrese tipo y número de documento'
    
    return
  }
  searchMessage.value = 'Buscando paciente...'
  patientExists.value = false
  showForm.value = false
  try {
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/trained', {
      method: 'POST',
      body: {
        document_type_id: formData.value.documentType,
        document_number: formData.value.documentNumber,
      },
    })

    if (response && response.message === 'El usuario ya existe.' && response.person) {
      const validationResponse = await fetchUserValidation(response.person.id)
      if (validationResponse && validationResponse.message === 200) {
        patientExists.value = false
        showForm.value = false
        searchMessage.value = 'Este usuario ya se encuentra registrado'
        emit('userExists', false)
        
        return
      }
      const completeInfo = await fetchCompletePatientInfo(response.person.id)
      if (completeInfo && completeInfo.success) {
        formData.value = {
          ...formData.value,
          firstName: completeInfo.person.name || response.person.name || '',
          secondName: completeInfo.person.second_name || response.person.second_name || '',
          firstLastName: completeInfo.person.lastname || response.person.lastname || '',
          secondLastName: completeInfo.person.second_lastname || response.person.second_lastname || '',
          email: completeInfo.person.email_patient || '',
          phone: completeInfo.person.phone || response.person.phone || '',
          birthDate: completeInfo.person.birthday || response.person.birthday || '',
          gender: completeInfo.person.gender || response.person.gender || '',
          healthProvider: completeInfo.person.health_provider || '',
          agreement: completeInfo.person.agreement || '',
          personId: response.person.id,
          createdAt: completeInfo.person.created_at || response.person.created_at || '',
        }
      } else {
        formData.value = {
          ...formData.value,
          firstName: response.person.name || '',
          secondName: response.person.second_name || '',
          firstLastName: response.person.lastname || '',
          secondLastName: response.person.second_lastname || '',
          email: response.person.email_patient || '',
          phone: response.person.phone || '',
          birthDate: response.person.birthday || '',
          gender: response.person.gender || '',
          healthProvider: '',
          agreement: '',
          personId: response.person.id,
          createdAt: response.person.created_at || '',
        }
      }
      patientExists.value = true
      showForm.value = true
      searchMessage.value = 'Usuario encontrado. Complete la información para crear el usuario.'
      emit('userExists', true)
    } else if (response && response.success) {
      patientExists.value = true
      showForm.value = true
      searchMessage.value = 'Paciente encontrado. Complete la información para crear el usuario.'
      formData.value = {
        ...formData.value,
        firstName: response.data.first_name || '',
        secondName: response.data.second_name || '',
        firstLastName: response.data.first_lastname || '',
        secondLastName: response.data.second_lastname || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        birthDate: response.data.birth_date || '',
        gender: response.data.gender || '',
        healthProvider: response.data.health_provider || '',
        agreement: response.data.agreement || '',
      }
      emit('userExists', true)
    } else {
      patientExists.value = false
      showForm.value = true
      searchMessage.value = 'Paciente no encontrado. Por favor complete los datos.'
      emit('userExists', false)

      const docType = formData.value.documentType
      const docNumber = formData.value.documentNumber

      formData.value = {
        documentType: docType,
        documentNumber: docNumber,
        firstName: '',
        secondName: '',
        firstLastName: '',
        secondLastName: '',
        email: '',
        phone: '',
        birthDate: '',
        gender: '',
        healthProvider: '',
        agreement: '',
        specialty: '',
        service: '',
        doctor: '',
        appointmentDate: '',
        appointmentTime: '',
        observation: '',
        sanctionCourse: '',
        password: '',
        confirmPassword: '',
        role: '',
        personId: '',
        createdAt: '',
      }
    }
  } catch (error) {
    console.error('Error during patient search:', error)
    patientExists.value = false
    showForm.value = true
    searchMessage.value = 'Error al buscar el paciente. Por favor intente nuevamente.'
  }
}

// --- Función para activar la penalización (crear usuario) desde PatientInfo ---
const activatePenalty = async () => {
  if (!formData.value.password) {
    searchMessage.value = 'Por favor ingrese una contraseña'
    
    return
  }
  if (!formData.value.role) {
    searchMessage.value = 'Por favor seleccione un rol para el usuario'
    
    return
  }
  try {
    let userData = {}
    try {
      const userInfoResponse = await $api(`/u1V2w3-X4y5Z6-A7b8C9-D0e1F2-G3h4I5/get/info/patient?id=${formData.value.personId}`, {
        method: 'GET',
      })

      if (userInfoResponse && userInfoResponse.message === 200 && userInfoResponse.person) {
        userData = userInfoResponse.person
        formData.value.createdAt = userData.created_at || ''
      }
    } catch (error) {
      console.error('Error al obtener datos actualizados del usuario:', error)
    }

    const response = await $api('/u1V2w3-X4y5Z6-A7b8C9-D0e1F2-G3h4I5/staffs/create/patient', {
      method: 'POST',
      body: {
        person_id: formData.value.personId,
        document_type_id: userData.legal_document_type_id || formData.value.documentType,
        document_number: userData.document_number || formData.value.documentNumber,
        first_name: userData.name || formData.value.firstName,
        second_name: userData.second_name || formData.value.secondName,
        first_lastname: userData.lastname || formData.value.firstLastName,
        second_lastname: userData.second_lastname || formData.value.secondLastName,
        email: userData.email_patient || formData.value.email,
        email_patient: userData.email_patient || formData.value.email,
        phone: userData.phone || formData.value.phone,
        prefix_phone: userData.prefix_phone || null,
        birth_date: userData.birthday || formData.value.birthDate,
        birthday: userData.birthday || formData.value.birthDate,
        gender: userData.gender || formData.value.gender,
        address: userData.address || formData.value.address || null,
        country_origin: userData.country_origin || formData.value.countryOrigin || null,
        country_residence: userData.country_residence || formData.value.countryResidence || null,
        department: userData.department || formData.value.department || null,
        municipality: userData.municipality || formData.value.municipality || null,
        zone: userData.zone || formData.value.zone || null,
        health_provider: userData.health_provider || formData.value.healthProvider || null,
        agreement: userData.agreement || formData.value.agreement || null,
        created_at: userData.created_at || null,
        updated_at: userData.updated_at || null,
        password: formData.value.password,
        role: formData.value.role,
      },
    })

    if (response && response.success) {
      searchMessage.value = 'Usuario creado correctamente'
      setTimeout(() => {
        emit('update:isDialogVisible', false)
        emit('createUser', response.data)
      }, 2000)
    } else {
      searchMessage.value = response?.message || 'Error al crear el usuario'
    }
  } catch (error) {
    console.error('Error creating user:', error)
    searchMessage.value = 'Error al crear el usuario'
  }
}

// --- Función para desactivar la penalización ---
const deactivatePenalty = async () => {
  try {
    const response = await $api('/c1D2e3-F4g5H6-I7j8K9-L0m1N2-O3p4Q5/siau/trained/deactivate', {
      method: 'POST',
      body: {
        person_id: formData.value.personId,
        observation: formData.value.observation || 'Desactivación de penalización',
      },
    })

    if (response && response.success) {
      searchMessage.value = 'Penalización desactivada correctamente'
      setTimeout(() => {
        emit('update:isDialogVisible', false)
        emit('addSanctioned')
      }, 2000)
    } else {
      searchMessage.value = 'Error al desactivar la penalización'
    }
  } catch (error) {
    console.error('Error deactivating penalty:', error)
    searchMessage.value = 'Error al desactivar la penalización'
  }
}

// --- Al montar el componente, se cargan los tipos de documentos ---
onMounted(() => {
  fetchDocumentTypes()
})
</script>

<style lang="scss">
.refer-link-input {
  .v-field--appended {
    padding-inline-end: 0;
  }
  .v-field__append-inner {
    padding-block-start: 0.125rem;
  }
}

.no-bullets {
  list-style: none;
  margin: 0;
  padding: 0;
}
</style>
