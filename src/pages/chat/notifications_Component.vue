<template>
  <VDialog
    v-model="isOpen"
    max-width="900"
    scrollable
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center pa-4">
        <span>Recordatorios</span>
        <VBtn
          icon
          variant="text"
          size="small"
          @click="close"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pa-4">
        <VTabs
          v-model="activeTab"
          color="primary"
          class="mb-6"
        >
          <VTab value="global">
            <VIcon icon="ri-global-line" class="me-2" />
            Globales
          </VTab>
          <VTab value="personal">
            <VIcon icon="ri-user-line" class="me-2" />
            Personales
          </VTab>
        </VTabs>

        <VWindow v-model="activeTab">
          <!-- Pestaña de Recordatorios Globales -->
          <VWindowItem value="global">
            <VCard variant="outlined">
              <VCardText class="text-center py-12">
                <VIcon icon="ri-global-line" size="64" color="primary" class="mb-4" />
                <h3 class="text-h5 mb-2">Recordatorios Globales</h3>
                <p class="text-medium-emphasis">
                  Esta funcionalidad estará disponible próximamente.
                  Aquí podrás gestionar recordatorios para toda la organización.
                </p>
              </VCardText>
            </VCard>
          </VWindowItem>

          <!-- Pestaña de Recordatorios Personales -->
          <VWindowItem value="personal">
            <VRow class="match-height">
              <!-- Formulario -->
              <VCol cols="12" md="6">
                <VCard variant="outlined" class="h-100">
                  <VCardTitle class="text-h6 pa-4">
                    <VIcon icon="ri-add-line" size="20" class="me-2" />
                    Nuevo Recordatorio
                  </VCardTitle>
                  
                  <VDivider />

                  <VCardText class="pa-4">
                    <VForm ref="personalForm" v-model="isFormValid">
                      <!-- Nombre del recordatorio -->
                      <VTextField
                        v-model="form.name"
                        label="Nombre del recordatorio"
                        :rules="[rules.required]"
                        density="comfortable"
                        variant="outlined"
                        class="mb-4"
                        prepend-inner-icon="ri-text-line"
                      />

                      <!-- Fila de Prioridad y Categoría -->
                      <VRow>
                        <VCol cols="12" sm="6">
                          <VSelect
                            v-model="form.priority"
                            label="Prioridad"
                            :items="priorityOptions"
                            density="comfortable"
                            variant="outlined"
                            prepend-inner-icon="ri-flag-line"
                          />
                        </VCol>
                        <VCol cols="12" sm="6">
                          <VSelect
                            v-model="form.category"
                            label="Categoría"
                            :items="categoryOptions"
                            density="comfortable"
                            variant="outlined"
                            prepend-inner-icon="ri-price-tag-3-line"
                          />
                        </VCol>
                      </VRow>

                      <!-- Fila de Fecha y Hora -->
                      <VRow class="mb-2">
                        <VCol cols="12" sm="6">
                          <VTextField
                            v-model="form.date"
                            label="Fecha"
                            type="date"
                            density="comfortable"
                            variant="outlined"
                            :rules="[rules.required]"
                            prepend-inner-icon="ri-calendar-line"
                          />
                        </VCol>
                        <VCol cols="12" sm="6">
                          <VTextField
                            v-model="form.time"
                            label="Hora"
                            type="time"
                            density="comfortable"
                            variant="outlined"
                            :rules="[rules.required]"
                            prepend-inner-icon="ri-time-line"
                          />
                        </VCol>
                      </VRow>

                      <!-- Recordar antes -->
                      <VSelect
                        v-model="form.remindBefore"
                        label="Recordar antes"
                        :items="remindOptions"
                        density="comfortable"
                        variant="outlined"
                        class="mb-4"
                        prepend-inner-icon="ri-notification-line"
                      />

                      <!-- Descripción -->
                      <VTextarea
                        v-model="form.description"
                        label="Descripción (opcional)"
                        variant="outlined"
                        density="comfortable"
                        rows="3"
                        class="mb-4"
                        prepend-inner-icon="ri-file-text-line"
                      />

                      <!-- Recordatorio recurrente -->
                      <VCheckbox
                        v-model="form.recurring"
                        label="Recordatorio recurrente"
                        density="comfortable"
                        class="mb-2"
                      />

                      <!-- Frecuencia (condicional) -->
                      <VExpandTransition>
                        <VSelect
                          v-if="form.recurring"
                          v-model="form.frequency"
                          label="Frecuencia"
                          :items="frequencyOptions"
                          density="comfortable"
                          variant="outlined"
                          class="mb-4"
                          prepend-inner-icon="ri-repeat-line"
                        />
                      </VExpandTransition>

                      <!-- Botón de guardar -->
                      <div class="d-flex justify-end gap-2">
                        <VBtn
                          variant="tonal"
                          @click="resetForm"
                        >
                          Limpiar
                        </VBtn>
                        <VBtn
                          color="primary"
                          :disabled="!isFormValid"
                          @click="savePersonalReminder"
                        >
                          <VIcon icon="ri-save-line" start />
                          Guardar
                        </VBtn>
                      </div>
                    </VForm>
                  </VCardText>
                </VCard>
              </VCol>

              <!-- Lista de Recordatorios -->
              <VCol cols="12" md="6">
                <VCard variant="outlined" class="h-100">
                  <VCardTitle class="text-h6 pa-4">
                    <VIcon icon="ri-list-check" size="20" class="me-2" />
                    Recordatorios Pendientes
                    <VChip 
                      v-if="personalReminders.length > 0"
                      size="small" 
                      class="ms-2"
                      color="primary"
                    >
                      {{ personalReminders.length }}
                    </VChip>
                  </VCardTitle>
                  
                  <VDivider />

                  <VCardText class="pa-4" style="max-height: 500px; overflow-y: auto;">
                    <!-- Estado vacío -->
                    <div v-if="personalReminders.length === 0" class="text-center text-medium-emphasis py-12">
                      <VIcon icon="ri-calendar-check-line" size="64" color="grey" class="mb-4" />
                      <h4 class="text-h6">No hay recordatorios pendientes</h4>
                      <p class="text-body-2 mt-2">Los recordatorios que crees aparecerán aquí</p>
                    </div>

                    <!-- Lista de recordatorios -->
                    <TransitionGroup v-else name="list" tag="div">
                      <VCard
                        v-for="reminder in personalReminders"
                        :key="reminder.id"
                        variant="outlined"
                        class="mb-3 reminder-card"
                      >
                        <VCardText class="pa-3">
                          <div class="d-flex justify-space-between align-start mb-2">
                            <div class="flex-grow-1">
                              <h6 class="text-subtitle-1 font-weight-medium mb-1">
                                {{ reminder.name }}
                              </h6>
                              <div class="d-flex gap-2 flex-wrap">
                                <VChip
                                  :color="getPriorityColor(reminder.priority)"
                                  size="small"
                                  variant="tonal"
                                >
                                  <VIcon start size="14">ri-flag-line</VIcon>
                                  {{ reminder.priority }}
                                </VChip>
                                <VChip
                                  color="primary"
                                  variant="outlined"
                                  size="small"
                                >
                                  {{ reminder.category }}
                                </VChip>
                              </div>
                            </div>

                            <VMenu location="bottom end">
                              <template #activator="{ props }">
                                <VBtn
                                  icon
                                  variant="text"
                                  size="small"
                                  v-bind="props"
                                >
                                  <VIcon icon="ri-more-2-line" />
                                </VBtn>
                              </template>

                              <VList density="compact">
                                <VListItem @click="editReminder(reminder)">
                                  <template #prepend>
                                    <VIcon icon="ri-edit-line" size="20" />
                                  </template>
                                  <VListItemTitle>Editar</VListItemTitle>
                                </VListItem>

                                <VListItem @click="completeReminder(reminder.id)">
                                  <template #prepend>
                                    <VIcon icon="ri-check-line" size="20" />
                                  </template>
                                  <VListItemTitle>Completar</VListItemTitle>
                                </VListItem>

                                <VDivider class="my-1" />

                                <VListItem 
                                  @click="deleteReminder(reminder.id)" 
                                  class="text-error"
                                >
                                  <template #prepend>
                                    <VIcon icon="ri-delete-bin-line" size="20" />
                                  </template>
                                  <VListItemTitle>Eliminar</VListItemTitle>
                                </VListItem>
                              </VList>
                            </VMenu>
                          </div>

                          <p class="text-body-2 text-medium-emphasis mb-2" v-if="reminder.description">
                            {{ reminder.description }}
                          </p>

                          <div class="d-flex align-center gap-3 text-caption text-medium-emphasis">
                            <span class="d-flex align-center">
                              <VIcon icon="ri-calendar-line" size="14" class="me-1" />
                              {{ formatDate(reminder.date) }}
                            </span>
                            <span class="d-flex align-center">
                              <VIcon icon="ri-time-line" size="14" class="me-1" />
                              {{ reminder.time }}
                            </span>
                            <span class="d-flex align-center">
                              <VIcon icon="ri-notification-line" size="14" class="me-1" />
                              {{ reminder.remindBefore }}
                            </span>
                          </div>
                        </VCardText>
                      </VCard>
                    </TransitionGroup>
                  </VCardText>
                </VCard>
              </VCol>
            </VRow>
          </VWindowItem>
        </VWindow>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['update:modelValue'])

