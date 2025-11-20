<template>
  <VDialog
    v-model="dialogVisible"
    max-width="1000"
    persistent
    class="user-detail-dialog"
  >
    <VCard class="user-detail-modal">
      <VCardItem class="pa-4">
        <VCardTitle class="d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <VIcon
              icon="ri-user-line"
              color="primary"
              size="24"
              class="mr-3"
            />
            Detalles del Usuario
          </div>
          <VBtn
            icon
            variant="text"
            color="error"
            size="small"
            @click="closeDialog"
            aria-label="Cerrar"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardSubtitle v-if="userInfo">
          Informe detallado de atención para {{ userInfo.fullName }}
        </VCardSubtitle>
      </VCardItem>

      <VDivider />

      <VCardText class="pa-4">
        <VProgressLinear
          v-if="isLoading"
          indeterminate
          color="primary"
          class="mb-4"
        />

        <div v-if="userInfo && !isLoading" class="user-details-content">
          <!-- Información básica del usuario -->
          <VCard class="mb-4" variant="outlined">
            <VCardItem class="pa-4">
              <VCardTitle class="text-h6 mb-3">
                <VIcon icon="ri-profile-line" class="mr-2" color="primary" />
                Información Personal
              </VCardTitle>

              <!-- Datos personales -->
              <VRow class="mb-4">
                <VCol cols="12" md="4">
                  <div class="d-flex align-center mb-4">
                    <VAvatar
                      size="64"
                      :color="userInfo.avatar ? '' : 'primary'"
                      :variant="!userInfo.avatar ? 'tonal' : undefined"
                      class="mr-4"
                    >
                      <VImg
                        v-if="userInfo.avatar"
                        :src="userInfo.avatar"
                      />
                      <span v-else class="text-h6">
                        {{ avatarText(userInfo.fullName) }}
                      </span>
                    </VAvatar>
                    <div>
                      <h4 class="text-h5 mb-1">{{ userPersonalInfo.firstName }} {{ userPersonalInfo.lastName }}</h4>
                      <VChip
                        :color="resolveRoleVariant(userInfo.role).color"
                        class="font-weight-medium"
                        size="small"
                        variant="tonal"
                      >
                        {{ resolveRoleVariant(userInfo.role).text }}
                      </VChip>
                    </div>
                  </div>
                </VCol>

                <VCol cols="12" md="8">
                  <VRow>
                    <VCol cols="12" sm="6">
                      <div class="info-field mb-3">
                        <VIcon icon="ri-mail-line" size="16" color="primary" class="mr-2" />
                        <span class="text-body-2 font-weight-medium">Correo:</span>
                        <p class="text-body-1 mb-0 ml-6">{{ userPersonalInfo.email }}</p>
                      </div>

                      <div class="info-field mb-3">
                        <VIcon icon="ri-id-card-line" size="16" color="info" class="mr-2" />
                        <span class="text-body-2 font-weight-medium">Cédula:</span>
                        <p class="text-body-1 mb-0 ml-6">{{ userPersonalInfo.cedula }}</p>
                      </div>

                      <div class="info-field">
                        <VIcon icon="ri-phone-line" size="16" color="success" class="mr-2" />
                        <span class="text-body-2 font-weight-medium">Teléfono:</span>
                        <p class="text-body-1 mb-0 ml-6">{{ userPersonalInfo.phone }}</p>
                      </div>
                    </VCol>

                    <VCol cols="12" sm="6">
                      <div class="info-field mb-3">
                        <VIcon icon="ri-cake-3-line" size="16" color="warning" class="mr-2" />
                        <span class="text-body-2 font-weight-medium">Cumpleaños:</span>
                        <p class="text-body-1 mb-0 ml-6">{{ formatDate(userPersonalInfo.birthday) }}</p>
                      </div>

                      <div class="info-field mb-3">
                        <VIcon icon="ri-calendar-check-line" size="16" color="secondary" class="mr-2" />
                        <span class="text-body-2 font-weight-medium">Fecha de ingreso:</span>
                        <p class="text-body-1 mb-0 ml-6">{{ formatDate(userPersonalInfo.hireDate) }}</p>
                      </div>

                      <div class="info-field">
                        <VIcon icon="ri-time-line" size="16" color="error" class="mr-2" />
                        <span class="text-body-2 font-weight-medium">Última conexión:</span>
                        <p class="text-body-1 mb-0 ml-6">{{ formatTime(userInfo.startTime) }}</p>
                      </div>
                    </VCol>
                  </VRow>
                </VCol>
              </VRow>

              <VDivider class="mb-4" />

              <!-- Historial de conexiones de la semana -->
              <div class="connection-history">
                <h4 class="text-h6 mb-3 d-flex align-center">
                  <VIcon icon="ri-history-line" class="mr-2" color="info" />
                  Historial de Conexiones - Última Semana
                </h4>

                <VTable class="text-no-wrap connection-table" density="comfortable">
                  <thead>
                    <tr>
                      <th class="text-uppercase">Día</th>
                      <th class="text-uppercase">Estado</th>
                      <th class="text-uppercase">Hora de Conexión</th>
                      <th class="text-uppercase">Chats Atendidos</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in weeklyConnections" :key="item.day">
                      <td>
                        <div class="d-flex align-center">
                          <VIcon
                            :icon="getDayIcon(item.dayName)"
                            :color="item.connected ? 'success' : 'error'"
                            size="16"
                            class="mr-2"
                          />
                          <div>
                            <p class="text-body-1 font-weight-medium mb-0">{{ item.day }}</p>
                            <p class="text-caption text-medium-emphasis mb-0">{{ item.dayName }}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <VChip
                          :color="item.connected ? 'success' : 'error'"
                          size="small"
                          variant="tonal"
                        >
                          {{ item.connected ? 'Conectado' : 'Ausente' }}
                        </VChip>
                      </td>
                      <td>
                        <div v-if="item.connected" class="d-flex align-center">
                          <VIcon icon="ri-time-line" size="14" color="primary" class="mr-1" />
                          <span class="text-body-1">{{ item.connectionTime }}</span>
                        </div>
                        <span v-else class="text-medium-emphasis">--</span>
                      </td>
                      <td>
                        <div v-if="item.connected && item.chatsAttended" class="d-flex align-center">
                          <VIcon icon="ri-chat-3-line" size="14" color="success" class="mr-1" />
                          <span class="text-body-1">{{ item.chatsAttended }}</span>
                        </div>
                        <span v-else class="text-medium-emphasis">--</span>
                      </td>
                    </tr>
                  </tbody>
                </VTable>
              </div>
            </VCardItem>
          </VCard>

          <!-- Estadísticas de atención -->
          <VCard class="mb-4" variant="outlined">
            <VCardItem class="pa-4">
              <VCardTitle class="text-h6 mb-3">
                <VIcon icon="ri-bar-chart-line" class="mr-2" color="success" />
                Estadísticas de Atención
              </VCardTitle>

              <!-- Primera fila de estadísticas -->
              <VRow class="mb-3">
                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="primary" variant="tonal">
                    <VIcon icon="ri-chat-3-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.chatsAttended }}</h3>
                    <p class="text-caption mb-0">Chats Atendidos</p>
                    <VTooltip activator="parent" location="top">
                      Total de conversaciones que el agente ha gestionado desde el inicio
                    </VTooltip>
                  </VCard>
                </VCol>

                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="warning" variant="tonal">
                    <VIcon icon="ri-chat-check-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.chatsInProgress }}</h3>
                    <p class="text-caption mb-0">Chats en Atención</p>
                    <VTooltip activator="parent" location="top">
                      Conversaciones que el agente está atendiendo actualmente
                    </VTooltip>
                  </VCard>
                </VCol>

                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="success" variant="tonal">
                    <VIcon icon="ri-check-double-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.chatsCompleted }}</h3>
                    <p class="text-caption mb-0">Chats Finalizados</p>
                    <VTooltip activator="parent" location="top">
                      Conversaciones completadas exitosamente por el agente
                    </VTooltip>
                  </VCard>
                </VCol>

                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="info" variant="tonal">
                    <VIcon icon="ri-share-forward-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.chatsTransferred }}</h3>
                    <p class="text-caption mb-0">Chats Transferidos</p>
                    <VTooltip activator="parent" location="top">
                      Conversaciones que el agente transfirió a otro departamento o agente
                    </VTooltip>
                  </VCard>
                </VCol>
              </VRow>

              <!-- Segunda fila de estadísticas -->
              <VRow>
                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="secondary" variant="tonal">
                    <VIcon icon="ri-time-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.avgAttentionTime }}m</h3>
                    <p class="text-caption mb-0">Promedio de Atención</p>
                    <VTooltip activator="parent" location="top">
                      Tiempo promedio que tarda el agente en resolver una consulta del cliente
                    </VTooltip>
                  </VCard>
                </VCol>

                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="error" variant="tonal">
                    <VIcon icon="ri-timer-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.avgWaitTime }}m</h3>
                    <p class="text-caption mb-0">Promedio de Espera</p>
                    <VTooltip activator="parent" location="top">
                      Tiempo promedio que los clientes esperan antes de que el agente tome la conversación
                    </VTooltip>
                  </VCard>
                </VCol>

                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="primary" variant="tonal">
                    <VIcon icon="ri-star-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.satisfactionLevel }}%</h3>
                    <p class="text-caption mb-0">Nivel de Satisfacción</p>
                    <VTooltip activator="parent" location="top">
                      Porcentaje de satisfacción promedio de los clientes atendidos por este agente
                    </VTooltip>
                  </VCard>
                </VCol>

                <VCol cols="6" md="3">
                  <VCard class="pa-3 text-center stat-card" color="success" variant="tonal">
                    <VIcon icon="ri-checkbox-circle-line" size="24" class="mb-2" />
                    <h3 class="text-h4">{{ userStats.resolutionRate }}%</h3>
                    <p class="text-caption mb-0">Tasa de Resolución</p>
                    <VTooltip activator="parent" location="top">
                      Porcentaje de consultas resueltas exitosamente sin necesidad de escalamiento
                    </VTooltip>
                  </VCard>
                </VCol>
              </VRow>
            </VCardItem>
          </VCard>

          <!-- Últimas encuestas de satisfacción -->
          <VCard variant="outlined">
            <VCardItem class="pa-4">
              <VCardTitle class="text-h6 mb-3">
                <VIcon icon="ri-survey-line" class="mr-2" color="info" />
                Últimas Encuestas de Satisfacción
              </VCardTitle>

              <VTable class="text-no-wrap" density="compact">
                <thead>
                  <tr>
                    <th class="text-uppercase">Usuario</th>
                    <th class="text-uppercase">Procedimiento</th>
                    <th class="text-uppercase">Inicio</th>
                    <th class="text-uppercase">Tiempo</th>
                    <th class="text-uppercase">Satisfacción</th>
                    <th class="text-uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in recentSurveys" :key="item.id">
                    <td>{{ item.customerName }}</td>
                    <td>
                      <VChip
                        :color="getProcedureColor(item.procedure)"
                        size="small"
                        variant="tonal"
                      >
                        {{ item.procedure }}
                      </VChip>
                    </td>
                    <td>{{ item.startTime }}</td>
                    <td>
                      <div class="d-flex align-center">
                        <VIcon icon="ri-timer-line" size="14" class="mr-1" />
                        {{ item.resolutionTime }}
                      </div>
                    </td>
                    <td>
                      <div class="d-flex align-center">
                        <VRating
                          :model-value="item.rating"
                          :length="5"
                          readonly
                          size="small"
                          density="compact"
                          color="warning"
                          empty-icon="ri-star-line"
                          full-icon="ri-star-fill"
                        />
                        <span class="ml-2 text-caption">({{ item.rating }}/5)</span>
                      </div>
                    </td>
                    <td>
                      <VBtn
                        icon
                        variant="text"
                        size="small"
                        color="primary"
                        @click="viewSurveyDetail(item)"
                      >
                        <VIcon icon="ri-eye-line" />
                        <VTooltip activator="parent" location="top">
                          Ver encuesta y chat
                        </VTooltip>
                      </VBtn>
                    </td>
                  </tr>
                </tbody>
              </VTable>
            </VCardItem>
          </VCard>
        </div>

        <!-- Estado sin datos -->
        <div v-else-if="!isLoading" class="text-center py-8">
          <VIcon
            icon="ri-user-unfollow-line"
            size="48"
            color="disabled"
            class="mb-4"
          />
          <p class="text-body-1 text-medium-emphasis">
            No se pudo cargar la información del usuario
          </p>
        </div>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-4 justify-space-between">
        <div class="d-flex align-center">
          <VIcon
            icon="ri-information-line"
            size="16"
            color="info"
            class="mr-2"
          />
          <span class="text-caption text-medium-emphasis">
            Última actualización: {{ lastUpdate }}
          </span>
        </div>

        <div class="d-flex gap-2">
          <VBtn
            variant="outlined"
            color="secondary"
            prepend-icon="ri-refresh-line"
            size="small"
            @click="refreshUserData"
            :loading="isLoading"
          >
            Actualizar
          </VBtn>

          <VBtn
            color="primary"
            prepend-icon="ri-download-2-line"
            size="small"
            @click="exportUserReport"
          >
            Exportar Informe
          </VBtn>
        </div>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  userId: {
    type: [String, Number],
    default: null
  },
  userInfo: {
    type: Object,
    default: () => null
  }
})

