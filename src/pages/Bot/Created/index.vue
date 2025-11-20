<template>
  <div>
    <VCard
      title="Administración de Bots"
      class="mb-4"
    >
      <VCardText class="d-flex flex-wrap gap-4">
        <div
          class="d-flex align-center justify-space-between"
          style="width: 100%"
        >
          <div>
            <!-- 👉 Search  -->
            <VTextField 
              v-model="searchQuery" 
              placeholder="Buscar bot" 
              style="inline-size: 300px;"
              density="compact" 
              clearable
              prepend-inner-icon="ri-search-line"
              @update:model-value="filterData"
            />
          </div>
          <div>
            <VBtn
              color="primary"
              prepend-icon="ri-add-line"
              @click="crearBot"
            >
              Crear Bot
            </VBtn>
          </div>
        </div>
        <!-- Counter pill -->
        <div class="d-flex align-center">
          <span class="text-sm me-2">Total de registros:</span>
          <VChip
            color="primary"
            size="small"
          >
            {{ filteredData.length }}
          </VChip>
        </div>
      </VCardText>
      <VCardText>
        <VDataTable
          :headers="headers"
          :items="filteredData"
          :items-per-page="5"
          :loading="loading"
          class="text-no-wrap"
        >
          <template #item.id="{ item }">
            <span class="text-h6">{{ item.id }}</span>
          </template>
          <template #item.schedule="{ item }">
            <VChip
              v-if="item.schedule_block && item.schedule_block.name"
              color="info"
              size="small"
              label
              class="cursor-pointer"
              @click="verHorario(item.schedule_block)"
            >
              {{ item.schedule_block.name }}
            </VChip>
            <span
              v-else
              class="text-disabled"
            >Sin horario</span>
          </template>
          <template #item.flow="{ item }">
            <VChip
              v-if="item.flow && item.flow.name"
              color="secondary"
              size="small"
              label
            >
              {{ item.flow.name }}
            </VChip>
            <span
              v-else
              class="text-disabled"
            >Sin flujo</span>
          </template>
          <template #item.status="{ item }">
            <VChip
              :color="item.is_active ? 'success' : 'error'"
              size="small"
              label
            >
              {{ item.is_active ? 'Activo' : 'Inactivo' }}
            </VChip>
          </template>
          <template #item.actions="{ item }">
            <div class="d-flex gap-2">
              <VBtn
                size="small"
                color="primary"
                icon
                variant="text"
                title="Editar"
                @click="editarBot(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-edit-line"
                />
              </VBtn>
              <VBtn
                size="small"
                color="error"
                icon
                variant="text"
                title="Eliminar"
                @click="eliminarBot(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-delete-bin-6-line"
                />
              </VBtn>
            </div>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>

    <!-- Dialogo para ver información de horario -->
    <VDialog
      v-model="isScheduleDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-time-line"
            class="me-3"
            color="primary"
          />
          <span>Información del horario</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="isScheduleDialogVisible = false"
          />
        </VCardTitle>
      
        <VDivider />
      
        <VCardText class="pa-6">
          <!-- Información básica -->
          <div class="mb-6">
            <h6 class="text-h6 mb-4 d-flex align-center">
              <VIcon
                icon="ri-information-line"
                class="me-2"
                size="20"
              />
              Información básica
            </h6>
          
            <VTextField 
              v-model="selectedSchedule.name" 
              label="Nombre del horario" 
              readonly
              prepend-inner-icon="ri-bookmark-line"
              density="comfortable"
              variant="outlined"
              class="mb-4"
            />
          
            <VSelect
              v-model="selectedSchedule.days_of_week"
              :items="diasSemana"
              label="Días de la semana"
              multiple
              chips
              readonly
              item-title="label"
              item-value="value"
              prepend-inner-icon="ri-calendar-line"
              density="comfortable"
              variant="outlined"
            />
          </div>

          <!-- Configuración de horarios -->
          <div class="mb-6">
            <h6 class="text-h6 mb-4 d-flex align-center">
              <VIcon
                icon="ri-time-line"
                class="me-2"
                size="20"
              />
              Horarios
            </h6>
          
            <VRow>
              <VCol cols="6">
                <VTextField 
                  v-model="selectedSchedule.start_time" 
                  label="Hora inicial" 
                  readonly
                  density="comfortable"
                  variant="outlined"
                >
                  <template #prepend-inner>
                    <VIcon
                      icon="ri-play-circle-line"
                      color="success"
                    />
                  </template>
                </VTextField>
              </VCol>
              <VCol cols="6">
                <VTextField 
                  v-model="selectedSchedule.end_time" 
                  label="Hora final" 
                  readonly
                  density="comfortable"
                  variant="outlined"
                >
                  <template #prepend-inner>
                    <VIcon
                      icon="ri-stop-circle-line"
                      color="error"
                    />
                  </template>
                </VTextField>
              </VCol>
            </VRow>
          </div>

          <!-- Configuración adicional -->
          <div class="mb-6">
            <h6 class="text-h6 mb-4 d-flex align-center">
              <VIcon
                icon="ri-settings-line"
                class="me-2"
                size="20"
              />
              Configuración adicional
            </h6>
          
            <div class="d-flex flex-column gap-3">
              <VCheckbox 
                v-model="selectedSchedule.works_on_holidays" 
                label="Funciona en días festivos"
                color="primary"
                readonly
                hide-details
              />
            
              <VCheckbox 
                v-model="selectedSchedule.is_active" 
                label="Permanecer activo"
                color="primary"
                readonly
                hide-details
              />
            </div>
          </div>

          <!-- Fechas de vigencia -->
          <VExpandTransition>
            <div
              v-if="!selectedSchedule.is_active || selectedSchedule.start_date || selectedSchedule.end_date"
              class="mb-4"
            >
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-calendar-event-line"
                  class="me-2"
                  size="20"
                />
                Vigencia del horario
              </h6>
            
              <VRow>
                <VCol cols="6">
                  <VTextField 
                    v-model="selectedSchedule.start_date" 
                    label="Fecha inicial" 
                    readonly
                    prepend-inner-icon="ri-calendar-check-line"
                    density="comfortable"
                    variant="outlined"
                  />
                </VCol>
                <VCol cols="6">
                  <VTextField 
                    v-model="selectedSchedule.end_date" 
                    label="Fecha final" 
                    readonly
                    prepend-inner-icon="ri-calendar-close-line"
                    density="comfortable"
                    variant="outlined"
                  />
                </VCol>
              </VRow>
            </div>
          </VExpandTransition>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Dialogo para crear/editar bot -->
    <VDialog
      v-model="isBotDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-robot-line"
            class="me-3"
            color="primary"
          />
          <span>{{ editingBot.id ? 'Editar Bot' : 'Crear Nuevo Bot' }}</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeBotDialog"
          />
        </VCardTitle>
      
        <VDivider />
      
        <VCardText class="pa-6">
          <VForm>
            <VAlert
              v-if="botError"
              color="error"
              icon="ri-alert-line"
              variant="tonal"
              class="mb-4"
            >
              {{ botError }}
            </VAlert>

            <VTextField 
              v-model="editingBot.name" 
              label="Nombre del bot" 
              required 
              prepend-inner-icon="ri-robot-line"
              density="comfortable"
              variant="outlined"
              class="mb-4"
            />
          
            <VTextField 
              v-model="editingBot.description" 
              label="Descripción" 
              required 
              prepend-inner-icon="ri-file-text-line"
              density="comfortable"
              variant="outlined"
              class="mb-4"
            />
          
            <VSelect
              v-model="editingBot.schedule_blocks_id"
              :items="schedules"
              label="Horario"
              item-title="name"
              item-value="id"
              prepend-inner-icon="ri-time-line"
              density="comfortable"
              variant="outlined"
              class="mb-4"
              :loading="loadingSchedules"
              clearable
            />
          
            <VSelect
              v-model="editingBot.flow_id"
              :items="flows"
              label="Flujo"
              item-title="name"
              item-value="id"
              prepend-inner-icon="ri-flow-chart"
              density="comfortable"
              variant="outlined"
              class="mb-4"
              :loading="loadingFlows"
              clearable
            />
          </VForm>
        </VCardText>
      
        <VDivider />
      
        <VCardActions class="pa-6">
          <VSpacer />
          <VBtn 
            variant="outlined" 
            prepend-icon="ri-close-line"
            @click="closeBotDialog"
          >
            Cancelar
          </VBtn>
          <VBtn 
            color="primary" 
            prepend-icon="ri-save-line"
            :loading="savingBot"
            @click="saveBot"
          >
            {{ editingBot.id ? 'Actualizar' : 'Crear' }} Bot
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const searchQuery = ref('')
const loading = ref(false)
const bots = ref([])
const isScheduleDialogVisible = ref(false)
const selectedSchedule = ref({})

