<template>
  <div>
    <VCard title="Administrar usuarios">
      <VCardText class="d-flex flex-wrap gap-4">
        <div class="d-flex align-center">
          <!-- 👉 Search  -->
          <VTextField
            v-model="searchQuery"
            placeholder="Buscar por documento, nombre, correo o teléfono"
            style="inline-size: 300px;"
            density="compact"
            class="me-3"
            clearable
          />
          <!-- 👉 Role Filter -->
          <VSelect
            v-model="selectedRole"
            :items="[{ id: 'all', name: 'Todos' }, ...roles]"
            item-title="name"
            item-value="id"
            placeholder="Filtrar por rol"
            style="inline-size: 200px;"
            density="compact"
            @update:model-value="list"
          />
        </div>
  
        <VSpacer />
  
        <div class="d-flex gap-x-4 align-center">
          <VBtn
            v-if="canCreateUser"
            color="primary"
            prepend-icon="ri-add-line"
            @click="isAddStaffDialogVisible = !isAddStaffDialogVisible"
          >
            Añadir
          </VBtn>
        </div>
      </VCardText>

      <!-- 👉 Total Records Row -->
      <VCardText class="pt-0">
        <div class="d-flex align-center">
          <VChip
            color="primary"
            size="small"
            label
          >
            Total de registros: {{ filteredTotal }}
          </VChip>
        </div>
      </VCardText>

      <!-- Add error message display with improved guidance -->
      <VAlert
        v-if="errorMessage"
        type="error"
        class="mb-4 mx-4"
      >
        <p class="mb-2">
          <strong>{{ errorMessage }}</strong>
        </p>
        <p
          v-if="errorMessage.includes('Error de configuración')"
          class="mb-2"
        >
          Este es un problema técnico que requiere atención del equipo de desarrollo. 
          Por favor, informe este problema al administrador del sistema.
        </p>
        <VExpansionPanels
          v-if="errorDetails"
          variant="accordion"
        >
          <VExpansionPanel title="Ver detalles del error">
            <VExpansionPanelText>
              <pre class="error-details">{{ errorDetails }}</pre>
            </VExpansionPanelText>
          </VExpansionPanel>
        </VExpansionPanels>
        <template #append>
          <div class="d-flex gap-2">
            <VBtn
              size="small"
              variant="text"
              @click="list"
            >
              Reintentar
            </VBtn>
            <VBtn 
              v-if="errorMessage.includes('Error de configuración')"
              size="small" 
              color="info" 
              variant="text" 
              @click="copyErrorDetails"
            >
              Copiar detalles
            </VBtn>
          </div>
        </template>
      </VAlert>
          
      <!-- Remove the loading overlay -->
          
      <VDataTable
        :headers="headers"
        :items="data"
        :items-per-page="5"
        class="text-no-wrap"
        :loading="isLoading"
      >
        <template #item.id="{ item }">
          <span class="text-h6">{{ item.id }}</span>
        </template>
              
        <template #item.imagen="{ item }">
          <div class="d-flex align-center">
            <VAvatar
              size="32"
              :color="item.avatar ? '' : 'primary'"
              :class="item.avatar ? '' : 'v-avatar-light-bg primary--text'"
              :variant="!item.avatar ? 'tonal' : undefined"
            >
              <VImg
                v-if="item.avatar"
                :src="item.avatar"
              />
              <span
                v-else
                class="text-sm"
              >{{ avatarText(item.full_name) }}</span>
            </VAvatar> 
            <!--
              <div class="d-flex flex-column ms-3">
              <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.fullName }}</span>
              <small>{{ item.post }}</small>
              </div> 
            -->
          </div>
        </template>
        <template #item.document_full="{ item }">
          <div class="d-flex align-center">
            <div class="d-flex flex-column">
              <span>{{ item.type_document }} {{ item.document_number }}</span>
            </div>
          </div>
        </template>

        <template #item.action="{ item }">
          <div class="d-flex gap-1">
            <IconBtn
              v-if="canEditUser"
              color="warning"
              size="small"
              @click="editItem(item)"
            >
              <VIcon icon="ri-pencil-line" />
            </IconBtn>
            <IconBtn
              v-if="canEditUser"
              color="info"
              size="small"
              @click="editCredentials(item)"
            >
              <VIcon icon="ri-key-line" />
            </IconBtn>
            <!-- Botón especial que aparece solo para usuarios que están en ambos arrays -->
            <IconBtn
              v-if="showSpecialButton(item)"
              color="secondary"
              size="small"
              @click="handleSpecialAction(item)"
            >
              <VIcon icon="ri-settings-3-line" />
            </IconBtn>
                    
            <!-- Botón alternativo que aparece cuando el usuario solo está en un array -->
            <IconBtn
              v-if="showAlternativeButton(item)"
              color="primary"
              size="small"
              @click="handleAlternativeAction(item)"
            >
              <VIcon icon="ri-sticky-note-add-line" />
            </IconBtn>
            <template v-if="item.is_active===true">
              <IconBtn
                v-if="canDeleteUser"
                color="error"
                size="small"
                @click="deleteItem(item)"
              >
                <VIcon icon="ri-delete-bin-line" />
              </IconBtn>
            </template>
            <template v-else>
              <IconBtn
                v-if="canDeleteUser"
                color="success"
                size="small"
                @click="deleteItem(item)"
              >
                <VIcon icon="ri-user-follow-line" />
              </IconBtn>
            </template>
          </div>
        </template>
      </VDataTable>

      <AddStaffDialog
        v-if="roles.length > 0"
        v-model:is-dialog-visible="isAddStaffDialogVisible"
        :roles="roles"
        @add-user="addUser"
      />
      <EditStaffDialog
        v-if="staff_selected"
        v-model:is-dialog-visible="isEditStaffDialogVisible"
        :user-selected="staff_selected"
        :roles="roles"
        @edit-user="editUser"
      />
      <EditCredentialsDialog
        v-if="staff_selected_credentials"
        v-model:is-dialog-visible="isEditCredentialsDialogVisible"
        :user-selected="staff_selected_credentials"
        :roles="roles"
        @edit-user="editUser"
      />
      <DeleteStaffDialog
        v-if="staff_selected_deleted"
        v-model:is-dialog-visible="isDeleteStaffDialogVisible"
        :user-selected="staff_selected_deleted"
        @delete-user="deleteUser"
      />
      <SpecialActionDialog
        v-if="staff_selected_special"
        v-model:is-dialog-visible="isSpecialActionDialogVisible"
        :user-selected="staff_selected_special"
        @save-action="handleSpecialActionSave"
        @success="handleSpecialActionSuccess"
      />
      <AddUserFromMedical
        v-if="staff_selected_alternative"
        v-model:is-dialog-visible="isAddUserFromMedicalDialogVisible"
        :user-selected="staff_selected_alternative"
        @save-action="handleAlternativeActionSave"
        @success="handleAlternativeActionSuccess"
      />
    </VCard>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import EditCredentialsDialog from '@/components/dialogs/settings/staff/EditCredentialsDialog.vue'