// Emits
const emit = defineEmits(['update:modelValue', 'close'])

// Variables reactivas
const isLoading = ref(false)
const lastUpdate = ref(new Date().toLocaleTimeString('es-ES'))

// Información personal del usuario
const userPersonalInfo = ref({
  firstName: 'Juan Carlos',
  lastName: 'Pérez González',
  email: 'juan.perez@empresa.com',
  cedula: '1.234.567.890',
  phone: '+57 300 123 4567',
  birthday: '1990-05-15',
  hireDate: '2022-03-01'
})

// Computed para manejar el v-model del dialog
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Estadísticas del usuario
const userStats = ref({
  // Primera fila
  chatsAttended: 125,
  chatsInProgress: 3,
  chatsCompleted: 122,
  chatsTransferred: 8,
  // Segunda fila
  avgAttentionTime: 4.5, // minutos
  avgWaitTime: 1.2, // minutos
  satisfactionLevel: 92, // porcentaje
  resolutionRate: 94 // porcentaje
})

// Headers de la tabla de conexiones
const connectionHeaders = [
  {
    title: 'DÍA',
    key: 'day',
    sortable: false,
  },
  {
    title: 'ESTADO',
    key: 'status',
    sortable: false,
  },
  {
    title: 'HORA DE CONEXIÓN',
    key: 'connectionTime',
    sortable: false,
  },
  {
    title: 'CHATS ATENDIDOS',
    key: 'chatsAttended',
    sortable: false,
  },
]

