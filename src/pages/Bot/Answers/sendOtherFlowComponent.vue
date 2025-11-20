<template>
  <VCard>
    <VCardTitle class="d-flex align-center pa-6 pb-4">
      <VIcon
        icon="ri-send-plane-line"
        class="me-3"
        color="info"
      />
      <span>Enviar a Otro Flujo</span>
      <VSpacer />
      <VBtn
        icon="ri-close-line"
        variant="text"
        size="small"
        @click="closeDialog"
      />
    </VCardTitle>
    
    <VDivider />
    
    <VCardText class="pa-6">
      <!-- Sección 1: Parámetros -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-filter-3-line"
            color="info"
            class="me-2"
          />
          Parámetros que activan el envío
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Define las palabras o números que activarán el envío a otro flujo
        </p>
        
        <!-- Lista de parámetros existentes -->
        <div
          v-for="(param, index) in parameters"
          :key="index"
          class="mb-3"
        >
          <div class="d-flex align-center gap-3">
            <VTextField
              v-model="param.text"
              :label="`Parámetro ${index + 1}`"
              placeholder="Ej: salir, cambiar, otro, etc."
              variant="outlined"
              density="compact"
              class="flex-grow-1"
              :rules="[v => !!v || 'El parámetro es requerido']"
            />
            <VBtn
              icon="ri-delete-bin-line"
              color="error"
              variant="tonal"
              size="small"
              title="Eliminar parámetro"
              :disabled="parameters.length === 1"
              @click="removeParameter(index)"
            />
          </div>
        </div>

        <!-- Botón para añadir más parámetros -->
        <div class="mt-3">
          <VBtn
            color="info"
            variant="outlined"
            prepend-icon="ri-add-line"
            size="small"
            @click="addParameter"
          >
            Añadir parámetro
          </VBtn>
        </div>
      </div>

      <VDivider class="mb-6" />

      <!-- Sección 2: Lista de Flujos -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-arrow-right-circle-line"
            color="info"
            class="me-2"
          />
          Flujo de destino
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Selecciona el flujo al cual se enviará el usuario
        </p>
        
        <VSelect
          v-model="selectedFlow"
          label="Flujo de destino"
          placeholder="Selecciona un flujo"
          variant="outlined"
          density="compact"
          :items="availableFlows"
          item-title="displayName"
          item-value="id"
          :loading="loadingFlows"
          class="mb-3"
        >
          <template #prepend-inner>
            <VIcon icon="ri-git-branch-line" />
          </template>
          
          <template #no-data>
            <div class="pa-3 text-center">
              <VIcon
                icon="ri-folder-open-line"
                size="48"
                color="grey-lighten-1"
                class="mb-2"
              />
              <p class="text-body-2">
                No hay flujos disponibles
              </p>
              <p class="text-caption text-medium-emphasis">
                Crea un flujo primero para poder enviar usuarios
              </p>
            </div>
          </template>
          
          <template #item="{ props, item }">
            <VListItem v-bind="props">
              <template #prepend>
                <VIcon 
                  :icon="item.raw.is_active ? 'ri-play-circle-line' : 'ri-pause-circle-line'" 
                  :color="item.raw.is_active ? 'success' : 'warning'" 
                />
              </template>
              <VListItemTitle>{{ item.raw.name }}</VListItemTitle>
              <VListItemSubtitle>{{ item.raw.description }}</VListItemSubtitle>
              <template #append>
                <VChip 
                  :color="item.raw.is_active ? 'success' : 'warning'" 
                  size="x-small"
                >
                  {{ item.raw.is_active ? 'Activo' : 'Inactivo' }}
                </VChip>
              </template>
            </VListItem>
          </template>
        </VSelect>
      </div>

      <VDivider class="mb-6" />

      <!-- Sección 3: Status y Tipo de Mensaje -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-settings-3-line"
            color="info"
            class="me-2"
          />
          Configuración del mensaje
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Configura el status y tipo de mensaje para la transición
        </p>
        
        <!-- Select Status -->
        <div class="mb-4">
          <VSelect
            v-model="selectedStatus"
            label="Status"
            placeholder="Selecciona un status"
            variant="outlined"
            density="compact"
            :items="statusOptions"
            item-title="displayName"
            item-value="id"
            prepend-inner-icon="ri-flag-line"
            :loading="loadingStatus"
          >
            <template #no-data>
              <div class="pa-3 d-flex align-center justify-space-between">
                <span class="text-body-2">No hay estados disponibles</span>
                <VBtn
                  color="primary"
                  variant="flat"
                  size="small"
                  prepend-icon="ri-add-line"
                  @click="openAddStatusModal"
                >
                  Crear estado
                </VBtn>
              </div>
            </template>
          </VSelect>
        </div>

        <!-- Select Tipo de Mensaje -->
        <div class="mb-4">
          <VBtn
            v-if="!selectedMessageType"
            color="info"
            variant="outlined"
            block
            @click="openAddTypeMessageModal"
          >
            <VIcon
              icon="ri-message-2-line"
              start
            />
            Seleccionar tipo de mensaje
          </VBtn>
          <div
            v-if="selectedMessageType"
            class="d-flex align-center justify-space-between"
          >
            <VChip
              color="success"
              size="small"
            >
              <VIcon
                icon="ri-message-2-line"
                start
                size="14"
              />
              {{ selectedMessageType.name }}
            </VChip>
            <VBtn
              icon="ri-close-line"
              color="error"
              variant="text"
              size="small"
              title="Limpiar tipo de mensaje"
              @click="clearMessageType"
            />
          </div>
        </div>

        <!-- Vista previa del mensaje si existe -->
        <div
          v-if="selectedMessageType && messageContent"
          class="mt-4"
        >
          <VDivider class="mb-3" />
          <h5 class="text-subtitle-2 mb-2">
            <VIcon
              icon="ri-eye-line"
              size="16"
              color="info"
              class="me-1"
            />
            Vista previa del mensaje:
          </h5>
          <VCard
            variant="tonal"
            color="info"
            class="pa-3"
          >
            <div class="message-preview-content">
              <!-- Texto principal -->
              <div class="text-body-2 mb-2">
                {{ messageContent.messageText }}
              </div>
              
              <!-- Pie de página -->
              <div
                v-if="messageContent.footerText"
                class="footer-preview-small"
              >
                <p class="text-caption text-medium-emphasis font-style-italic mb-0">
                  {{ messageContent.footerText }}
                </p>
              </div>

              <!-- Botones -->
              <div
                v-if="messageContent.buttons && messageContent.buttons.length > 0"
                class="buttons-preview-small"
              >
                <VDivider class="mb-2 mt-2" />
                <div class="d-flex flex-wrap gap-1">
                  <VChip
                    v-for="(button, index) in messageContent.buttons"
                    :key="index"
                    color="info"
                    variant="outlined"
                    size="x-small"
                  >
                    {{ button.text }}
                  </VChip>
                </div>
              </div>
            </div>
          </VCard>
        </div>
      </div>
    </VCardText>
    
    <VDivider />
    
    <VCardActions class="pa-6">
      <VSpacer />
      <VBtn
        color="secondary"
        variant="outlined"
        @click="closeDialog"
      >
        Cancelar
      </VBtn>
      <VBtn
        color="info"
        variant="flat"
        :disabled="!isFormValid"
        :loading="saving"
        @click="confirmSendToFlow"
      >
        Configurar envío
      </VBtn>
    </VCardActions>
  </VCard>

  <!-- Modal para tipos de mensaje -->
  <VDialog
    v-model="isAddTypeMessageModalVisible"
    max-width="800"
    persistent
  >
    <AddTypeMessageComponent
      @type-created="onTypeMessageCreated"
      @close="closeAddTypeMessageModal"
    />
  </VDialog>

  <!-- Modal para añadir status -->
  <VDialog
    v-model="isAddStatusModalVisible"
    max-width="600"
    persistent
  >
    <AddStatusComponent
      @status-created="onStatusCreated"
      @close="closeAddStatusModal"
    />
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AddTypeMessageComponent from './addTypeMessageComponent.vue'
import AddStatusComponent from './addStatusComponent.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['flow-sent', 'close'])

