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

      <!-- Tabla de usuarios -->
      <VDataTable
        :headers="headers"
        :items="userData"
        :items-per-page="5"
        class="text-no-wrap"
        expand-on-click
      >
        <!-- Fila expandida con información detallada -->
        <template #expanded-row="slotProps">
          <tr class="v-data-table__tr">
            <td :colspan="headers.length">
              <div class="pa-4">
                <VRow>
                  <VCol cols="12" md="6">
                    <p class="my-1"><strong>Nacimiento:</strong> {{ slotProps.item.birthday }}</p>
                    <p class="my-1"><strong>Contraseña aplicativo:</strong> {{ slotProps.item.appPassword }}</p>
                    <p class="my-1"><strong>Contraseña mensajería:</strong> {{ slotProps.item.messagePassword }}</p>
                  </VCol>
                  <VCol cols="12" md="6">
                    <p class="my-1"><strong>Fecha de creación:</strong> {{ slotProps.item.createdAt }}</p>
                    <p class="my-1"><strong>Rol asociado:</strong></p>
                    <div class="d-flex flex-wrap gap-1 mt-1">
                      <VChip
                        size="small"
                        color="primary"
                        variant="tonal"
                      >
                        {{ slotProps.item.roleName }}
                      </VChip>
                    </div>
                  </VCol>
                </VRow>
              </div>
            </td>
          </tr>
        </template>

        <!-- Columna de nombre con avatar -->
        <template #item.fullName="{ item }">
          <div class="d-flex align-center">
            <VAvatar
              size="32"
              color="primary"
              variant="tonal"
            >
              <span class="text-sm font-weight-medium">{{ getInitials(item.fullName) }}</span>
            </VAvatar>
            <div class="d-flex flex-column ms-3">
              <span class="d-block font-weight-medium text-high-emphasis">{{ item.fullName }}</span>
              <small class="text-medium-emphasis">{{ item.position }}</small>
            </div>
          </div>
        </template>

        <!-- Columna de estado -->
        <template #item.status="{ item }">
          <VChip
            :color="item.status === 'active' ? 'success' : 'error'"
            class="font-weight-medium"
            size="small"
          >
            {{ item.status === 'active' ? 'Activo' : 'Inactivo' }}
          </VChip>
        </template>

        <!-- Columna de acciones -->
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <IconBtn
              color="warning"
              size="small"
              @click="editUser(item)"
            >
              <VIcon icon="ri-pencil-line" />
            </IconBtn>
            <IconBtn
              color="error"
              size="small"
              @click="deleteUser(item)"
            >
              <VIcon icon="ri-delete-bin-line" />
            </IconBtn>
          </div>
        </template>
      </VDataTable>
    </VCard>

    <!-- Dialog para añadir nuevo usuario -->
    <VDialog
      v-model="isAddStaffDialogVisible"
      max-width="800"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center justify-space-between pa-6 pb-4">
          <div class="d-flex align-center gap-3">
            <VIcon
              icon="ri-user-add-line"
              size="24"
              color="primary"
            />
            <div>
              <span class="text-h5 font-weight-medium">Añadir Nuevo Usuario</span>
              <p class="text-body-2 text-medium-emphasis mb-0 mt-1">
                Paso {{ currentStep }} de {{ totalSteps }}:
                {{ currentStep === 1 ? 'Información Personal' : 'Información de Acceso' }}
              </p>
            </div>
          </div>
          <VBtn
            icon
            variant="text"
            size="small"
            @click="closeAddUserDialog"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>

        <VDivider />

        <!-- Indicador de progreso -->
        <div class="pa-6 pb-3">
          <VRow class="align-center">
            <VCol
              v-for="step in totalSteps"
              :key="step"
              class="d-flex align-center"
            >
              <div class="d-flex align-center w-100">
                <VAvatar
                  :color="currentStep >= step ? 'primary' : 'grey-lighten-2'"
                  :variant="currentStep >= step ? 'flat' : 'tonal'"
                  size="32"
                  class="mr-3"
                >
                  <VIcon
                    v-if="currentStep > step"
                    icon="ri-check-line"
                    color="white"
                    size="16"
                  />
                  <span
                    v-else
                    :class="currentStep >= step ? 'text-white' : 'text-medium-emphasis'"
                    class="text-body-2 font-weight-medium"
                  >
                    {{ step }}
                  </span>
                </VAvatar>
                <div class="flex-grow-1">
                  <p
                    :class="currentStep >= step ? 'text-high-emphasis' : 'text-medium-emphasis'"
                    class="text-body-2 font-weight-medium mb-0"
                  >
                    {{ step === 1 ? 'Información Personal' : 'Información de Acceso' }}
                  </p>
                </div>
                <VDivider
                  v-if="step < totalSteps"
                  :color="currentStep > step ? 'primary' : 'grey-lighten-2'"
                  class="mx-3"
                  style="width: 40px;"
                />
              </div>
            </VCol>
          </VRow>
        </div>

        <VDivider />

        <!-- Alerta de mensajes -->
        <div v-if="showAlert" class="pa-6 pb-0">
          <VAlert
            :color="alertType"
            :icon="alertType === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'"
            variant="tonal"
            closable
            @click:close="hideAlert"
          >
            {{ alertMessage }}
          </VAlert>
        </div>

        <VCardText class="pa-6">
          <VForm ref="addUserForm" @submit.prevent="submitAddUser">
            <!-- PASO 1: Información Personal -->
            <div v-if="currentStep === 1">
              <VRow>
                <VCol cols="12">
                  <div class="d-flex align-center mb-4">
                    <VIcon icon="ri-user-line" color="primary" size="20" class="mr-2" />
                    <h6 class="text-h6 mb-0">Información Personal</h6>
                  </div>
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.name"
                    label="Primer Nombre *"
                    placeholder="Ingresa el primer nombre"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.second_name"
                    label="Segundo Nombre"
                    placeholder="Ingresa el segundo nombre"
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.lastname"
                    label="Primer Apellido *"
                    placeholder="Ingresa el primer apellido"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.second_lastname"
                    label="Segundo Apellido"
                    placeholder="Ingresa el segundo apellido"
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newUser.legal_document_type_id"
                    :items="availableDocuments"
                    item-title="name"
                    item-value="id"
                    label="Tipo de Documento *"
                    placeholder="Selecciona el tipo de documento"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.document_number"
                    label="Número de Documento *"
                    placeholder="Ingresa el número de documento"
                    :rules="[rules.required, rules.document]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.birthday"
                    label="Fecha de Nacimiento *"
                    type="date"
                    :rules="[rules.required, rules.minimumAge]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.phone"
                    label="Teléfono Colombia *"
                    placeholder="Ej: 3001234567 (10 dígitos)"
                    :rules="[rules.required, rules.phone]"
                    required
                  />
                </VCol>
              </VRow>
            </div>

            <!-- PASO 2: Información de Acceso -->
            <div v-if="currentStep === 2">
              <VRow>
                <VCol cols="12">
                  <div class="d-flex align-center mb-4">
                    <VIcon icon="ri-key-line" color="primary" size="20" class="mr-2" />
                    <h6 class="text-h6 mb-0">Información de Acceso</h6>
                  </div>
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.email"
                    label="Correo Electrónico *"
                    placeholder="usuario@email.com"
                    :rules="[rules.required, rules.email]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VSelect
                    v-model="newUser.role_id"
                    :items="availableRoles"
                    item-title="name"
                    item-value="id"
                    label="Rol *"
                    placeholder="Selecciona el rol del usuario"
                    :rules="[rules.required]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.password"
                    label="Contraseña *"
                    type="password"
                    placeholder="Ingresa la contraseña"
                    :rules="[rules.required, rules.password]"
                    required
                  />
                </VCol>

                <VCol cols="12" md="6">
                  <VTextField
                    v-model="newUser.password_confirmation"
                    label="Confirmar Contraseña *"
                    type="password"
                    placeholder="Confirma la contraseña"
                    :rules="[rules.required, rules.passwordMatch]"
                    required
                  />
                </VCol>

                <VCol cols="12">
                  <VTextField
                    v-model="newUser.password_mail"
                    label="Contraseña de Mensajería"
                    type="password"
                    placeholder="Contraseña para mensajería (opcional)"
                  />
                </VCol>
              </VRow>
            </div>
          </VForm>
        </VCardText>

        <VDivider />

        <VCardActions class="pa-6">
          <!-- Botón Anterior (solo visible en paso 2) -->
          <VBtn
            v-if="currentStep > 1"
            variant="outlined"
            color="secondary"
            @click="prevStep"
          >
            <VIcon icon="ri-arrow-left-line" size="16" start />
            Anterior
          </VBtn>

          <VSpacer />

          <!-- Botón Cancelar -->
          <VBtn
            variant="outlined"
            color="grey"
            @click="closeAddUserDialog"
          >
            Cancelar
          </VBtn>

          <!-- Botón Siguiente (visible en paso 1) -->
          <VBtn
            v-if="currentStep < totalSteps"
            color="primary"
            :disabled="!validateCurrentStep()"
            @click="nextStep"
          >
            Siguiente
            <VIcon icon="ri-arrow-right-line" size="16" end />
          </VBtn>

          <!-- Botón Crear Usuario (visible en paso 2) -->
          <VBtn
            v-if="currentStep === totalSteps"
            color="primary"
            :loading="isSubmitting"
            :disabled="!isFormValid"
            @click="submitAddUser"
          >
            <VIcon icon="ri-save-line" size="16" start />
            Crear Usuario
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