import SpecialActionDialog from '@/components/dialogs/settings/staff/SpecialActionDialog.vue'
import AddUserFromMedical from '@/components/dialogs/settings/staff/AddUserFromMedical.vue'

// import data from '@/views/js/datatable'
const data = ref([])
const isLoading = ref(false)
const errorMessage = ref('')
const errorDetails = ref('')
const medicalInformation = ref([]) // Nueva variable para almacenar información médica

// sección para validad si el usuario tiene permiso de crear un nuevo registro
const user = JSON.parse(localStorage.getItem("user") || "{}")
const userPermissions = user.permissions || []

const canCreateUser = userPermissions.includes("create_user") // 🔹 Verifica si el usuario puede crear
const canEditUser = userPermissions.includes("edit_user") // 🔹 Verifica si el usuario puede editar
const canDeleteUser = userPermissions.includes("delete_user") // 🔹 Verifica si el usuario puede eliminar

const headers = [
  {
    title: 'ID',
    key: 'id',
  },
  {
    title: 'Avatar',
    key: 'imagen',
  },
  {
    title: 'Documento',
    key: 'document_full',
  },
  {
    title: 'Nombre y apellido',
    key: 'full_name',
  },
  {
    title: 'Rol',
    key: 'role_name',
  },
  {
    title: 'Correo',
    key: 'email',
  },
  {
    title: 'Telefono',
    key: 'phone',
  },
  {
    title: 'Op',
    key: 'action',
  },
]

const allUsers = ref([]) // Almacena todos los usuarios sin filtrar
const searchableFields = ['document_number', 'full_name', 'email', 'phone'] // Campos donde buscar

const roles = ref([])

const avatarText = value => {
  if (!value)
    return ''
  const nameArray = value.split(' ')
        
  return nameArray.map(word => word.charAt(0).toUpperCase()).join('')
}

