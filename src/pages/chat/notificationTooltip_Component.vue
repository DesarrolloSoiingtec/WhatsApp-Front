<template>
  <div
    v-if="show"
    class="notification-tooltip"
    :style="tooltipStyle"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- Header mejorado con gradiente y glassmorphism -->
    <div class="tooltip-header">
      <div class="header-content">
        <div class="header-icon-wrapper">
          <VIcon icon="ri-notification-line" size="18" class="header-icon" />
        </div>
        <span class="tooltip-title">Recordatorios</span>
      </div>
      <VChip
        v-if="reminders.length > 0"
        size="small"
        class="reminder-count-chip"
      >
        {{ reminders.length }}
      </VChip>
    </div>

    <!-- Contenido principal -->
    <div class="tooltip-content">
      <!-- Estado vacío mejorado -->
      <div v-if="reminders.length === 0" class="empty-state">
        <div class="empty-icon-wrapper">
          <VIcon icon="ri-calendar-check-line" size="48" class="empty-icon" />
        </div>
        <h4 class="empty-title">Todo al día</h4>
        <p class="empty-description">
          No tienes recordatorios pendientes
        </p>
      </div>

      <!-- Lista de recordatorios con diseño mejorado -->
      <div v-else class="reminders-list">
        <TransitionGroup name="reminder-list" tag="div">
          <div
            v-for="reminder in limitedReminders"
            :key="reminder.id"
            class="reminder-item"
          >
            <div class="reminder-left">
              <div class="priority-indicator" :class="`priority-${reminder.priority.toLowerCase()}`"></div>
            </div>
            
            <div class="reminder-content">
              <div class="reminder-main">
                <span class="reminder-name">{{ reminder.name }}</span>
                <VChip
                  :color="getPriorityColor(reminder.priority)"
                  size="x-small"
                  variant="tonal"
                  class="priority-chip"
                >
                  {{ reminder.priority }}
                </VChip>
              </div>

              <div class="reminder-details">
                <div class="detail-item">
                  <VIcon icon="ri-calendar-2-line" size="14" />
                  <span>{{ formatDate(reminder.date) }}</span>
                </div>
                <div class="detail-item">
                  <VIcon icon="ri-time-line" size="14" />
                  <span>{{ reminder.time }}</span>
                </div>
              </div>
            </div>

            <div class="reminder-actions">
              <VBtn
                icon
                size="x-small"
                variant="text"
                color="grey"
                class="action-btn"
              >
                <VIcon icon="ri-more-2-line" size="16" />
              </VBtn>
            </div>
          </div>
        </TransitionGroup>

        <!-- Footer con más recordatorios -->
        <div v-if="reminders.length > maxVisible" class="more-reminders">
          <VBtn
            variant="tonal"
            size="small"
            color="primary"
            class="view-more-btn"
            prepend-icon="ri-arrow-right-line"
            @click="openFullModal"
          >
            Ver {{ reminders.length - maxVisible }} más
          </VBtn>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'

// Props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  reminders: {
    type: Array,
    default: () => []
  },
  maxVisible: {
    type: Number,
    default: 3
  },
  position: {
    type: Object,
    default: () => ({ top: 0, left: 0 })
  }
})

// Emits
const emit = defineEmits(['open-full-modal', 'mouse-enter', 'mouse-leave'])

// Computed
const limitedReminders = computed(() => {
  return props.reminders.slice(0, props.maxVisible)
})

const tooltipStyle = computed(() => ({
  position: 'absolute',
  top: `${props.position.top - 53}px`,
  right: `${window.innerWidth - props.position.right - 140}px`,
  zIndex: 1500
}))

// Methods
function getPriorityColor(priority) {
  const colors = {
    'Baja': 'success',
    'Media': 'warning',
    'Alta': 'info',
    'Urgente': 'error'
  }
  return colors[priority] || 'primary'
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Hoy'
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return 'Mañana'
  } else {
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short'
    })
  }
}

function openFullModal() {
  emit('open-full-modal')
}

function handleMouseEnter() {
  emit('mouse-enter')
}

function handleMouseLeave() {
  emit('mouse-leave')
}
</script>

<style scoped>
.notification-tooltip {
  background: rgba(var(--v-theme-surface), 0.98);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.06);
  border-radius: 16px;
  box-shadow:
    0 20px 25px -5px rgba(var(--v-theme-on-surface), 0.1),
    0 10px 10px -5px rgba(var(--v-theme-on-surface), 0.04),
    0 0 0 1px rgba(var(--v-theme-surface), 0.5) inset;
  min-width: 340px;
  max-width: 400px;
  animation: tooltipSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}