// Variables reactivas básicas
const searchQuery = ref(null)
const selectedRole = ref(null)
const roles = ref([])
const isAddStaffDialogVisible = ref(false)

// Variable para almacenar roles cargados desde la API
const availableRoles = ref([])

// Variable para almacenar documentos cargados desde la API
const availableDocuments = ref([])

// Variables para el formulario de nuevo usuario
const addUserForm = ref(null)
const isSubmitting = ref(false)

// Variables para el sistema de pasos
const currentStep = ref(1)
const totalSteps = 2

// Variables para las alertas
const showAlert = ref(false)
const alertType = ref('success') // 'success' | 'error'
const alertMessage = ref('')

// Datos del nuevo usuario
const newUser = ref({
  name: '',
  second_name: '',
  lastname: '',
  second_lastname: '',
  document_number: '',
  legal_document_type_id: '',
  birthday: '',
  email: '',
  phone: '',
  role_id: '',
  password: '',
  password_confirmation: '',
  password_mail: '',
  is_active: true
})

// Tipos de documento (hardcodeados por ahora, luego se pueden cargar desde API)
const documentTypes = ref([
  { id: 13, name: 'Cédula de Ciudadanía', code: 'C.C.' },
  { id: 1, name: 'Tarjeta de Identidad', code: 'T.I.' },
  { id: 2, name: 'Cédula de Extranjería', code: 'C.E.' },
  { id: 3, name: 'Pasaporte', code: 'PP.' }
])