// Historial de conexiones de la última semana
const weeklyConnections = ref([
  {
    day: '16 Sep',
    dayName: 'Lunes',
    connected: true,
    connectionTime: '08:30',
    chatsAttended: 12
  },
  {
    day: '17 Sep',
    dayName: 'Martes',
    connected: true,
    connectionTime: '08:00',
    chatsAttended: 15
  },
  {
    day: '18 Sep',
    dayName: 'Miércoles',
    connected: true,
    connectionTime: '11:45',
    chatsAttended: 8
  },
  {
    day: '19 Sep',
    dayName: 'Jueves',
    connected: false,
    connectionTime: null,
    chatsAttended: null
  },
  {
    day: '20 Sep',
    dayName: 'Viernes',
    connected: true,
    connectionTime: '07:30',
    chatsAttended: 18
  },
  {
    day: '21 Sep',
    dayName: 'Sábado',
    connected: false,
    connectionTime: null,
    chatsAttended: null
  },
  {
    day: '22 Sep',
    dayName: 'Domingo',
    connected: false,
    connectionTime: null,
    chatsAttended: null
  }
])

// Headers de la tabla de encuestas
const surveyHeaders = [
  {
    title: 'USUARIO',
    key: 'customerName',
    sortable: true,
  },
  {
    title: 'PROCEDIMIENTO',
    key: 'procedure',
    sortable: true,
  },
  {
    title: 'INICIO',
    key: 'startTime',
    sortable: true,
  },
  {
    title: 'TIEMPO',
    key: 'resolutionTime',
    sortable: true,
  },
  {
    title: 'SATISFACCIÓN',
    key: 'rating',
    sortable: true,
  },
  {
    title: 'ACCIONES',
    key: 'actions',
    sortable: false,
    width: '100px',
  },
]