// Variables reactivas para parámetros
const parameters = ref([{ text: '' }])

// Variables reactivas para flujos
const selectedFlow = ref(null)
const availableFlows = ref([])
const loadingFlows = ref(false)

// Variables reactivas para status y mensaje
const selectedStatus = ref(null)
const selectedMessageType = ref(null)
const messageContent = ref(null)
const addAction = ref(false)
const selectedAction = ref(null)
const statusOptions = ref([])
const loadingStatus = ref(false)

// Variables para modales
const isAddTypeMessageModalVisible = ref(false)
const isAddStatusModalVisible = ref(false)

// Variables de estado
const saving = ref(false)

// Opciones de acciones disponibles
const availableActions = ref([
  { id: 1, name: 'Iniciar Conversación' },
  { id: 2, name: 'Enviar a Agente' },
  { id: 3, name: 'Cerrar Conversación' },
])

// Computed para validación del formulario
const isFormValid = computed(() => {
  const hasValidParameters = parameters.value.some(p => p.text && p.text.trim() !== '')
  const hasSelectedFlow = !!selectedFlow.value
  const hasSelectedStatus = !!selectedStatus.value
  const hasSelectedMessageType = !!selectedMessageType.value
  
  return hasValidParameters && hasSelectedFlow && hasSelectedStatus && hasSelectedMessageType
})

