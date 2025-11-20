<script setup>
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
  roles: {
    type: Object,
    required: true,
  },
  userSelected: {
    type: Object,
    required: true,
  },
})


const emit = defineEmits(['update:isDialogVisible', 'editUser'])


definePage({
  meta: {
    permisssion: 'edit_user',
  },
})


const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val)
}

const form = ref({
  name: null,
  lastname: null,
  email: null,
  phone: null,
  type_document: 'Seleccionar',
  document_number: null,
  birthday: null,
  gender: null,
  role_id: null,
  password: null,
})

const type_documents = ref([]) // Changed to ref for reactivity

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

// Helper function to convert document type to appropriate code
const getDocumentCode = documentType => {
  switch(documentType) {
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

const update = async() => {
  warning.value = null
  error_exists.value = null
  error_details.value = null
  loading.value = true
  
  if(!form.value.name){
    warning.value = "Se debe llenar el nombre del usuario"
    
    return
  }
  if(!form.value.lastname){
    warning.value = "Se debe llenar el apellido del usuario"
    
    return
  }
  if(!form.value.email){
    warning.value = "Se debe llenar el email del usuario"
    
    return
  }
  if(!form.value.phone){
    warning.value = "Se debe llenar el telefono del usuario"
    
    return
  }
  if(!form.value.gender){
    warning.value = "Se debe llenar el genero del usuario"
    
    return
  }
  if(!form.value.role_id){
    warning.value = "Se debe seleccionar un rol para el usuario"
    
    return
  }

  let formData = new FormData()

  formData.append("name", form.value.name)
  formData.append("lastname", form.value.lastname)
  if(form.value.type_document){
    // Convert document type to appropriate code
    const documentCode = getDocumentCode(form.value.type_document)

    formData.append("type_document", documentCode)
  }
  if(form.value.document_number){
    formData.append("document_number", form.value.document_number)
  }
  formData.append("phone", form.value.phone)
  formData.append("gender", form.value.gender)

  if(form.value.birthday){
    formData.append("birthday", form.value.birthday)
  }
  try {
    success.value = null

    const resp = await $api('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/edit/info/'+props.userSelected.id, {
      method: 'POST',
      body: formData,
      onResponseError({ response }){
        console.log(response)
        error_exists.value = "Error en el servidor al procesar la solicitud"
          
        // Extract detailed error information
        if (response && response._data) {
          if (typeof response._data === 'object') {
            error_details.value = JSON.stringify(response._data, null, 2)
          } else if (typeof response._data === 'string') {
            // Try to extract error message from HTML response
            const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/)
            if (errorMatch && errorMatch[1]) {
              error_details.value = errorMatch[1].trim()
            } else {
              // Store a portion of the raw HTML for inspection
              error_details.value = response._data.substring(0, 500) + '...'
            }
          }
        }
      },
    })
    
    console.log(resp)
    if(resp.message == 403){
      warning.value = resp.message_text
    }else{
      success.value = "El usuario se ha editado correctamente"
      setTimeout(() => {
        warning.value = null
        error_exists.value = null
        emit('editUser', resp.user)
        emit('update:isDialogVisible', false)
      }, 1500)
    }
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al procesar la solicitud"
    
    // Extract detailed error information from the caught error
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  } finally {
    loading.value = false
  }
}

// traer información de los tipos de documentos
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

onMounted(() => {
  fetchDocumentTypes() // Call the new function to fetch document types
  roles.value = props.roles
  form.value.name = props.userSelected.name
  form.value.lastname = props.userSelected.lastname
  form.value.email = props.userSelected.email
  form.value.phone = props.userSelected.phone
  form.value.type_document = props.userSelected.type_document
  form.value.document_number = props.userSelected.document_number
  form.value.birthday = props.userSelected.birthday
  form.value.gender = props.userSelected.gender
  form.value.role_id = parseInt(props.userSelected.role_id)
  IMAGEN_PREVIZUALIZA.value = props.userSelected.avatar
})
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="850"
    @update:model-value="dialogVisibleUpdate"
  >
    <VCard class="edit-staff-dialog">
      <!-- 👉 dialog close btn -->
      <DialogCloseBtn
        variant="text"
        size="default"
        @click="emit('update:isDialogVisible', false)"
      />

      <VCardItem class="pb-0">
        <VCardTitle class="text-h4 text-center mb-2">
          <VIcon
            icon="ri-user-settings-line"
            size="large"
            class="me-2"
          />
          Editar Usuario: {{ props.userSelected.name }}
        </VCardTitle>
      </VCardItem>

      <VDivider class="my-3" />

      <VCardText>
        <VForm @submit.prevent="update">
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
              <AppDateTimePicker
                v-model="form.birthday"
                label="Fecha de Nacimiento"
                placeholder="Seleccionar fecha"
                prepend-inner-icon="ri-calendar-line"
                density="comfortable"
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
          </VRow>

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
        </VForm>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-5 d-flex justify-end">
        <VBtn 
          variant="outlined" 
          color="secondary" 
          class="me-3"
          @click="emit('update:isDialogVisible', false)"
        >
          <VIcon
            icon="ri-close-line"
            start
            class="me-1"
          />
          Cancelar
        </VBtn>
        <VBtn 
          color="primary" 
          :loading="loading"
          @click="update"
        >
          <VIcon
            icon="ri-save-line"
            start
            class="me-1"
          />
          Guardar Cambios
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.edit-staff-dialog {
  .v-card-title {
    font-weight: 600;
  }
  
  .v-text-field, .v-select, .v-file-input {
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
}
</style>