// Últimas encuestas de satisfacción (datos mock)
const recentSurveys = ref([
  {
    id: 1,
    customerName: 'Carlos Mendoza',
    phone: '+57 300 123 4567',
    procedure: 'Odontología',
    startTime: '14:30',
    resolutionTime: '15m',
    rating: 5
  },
  {
    id: 2,
    customerName: 'Ana Rodríguez',
    phone: '+57 301 987 6543',
    procedure: 'Cita General',
    startTime: '15:45',
    resolutionTime: '8m',
    rating: 4
  },
  {
    id: 3,
    customerName: 'Luis García',
    phone: '+57 302 456 7890',
    procedure: 'Procedimientos',
    startTime: '16:20',
    resolutionTime: '22m',
    rating: 3
  },
  {
    id: 4,
    customerName: 'María López',
    phone: '+57 303 159 2468',
    procedure: 'Cardiología',
    startTime: '16:50',
    resolutionTime: '18m',
    rating: 1
  },
  {
    id: 5,
    customerName: 'Pedro Sánchez',
    phone: '+57 304 753 9514',
    procedure: 'Laboratorio',
    startTime: '17:15',
    resolutionTime: '12m',
    rating: 4
  }
])

// Funci�n para generar iniciales del avatar
const avatarText = (fullName) => {
  return fullName.split(' ').map(word => word.charAt(0)).join('').toUpperCase()
}

