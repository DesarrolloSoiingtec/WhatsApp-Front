<template>
  <VCard class="event-modal-card">
    <VCardItem>
      <VCardTitle class="d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <VIcon
            icon="ri-calendar-event-line"
            color="primary"
            size="24"
            class="mr-3"
          />
          Actualización de servicios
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
    </VCardItem>

    <VDivider />

    <VCardText class="pa-6">
      <div class="event-content">
        <!-- Header del evento -->
        <div class="event-header mb-6">
          <div class="d-flex align-center mb-4">
            <VIcon
              icon="ri-time-line"
              color="warning"
              size="20"
              class="mr-2"
            />
            <VChip
              color="warning"
              variant="tonal"
              size="small"
            >
              Agendado
            </VChip>
          </div>

          <h2 class="text-h5 font-weight-bold mb-2">
            Actualización programada del sistema
          </h2>

          <p class="text-body-1 text-medium-emphasis mb-4">
            Hemos programado una actualización importante de nuestros servicios para mejorar el rendimiento
            y añadir nuevas funcionalidades a la plataforma.
          </p>
        </div>

        <!-- Detalles del evento -->
        <div class="event-details mb-6">
          <VRow>
            <VCol cols="12" sm="6">
              <div class="detail-item">
                <div class="d-flex align-center mb-2">
                  <VIcon
                    icon="ri-calendar-line"
                    color="primary"
                    size="18"
                    class="mr-2"
                  />
                  <span class="text-body-2 font-weight-medium">Fecha y hora</span>
                </div>
                <p class="text-body-1 ml-6">05 de Agosto, 2025 - 10:00 AM</p>
              </div>
            </VCol>

            <VCol cols="12" sm="6">
              <div class="detail-item">
                <div class="d-flex align-center mb-2">
                  <VIcon
                    icon="ri-timer-line"
                    color="info"
                    size="18"
                    class="mr-2"
                  />
                  <span class="text-body-2 font-weight-medium">Duración estimada</span>
                </div>
                <p class="text-body-1 ml-6">2-3 horas aproximadamente</p>
              </div>
            </VCol>
          </VRow>
        </div>

        <!-- Impacto en los servicios -->
        <div class="service-impact mb-6">
          <h3 class="text-h6 font-weight-medium mb-3">
            <VIcon
              icon="ri-service-line"
              color="error"
              size="20"
              class="mr-2"
            />
            Impacto en los servicios
          </h3>

          <VAlert
            type="warning"
            variant="tonal"
            class="mb-4"
          >
            <template #title>
              Interrupción temporal del servicio
            </template>
            Durante la actualización, algunos servicios podrían experimentar interrupciones temporales.
          </VAlert>

          <div class="services-list">
            <VList>
              <VListItem
                v-for="(service, index) in affectedServices"
                :key="index"
                class="service-item"
              >
                <template #prepend>
                  <VIcon
                    :icon="service.icon"
                    :color="service.status === 'affected' ? 'error' : 'success'"
                    size="20"
                  />
                </template>

                <VListItemTitle class="font-weight-medium">
                  {{ service.name }}
                </VListItemTitle>

                <VListItemSubtitle>
                  {{ service.description }}
                </VListItemSubtitle>

                <template #append>
                  <VChip
                    :color="service.status === 'affected' ? 'error' : 'success'"
                    variant="tonal"
                    size="small"
                  >
                    {{ service.status === 'affected' ? 'Afectado' : 'Normal' }}
                  </VChip>
                </template>
              </VListItem>
            </VList>
          </div>
        </div>

        <!-- Acciones recomendadas -->
        <div class="recommended-actions">
          <h3 class="text-h6 font-weight-medium mb-3">
            <VIcon
              icon="ri-lightbulb-line"
              color="info"
              size="20"
              class="mr-2"
            />
            Acciones recomendadas
          </h3>

          <div class="actions-list">
            <div
              v-for="(action, index) in recommendedActions"
              :key="index"
              class="action-item d-flex align-start mb-3"
            >
              <VIcon
                icon="ri-check-line"
                color="success"
                size="16"
                class="mr-3 mt-1"
              />
              <p class="text-body-2 mb-0">{{ action }}</p>
            </div>
          </div>
        </div>
      </div>
    </VCardText>

    <VDivider />

    <VCardActions class="pa-4 justify-space-between">
      <VBtn
        variant="text"
        color="primary"
        prepend-icon="ri-notification-line"
        @click="toggleNotifications"
      >
        {{ notificationsEnabled ? 'Desactivar' : 'Activar' }} notificaciones
      </VBtn>

      <div class="d-flex ga-2">
        <VBtn
          variant="text"
          color="secondary"
          @click="$emit('close')"
        >
          Cerrar
        </VBtn>

        <VBtn
          color="primary"
          prepend-icon="ri-calendar-line"
          @click="addEventToCalendar"
        >
          Añadir al calendario
        </VBtn>
      </div>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref } from 'vue'