// Variables para el diálogo de bot
const isBotDialogVisible = ref(false)
const editingBot = ref({})
const savingBot = ref(false)
const botError = ref('')

// Variables para horarios y flujos
const schedules = ref([])
const flows = ref([])
const loadingSchedules = ref(false)
const loadingFlows = ref(false)

const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Nombre', key: 'name' },
  { title: 'Descripción', key: 'description' },
  { title: 'Horario', key: 'schedule' },
  { title: 'Flujo asignado', key: 'flow' },
  { title: 'Estado', key: 'status' },
  { title: 'Acción', key: 'actions', sortable: false },
]

const diasSemana = [
  { label: 'Lunes', value: 1 },
  { label: 'Martes', value: 2 },
  { label: 'Miércoles', value: 3 },
  { label: 'Jueves', value: 4 },
  { label: 'Viernes', value: 5 },
  { label: 'Sábado', value: 6 },
  { label: 'Domingo', value: 7 },
]

// Función para obtener los bots
const fetchBots = async () => {
  loading.value = true
  try {
    const response = await $api('/83c2ded8-adca-44cd-9ffc-21e2457538b4/bots', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching bots:', response)
      },
    })

    console.log('Datos recibidos del backend:', response)
    if (response && Array.isArray(response)) {
      bots.value = response
    } else if (response && response.data && Array.isArray(response.data)) {
      bots.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para bots:', response)
      bots.value = []
    }
  } catch (error) {
    console.error('Error al obtener bots:', error)
    bots.value = []
  } finally {
    loading.value = false
  }
}