// Computed para obtener parámetros válidos como texto
const validParametersText = computed(() => {
  const validParams = parameters.value
    .filter(p => p.text && p.text.trim() !== '')
    .map(p => p.text.trim())
  
  return validParams.length > 0 ? validParams.join(', ') : 'Ninguno'
})

// Métodos para parámetros
function addParameter() {
  parameters.value.push({ text: '' })
}

function removeParameter(index) {
  if (parameters.value.length > 1) {
    parameters.value.splice(index, 1)
  }
}

// Métodos para flujos
async function fetchAvailableFlows() {
  loadingFlows.value = true
  try {
    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flows', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener flujos:', response)
        availableFlows.value = []
      },
    })
    
    console.log('Flujos obtenidos:', response)
    
    // Filtrar y mapear la respuesta
    const flows = Array.isArray(response) ? response : response.data || []

    availableFlows.value = flows.map(flow => ({
      id: flow.id,
      name: flow.name,
      description: flow.description,
      is_active: flow.is_active,
      displayName: `${flow.name} ${flow.is_active ? '(Activo)' : '(Inactivo)'}`,
    }))
    
  } catch (error) {
    console.error('Error al cargar flujos:', error)
    availableFlows.value = []
  } finally {
    loadingFlows.value = false
  }
}

function getSelectedFlowName() {
  if (!selectedFlow.value) return 'No seleccionado'
  const flow = availableFlows.value.find(f => f.id === selectedFlow.value)
  
  return flow ? flow.name : `Flujo ${selectedFlow.value}`
}

function getSelectedFlowDescription() {
  if (!selectedFlow.value) return ''
  const flow = availableFlows.value.find(f => f.id === selectedFlow.value)
  
  return flow ? flow.description : ''
}

// Métodos para status
async function fetchStatusOptions() {
  loadingStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/freeStates', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener status:', response)
        statusOptions.value = []
      },
    })
    
    console.log('Status obtenidos:', response)
    
    // Mapear la respuesta
    statusOptions.value = Array.isArray(response) 
      ? response.map(status => ({ 
        id: status.id, 
        name: status.name,
        displayName: `${status.id} - ${status.name}`,
      }))
      : (response.data || []).map(status => ({ 
        id: status.id, 
        name: status.name,
        displayName: `${status.id} - ${status.name}`,
      }))
    
  } catch (error) {
    console.error('Error al cargar status:', error)
    statusOptions.value = []
  } finally {
    loadingStatus.value = false
  }
}

function getSelectedStatusName() {
  if (!selectedStatus.value) return 'No seleccionado'
  const status = statusOptions.value.find(s => s.id === selectedStatus.value)
  
  return status ? status.name : `Status ${selectedStatus.value}`
}

// Métodos para tipos de mensaje
function openAddTypeMessageModal() {
  // Establecer isMatch para textComponent si es necesario
  localStorage.setItem('isMatch', 'true')
  isAddTypeMessageModalVisible.value = true
}

function closeAddTypeMessageModal() {
  isAddTypeMessageModalVisible.value = false
}

