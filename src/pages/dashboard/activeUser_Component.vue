<template>
  <VCard class="active-users-modal" min-width="900">
    <VCardItem class="pa-4">
      <VCardTitle class="d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <VIcon
            icon="ri-user-line"
            color="primary"
            size="24"
            class="mr-3"
          />
          Usuarios Activos
        </div>
        <VBtn
          icon
          variant="text"
          color="error"
          size="small"
          @click="$emit('close')"
          aria-label="Cerrar"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>
      <VCardSubtitle>
        Lista de usuarios conectados actualmente al sistema
      </VCardSubtitle>
    </VCardItem>

    <VDivider />

    <VCardText class="pa-4">
      <VDataTable
        :headers="headers"
        :items="activeUsers"
        :items-per-page="5"
        class="text-no-wrap"
        :loading="isLoading"
      >
        <!-- Nombre del usuario -->
        <template #item.fullName="{ item }">
          <div class="d-flex align-center py-2">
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
              >{{ avatarText(item.fullName) }}</span>
            </VAvatar>
            <div class="d-flex flex-column ms-3">
              <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{ item.fullName }}</span>
              <small class="text-medium-emphasis">{{ item.email }}</small>
            </div>
          </div>
        </template>

        <!-- Rol del usuario -->
        <template #item.role="{ item }">
          <VChip
            :color="resolveRoleVariant(item.role).color"
            class="font-weight-medium"
            size="small"
            variant="tonal"
          >
            {{ resolveRoleVariant(item.role).text }}
          </VChip>
        </template>

        <!-- Hora de inicio -->
        <template #item.startTime="{ item }">
          <div class="d-flex align-center">
            <VIcon
              icon="ri-time-line"
              size="16"
              color="info"
              class="mr-2"
            />
            <span class="text-body-2">{{ formatTime(item.startTime) }}</span>
          </div>
        </template>

        <!-- Chats tomados -->
        <template #item.takenChats="{ item }">
          <div class="d-flex align-center">
            <VIcon
              icon="ri-chat-3-line"
              size="16"
              color="success"
              class="mr-2"
            />
            <VChip
              :color="item.takenChats > 0 ? 'success' : 'default'"
              size="small"
              variant="tonal"
            >
              {{ item.takenChats }}
            </VChip>
          </div>
        </template>

        <!-- Acciones -->
        <template #item.actions="{ item }">
          <div class="d-flex gap-2">
            <VBtn
              icon
              variant="text"
              size="small"
              color="info"
              @click="viewUserDetails(item)"
            >
              <VIcon icon="ri-eye-line" />
              <VTooltip activator="parent" location="top">
                Ver detalles
              </VTooltip>
            </VBtn>

            <VBtn
              icon
              variant="text"
              size="small"
              color="primary"
              @click="viewStatistics(item)"
            >
              <VIcon icon="ri-bar-chart-line" />
              <VTooltip activator="parent" location="top">
                Estadísticas
              </VTooltip>
            </VBtn>

            <VBtn
              icon
              variant="text"
              size="small"
              color="warning"
              @click="viewTracking(item)"
            >
              <VIcon icon="ri-route-line" />
              <VTooltip activator="parent" location="top">
                Seguimiento
              </VTooltip>
            </VBtn>
          </div>
        </template>

        <!-- Estado de carga -->
        <template #loading>
          <VSkeletonLoader
            v-for="n in 5"
            :key="n"
            type="table-row-divider"
            class="border-0"
          />
        </template>

        <!-- Sin datos -->
        <template #no-data>
          <div class="text-center py-8">
            <VIcon
              icon="ri-user-unfollow-line"
              size="48"
              color="disabled"
              class="mb-4"
            />
            <p class="text-body-1 text-medium-emphasis">
              No hay usuarios activos en este momento
            </p>
          </div>
        </template>
      </VDataTable>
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
          Total de usuarios activos: {{ activeUsers.length }}
        </span>
      </div>

      <div class="d-flex gap-2">
        <VBtn
          variant="outlined"
          color="secondary"
          prepend-icon="ri-refresh-line"
          size="small"
          @click="refreshData"
          :loading="isLoading"
        >
          Actualizar
        </VBtn>

        <VBtn
          color="primary"
          prepend-icon="ri-download-2-line"
          size="small"
          @click="exportData"
        >
          Exportar
        </VBtn>
      </div>
    </VCardActions>
  </VCard>

  <!-- Modal de detalles de usuario -->
  <viewDetailUser_Component
    v-model="showUserDetail"
    :user-info="selectedUser"
    @close="showUserDetail = false"
  />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { $api } from '@/utils/api'
