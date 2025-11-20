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

  formData.append("email", form.value.email)

  if(form.value.password){
    formData.append("password", form.value.password)
  }
  formData.append("role_id", form.value.role_id)
   
  if(FILE_AVATAR.value){
    formData.append("imagen", FILE_AVATAR.value)
  }
  try {
    success.value = null

    const resp = await $api('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/edit/credentials/'+props.userSelected.id, {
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
      }, // Added missing closing brace here
    })
    
    console.log(resp)
    if(resp.message == 403){
      warning.value = resp.message_text
    }else{
      success.value = "El usuario se ha editado correctamente"
      setTimeout(() => {
        // Emit the editUser event after delay
        emit('editUser', resp.user)

        // Close the dialog after delay
        emit('update:isDialogVisible', false)
      }, 500)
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

const loadFile = $event => {
  if($event.target.files[0].type.indexOf("image") < 0){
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
        @click="dialogVisibleUpdate(false)"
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
            <!-- Sección de credenciales -->
            <VCol cols="12">
              <div class="d-flex align-center mb-2 mt-3">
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
            <VCol
              cols="12"
              md="4"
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
              md="4"
            >
              <VTextField
                v-model="form.password"
                label="Contraseña (opcional)"
                placeholder="············"
                :type="isPasswordVisible ? 'text' : 'password'"
                prepend-inner-icon="ri-lock-password-line"
                :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
                density="comfortable"
                variant="outlined"
                hint="Dejar en blanco para mantener la contraseña actual"
                persistent-hint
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
                placeholder="Seleccionar nueva imagen de perfil"
                hint="Formatos permitidos: JPG, PNG, GIF"
                persistent-hint
                @change="loadFile($event)"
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