const searchQuery = ref(null)
const staff_selected = ref(null)
const staff_selected_deleted = ref(null)
const staff_selected_credentials = ref(null)
const staff_selected_special = ref(null)
const staff_selected_alternative = ref(null)
const isAddStaffDialogVisible = ref(false)
const isEditStaffDialogVisible = ref(false)
const isDeleteStaffDialogVisible = ref(false)
const isEditCredentialsDialogVisible = ref(false)
const isSpecialActionDialogVisible = ref(false)
const isAddUserFromMedicalDialogVisible = ref(false)
const selectedRole = ref(null)

const list = async () => {
  isLoading.value = true
  errorMessage.value = ''
  errorDetails.value = ''

  try {
    const apiUrl = '/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/list'

    console.log('Fetching from API URL:', apiUrl)

    const resp = await $api(apiUrl, {
      method: 'GET',
    })

    // Log para ver los datos recibidos de la API
    console.log('Datos recibidos de la API:', resp.users.data)

    // Guarda todos los usuarios sin filtrar
    allUsers.value = resp.users.data

    // Aplica los filtros
    applyFilters()

    roles.value = resp.roles
  } catch (error) {
    // Código de manejo de errores existente
  } finally {
    isLoading.value = false
  }
}

// Nueva función para aplicar filtros (búsqueda + rol)
const applyFilters = () => {
  let filteredData = [...allUsers.value]

  // Filtrar por rol si es necesario
  if (selectedRole.value && selectedRole.value !== 'all') {
    filteredData = filteredData.filter(user => user.role_id === selectedRole.value)
  }

  // Filtrar por término de búsqueda si existe
  if (searchQuery.value) {
    const searchTerm = searchQuery.value.toLowerCase()

    filteredData = filteredData.filter(user => {
      return searchableFields.some(field => {
        // Para document_number, necesitamos verificar si está dentro de document_full
        if (field === 'document_number' && user.document_number) {
          return user.document_number.toLowerCase().includes(searchTerm)
        }

        // Para los demás campos
        return user[field] && user[field].toLowerCase().includes(searchTerm)
      })
    })
  }

  data.value = filteredData
}

const addUser = () => {
  // Recargar la lista completa
  list()

  // Cerrar el diálogo
  isAddStaffDialogVisible.value = false
}

const editUser = () => {
  list()
}

const deleteUser = () => {
  list()
}

const editItem = item => {
  isEditStaffDialogVisible.value = true
  staff_selected.value = item
}

const deleteItem = item => {
  isDeleteStaffDialogVisible.value = true
  staff_selected_deleted.value = item
}

const editCredentials = item => {
  isEditCredentialsDialogVisible.value = true
  staff_selected_credentials.value = item
}

onMounted(() => {
  list()
  fetchMedicalInformation()
})
watch(isEditStaffDialogVisible, event => {
  console.log(event)
  if(event == false){
    staff_selected.value = null
  }
})
watch(isDeleteStaffDialogVisible, event => {
  console.log(event)
  if(event == false){
    staff_selected_deleted.value = null
  }
})
watch(isEditCredentialsDialogVisible, visible => {
  if (!visible) {
    staff_selected_credentials.value = null
  }
})

watch(isSpecialActionDialogVisible, visible => {
  if (!visible) {
    staff_selected_special.value = null
  }
})

watch(isAddUserFromMedicalDialogVisible, visible => {
  if (!visible) {
    staff_selected_alternative.value = null
  }
})

definePage({
  meta: {
    permisssion: 'view_user',
  },
})


// Add this method to your script setup
const copyErrorDetails = () => {
  const errorText = `Error: ${errorMessage.value}\n\nDetalles: ${errorDetails.value}`

  navigator.clipboard.writeText(errorText)
    .then(() => {
      // You could add a toast notification here if you have a toast system
      console.log('Error details copied to clipboard')
    })
    .catch(err => {
      console.error('Failed to copy error details: ', err)
    })
}

// Añadir watch para selectedRole
watch(selectedRole, newValue => {
  console.log('Rol seleccionado:', newValue)
  list() // Actualizar la lista cuando cambie el rol
})

// Observadores para los filtros
watch(searchQuery, () => {
  applyFilters()
})

watch(selectedRole, () => {
  applyFilters()
})

// Añadir computed para el total filtrado
const filteredTotal = computed(() => {
  return data.value.length
})

// Variable para almacenar el rol específico desde las variables de entorno
const specialRoleId = import.meta.env.VITE_ROL_BUTTON_USER || null

// Función para obtener los IDs de roles como array
const getSpecialRoleIds = () => {
  if (!specialRoleId) return []
        
  // Divide la cadena por comas y convierte cada elemento a número
  return specialRoleId.split(',').map(id => parseInt(id.trim()))
}

