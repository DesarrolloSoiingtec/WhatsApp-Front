<template>
  <div class="dashboard-container">
    <!-- Header profesional -->
    <VCard class="dashboard-header mb-8" elevation="0" variant="outlined">
      <VCardText class="pa-6">
        <div class="d-flex justify-space-between align-center">
          <div>
            <h1 class="text-h4 font-weight-bold text-primary mb-1">Dashboard</h1>
            <p class="text-body-1 text-medium-emphasis mb-0">{{ getCurrentDateTime() }}</p>
          </div>
          <div class="d-flex align-center ga-4">
            <VTextField
              v-model="startDate"
              type="date"
              variant="outlined"
              density="compact"
              hide-details
              label="Fecha inicial"
              class="date-picker"
            />
            <VTextField
              v-model="endDate"
              type="date"
              variant="outlined"
              density="compact"
              hide-details
              label="Fecha final"
              class="date-picker"
            />
            <VBtn
              variant="outlined"
              color="primary"
              prepend-icon="ri-download-line"
              size="small"
            >
              Exportar
            </VBtn>
            <VAvatar
              size="40"
              color="primary"
              variant="tonal"
            >
              <VImg v-if="userAvatar" :src="userAvatar" />
              <VIcon v-else icon="ri-user-line" />
            </VAvatar>
          </div>
        </div>
      </VCardText>
    </VCard>

    <!-- Métricas del Dashboard -->
    <VCard class="mb-6" elevation="0" variant="outlined">
    <!-- Estados de conversación en tiempo real -->
    <VCardItem class="pb-4" style="margin-bottom: -15px;">
      <VCardTitle class="text-h6 font-weight-medium">Estados de conversación en tiempo real</VCardTitle>
      <VCardSubtitle>Monitoreo de actividad de chats</VCardSubtitle>
    </VCardItem>

    <VCardText class="pa-4">
      <VRow>
        <!-- Chats activos -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-chat-3-line" color="success" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ chatMetrics[0].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ chatMetrics[0].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ chatMetrics[0].title }}</p>
                <p class="text-caption text-disabled">{{ chatMetrics[0].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Chats en flujo (Bot) -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-robot-line" color="info" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ chatMetrics[2].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ chatMetrics[2].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ chatMetrics[2].title }}</p>
                <p class="text-caption text-disabled">{{ chatMetrics[2].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Chats pendientes -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-chat-poll-line" color="warning" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ chatMetrics[1].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ chatMetrics[1].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ chatMetrics[1].title }}</p>
                <p class="text-caption text-disabled">{{ chatMetrics[1].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Chats en espera -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-time-line" color="error" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ chatMetrics[3].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ chatMetrics[3].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ chatMetrics[3].title }}</p>
                <p class="text-caption text-disabled">{{ chatMetrics[3].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </VCardText>

    <div class="py-2">
      <!-- Línea de separación entre secciones -->
      <VDivider />
    </div>

    <!-- Métricas generales de rendimiento -->
    <VCardItem class="pt-4 pb-0" style="margin-top: -5px;">
      <VCardTitle class="text-h6 font-weight-medium">Métricas de rendimiento</VCardTitle>
      <VCardSubtitle>Análisis de conversaciones y satisfacción</VCardSubtitle>
    </VCardItem>

    <VCardText class="pa-4" style="margin-bottom: 8px;">
      <VRow>
        <!-- Conversaciones iniciadas -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-chat-new-line" color="info" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ metrics[0].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ metrics[0].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ metrics[0].title }}</p>
                <p class="text-caption text-disabled">{{ metrics[0].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Conversaciones finalizadas -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-chat-check-line" color="success" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ metrics[1].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ metrics[1].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ metrics[1].title }}</p>
                <p class="text-caption text-disabled">{{ metrics[1].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Nivel de satisfacción -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-emotion-happy-line" color="warning" size="24" />
                  <VChip color="success" variant="tonal" size="small" prepend-icon="ri-arrow-up-line">
                    {{ metrics[2].change }}
                  </VChip>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ metrics[2].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ metrics[2].title }}</p>
                <p class="text-caption text-disabled">{{ metrics[2].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>

        <!-- Usuarios activos -->
        <VCol cols="12" sm="6" md="3">
          <VCard class="metric-card" elevation="0" variant="outlined" @click="showActiveUsersDialog = true">
            <VCardText class="pa-6">
              <div v-if="isLoadingMetrics" class="skeleton-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VSkeletonLoader type="avatar" width="24" height="24" />
                  <VSkeletonLoader type="chip" width="60" height="24" />
                </div>
                <VSkeletonLoader type="heading" class="mb-2" width="80%" />
                <VSkeletonLoader type="text" width="100%" class="mb-1" />
                <VSkeletonLoader type="text" width="60%" />
              </div>
              <div v-else class="metric-content">
                <div class="d-flex align-center justify-space-between mb-3">
                  <VIcon icon="ri-user-line" color="primary" size="24" />
                  <VBtn
                    icon
                    variant="text"
                    size="small"
                    class="warning-button"
                    @click="() => {}"
                  >
                    <VIcon icon="ri-error-warning-line" color="error" size="20" />
                  </VBtn>
                </div>
                <h3 class="text-h5 font-weight-bold mb-1">{{ metrics[3].value }}</h3>
                <p class="text-body-2 text-medium-emphasis mb-0">{{ metrics[3].title }}</p>
                <p class="text-caption text-disabled">{{ metrics[3].subtitle }}</p>
              </div>
            </VCardText>
          </VCard>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>

    <!-- Acciones rápidas -->
    <VCard class="mb-6" elevation="0" variant="outlined">
      <VCardItem>
        <VCardTitle class="text-h6 font-weight-medium">Acciones Rápidas</VCardTitle>
      </VCardItem>
      <VCardText>
        <VRow>
          <VCol
            v-for="(action, index) in quickActions"
            :key="index"
            cols="12"
            sm="6"
            md="3"
          >
            <VBtn
              :color="action.color"
              variant="tonal"
              size="large"
              block
              class="quick-action-btn"
              @click="navigateTo(action.route)"
            >
              <VIcon :icon="action.icon" start />
              {{ action.title }}
            </VBtn>
          </VCol>
        </VRow>
      </VCardText>
    </VCard>

    <!-- Actividad reciente -->
    <VRow>
      <VCol cols="12" md="8">
        <VCard elevation="0" variant="outlined">
          <VCardItem>
            <VCardTitle class="text-h6 font-weight-medium">Blog y noticias</VCardTitle>
            <template #append>
              <VBtn
                variant="text"
                color="primary"
                size="small"
                append-icon="ri-arrow-right-line"
              >
                Ver todo
              </VBtn>
            </template>
          </VCardItem>
          <VDivider />
          <VCardText class="pa-0">
            <VList lines="two">
              <VListItem
                v-for="(activity, index) in recentActivity"
                :key="index"
                class="activity-item"
                :class="{ 'clickable': activity.clickable }"
                @click="handleActivityClick(activity)"
              >
                <template #prepend>
                  <VAvatar
                    :color="activity.color"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon :icon="activity.icon" />
                  </VAvatar>
                </template>
                <VListItemTitle class="font-weight-medium">
                  {{ activity.title }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ activity.description }}
                </VListItemSubtitle>
                <template #append>
                  <span class="text-caption text-disabled">{{ activity.time }}</span>
                </template>
              </VListItem>
            </VList>
          </VCardText>
        </VCard>
      </VCol>

      <VCol cols="12" md="4">
        <VCard elevation="0" variant="outlined" class="h-100">
          <VCardItem>
            <VCardTitle class="text-h6 font-weight-medium">Recursos utilizados</VCardTitle>
          </VCardItem>
          <VDivider />
          <VCardText>
            <div class="system-info">
              <div class="info-item mb-4">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 font-weight-medium">Tasa de finalización</span>
                  <span class="text-body-2 font-weight-bold">{{ calculateCompletionPercentage() }}%</span>
                </div>
                <VProgressLinear
                  :model-value="parseFloat(calculateCompletionPercentage())"
                  color="success"
                  height="6"
                  rounded
                />
              </div>

              <div class="info-item mb-4">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 font-weight-medium">Satisfacción promedio</span>
                  <span class="text-body-2 font-weight-bold">{{ metrics[2].value }}</span>
                </div>
                <VProgressLinear
                  :model-value="parseFloat(metrics[2].value.replace('%', ''))"
                  color="warning"
                  height="6"
                  rounded
                />
              </div>

              <div class="info-item">
                <div class="d-flex justify-space-between align-center mb-2">
                  <span class="text-body-2 font-weight-medium">Capacidad del sistema</span>
                  <span class="text-body-2 font-weight-bold">85%</span>
                </div>
                <VProgressLinear
                  :model-value="85"
                  color="info"
                  height="6"
                  rounded
                />
              </div>
            </div>
          </VCardText>
        </VCard>
      </VCol>
    </VRow>

    <!-- Modal de Próxima Fecha de Pago -->
    <VDialog
      v-model="showPaymentDialog"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardItem>
          <VCardTitle class="d-flex align-center mb-3 justify-space-between">
            <div class="d-flex align-center">
              <VIcon
                icon="ri-calendar-schedule-line"
                color="warning"
                size="24"
                class="mr-3"
              />
              Próxima fecha de pago
            </div>
            <VBtn
              icon
              variant="text"
              color="error"
              size="small"
              @click="showPaymentDialog = false"
              aria-label="Cerrar"
            >
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>
        </VCardItem>

        <VDivider />

        <VCardText class="pa-6">
          <div class="text-center">
            <VIcon
              icon="ri-calendar-check-line"
              size="64"
              color="warning"
              class="mb-4"
            />
            <h3 class="text-h5 font-weight-bold mb-3">
              Tu próxima fecha de pago es:
            </h3>
            <VChip
              color="warning"
              variant="tonal"
              size="large"
              class="mb-4 payment-date-chip"
            >
              <VIcon icon="ri-calendar-line" start />
              1 de Septiembre, 2025
            </VChip>
            <p class="text-body-1 text-medium-emphasis mb-0">
              Te enviaremos un recordatorio por correo electrónico 3 días antes de la fecha de vencimiento.
            </p>
          </div>
        </VCardText>

        <VDivider />

        <VCardActions class="pa-4 justify-center">
          <VBtn
            color="primary"
            variant="text"
            prepend-icon="ri-calendar-line"
            @click="addToCalendar"
          >
            Añadir al calendario
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Modal de Actualización de Servicios -->
    <VDialog
      v-model="showEventDialog"
      max-width="700"
      persistent
    >
      <eventPageComponent @close="showEventDialog = false" />
    </VDialog>

    <!-- Modal de Usuarios Activos -->
    <VDialog
      v-model="showActiveUsersDialog"
      max-width="800"
      persistent
    >
      <activeUserComponent @close="showActiveUsersDialog = false" />
    </VDialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'
import eventPageComponent from './eventPageComponent.vue'
import activeUserComponent from './activeUser_Component.vue'

const router = useRouter()

// Referencias para datos del usuario
const userAvatar = ref(null)
const userDisplayName = ref('Usuario')
const startDate = ref('')
const endDate = ref('')
const isLoadingMetrics = ref(true)
const showPaymentDialog = ref(false)
const showEventDialog = ref(false)
const showActiveUsersDialog = ref(false)

// Métricas principales (reactivas)
const metrics = ref([
  {
    title: 'Conversaciones iniciadas',
    subtitle: 'Entre fechas',
    value: '0',
    icon: 'ri-chat-new-line',
    color: 'info',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Conversaciones finalizadas',
    subtitle: 'Entre fechas',
    value: '7',
    icon: 'ri-chat-check-line',
    color: 'success',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Nivel de satisfacción',
    subtitle: 'Promedio general',
    value: '0%',
    icon: 'ri-emotion-happy-line',
    color: 'warning',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Usuarios activos',
    subtitle: 'En línea ahora',
    value: '2',
    icon: 'ri-user-line',
    color: 'primary',
    change: '+0%',
    trend: 'up'
  }
])

// Métricas secundarias (estado de chats)
const chatMetrics = ref([
  {
    title: 'Chats activos',
    subtitle: 'En conversación',
    value: '2',
    icon: 'ri-chat-3-line',
    color: 'success',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Chats pendientes',
    subtitle: 'Esperando respuesta',
    value: '2',
    icon: 'ri-chat-poll-line',
    color: 'warning',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Chats en flujo',
    subtitle: 'Bot automatizado',
    value: '0',
    icon: 'ri-robot-line',
    color: 'info',
    change: '+0%',
    trend: 'up'
  },
  {
    title: 'Chats en espera',
    subtitle: 'Cola de atención',
    value: '0',
    icon: 'ri-time-line',
    color: 'error',
    change: '+0%',
    trend: 'up'
  }
])

// Función para obtener información adicional del dashboard
const fetchDashboardInformation = async () => {
  try {
    isLoadingMetrics.value = true

    const response = await $api('e1443c71-e53d-4db5-92e9-7006be0f2430/dashboard/information', {
      method: 'GET',
      params: {
        fecha_inicial: startDate.value,
        fecha_final: endDate.value
      }
    })

    console.log('Información del dashboard recibida:', response)

    // Simular un pequeño delay para mostrar mejor el skeleton
    await new Promise(resolve => setTimeout(resolve, 800))

    // Actualizar las métricas con los datos recibidos
    if (response && response.data) {
      const data = response.data

      // Función para formatear números con comas
      const formatNumber = (num) => {
        return new Intl.NumberFormat('es-ES').format(num)
      }

      // Actualizar métricas con datos reales disponibles
      metrics.value[0].value = formatNumber(data.total_conversations || 0)
      metrics.value[0].subtitle = `${data.total_conversations || 0} entre fechas`

      // Mientras no tengamos más datos, mantener valores por defecto
      metrics.value[1].value = '0'
      metrics.value[1].subtitle = '0 entre fechas'

      metrics.value[2].value = '0%'
      metrics.value[2].subtitle = 'Promedio general'

      metrics.value[3].value = '0'
      metrics.value[3].subtitle = 'En línea ahora'
    }

    return response
  } catch (error) {
    console.error('Error al obtener información del dashboard:', error)
    return null
  } finally {
    isLoadingMetrics.value = false
  }
}

// Función para obtener datos del dashboard
const fetchDashboardData = async () => {
  try {
    isLoadingMetrics.value = true

    const response = await $api('4e975d0e-1021-45bf-acc8-bd5499a2afaf/dashboard/data', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener información del dashboard:', response)
      }
    })

    console.log('Datos del dashboard recibidos:', response)

    // Simular un pequeño delay para mostrar mejor el skeleton (opcional)
    await new Promise(resolve => setTimeout(resolve, 800))

    // Actualizar las métricas con los datos recibidos
    if (response) {
      // Función para formatear números con comas
      const formatNumber = (num) => {
        return new Intl.NumberFormat('es-ES').format(num)
      }

      // Actualizar Conversaciones iniciadas
      metrics.value[0].value = formatNumber(response.conversaciones_iniciadas || 0)
      metrics.value[0].subtitle = `${response.conversaciones_iniciadas || 0} entre fechas`

      // Actualizar Conversaciones finalizadas
      metrics.value[1].value = formatNumber(response.conversaciones_finalizadas || 0)
      metrics.value[1].subtitle = `${response.conversaciones_finalizadas || 0} entre fechas`

      // Actualizar Nivel de satisfacción (como porcentaje)
      const satisfaccion = response.nivel_satisfaccion || 0
      metrics.value[2].value = `${satisfaccion}%`
      metrics.value[2].subtitle = `Promedio general`

      // Actualizar Usuarios activos
      metrics.value[3].value = formatNumber(response.usuarios_activos || 0)
      metrics.value[3].subtitle = `En línea ahora`

      // Actualizar métricas de estado de chats
      chatMetrics.value[0].value = formatNumber(data.chats_activos || 0)
      chatMetrics.value[0].subtitle = `En conversación`

      chatMetrics.value[1].value = formatNumber(data.chats_pendientes || 0)
      chatMetrics.value[1].subtitle = `Esperando respuesta`

      chatMetrics.value[2].value = formatNumber(data.chats_en_flujo || 0)
      chatMetrics.value[2].subtitle = `Bot automatizado`

      chatMetrics.value[3].value = formatNumber(data.chats_en_espera || 0)
      chatMetrics.value[3].subtitle = `Cola de atención`
    }

  } catch (error) {
    console.error('Error en la petición del dashboard:', error)
  } finally {
    isLoadingMetrics.value = false
  }
}

// Cargar datos del usuario desde localStorage al montar el componente
onMounted(() => {
  try {
    const userDataStr = localStorage.getItem('user')
    if (userDataStr) {
      const userData = JSON.parse(userDataStr)
      if (userData.avatar_url) {
        userAvatar.value = userData.avatar_url
      }
      if (userData.name) {
        userDisplayName.value = userData.name
      }
    }
  } catch (error) {
    console.error('Error al cargar datos del usuario:', error)
  }

  // Establecer fechas por defecto (últimos 7 días) usando fecha local
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(today.getDate() - 7)
  const sevenYear = sevenDaysAgo.getFullYear()
  const sevenMonth = String(sevenDaysAgo.getMonth() + 1).padStart(2, '0')
  const sevenDay = String(sevenDaysAgo.getDate()).padStart(2, '0')

  endDate.value = `${year}-${month}-${day}`
  startDate.value = `${sevenYear}-${sevenMonth}-${sevenDay}`

  // Obtener datos del dashboard
  // fetchDashboardData() // Temporalmente deshabilitado - endpoint devuelve 404

  // Obtener información adicional del dashboard
  fetchDashboardInformation()
})

// Watcher para actualizar información cuando cambien las fechas
watch([startDate, endDate], () => {
  if (startDate.value && endDate.value) {
    fetchDashboardInformation()
  }
})

// Acciones rápidas
const quickActions = [
  {
    title: 'Nuevo Chat',
    icon: 'ri-chat-new-line',
    color: 'primary',
    route: '/chat'
  },
  {
    title: 'Administrar IA',
    icon: 'ri-robot-line',
    color: 'success',
    route: '/ai-management'
  },
  {
    title: 'Ver Reportes',
    icon: 'ri-bar-chart-line',
    color: 'info',
    route: '/reports'
  },
  {
    title: 'Configuración',
    icon: 'ri-settings-line',
    color: 'warning',
    route: '/settings'
  }
]

// Actividad reciente
const recentActivity = [
  {
    title: 'Actualización de servicios',
    description: 'Agendado para: 05/08/2025 10:00 AM',
    time: 'Hace 2h',
    icon: 'ri-folder-add-line',
    color: 'primary',
    clickable: true,
    action: 'showEventDialog'
  },
  {
    title: 'Próxima fecha de pago',
    description: 'Recordar: 06/09/2025',
    time: 'Hace 4h',
    icon: 'ri-calendar-schedule-line',
    color: 'warning',
    clickable: true,
    action: 'showPaymentDialog'
  },
  {
    title: 'Factura generada',
    description: 'Ya puedes acceder a tu factura de Julio de 2025',
    time: 'Hace 1d',
    icon: 'ri-file-text-line',
    color: 'info',
    clickable: true,
    url: 'https://documentview.siigo.com/document?data=XOtJbdH5f5r7GKfl2NDfrjF3pF%2FgqL%2F4i4jiWqHobVZ621RUlQUg61K421ab0%2BHhMdhLN0rSbYwEFzSXKWaBIEhR%2B2UudjEm5sKysnJ6LcLAup1xQpZwYxMSRvF3WivX&extraFields=MjpTT0xVQ0lPTkVTSU5GT1JNQVRJQ0FTRUlOR0VOSUVSSUFERVRFTEVDT01VTklDQUNJT05FU1NBUzoxMjkyMjE5OkZhbHNlOjlkYWZmNzhiLTdjZGYtNDg2Yy1hOWUzLWEzZThiZjhkNTZjNjpGYWxzZQ%3D%3D'
  }
]

// Obtener fecha y hora actual formateada
const getCurrentDateTime = () => {
  const now = new Date()
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }
  return now.toLocaleDateString('es-ES', options)
}

// Función para navegar a rutas
const navigateTo = (route) => {
  router.push(route)
}

// Función para manejar clics en elementos de actividad
const handleActivityClick = (activity) => {
  if (activity.clickable && activity.url) {
    window.open(activity.url, '_blank')
  } else if (activity.clickable && activity.action === 'showPaymentDialog') {
    showPaymentDialog.value = true
  } else if (activity.clickable && activity.action === 'showEventDialog') {
    showEventDialog.value = true
  }
}

// Función para calcular el porcentaje de finalización de conversaciones
const calculateCompletionPercentage = () => {
  const iniciadas = parseInt(metrics.value[0].value.replace(/,/g, '')) || 0
  const finalizadas = parseInt(metrics.value[1].value.replace(/,/g, '')) || 0

  if (iniciadas === 0) return '0'

  const percentage = (finalizadas / iniciadas) * 100
  return percentage.toFixed(1)
}

// Función para agregar recordatorio al calendario
const addToCalendar = () => {
  const event = {
    title: 'Fecha de Pago - Hermes',
    start: '2025-09-01',
    description: 'Recordatorio: Próxima fecha de pago del servicio'
  }

  // Crear URL para Google Calendar
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=20250901/20250901&details=${encodeURIComponent(event.description)}`

  window.open(googleCalendarUrl, '_blank')
  showPaymentDialog.value = false
}

definePage({
  meta: {
    permission: 'all'
  },
})
</script>

<style scoped>
/* Usar variables CSS de Vuetify para soporte de temas */
.dashboard-container {
  padding: 24px;
  background-color: rgb(var(--v-theme-background));
  min-height: 100vh;
}

.dashboard-header {
  background-color: rgb(var(--v-theme-surface));
  border-radius: 8px;
}

.date-picker {
  min-width: 150px;
}

.metric-card {
  transition: all 0.2s ease;
  background-color: rgb(var(--v-theme-surface));
  border: 1px solid rgba(var(--v-theme-on-surface), 0.20) !important;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.18);
  border-color: rgb(var(--v-theme-primary)) !important;
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.skeleton-content {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.metric-content {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.quick-action-btn {
  height: 56px;
  font-weight: 500;
  text-transform: none;
  letter-spacing: normal;
}

.activity-item {
  padding: 16px 24px;
  transition: background-color 0.2s ease;
}

.activity-item.clickable {
  cursor: pointer;
}

.activity-item.clickable:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.activity-item:not(:last-child) {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.system-info .info-item {
  padding: 0;
}

.v-card {
  background-color: rgb(var(--v-theme-surface)) !important;
}

.text-h4 {
  color: rgb(var(--v-theme-on-surface));
}

.text-h6 {
  color: rgb(var(--v-theme-on-surface));
}

.text-medium-emphasis {
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.text-disabled {
  color: rgba(var(--v-theme-on-surface), 0.4);
}

/* Responsive adjustments */
@media (max-width: 960px) {
  .dashboard-container {
    padding: 16px;
  }

  .dashboard-header {
    padding: 16px;
  }

  .dashboard-header .d-flex {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}

.v-list-item:hover {
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}

.v-progress-linear {
  background-color: rgba(var(--v-theme-on-surface), 0.1);
}

/* Estilos para el modal de fecha de pago */
.payment-date-chip {
  font-size: 1.1rem;
  font-weight: 600;
  padding: 12px 24px;
  height: auto;
}

.v-dialog .v-card {
  border-radius: 16px;
}

.v-dialog .v-card-item {
  padding: 20px 24px 16px;
}

.v-dialog .v-card-actions {
  background-color: rgba(var(--v-theme-surface), 1);
}

/* Animación de pulso para el botón de advertencia */
.warning-button {
  position: relative;
}

.warning-button::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  background-color: rgba(var(--v-theme-error), 0.3);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: pulse-background 1.5s infinite ease-out;
  z-index: -1;
}

/* Hover con color error */
.warning-button:hover {
  background-color: rgba(var(--v-theme-error), 0.08) !important;
}

/* Asegurar altura consistente en las tarjetas */
.metric-card {
  cursor: pointer;
  height: 160px;
  display: flex;
  flex-direction: column;
}

.metric-card .v-card-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
}

.metric-content, .skeleton-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

@keyframes pulse-background {
  0% {
    transform: translate(-50%, -50%) scale(0.9);
    opacity: 0.6;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.1);
    opacity: 0.3;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.25);
    opacity: 0;
  }
}
</style>