// Reactive data
const activeTab = ref('personal') // Cambiado a personal por defecto
const isFormValid = ref(false)
const personalForm = ref(null)

// Form data
const form = ref({
  name: '',
  priority: 'Media',
  category: 'Personal',
  date: '',
  time: '',
  remindBefore: '15 minutos',
  description: '',
  recurring: false,
  frequency: 'Diario'
})

const personalReminders = ref([
  {
    id: 1,
    name: 'Reunión con equipo',
    priority: 'Alta',
    category: 'Trabajo',
    date: '2024-01-15',
    time: '10:00',
    description: 'Revisión semanal del proyecto',
    remindBefore: '15 minutos'
  },
  {
    id: 2,
    name: 'Cita médica',
    priority: 'Media',
    category: 'Salud',
    date: '2024-01-20',
    time: '14:30',
    description: 'Control anual',
    remindBefore: '1 día'
  }
])

// Options
const priorityOptions = [
  'Baja',
  'Media',
  'Alta',
  'Urgente'
]

const categoryOptions = [
  'Personal',
  'Trabajo',
  'Salud',
  'Educación',
  'Finanzas',
  'Otro'
]

const remindOptions = [
  '5 minutos',
  '15 minutos',
  '30 minutos',
  '1 hora',
  '1 día',
  '1 semana'
]

