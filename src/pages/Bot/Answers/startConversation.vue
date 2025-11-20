<template>
  <VDialog
    :model-value="modelValue"
    max-width="700"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <VCard>
      <VCardTitle class="d-flex align-center pa-6 pb-4">
        <VIcon
          icon="ri-chat-new-line"
          class="me-3"
          color="success"
        />
        <span>Inicio de conversación</span>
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
        <!-- Vista previa del mensaje desde localStorage -->
        <div
          v-if="savedMessage"
          class="mb-6"
        >
          <h4 class="text-subtitle-1 mb-3">
            <VIcon
              icon="ri-message-2-line"
              color="primary"
              class="me-2"
            />
            Vista previa del mensaje configurado
          </h4>
          <p class="text-body-2 text-medium-emphasis mb-4">
            Este es el mensaje que has configurado previamente
          </p>
          
          <VCard
            variant="outlined"
            class="pa-4"
          >
            <div class="message-preview">
              <!-- Texto principal -->
              <div class="text-body-1 mb-3 message-content">
                {{ savedMessage.messageText }}
              </div>
              
              <!-- Pie de página -->
              <div
                v-if="savedMessage.footerText"
                class="footer-preview"
              >
                <p class="text-caption text-medium-emphasis font-style-italic mb-0">
                  {{ savedMessage.footerText }}
                </p>
              </div>

              <!-- Botones -->
              <div
                v-if="savedMessage.buttons && savedMessage.buttons.length > 0"
                class="buttons-preview"
              >
                <VDivider class="mb-3" />
                <div class="d-flex flex-wrap gap-2">
                  <VChip
                    v-for="(button, index) in savedMessage.buttons"
                    :key="index"
                    color="primary"
                    variant="outlined"
                    size="small"
                  >
                    <VIcon
                      icon="ri-cursor-line"
                      start
                      size="14"
                    />
                    {{ button.text }}
                  </VChip>
                </div>
              </div>
            </div>
          </VCard>
        </div>

        <VDivider
          v-if="savedMessage"
          class="mb-6"
        />

        <!-- Sección de configuración -->
        <div class="mb-6">
          <h4 class="text-subtitle-1 mb-4">
            <VIcon
              icon="ri-settings-3-line"
              color="primary"
              class="me-2"
            />
            Configuración del flujo
          </h4>
          
          <!-- Selección de Status -->
          <div class="mb-4">
            <VSelect
              v-model="selectedStatus"
              label="Status inicial"
              placeholder="Selecciona un status para iniciar la conversación"
              variant="outlined"
              density="compact"
              :items="statusOptions"
              item-title="displayName"
              item-value="id"
              prepend-inner-icon="ri-flag-line"
              :loading="loadingStatus"
              class="mb-3"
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

          <!-- Selección de Tipo de Mensaje (solo si no hay mensaje guardado) -->
          <div
            v-if="!savedMessage"
            class="mb-4"
          >
            <p class="text-body-2 text-medium-emphasis mb-3">
              Tipo de mensaje seleccionado:
            </p>
            <div class="d-flex align-center gap-3">
              <VChip
                v-if="!selectedMessageType"
                color="secondary"
                variant="outlined"
                size="small"
              >
                <VIcon
                  icon="ri-information-line"
                  start
                  size="16"
                />
                Ningún elemento seleccionado
              </VChip>
              
              <VChip
                v-else
                color="success"
                variant="flat"
                size="small"
              >
                <VIcon
                  icon="ri-check-line"
                  start
                  size="16"
                />
                {{ selectedMessageTypeDisplay }}
              </VChip>
              
              <VBtn
                v-if="!selectedMessageType"
                color="primary"
                icon="ri-add-line"
                variant="tonal"
                size="small"
                title="Seleccionar tipo de mensaje"
                @click="openAddTypeMessageModal"
              />
            </div>
          </div>
        </div>

        <!-- Sección de acción opcional -->
        <div class="mb-4">
          <!-- Alert de error -->
          <div
            v-if="showErrorAlert"
            class="mb-4"
          >
            <VAlert
              type="error"
              variant="tonal"
              density="compact"
              closable
              @click:close="showErrorAlert = false"
            >
              <template #prepend>
                <VIcon icon="ri-error-warning-line" />
              </template>
              {{ errorMessage }}
            </VAlert>
          </div>

          <VCheckbox
            v-model="addAction"
            label="Añadir una acción al status seleccionado"
            color="primary"
            density="compact"
            class="mb-3"
          />
          
          <!-- Select de acciones (solo visible si el checkbox está marcado) -->
          <div
            v-if="addAction"
            class="ml-6"
          >
            <VSelect
              v-model="selectedAction"
              label="Tipo de acción"
              placeholder="Selecciona una acción a ejecutar"
              variant="outlined"
              density="compact"
              :items="actionOptions"
              item-title="name"
              item-value="id"
              prepend-inner-icon="ri-play-circle-line"
            />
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
          color="success"
          variant="flat"
          :disabled="!isFormValid"
          :loading="saving"
          @click="saveConfiguration"
        >
          Guardar configuración
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- Modal para tipos de mensaje -->
  <VDialog
    v-model="isAddTypeMessageModalVisible"
    max-width="600"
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
import { ref, computed, onMounted, watch } from 'vue'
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
const emit = defineEmits(['update:modelValue', 'save', 'close'])