// Función para calcular edad desde fecha de nacimiento
const calculateAge = (birthDate) => {
  if (!birthDate) return 0
  const today = new Date()
  const birth = new Date(birthDate)
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }

  return age
}

// Reglas de validación
const rules = {
  required: (value) => !!value || 'Este campo es obligatorio',
  email: (value) => {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return pattern.test(value) || 'Correo electrónico no válido'
  },
  phone: (value) => {
    const pattern = /^[0-9]{10}$/
    return pattern.test(value) || 'Teléfono debe tener exactamente 10 dígitos'
  },
  document: (value) => {
    const pattern = /^[0-9]+$/
    return pattern.test(value) || 'Documento debe contener solo números'
  },
  password: (value) => {
    return value.length >= 6 || 'La contraseña debe tener al menos 6 caracteres'
  },
  passwordMatch: (value) => {
    return value === newUser.value.password || 'Las contraseñas no coinciden'
  },
  minimumAge: (value) => {
    if (!value) return 'Fecha de nacimiento es obligatoria'
    const age = calculateAge(value)
    return age >= 12 || 'El usuario debe tener al menos 12 años de edad'
  }
}

// Computed para validar formulario
const isFormValid = computed(() => {
  const basicValidation = newUser.value.name &&
                         newUser.value.lastname &&
                         newUser.value.document_number &&
                         newUser.value.legal_document_type_id &&
                         newUser.value.birthday &&
                         newUser.value.email &&
                         newUser.value.phone &&
                         newUser.value.role_id &&
                         newUser.value.password &&
                         newUser.value.password_confirmation &&
                         newUser.value.password === newUser.value.password_confirmation

  // Validación adicional de edad
  const ageValidation = newUser.value.birthday ? calculateAge(newUser.value.birthday) >= 12 : false

  return basicValidation && ageValidation
})