@keyframes tooltipSlideIn {
  from {
    opacity: 0;
    transform: translateY(-12px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Header mejorado */
.tooltip-header {
  padding: 16px 20px;
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-primary), 0.08) 0%, 
    rgba(var(--v-theme-primary), 0.03) 100%);
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon-wrapper {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--v-theme-primary), 0.1);
  border-radius: 8px;
}

.header-icon {
  color: rgb(var(--v-theme-primary));
}

.tooltip-title {
  font-size: 16px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  letter-spacing: -0.02em;
}

.reminder-count-chip {
  background: linear-gradient(135deg, 
    rgb(var(--v-theme-primary)) 0%, 
    rgba(var(--v-theme-primary), 0.8) 100%);
  color: white;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.3);
}

/* Contenido principal */
.tooltip-content {
  max-height: 320px;
  overflow-y: auto;
  overflow-x: hidden;
}

/* Estado vacío mejorado */
.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon-wrapper {
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-success), 0.1) 0%, 
    rgba(var(--v-theme-success), 0.05) 100%);
  border-radius: 50%;
}

.empty-icon {
  color: rgb(var(--v-theme-success));
  opacity: 0.8;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0 0 8px 0;
  letter-spacing: -0.02em;
}

.empty-description {
  font-size: 14px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  margin: 0;
}

/* Lista de recordatorios mejorada */
.reminders-list {
  padding: 8px;
}

.reminder-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background: rgba(var(--v-theme-surface), 0.5);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.05);
  border-radius: 12px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.reminder-item:hover {
  background: rgba(var(--v-theme-primary), 0.05);
  border-color: rgba(var(--v-theme-primary), 0.2);
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.1);
}

.reminder-item:last-child {
  margin-bottom: 0;
}

.reminder-left {
  margin-right: 12px;
}

.priority-indicator {
  width: 4px;
  height: 32px;
  border-radius: 2px;
  transition: all 0.2s ease;
}

.priority-indicator.priority-baja {
  background: linear-gradient(180deg, 
    rgb(var(--v-theme-success)) 0%, 
    rgba(var(--v-theme-success), 0.6) 100%);
}

.priority-indicator.priority-media {
  background: linear-gradient(180deg, 
    rgb(var(--v-theme-warning)) 0%, 
    rgba(var(--v-theme-warning), 0.6) 100%);
}

.priority-indicator.priority-alta {
  background: linear-gradient(180deg,
    rgb(var(--v-theme-info)) 0%,
    rgba(var(--v-theme-info), 0.6) 100%);
}

.priority-indicator.priority-urgente {
  background: linear-gradient(180deg, 
    rgb(var(--v-theme-error)) 0%, 
    rgba(var(--v-theme-error), 0.6) 100%);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.reminder-content {
  flex: 1;
  min-width: 0;
}

.reminder-main {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.reminder-name {
  font-size: 14px;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  letter-spacing: -0.01em;
}

.priority-chip {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.reminder-details {
  display: flex;
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.detail-item .v-icon {
  color: rgba(var(--v-theme-on-surface), 0.4);
}

.reminder-actions {
  margin-left: 8px;
}

.action-btn {
  opacity: 0;
  transition: opacity 0.2s ease;
}

.reminder-item:hover .action-btn {
  opacity: 1;
}

/* Footer mejorado */
.more-reminders {
  padding: 12px;
  text-align: center;
  background: rgba(var(--v-theme-surface), 0.3);
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.05);
  margin: 8px -8px -8px;
}

.view-more-btn {
  font-weight: 500;
  letter-spacing: 0.02em;
  text-transform: none;
}

/* Animaciones de lista */
.reminder-list-enter-active,
.reminder-list-leave-active {
  transition: all 0.3s ease;
}

.reminder-list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.reminder-list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

/* Scrollbar personalizado mejorado */
.tooltip-content::-webkit-scrollbar {
  width: 6px;
}

.tooltip-content::-webkit-scrollbar-track {
  background: rgba(var(--v-theme-on-surface), 0.05);
  border-radius: 3px;
  margin: 8px 0;
}

.tooltip-content::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.15);
  border-radius: 3px;
  transition: background 0.2s ease;
}

.tooltip-content::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.25);
}

/* Responsive mejorado */
@media (max-width: 768px) {
  .notification-tooltip {
    min-width: 300px;
    max-width: 340px;
  }

  .tooltip-header {
    padding: 14px 16px;
  }

  .tooltip-title {
    font-size: 15px;
  }

  .reminder-name {
    font-size: 13px;
  }

  .detail-item {
    font-size: 11px;
  }
}

/* Micro-interacciones */
.reminder-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(var(--v-theme-primary), 0.05) 50%, 
    transparent 100%);
  opacity: 0;
  transform: translateX(-100%);
  transition: transform 0.6s ease;
}

.reminder-item:hover::before {
  opacity: 1;
  transform: translateX(100%);
}
</style>