// Resolver variante del rol
const resolveRoleVariant = (role) => {
  switch (role) {
    case 'admin':
      return {
        color: 'error',
        text: 'Administrador',
      }
    case 'supervisor':
      return {
        color: 'warning',
        text: 'Supervisor',
      }
    case 'agent':
      return  {
        color: 'secondary',
        text: 'Agente',
      }
    default:
      return {
        color: 'info',
        text: 'Usuario',
      }
  }
}

// Formatear hora
const formatTime = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

// Formatear fecha
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Obtener icono según el día de la semana
const getDayIcon = (dayName) => {
  const icons = {
    'Lunes': 'ri-calendar-line',
    'Martes': 'ri-calendar-line',
    'Miércoles': 'ri-calendar-line',
    'Jueves': 'ri-calendar-line',
    'Viernes': 'ri-calendar-line',
    'Sábado': 'ri-calendar-2-line',
    'Domingo': 'ri-calendar-2-line'
  }
  return icons[dayName] || 'ri-calendar-line'
}

// Obtener color del procedimiento
const getProcedureColor = (procedure) => {
  switch (procedure) {
    case 'Odontología':
      return 'primary'
    case 'Cita General':
      return 'success'
    case 'Procedimientos':
      return 'warning'
    case 'Cardiología':
      return 'error'
    case 'Laboratorio':
      return 'info'
    case 'Pediatría':
      return 'secondary'
    case 'Ginecología':
      return 'pink'
    case 'Neurología':
      return 'purple'
    case 'Dermatología':
      return 'teal'
    case 'Oftalmología':
      return 'cyan'
    default:
      return 'default'
  }
}

// Función para cerrar el dialog
const closeDialog = () => {
  emit('update:modelValue', false)
  emit('close')
}

// Función para actualizar datos del usuario
const refreshUserData = async () => {
  isLoading.value = true

  try {
    // Aquí se hace la llamada a la API para obtener datos actualizados
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simular delay

    lastUpdate.value = new Date().toLocaleTimeString('es-ES')
    console.log('Datos del usuario actualizados')

  } catch (error) {
    console.error('Error al actualizar datos del usuario:', error)
  } finally {
    isLoading.value = false
  }
}

// Función para exportar informe
const exportUserReport = () => {
  console.log('Exportando informe del usuario:', props.userInfo?.fullName)
  // Implementar lógica de exportación
}

// Función para ver detalle de la encuesta y chat
const viewSurveyDetail = (survey) => {
  console.log('Ver detalle de encuesta y chat:', survey.id)
  console.log('Usuario:', survey.customerName)
  console.log('Procedimiento:', survey.procedure)
  console.log('Calificación:', survey.rating)
  // Implementar lógica para ver encuesta y conversación
}

// Watch para cargar datos cuando se abre el modal
watch(() => props.modelValue, (isOpen) => {
  if (isOpen && props.userInfo) {
    refreshUserData()
  }
})
</script>

<style scoped>
.user-detail-dialog .v-dialog {
  border-radius: 16px;
}

.user-detail-modal {
  border-radius: 16px;
  max-height: 90vh;
  overflow: hidden;
}

.user-details-content {
  max-height: 70vh;
  overflow-y: auto;
}

.info-field {
  padding: 8px 0;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05);
}

.info-field:last-child {
  border-bottom: none;
}

.connection-history {
  margin-top: 16px;
}

.connection-table :deep(.v-data-table) {
  border-radius: 8px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}

.connection-table :deep(.v-data-table__wrapper) {
  border-radius: 8px;
}

.stat-card {
  cursor: pointer;
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Responsive adjustments */
@media (max-width: 600px) {
  .user-detail-modal {
    margin: 16px;
    max-height: 95vh;
  }

  .user-details-content {
    max-height: 75vh;
  }
}
</style>