function onTypeMessageCreated(newType) {
  selectedMessageType.value = newType
  console.log('Tipo de mensaje seleccionado:', newType.name)
  
  // Cargar contenido del mensaje desde localStorage si existe
  loadMessageContent(newType)
  
  closeAddTypeMessageModal()
}

function clearMessageType() {
  selectedMessageType.value = null
  messageContent.value = null
}

function loadMessageContent(messageType) {
  try {
    // Buscar contenido en localStorage similar a responseComponent
    const possibleKeys = ['Respuesta-wp']
    
    for (let i = 1; i <= 20; i++) {
      possibleKeys.push(`Respuesta-wp${i}`)
    }
    
    let latestContent = null
    let latestTimestamp = null
    
    for (const key of possibleKeys) {
      const stored = localStorage.getItem(key)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          if (parsed.type === 'text-message' && messageType.name === 'Texto') {
            if (!latestTimestamp || new Date(parsed.timestamp) > new Date(latestTimestamp)) {
              latestContent = parsed
              latestTimestamp = parsed.timestamp
            }
          }
        } catch (e) {
          console.error('Error parsing localStorage item:', key, e)
        }
      }
    }
    
    if (latestContent) {
      messageContent.value = latestContent
    }
  } catch (error) {
    console.error('Error en loadMessageContent:', error)
  }
}

// Métodos para status modal
function openAddStatusModal() {
  isAddStatusModalVisible.value = true
}

function closeAddStatusModal() {
  isAddStatusModalVisible.value = false
}

function onStatusCreated(newStatus) {
  const statusWithDisplay = {
    id: newStatus.id,
    name: newStatus.name,
    description: newStatus.description,
    displayName: `${newStatus.id} - ${newStatus.name}`,
    created_at: newStatus.created_at,
    updated_at: newStatus.updated_at,
  }
  
  statusOptions.value.push(statusWithDisplay)
  selectedStatus.value = newStatus.id
  closeAddStatusModal()
}

// Método principal para confirmar envío
async function confirmSendToFlow() {
  if (!isFormValid.value) return
  
  saving.value = true
  
  try {
    // Preparar datos para enviar
    const validParameters = parameters.value
      .filter(p => p.text && p.text.trim() !== '')
      .map(p => p.text.trim())
    
    const sendFlowData = {
      parameters: validParameters,
      targetFlowId: selectedFlow.value,
      targetFlowName: getSelectedFlowName(),
      statusId: selectedStatus.value,
      statusName: getSelectedStatusName(),
      messageType: selectedMessageType.value,
      messageContent: messageContent.value,
      actionId: addAction.value ? selectedAction.value : null,
      description: `Envío a "${getSelectedFlowName()}" activado por: ${validParameters.join(', ')}`,
    }
    
    console.log('Configuración de envío a otro flujo:', sendFlowData)
    
    // Emitir evento de éxito
    emit('flow-sent', sendFlowData)
    
    // Resetear formulario
    resetForm()
    
  } catch (error) {
    console.error('Error al configurar envío a flujo:', error)
  } finally {
    saving.value = false
  }
}

// Método para cerrar el dialog
function closeDialog() {
  resetForm()
  emit('close')
}

// Método para resetear el formulario
function resetForm() {
  parameters.value = [{ text: '' }]
  selectedFlow.value = null
  selectedStatus.value = null
  selectedMessageType.value = null
  messageContent.value = null
  addAction.value = false
  selectedAction.value = null
}

// Cargar datos al montar el componente
onMounted(() => {
  fetchAvailableFlows()
  fetchStatusOptions()
})
</script>

<style scoped>
/* Estilos para la vista previa del mensaje */
.message-preview-content {
  font-size: 0.875rem;
}

.footer-preview-small {
  border-top: 1px solid rgba(var(--v-border-color), 0.12);
  padding-top: 8px;
  margin-top: 8px;
}

.buttons-preview-small {
  margin-top: 8px;
}

.font-style-italic {
  font-style: italic;
}

/* Estilos para cards de información */
.info-card {
  background-color: rgba(var(--v-theme-surface), 1);
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
  padding: 16px;
}

/* Efectos hover para elementos interactivos */
.v-list-item:hover {
  background-color: rgba(var(--v-theme-info), 0.05);
}

/* Transiciones suaves */
.v-btn, .v-select, .v-text-field {
  transition: all 0.3s ease;
}
</style>