import viewDetailUser_Component from './viewDetailUser_Component.vue'

// Definir eventos emitidos
defineEmits(['close'])

// Variables reactivas
const isLoading = ref(false)
const activeUsers = ref([])
const showUserDetail = ref(false)
const selectedUser = ref(null)

// Headers de la tabla
const headers = [
  {
    title: 'NOMBRE',
    key: 'fullName',
    sortable: true,
  },
  {
    title: 'ROL',
    key: 'role',
    sortable: true,
  },
  {
    title: 'HORA DE INICIO',
    key: 'startTime',
    sortable: true,
  },
  {
    title: 'EN ATENCIÓN',
    key: 'takenChats',
    sortable: true,
  },
  {
    title: 'ACCIONES',
    key: 'actions',
    sortable: false,
    width: '150px',
  },
]

// Datos de prueba (reemplazar con API real)
const mockUsers = [
  {
    id: 1,
    fullName: 'Juan Pérez',
    email: 'juan.perez@empresa.com',
    role: 'agent',
    startTime: '2025-01-17T08:30:00',
    takenChats: 5,
    avatar: null,
  },
  {
    id: 2,
    fullName: 'María García',
    email: 'maria.garcia@empresa.com',
    role: 'agent',
    startTime: '2025-01-17T09:15:00',
    takenChats: 3,
    avatar: null,
  },
  {
    id: 3,
    fullName: 'Carlos López',
    email: 'carlos.lopez@empresa.com',
    role: 'supervisor',
    startTime: '2025-01-17T07:45:00',
    takenChats: 8,
    avatar: null,
  },
  {
    id: 4,
    fullName: 'Ana Martínez',
    email: 'ana.martinez@empresa.com',
    role: 'agent',
    startTime: '2025-01-17T10:00:00',
    takenChats: 1,
    avatar: null,
  },
]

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
      return {
        color: 'secundary',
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

// Funci�n para obtener usuarios activos (API)
const fetchActiveUsers = async () => {
  try {
    isLoading.value = true

    // Aqu� har�as la llamada real a la API
    // const response = await $api('endpoint/active-users', { method: 'GET' })

    // Por ahora usamos datos mock
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simular delay
    activeUsers.value = mockUsers

  } catch (error) {
    console.error('Error al obtener usuarios activos:', error)
    activeUsers.value = []
  } finally {
    isLoading.value = false
  }
}

// Acciones de la tabla
const viewUserDetails = (user) => {
  selectedUser.value = user
  showUserDetail.value = true
}

const viewStatistics = (user) => {
  console.log('Ver estadísticas de:', user.fullName)
  // Implementar lógica para ver estadísticas
}

const viewTracking = (user) => {
  console.log('Ver seguimiento de:', user.fullName)
  // Implementar lógica para ver seguimiento
}

const refreshData = () => {
  fetchActiveUsers()
}

const exportData = () => {
  console.log('Exportar datos de usuarios activos')
  // Implementar l�gica de exportaci�n
}

// Cargar datos al montar el componente
onMounted(() => {
  fetchActiveUsers()
})
</script>

<style scoped>
.active-users-modal {
  border-radius: 16px;
  max-height: 80vh;
  overflow: hidden;
}

.active-users-modal :deep(.v-data-table) {
  border-radius: 0;
}

.active-users-modal :deep(.v-data-table__wrapper) {
  max-height: 60vh;
  overflow-y: auto;
}

/* Responsive adjustments */
@media (max-width: 600px) {
  .active-users-modal {
    margin: 16px;
    max-height: 90vh;
  }

  .active-users-modal :deep(.v-data-table__wrapper) {
    max-height: 50vh;
  }
}
</style>