// Cargar roles desde localStorage si existen
const loadRolesFromStorage = () => {
  try {
    const storedRoles = localStorage.getItem('roles')
    if (storedRoles) {
      const parsedRoles = JSON.parse(storedRoles)
      availableRoles.value = parsedRoles
      roles.value = parsedRoles
      console.info('Roles cargados desde localStorage:', parsedRoles)
      return parsedRoles
    }
  } catch (error) {
    console.error('Error al cargar roles desde localStorage:', error)
  }
  return null
}

// Cargar documentos desde localStorage si existen
const loadDocumentsFromStorage = () => {
  try {
    const storedDocuments = localStorage.getItem('documents')
    if (storedDocuments) {
      const parsedDocuments = JSON.parse(storedDocuments)
      availableDocuments.value = parsedDocuments
      documentTypes.value = parsedDocuments
      console.info('Documentos cargados desde localStorage:', parsedDocuments)
      return parsedDocuments
    }
  } catch (error) {
    console.error('Error al cargar documentos desde localStorage:', error)
  }
  return null
}

// Headers de la tabla
const headers = [
  {
    title: '',
    key: 'data-table-expand',
  },
  {
    title: 'Nombre',
    key: 'fullName',
  },
  {
    title: 'Correo',
    key: 'email',
  },
  {
    title: 'Documento',
    key: 'document',
  },
  {
    title: 'Estado',
    key: 'status',
  },
  {
    title: 'Acción',
    key: 'actions',
  },
]

// Datos de usuarios - se cargarán desde la API
const userData = ref([])