// Variables reactivas
const selectedStatus = ref(null)
const selectedMessageType = ref(null)
const addAction = ref(false)
const selectedAction = ref(null)
const saving = ref(false)
const loadingStatus = ref(false)
const showErrorAlert = ref(false)
const errorMessage = ref('')

// Variable para el modal de tipo de mensaje
const isAddTypeMessageModalVisible = ref(false)

// Variable para el modal de añadir status
const isAddStatusModalVisible = ref(false)

// Variable para el mensaje guardado en localStorage
const savedMessage = ref(null)

// Variable para el flow ID desde localStorage
const flowId = ref(null)

// Opciones (temporales - luego se cargarán desde API)
const statusOptions = ref([])
const messageTypeOptions = ref([]) // Vacío - los tipos se seleccionan en el componente

const actionOptions = ref([
  { id: 1, name: 'Iniciar Conversación' },
  { id: 2, name: 'Enviar a Agente' },
  { id: 3, name: 'Cerrar Conversación' },
])

// Computed
const isFormValid = computed(() => {
  if (savedMessage.value) {
    // Si hay mensaje guardado, solo necesita status
    return selectedStatus.value
  } else {
    // Si no hay mensaje guardado, necesita status y tipo de mensaje
    return selectedStatus.value && selectedMessageType.value
  }
})

// Computed para mostrar el tipo de mensaje seleccionado
const selectedMessageTypeDisplay = computed(() => {
  if (!selectedMessageType.value) {
    return ''
  }
  const messageType = messageTypeOptions.value.find(mt => mt.type === selectedMessageType.value)
  
  return messageType ? messageType.name : selectedMessageType.value
})

// Métodos
function resetAll() {
  selectedStatus.value = null
  selectedMessageType.value = null
  addAction.value = false
  selectedAction.value = null
  saving.value = false
  loadingStatus.value = false
  showErrorAlert.value = false
  errorMessage.value = ''
  isAddTypeMessageModalVisible.value = false
  isAddStatusModalVisible.value = false
  savedMessage.value = null
  flowId.value = null
  statusOptions.value = []
  messageTypeOptions.value = []
}

function closeDialog() {
  resetForm()
  resetAll()
  emit('update:modelValue', false)
  emit('close')
}

function resetForm() {
  selectedStatus.value = null
  selectedMessageType.value = null
  addAction.value = false
  selectedAction.value = null
  showErrorAlert.value = false
  errorMessage.value = ''
}

// Función que se ejecuta cuando el modal se abre
function onModalOpen() {
  // Recargar datos cada vez que se abre el modal
  loadSavedMessage()
  loadFlowId()
  console.log('Modal abierto - datos recargados')
}

async function saveConfiguration() {
  if (!isFormValid.value) return
  
  saving.value = true
  showErrorAlert.value = false
  
  // FORZAR RECARGA DE DATOS JUSTO ANTES DE ENVIAR
  console.log('Forzando recarga de localStorage antes de enviar...')
  loadSavedMessage()
  loadFlowId()
  
  // Esperar un momento para que se actualicen las variables reactivas
  await new Promise(resolve => setTimeout(resolve, 100))
  
  console.log('savedMessage después de recarga forzada:', savedMessage.value)
  console.log('flowId después de recarga forzada:', flowId.value)
  
  try {
    // Preparar datos para la petición
    const requestData = {
      // ID del flujo desde localStorage
      flow_id: flowId.value,
      
      // Status seleccionado
      statusId: selectedStatus.value,
      
      // ID de la acción si se seleccionó
      ...(addAction.value && selectedAction.value && {
        action_id: selectedAction.value,
      }),
    }
    
    // Solo añadir datos del mensaje si existe
    if (savedMessage.value) {
      Object.assign(requestData, savedMessage.value)
    }
    
    console.log('Datos finales que se enviarán:', requestData)
    
    // Realizar petición POST
    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flowSteps', {
      method: 'POST',
      body: requestData,
      onResponseError({ response }) {
        console.error('Error en la petición:', response)
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      },
    })
    
    console.log('Respuesta de la API:', response)
    
    // Verificar si es status 201 (creado exitosamente)
    if (response && (response.status === 201 || !response.status)) {
      // Éxito: eliminar localStorage y cerrar modal
      try {
        localStorage.removeItem('Respuesta-wp')
        console.log('localStorage "Respuesta-wp" eliminado exitosamente')
      } catch (error) {
        console.error('Error al eliminar localStorage:', error)
      }
      
      // Emitir evento de guardado exitoso
      emit('save', {
        success: true,
        data: response,
        message: 'Configuración guardada exitosamente',
      })
      
      // Cerrar el modal
      closeDialog()
      
    } else {
      // Si no es 201, mostrar error
      showErrorAlert.value = true
      errorMessage.value = 'Error inesperado: La configuración no se pudo guardar correctamente'
    }
    
  } catch (error) {
    console.error('Error al guardar configuración:', error)
    
    // Mostrar alert de error sin cerrar ni eliminar nada
    showErrorAlert.value = true
    errorMessage.value = error.message || 'Error al guardar la configuración. Por favor, intenta nuevamente.'
    
  } finally {
    saving.value = false
  }
}