const frequencyOptions = [
  'Diario',
  'Semanal',
  'Mensual',
  'Anual'
]

// Validation rules
const rules = {
  required: value => !!value || 'Este campo es requerido'
}

// Computed
const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// Methods
function close() {
  emit('update:modelValue', false)
  resetForm()
}

function resetForm() {
  form.value = {
    name: '',
    priority: 'Media',
    category: 'Personal',
    date: '',
    time: '',
    remindBefore: '15 minutos',
    description: '',
    recurring: false,
    frequency: 'Diario'
  }
  personalForm.value?.resetValidation()
}

function savePersonalReminder() {
  if (!isFormValid.value) return

  const newReminder = {
    id: Date.now(),
    ...form.value
  }

  personalReminders.value.unshift(newReminder)
  resetForm()

  // Aquí podrías agregar una notificación de éxito
  console.log('Recordatorio guardado:', newReminder)
}

function editReminder(reminder) {
  form.value = { ...reminder }
  // No eliminar aquí, esperar a que el usuario guarde
}

function completeReminder(id) {
  const index = personalReminders.value.findIndex(r => r.id === id)
  if (index > -1) {
    personalReminders.value.splice(index, 1)
    console.log('Recordatorio completado')
  }
}

function deleteReminder(id) {
  const index = personalReminders.value.findIndex(r => r.id === id)
  if (index > -1) {
    personalReminders.value.splice(index, 1)
  }
}

function getPriorityColor(priority) {
  const colors = {
    'Baja': 'success',
    'Media': 'warning',
    'Alta': 'orange',
    'Urgente': 'error'
  }
  return colors[priority] || 'primary'
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<style scoped>
/* Transiciones para la lista */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* Hover effect para las tarjetas de recordatorios */
.reminder-card {
  transition: all 0.2s ease;
}

.reminder-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Estilos para el scrollbar */
.v-card-text::-webkit-scrollbar {
  width: 6px;
}

.v-card-text::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.v-card-text::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

.v-card-text::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Gap utilities */
.gap-2 {
  gap: 8px;
}

.gap-3 {
  gap: 12px;
}

/* Match height para las columnas */
.match-height > .v-col {
  display: flex;
  flex-direction: column;
}

.match-height .v-card {
  flex: 1;
}

/* Mejoras en los inputs de fecha y hora */
input[type="date"]::-webkit-calendar-picker-indicator,
input[type="time"]::-webkit-calendar-picker-indicator {
  cursor: pointer;
  opacity: 0.6;
}

input[type="date"]:hover::-webkit-calendar-picker-indicator,
input[type="time"]:hover::-webkit-calendar-picker-indicator {
  opacity: 1;
}
</style>