// Función para obtener iniciales
const getInitials = (name) => {
  if (!name) return ''
  const words = name.split(' ')
  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

// Permisos de usuario
const user = JSON.parse(localStorage.getItem("user") || "{}")
const userPermissions = user.permissions || []
const canCreateUser = userPermissions.includes("create_user")

// Funciones para las acciones
const editUser = (item) => {
  console.log('Editar usuario:', item)
  // Implementar lógica de edición
}

const deleteUser = (item) => {
  console.log('Eliminar usuario:', item)
  // Implementar lógica de eliminación
}

// Funciones para el modal de agregar usuario
const closeAddUserDialog = () => {
  isAddStaffDialogVisible.value = false
  resetForm()
  hideAlert() // Ocultar alertas al cerrar
}

// Funciones para manejar alertas
const showSuccessAlert = (message) => {
  alertType.value = 'success'
  alertMessage.value = message
  showAlert.value = true

  // Auto-ocultar después de 5 segundos
  setTimeout(() => {
    hideAlert()
  }, 5000)
}

const showErrorAlert = (message) => {
  alertType.value = 'error'
  alertMessage.value = message
  showAlert.value = true

  // Auto-ocultar después de 7 segundos (más tiempo para errores)
  setTimeout(() => {
    hideAlert()
  }, 7000)
}

const hideAlert = () => {
  showAlert.value = false
  alertMessage.value = ''
}

// Funciones para manejo de pasos
const nextStep = () => {
  if (currentStep.value < totalSteps) {
    if (validateCurrentStep()) {
      currentStep.value++
    }
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const validateCurrentStep = () => {
  if (currentStep.value === 1) {
    // Validación del paso 1 (Información Personal)
    const basicValidation = newUser.value.name &&
                           newUser.value.lastname &&
                           newUser.value.document_number &&
                           newUser.value.legal_document_type_id &&
                           newUser.value.birthday &&
                           newUser.value.phone

    // Validación adicional de edad
    const ageValidation = newUser.value.birthday ? calculateAge(newUser.value.birthday) >= 12 : false

    return basicValidation && ageValidation
  } else if (currentStep.value === 2) {
    // Validación del paso 2 (Información de Acceso)
    return newUser.value.email &&
           newUser.value.role_id &&
           newUser.value.password &&
           newUser.value.password_confirmation &&
           newUser.value.password === newUser.value.password_confirmation
  }
  return true
}

// Computed para validación específica de cada paso
const isStep1Valid = computed(() => {
  const basicValidation = newUser.value.name &&
                         newUser.value.lastname &&
                         newUser.value.document_number &&
                         newUser.value.legal_document_type_id &&
                         newUser.value.birthday &&
                         newUser.value.phone

  // Validación adicional de edad
  const ageValidation = newUser.value.birthday ? calculateAge(newUser.value.birthday) >= 12 : false

  return basicValidation && ageValidation
})

const isStep2Valid = computed(() => {
  return newUser.value.email &&
         newUser.value.role_id &&
         newUser.value.password &&
         newUser.value.password_confirmation &&
         newUser.value.password === newUser.value.password_confirmation
})

const resetForm = () => {
  newUser.value = {
    name: '',
    second_name: '',
    lastname: '',
    second_lastname: '',
    document_number: '',
    legal_document_type_id: '',
    birthday: '',
    email: '',
    phone: '',
    role_id: '',
    password: '',
    password_confirmation: '',
    password_mail: '',
    is_active: true
  }

  // Reset step to 1
  currentStep.value = 1

  // Reset form validation
  if (addUserForm.value) {
    addUserForm.value.resetValidation()
  }
}

const submitAddUser = async () => {
  if (!isFormValid.value) {
    console.warn('Formulario no válido')
    return
  }

  isSubmitting.value = true

  try {
    console.info('Enviando datos del nuevo usuario:', newUser.value)

    const requestBody = {
      name: newUser.value.name,
      second_name: newUser.value.second_name || null,
      lastname: newUser.value.lastname,
      second_lastname: newUser.value.second_lastname || null,
      document_number: newUser.value.document_number,
      legal_document_type_id: newUser.value.legal_document_type_id,
      birthday: newUser.value.birthday,
      email: newUser.value.email,
      phone: newUser.value.phone,
      role_id: newUser.value.role_id,
      password: newUser.value.password,
      password_confirmation: newUser.value.password_confirmation,
      password_mail: newUser.value.password_mail || null,
      is_active: 1 // Siempre activo por defecto
    }

    console.log('Cuerpo de la petición:', requestBody)

    const response = await $api(`d3f332c9-55ad-40fc-876e-aa5dcf57bb13/users`, {
      method: 'POST',
      body: requestBody
    })

    console.info('Respuesta del servidor:', response)

    if (response && (response.success || response.user || response.id)) {
      console.info('Usuario creado exitosamente')

      // Mostrar mensaje de éxito
      showSuccessAlert('Usuario creado exitosamente')

      // Recargar la lista de usuarios
      await loadUsers()

      // Cerrar el modal y resetear el formulario después de un pequeño delay
      setTimeout(() => {
        closeAddUserDialog()
      }, 2000)

    } else {
      throw new Error(response.message || 'Error al crear el usuario')
    }

  } catch (error) {
    console.error('Error creando usuario:', error)
    console.error('Detalles del error:', error.response || error.message)

    // Mostrar error al usuario
    showErrorAlert(`Error al crear el usuario: ${error.message || 'Ocurrió un error inesperado'}`)

  } finally {
    isSubmitting.value = false
  }
}

// Función para formatear nombre completo
const formatFullName = (user) => {
  const parts = [user.name, user.second_name, user.lastname, user.second_lastname]
  return parts.filter(part => part && part.trim()).join(' ')
}

// Función para mapear datos de la API al formato de la tabla
const mapUserData = (apiUsers) => {
  return apiUsers.map(user => ({
    id: user.id,
    fullName: formatFullName(user),
    email: user.email,
    document: `${user.legal_documents_type ? user.legal_documents_type.code : getDocumentType(user.legal_document_type_id)} ${user.document_number}`,
    status: user.is_active ? 'active' : 'inactive',
    position: user.role ? user.role.name : getRoleName(user.role_id), // Usar role.name si está disponible
    birthday: user.birthday || 'No especificado',
    appPassword: '********', // La API no devuelve contraseñas por seguridad
    messagePassword: user.password_mail ? '********' : 'No configurada',
    createdAt: formatDate(user.created_at),
    roleName: user.role ? user.role.name : getRoleName(user.role_id), // Nombre del rol para la vista expandida
    avatar: user.avatar || user.photo,
    phone: user.phone,
    // Datos originales de la API para referencia
    originalData: user
  }))
}

// Función temporal para obtener tipo de documento (la completaremos con datos reales)
const getDocumentType = (typeId) => {
  const documentTypes = {
    13: 'CC', // Cédula de ciudadanía
    1: 'TI',  // Tarjeta de identidad
    2: 'CE',  // Cédula de extranjería
    3: 'PP',  // Pasaporte
  }
  return documentTypes[typeId] || 'DOC'
}

// Función temporal para obtener nombre del rol (la completaremos con datos reales)
const getRoleName = (roleId) => {
  const roles = {
    1: 'Administrador',
    2: 'Supervisor',
    3: 'Operador',
    4: 'Usuario',
  }
  return roles[roleId] || 'Usuario'
}

// Función para formatear fechas
const formatDate = (dateString) => {
  if (!dateString) return 'No especificado'
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

// Función para cargar documentos desde la API
const loadDocuments = async () => {
  try {
    console.info('Iniciando petición para cargar documentos...')

    const response = await $api(`zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de documentos:', response)
    console.info('Datos de documentos:', response.data || response)

    // Verificar si response es directamente un array o está anidado
    let apiDocuments = []

    if (Array.isArray(response)) {
      apiDocuments = response
      console.info('Response de documentos es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiDocuments = response.data
      console.info('Datos de documentos están en response.data')
    } else if (response && response.documents && Array.isArray(response.documents)) {
      apiDocuments = response.documents
      console.info('Datos de documentos están en response.documents')
    } else {
      console.warn('No se encontraron datos de documentos en la respuesta')
      console.info('Estructura de response documentos:', Object.keys(response || {}))
      return
    }

    console.info('Array de documentos:', apiDocuments)
    console.info('Número de documentos:', apiDocuments.length)

    if (apiDocuments.length > 0) {
      availableDocuments.value = apiDocuments
      // Actualizar también la variable documentTypes para el select
      documentTypes.value = apiDocuments

      // Guardar documentos en localStorage
      localStorage.setItem('documents', JSON.stringify(apiDocuments))
      console.info('Documentos guardados en localStorage')

      console.info(`Se cargaron ${apiDocuments.length} documentos exitosamente`)
      console.info('Documentos disponibles:', availableDocuments.value)
    } else {
      console.warn('No hay documentos para cargar')
    }

  } catch (error) {
    console.error('Error al cargar documentos:', error)
    console.error('Detalles del error de documentos:', error.response || error.message)
  }
}

// Función para cargar roles desde la API
const loadRoles = async () => {
  try {
    console.info('Iniciando petición para cargar roles...')

    const response = await $api(`aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/roles`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de roles:', response)
    console.info('Datos de roles:', response.data || response)

    // Verificar si response es directamente un array o está anidado
    let apiRoles = []

    if (Array.isArray(response)) {
      apiRoles = response
      console.info('Response de roles es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiRoles = response.data
      console.info('Datos de roles están en response.data')
    } else if (response && response.roles && Array.isArray(response.roles)) {
      apiRoles = response.roles
      console.info('Datos de roles están en response.roles')
    } else {
      console.warn('No se encontraron datos de roles en la respuesta')
      console.info('Estructura de response roles:', Object.keys(response || {}))
      return
    }

    console.info('Array de roles:', apiRoles)
    console.info('Número de roles:', apiRoles.length)

    if (apiRoles.length > 0) {
      availableRoles.value = apiRoles
      // Actualizar también la variable roles para el filtro
      roles.value = apiRoles

      // Guardar roles en localStorage
      localStorage.setItem('roles', JSON.stringify(apiRoles))
      console.info('Roles guardados en localStorage')

      console.info(`Se cargaron ${apiRoles.length} roles exitosamente`)
      console.info('Roles disponibles:', availableRoles.value)
    } else {
      console.warn('No hay roles para cargar')
    }

  } catch (error) {
    console.error('Error al cargar roles:', error)
    console.error('Detalles del error de roles:', error.response || error.message)
  }
}

// Función para cargar usuarios desde la API
const loadUsers = async () => {
  try {
    console.info('Iniciando petición para cargar usuarios...')

    const response = await $api(`d3f332c9-55ad-40fc-876e-aa5dcf57bb13/users`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API:', response)
    console.info('Datos de usuarios:', response.data || response)

    // Verificar si response es directamente un array
    let apiUsers = []

    if (Array.isArray(response)) {
      apiUsers = response
      console.info('Response es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiUsers = response.data
      console.info('Datos están en response.data')
    } else if (response && response.users && Array.isArray(response.users)) {
      apiUsers = response.users
      console.info('Datos están en response.users')
    } else {
      console.warn('No se encontraron datos de usuarios en la respuesta')
      console.info('Estructura de response:', Object.keys(response || {}))
      return
    }

    console.info('Array de usuarios a mapear:', apiUsers)
    console.info('Número de usuarios:', apiUsers.length)

    if (apiUsers.length > 0) {
      const mappedUsers = mapUserData(apiUsers)
      console.info('Usuarios mapeados:', mappedUsers)
      userData.value = mappedUsers
      console.info(`Se asignaron ${mappedUsers.length} usuarios a userData.value`)
      console.info('userData.value después de asignación:', userData.value)
    } else {
      console.warn('No hay usuarios para mapear')
    }

  } catch (error) {
    console.error('Error al cargar usuarios:', error)
    console.error('Detalles del error:', error.response || error.message)
  }
}

// Función temporal para list (la implementaremos más adelante)
const list = () => {
  console.log('Función list - implementar después')
  loadUsers() // Llamar a loadUsers cuando se ejecute list
}

// Cargar usuarios, roles y documentos al montar el componente
onMounted(async () => {
  console.info('Componente montado, cargando datos...')

  // Cargar datos desde localStorage primero
  loadRolesFromStorage()
  loadDocumentsFromStorage()

  // Ejecutar todas las peticiones en paralelo
  await Promise.all([
    loadUsers(),
    loadRoles(),
    loadDocuments()
  ])

  console.info('Carga de datos completada')
})

// Definir la página con permisos
definePage({
  meta: {
    permisssion: 'view_user',
  },
})
</script>

<style scoped>
/* Estilos específicos para este componente */
</style>