// Función para obtener horarios
const fetchSchedules = async () => {
  loadingSchedules.value = true
  try {
    const response = await $api('/2535509f-005a-491e-9480-51240110df90/schedules', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching schedules:', response)
      },
    })

    console.log('Horarios recibidos del backend:', response)
    if (response && Array.isArray(response)) {
      schedules.value = response
    } else if (response && response.data && Array.isArray(response.data)) {
      schedules.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para horarios:', response)
      schedules.value = []
    }
  } catch (error) {
    console.error('Error al obtener horarios:', error)
    schedules.value = []
  } finally {
    loadingSchedules.value = false
  }
}

// Función para obtener flujos
const fetchFlows = async () => {
  loadingFlows.value = true
  try {
    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flows', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching flows:', response)
      },
    })

    console.log('Flujos recibidos del backend:', response)
    if (response && Array.isArray(response)) {
      flows.value = response
    } else if (response && response.data && Array.isArray(response.data)) {
      flows.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para flujos:', response)
      flows.value = []
    }
  } catch (error) {
    console.error('Error al obtener flujos:', error)
    flows.value = []
  } finally {
    loadingFlows.value = false
  }
}

// Filtrado de datos
const filteredData = computed(() => {
  if (!searchQuery.value) return bots.value
  const query = searchQuery.value.toLowerCase()
  
  return bots.value.filter(item => 
    String(item.id).includes(query) ||
    (item.name && item.name.toLowerCase().includes(query)) ||
    (item.description && item.description.toLowerCase().includes(query)) ||
    (item.schedule && item.schedule.toLowerCase().includes(query)) ||
    (item.flow && item.flow.toLowerCase().includes(query)) ||
    (item.status && item.status.toLowerCase().includes(query)),
  )
})