// Nuevo método para mostrar el botón especial
const showSpecialButton = item => {
  // Verifica si el usuario existe tanto en la lista de usuarios como en la información médica
  return medicalInformation.value.some(medicalUser => medicalUser.id === item.id)
}

// Nuevo método para mostrar el botón alternativo
const showAlternativeButton = item => {
  // Verifica si el usuario existe en la información médica
  const userExistsInMedical = medicalInformation.value.some(medicalUser => medicalUser.id === item.id)
        
  // El botón alternativo aparece cuando el usuario NO está en ambos arrays
  // Es decir, cuando está en la lista de usuarios pero NO en la información médica
  return !userExistsInMedical
}

// Nuevo método para manejar la acción del botón especial
const handleSpecialAction = item => {
  console.log('Acción especial para el usuario:', item)
  console.log('ID del usuario seleccionado:', item.id)
        
  // Buscar la información médica del usuario seleccionado por ID
  const medicalData = medicalInformation.value.find(medicalUser => medicalUser.id === item.id)
        
  if (medicalData) {
    console.log('Información médica encontrada para el usuario:', medicalData)
            
    // Combinar la información del usuario con la información médica específica
    const combinedData = {
      userInfo: { ...item }, // Información del usuario
      medicalInfo: { ...medicalData }, // Información médica específica
    }
            
    console.log('Datos combinados enviados al diálogo:', combinedData)
            
    // Asignar los datos combinados al usuario seleccionado
    staff_selected_special.value = combinedData
  } else {
    console.warn('No se encontró información médica para el usuario con ID:', item.id)
    console.log('Usuarios en medicalInformation:', medicalInformation.value)
            
    // Si no hay información médica, enviar solo los datos del usuario
    staff_selected_special.value = {
      userInfo: { ...item },
      medicalInfo: null,
    }
  }
        
  // Abrir el diálogo de acción especial
  isSpecialActionDialogVisible.value = true
}

// Función para manejar el guardado de la acción especial
const handleSpecialActionSave = data => {
  console.log('Datos guardados de la acción especial:', data)

  // Aquí puedes implementar la lógica adicional después del guardado
  // Por ejemplo, recargar la lista de usuarios
  list()
}

// Función para manejar el éxito de la acción especial
const handleSpecialActionSuccess = data => {
  console.log('Acción especial exitosa:', data)
  console.log('Mensaje:', data.message)
  console.log('Usuario actualizado:', data.user)
        
  // Recargar la lista de usuarios para mostrar los datos actualizados
  list()
        
  // También recargar la información médica para mantener sincronizados los datos
  fetchMedicalInformation()
}

// Función para obtener información médica
const fetchMedicalInformation = async () => {
  try {
    const response = await $api('e8F7g6-H5i4J3-K2l1M0-N9o8P7-Q6r5S4/get/medical/information', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener información médica:', response)
      },
    })

    console.log('Información médica:', response)

    // Guardar la información médica en la variable
    medicalInformation.value = response.data || response || []
  } catch (error) {
    console.error('Error al obtener información médica:', error)
    medicalInformation.value = []
  }
}

// Nuevo método para manejar la acción del botón alternativo
const handleAlternativeAction = item => {
  console.log('Acción alternativa para el usuario:', item)
  console.log('ID del usuario seleccionado:', item.id)
        
  // Preparar los datos del usuario para el diálogo
  const userData = {
    userInfo: { ...item },
  }
        
  // Asignar los datos al usuario seleccionado para el diálogo alternativo
  staff_selected_alternative.value = userData
        
  // Abrir el diálogo de agregar usuario desde información médica
  isAddUserFromMedicalDialogVisible.value = true
}

// Función para manejar el guardado de la acción alternativa
const handleAlternativeActionSave = data => {
  console.log('Datos guardados de la acción alternativa:', data)

  // Aquí puedes implementar la lógica adicional después del guardado
  list()
}

// Función para manejar el éxito de la acción alternativa
const handleAlternativeActionSuccess = data => {
  console.log('Acción alternativa exitosa:', data)
  console.log('Mensaje:', data.message)
  console.log('Usuario actualizado:', data.user)
        
  // Recargar la lista de usuarios para mostrar los datos actualizados
  list()
        
  // También recargar la información médica para mantener sincronizados los datos
  fetchMedicalInformation()
}

const addUserFromMedical = () => {
  // Recargar la lista completa
  list()

  // Cerrar el diálogo
  isAddUserFromMedicalDialogVisible.value = false
}
</script>

<style scoped>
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

.loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(255, 255, 255, 0.8);
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 5;
    min-height: 200px;
}

.loading-text {
    color: var(--v-primary-base);
    font-weight: 500;
}
</style>