// Definir eventos emitidos
defineEmits(['close'])

// Estado de notificaciones
const notificationsEnabled = ref(true)

// Servicios afectados por la actualización
const affectedServices = [
  {
    name: 'Sistema de correos',
    description: 'Envío y recepción de correos electrónicos',
    icon: 'ri-mail-line',
    status: 'affected'
  },
  {
    name: 'Dashboard y reportes',
    description: 'Visualización de métricas y estadísticas',
    icon: 'ri-dashboard-line',
    status: 'affected'
  },
  {
    name: 'Gestión de usuarios',
    description: 'Administración de cuentas y permisos',
    icon: 'ri-user-settings-line',
    status: 'normal'
  },
  {
    name: 'Facturación',
    description: 'Sistema de facturación y pagos',
    icon: 'ri-bill-line',
    status: 'normal'
  }
]

// Acciones recomendadas
const recommendedActions = [
  'Guarda tu trabajo actual antes de la actualización',
  'Descarga cualquier reporte importante que necesites',
  'Informa a tu equipo sobre la interrupción temporal',
  'Revisa las nuevas funcionalidades después de la actualización'
]

// Función para alternar notificaciones
const toggleNotifications = () => {
  notificationsEnabled.value = !notificationsEnabled.value

  // Aquí podrías agregar lógica para guardar la preferencia del usuario
  console.log(`Notificaciones ${notificationsEnabled.value ? 'activadas' : 'desactivadas'}`)
}

// Función para agregar evento al calendario
const addEventToCalendar = () => {
  const event = {
    title: 'Actualización de servicios - Hermes',
    start: '2025-08-05T10:00:00',
    end: '2025-08-05T13:00:00',
    description: 'Actualización programada del sistema. Algunos servicios podrían experimentar interrupciones temporales.'
  }

  // Crear URL para Google Calendar
  const startDate = '20250805T100000Z'
  const endDate = '20250805T130000Z'
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(event.description)}`

  window.open(googleCalendarUrl, '_blank')
}
</script>

<style scoped>
.event-modal-card {
  border-radius: 16px;
  max-height: 80vh;
  overflow-y: auto;
}

.event-content {
  max-height: 60vh;
  overflow-y: auto;
}

.event-header {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
  padding-bottom: 24px;
}

.detail-item {
  padding: 16px;
  background-color: rgba(var(--v-theme-primary), 0.05);
  border-radius: 8px;
  height: 100%;
}

.service-impact {
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.1);
  padding-bottom: 24px;
}

.services-list .v-list {
  background-color: transparent;
}

.service-item {
  padding: 12px 16px;
  margin-bottom: 8px;
  background-color: rgba(var(--v-theme-surface), 0.8);
  border-radius: 8px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.1);
}

.service-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.05);
}

.actions-list {
  background-color: rgba(var(--v-theme-info), 0.05);
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid rgb(var(--v-theme-info));
}

.action-item {
  transition: all 0.2s ease;
}

/* Responsive */
@media (max-width: 600px) {
  .event-modal-card {
    margin: 16px;
    max-height: 90vh;
  }

  .event-content {
    max-height: 70vh;
  }

  .detail-item {
    margin-bottom: 16px;
  }
}

/* Tema oscuro */
@media (prefers-color-scheme: dark) {
  .detail-item {
    background-color: rgba(var(--v-theme-primary), 0.1);
  }

  .service-item {
    background-color: rgba(var(--v-theme-surface), 0.4);
  }

  .actions-list {
    background-color: rgba(var(--v-theme-info), 0.1);
  }
}
</style>