// Función para filtrar datos (opcional, ya que usamos computed)
const filterData = () => {}

// Funciones para acciones
function crearBot() {
  editingBot.value = {
    name: '',
    description: '',
    schedule_blocks_id: null,
    flow_id: null,
  }
  botError.value = ''
  isBotDialogVisible.value = true

  // Cargar datos si no están cargados
  if (schedules.value.length === 0) fetchSchedules()
  if (flows.value.length === 0) fetchFlows()
}

function editarBot(item) {
  editingBot.value = {
    id: item.id,
    name: item.name || '',
    description: item.description || '',
    schedule_blocks_id: item.schedule_blocks_id || null,
    flow_id: item.flow_id || null,
  }
  botError.value = ''
  isBotDialogVisible.value = true

  // Cargar datos si no están cargados
  if (schedules.value.length === 0) fetchSchedules()
  if (flows.value.length === 0) fetchFlows()
}

function eliminarBot(item) {
  if (confirm(`¿Estás seguro de que deseas eliminar el bot "${item.name}"?`)) {
    deleteBot(item.id)
  }
}

// Función para cerrar el diálogo
function closeBotDialog() {
  isBotDialogVisible.value = false
  editingBot.value = {}
  botError.value = ''
}

// Función para guardar bot (crear o actualizar)
async function saveBot() {
  if (!editingBot.value.name || !editingBot.value.description) {
    botError.value = 'Por favor, completa todos los campos obligatorios'
    
    return
  }

  savingBot.value = true
  botError.value = ''

  try {
    const botData = {
      name: editingBot.value.name,
      description: editingBot.value.description,
      schedule_blocks_id: editingBot.value.schedule_blocks_id,
      flow_id: editingBot.value.flow_id,
    }

    if (editingBot.value.id) {
      // Actualizar bot existente
      await $api(`/83c2ded8-adca-44cd-9ffc-21e2457538b4/bots/${editingBot.value.id}`, {
        method: 'PUT',
        body: botData,
        onResponseError({ response }) {
          console.error('Error updating bot:', response)
          throw new Error('Error al actualizar el bot')
        },
      })
    } else {
      // Crear nuevo bot
      await $api('/83c2ded8-adca-44cd-9ffc-21e2457538b4/bots', {
        method: 'POST',
        body: botData,
        onResponseError({ response }) {
          console.error('Error creating bot:', response)
          throw new Error('Error al crear el bot')
        },
      })
    }

    // Recargar la lista de bots
    await fetchBots()
    closeBotDialog()
  } catch (error) {
    console.error('Error saving bot:', error)
    botError.value = error.message || 'Error al guardar el bot'
  } finally {
    savingBot.value = false
  }
}

// Función para eliminar bot
async function deleteBot(botId) {
  try {
    await $api(`/83c2ded8-adca-44cd-9ffc-21e2457538b4/bots/${botId}`, {
      method: 'DELETE',
      onResponseError({ response }) {
        console.error('Error deleting bot:', response)
        throw new Error('Error al eliminar el bot')
      },
    })
    
    // Recargar la lista de bots
    await fetchBots()
  } catch (error) {
    console.error('Error deleting bot:', error)
    alert('Error al eliminar el bot: ' + (error.message || 'Error desconocido'))
  }
}

function verHorario(schedule) {
  // Si days_of_week viene como string tipo '[1,2,3]', lo convertimos a array
  if (typeof schedule.days_of_week === 'string') {
    try {
      schedule.days_of_week = JSON.parse(schedule.days_of_week)
    } catch {
      schedule.days_of_week = []
    }
  }
  selectedSchedule.value = {
    name: schedule.name || '',
    days_of_week: schedule.days_of_week || [],
    start_time: schedule.start_time || '',
    end_time: schedule.end_time || '',
    works_on_holidays: schedule.works_on_holidays || false,
    is_active: schedule.is_active || false,
    start_date: schedule.start_date || '',
    end_date: schedule.end_date || '',
  }
  isScheduleDialogVisible.value = true
}

onMounted(() => {
  fetchBots()
  fetchSchedules()
  fetchFlows()
})
</script>

<style scoped>
</style>