// Funciones auxiliares
function getStatusName(statusId) {
  const status = statusOptions.value.find(s => s.id === statusId)
  
  return status ? status.name : `Status ${statusId}`
}

function getMessageTypeName(type) {
  const messageType = messageTypeOptions.value.find(mt => mt.type === type)
  
  return messageType ? messageType.name : type
}

function getActionName(actionId) {
  const action = actionOptions.value.find(a => a.id === actionId)
  
  return action ? action.name : `Acción ${actionId}`
}

// Funciones para el modal de tipos de mensaje
function openAddTypeMessageModal() {
  isAddTypeMessageModalVisible.value = true
}

function closeAddTypeMessageModal() {
  isAddTypeMessageModalVisible.value = false
}

function onTypeMessageCreated(newType) {
  // Agregar el nuevo tipo de mensaje a la lista
  messageTypeOptions.value.push(newType)
  
  // Seleccionar automáticamente el nuevo tipo
  selectedMessageType.value = newType.type
  
  // Cerrar el modal
  closeAddTypeMessageModal()
  
  console.log('Nuevo tipo de mensaje creado y seleccionado:', newType)
}

// Funciones para el modal de añadir status
function openAddStatusModal() {
  isAddStatusModalVisible.value = true
}

function closeAddStatusModal() {
  isAddStatusModalVisible.value = false
}

function onStatusCreated(newStatus) {
  // Crear el objeto con la estructura correcta incluyendo displayName
  const statusWithDisplay = {
    id: newStatus.id,
    name: newStatus.name,
    description: newStatus.description,
    displayName: `${newStatus.id} - ${newStatus.name}`,
    created_at: newStatus.created_at,
    updated_at: newStatus.updated_at,
  }
  
  // Agregar el nuevo status a la lista con la estructura correcta
  statusOptions.value.push(statusWithDisplay)
  
  // Seleccionar automáticamente el nuevo status
  selectedStatus.value = newStatus.id
  
  // Cerrar el modal
  closeAddStatusModal()
  
  console.log('Nuevo status creado y seleccionado:', newStatus)
  console.log('Status añadido a la lista con displayName:', statusWithDisplay)
}

// Función para cargar Flow ID desde localStorage
function loadFlowId() {
  try {
    const saved = localStorage.getItem('Flow_id')
    if (saved) {
      flowId.value = saved
      console.log('Flow ID cargado desde localStorage:', flowId.value)
    } else {
      console.warn('No se encontró Flow_id en localStorage')
    }
  } catch (error) {
    console.error('Error al cargar Flow_id desde localStorage:', error)
    flowId.value = null
  }
}

// Función para cargar mensaje desde localStorage
function loadSavedMessage() {
  try {
    const saved = localStorage.getItem('Respuesta-wp')

    console.log('localStorage.getItem("Respuesta-wp"):', saved)
    
    if (saved) {
      const parsedMessage = JSON.parse(saved)

      savedMessage.value = parsedMessage
      console.log('Mensaje parseado y guardado:', parsedMessage)
    } else {
      savedMessage.value = null
      console.log('No hay mensaje guardado en localStorage')
    }
  } catch (error) {
    console.error('Error al cargar mensaje desde localStorage:', error)
    savedMessage.value = null
  }
}

// Cargar datos al montar (aquí irán las llamadas a la API)
async function fetchStatusOptions() {
  loadingStatus.value = true
  try {
    // Llamada a la API para obtener los status
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/freeStates', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener status:', response)
        statusOptions.value = []
      },
    })
    
    console.log('Status obtenidos:', response)
    
    // Mapear la respuesta para obtener id, name y displayName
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

onMounted(() => {
  fetchStatusOptions()
  loadSavedMessage()
  loadFlowId()
})

// Watcher para detectar cuando se abre el modal
watch(() => props.modelValue, newValue => {
  if (newValue) {
    // Cuando el modal se abre, recargar los datos del localStorage inmediatamente
    console.log('Modal se está abriendo, recargando datos...')
    
    // Recargar inmediatamente
    onModalOpen()
    
    // También con un delay por si acaso
    setTimeout(() => {
      onModalOpen()
      console.log('Segunda recarga con delay completada')
    }, 200)
  }
}, { immediate: true })
</script>

<style scoped>
.message-preview {
  background-color: rgba(var(--v-theme-surface-variant), 0.1);
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid rgb(var(--v-theme-primary));
}

.message-content {
  white-space: pre-wrap;
  word-wrap: break-word;
}

.footer-preview {
  border-top: 1px solid rgba(var(--v-border-color), 0.12);
  padding-top: 12px;
  margin-top: 12px;
}

.buttons-preview {
  padding-top: 8px;
}

.font-style-italic {
  font-style: italic;
}
</style>
