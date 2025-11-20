<template>
  <div>
    <VCard
      title="Administrar Respuestas de Bot"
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
              placeholder="Buscar etiqueta"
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
              @click="openCreateFlowModal"
            >
              Añadir flujo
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
          <template #item.is_active="{ item }">
            <VChip
              :color="item.is_active ? 'success' : 'error'"
              size="small"
              label
            >
              {{ item.is_active ? 'Activo' : 'Inactivo' }}
            </VChip>
          </template>

          <template #item.start_status_id="{ item }">
            <VChip
              v-if="item.start_status_id"
              color="primary"
              size="small"
              label
            >
              {{ getStatusName(item.start_status_id) }}
            </VChip>
            <VChip
              v-else
              color="secondary"
              size="small"
              label
            >
              No asignado
            </VChip>
          </template>

          <template #item.end_status_id="{ item }">
            <VChip
              v-if="item.end_status_id"
              color="primary"
              size="small"
              label
            >
              {{ getStatusName(item.end_status_id) }}
            </VChip>
            <VChip
              v-else
              color="secondary"
              size="small"
              label
            >
              No asignado
            </VChip>
          </template>

          <template #item.acciones="{ item }">
            <div class="d-flex gap-1">
              <VBtn
                size="small"
                color="primary"
                icon
                variant="text"
                title="Continuar flujo"
                @click="continueFlow(item)"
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
                @click="deleteFlow(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-delete-bin-line"
                />
              </VBtn>
            </div>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>

    <!-- Modal inicial para crear flujo -->
    <VDialog
      v-model="isCreateFlowModalVisible"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-add-line"
            class="me-3"
            color="primary"
          />
          <span>Crear Nuevo Flujo</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeCreateFlowModal"
          />
        </VCardTitle>

        <VDivider />

        <VCardText class="pa-6">
          <p class="text-body-2 text-medium-emphasis mb-4">
            Antes de construir tu flujo, necesitamos algunos datos básicos
          </p>

          <VForm ref="createFlowFormRef">
            <VTextField
              v-model="createFlowData.name"
              label="Nombre del flujo"
              placeholder="Ej: Bienvenida para nuevos usuarios"
              variant="outlined"
              density="compact"
              class="mb-4"
              :rules="[v => !!v || 'El nombre es requerido']"
            />

            <VTextarea
              v-model="createFlowData.description"
              label="Descripción del flujo"
              placeholder="Describe brevemente el propósito de este flujo..."
              variant="outlined"
              density="compact"
              rows="3"
              :rules="[v => !!v || 'La descripción es requerida']"
            />
          </VForm>
        </VCardText>

        <VDivider />

        <VCardActions class="pa-6">
          <VSpacer />
          <VBtn
            color="secondary"
            variant="outlined"
            @click="closeCreateFlowModal"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="primary"
            variant="flat"
            :disabled="!createFlowData.name || !createFlowData.description"
            :loading="saving"
            @click="proceedToFlowBuilder"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <BuildFlowComponent
      v-model="isAddDialogVisible"
      :form-data="formData"
      :flow-elements="flowElements"
      :flow-bifurcations="flowBifurcations"
      :current-flow-id="currentFlowId"
      :status-options="statusOptions"
      @update:form-data="formData = $event"
      @update:flow-elements="flowElements = $event"
      @update:flow-bifurcations="flowBifurcations = $event"
      @save="saveFlow"
      @close="closeAddDialog"
      @element-added="onElementAdded"
      @element-edited="onElementEdited"
      @bifurcation-added="onBifurcationAdded"
      @status-options-updated="statusOptions = $event"
    />

    <AddFlowComponent
      v-model="isAddElementModalVisible"
      :status-options="statusOptions"
      :current-flow-id="currentFlowId"
      :flow-elements="flowElements"
      @close="closeAddElementModal"
      @element-added="onAddFlowElementAdded"
      @status-options-updated="statusOptions = $event"
    />

    <!-- Modal para enviar a otro flujo -->
    <VDialog
      v-model="isSendOtherFlowModalVisible"
      max-width="800"
      persistent
    >
      <SendOtherFlowComponent
        v-model="isSendOtherFlowModalVisible"
        @flow-sent="onFlowSent"
        @close="closeSendOtherFlowModal"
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

    <!-- Modal de inicio de conversación -->
    <StartConversationComponent
      v-model="isStartConversationModalVisible"
      @save="onStartConversationSave"
      @close="closeStartConversationModal"
    />
  </div>

  <VDialog
    v-model="isResponseComponentVisible"
    max-width="800"
    persistent
  >
    <ResponseComponent
      v-model="isResponseComponentVisible"
      @response-created="onResponseCreated"
      @close="closeResponseComponent"
    />
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AddStatusComponent from './addStatusComponent.vue'
import StartConversationComponent from './startConversation.vue'
import ResponseComponent from './responseComponent.vue'
import SendOtherFlowComponent from './sendOtherFlowComponent.vue'
import BuildFlowComponent from './buildFlowComponent.vue'
import AddFlowComponent from './addFlowComponent.vue'

// Variables reactivas
const data = ref([])
const loading = ref(false)
const searchQuery = ref('')
const isAddDialogVisible = ref(false)
const isCreateFlowModalVisible = ref(false)
const saving = ref(false)
const formRef = ref()
const createFlowFormRef = ref()
const isResponseComponentVisible = ref(false)
const isSendOtherFlowModalVisible = ref(false)

// Datos para el modal de creación inicial
const createFlowData = ref({
  name: '',
  description: '',
})

// Datos del formulario
const formData = ref({
  name: '',
  description: '',
  start_status_id: null,
  end_status_id: null,
  is_active: true,
})

// ID del flujo actual que se está editando
const currentFlowId = ref(null)

// Opciones de status (se cargarán desde la API)
const statusOptions = ref([])

// Elementos del flujo para el diagrama
const flowElements = ref([])

// Variables para el input de elementos
const inputElementText = ref('')

// Variables para bifurcaciones
const flowBifurcations = ref([])

// Variable para el modal de añadir status
const isAddStatusModalVisible = ref(false)

// Variable para el modal de inicio de conversación
const isStartConversationModalVisible = ref(false)

const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Nombre', key: 'name' },
  { title: 'Descripción', key: 'description' },
  { title: 'Estado inicial', key: 'start_status_id' },
  { title: 'Estado final', key: 'end_status_id' },
  { title: 'Estado', key: 'is_active' },
  { title: 'Acciones', key: 'acciones', sortable: false },
]

// Función para manejar cuando se crea una respuesta
function onResponseCreated(responseData) {
  console.log('Respuesta creada:', responseData)

  // Los datos reales están en responseData.responseData (datos enviados a la API)
  const apiData = responseData.responseData || {}

  // Acceso seguro a los parámetros
  const parameters = Array.isArray(apiData.parameters) ? apiData.parameters : []
  const parametersText = parameters.length > 0 ? parameters.join(', ') : 'Sin parámetros'

  // También puedes acceder a otros datos útiles:
  const matchCount = responseData.matchCount || 0
  const hasException = responseData.hasException || false
  const statusId = apiData.status_id || null

  // Crear un nuevo elemento en el flujo con los datos de la respuesta
  const newElement = {
    id: flowElements.value.length + 1,
    name: `Respuesta ${flowElements.value.length + 1}`,
    description: `Parámetros: ${parametersText}`,
    icon: 'ri-reply-line',
    color: 'primary',
    type: 'response',
    responseData: responseData,

    // Datos adicionales útiles:
    apiData: apiData,
    summary: {
      parametersCount: parameters.length,
      matchResponsesCount: matchCount,
      hasExceptionResponse: hasException,
      statusId: statusId,
    },
  }

  flowElements.value.push(newElement)

  // Cerrar el modal
  closeResponseComponent()
}

// Función para cerrar el modal de ResponseComponent
function closeResponseComponent() {
  isResponseComponentVisible.value = false
  console.log('Modal de ResponseComponent cerrado')
}

const filteredData = computed(() => {
  if (!searchQuery.value) return data.value
  const query = searchQuery.value.toLowerCase()
  
  return data.value.filter(item =>
    String(item.id).includes(query) ||
    (item.name && item.name.toLowerCase().includes(query)) ||
    (item.description && item.description.toLowerCase().includes(query)) ||
    (item.start_status_id && String(item.start_status_id).includes(query)) ||
    (item.end_status_id && String(item.end_status_id).includes(query)),
  )
})

// Función para obtener los flows
async function fetchFlows() {
  loading.value = true
  try {
    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flows', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener flows:', response)
        data.value = []
      },
    })

    data.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener flows:', error)
    data.value = []
  } finally {
    loading.value = false
  }
}
function filterData() {
  // La lógica está en el computed, pero se deja la función para compatibilidad con el evento
}

// Funciones para el modal de creación inicial
function openCreateFlowModal() {
  isCreateFlowModalVisible.value = true
  resetCreateFlowForm()
}

function closeCreateFlowModal() {
  isCreateFlowModalVisible.value = false
  resetCreateFlowForm()
}

function resetCreateFlowForm() {
  createFlowData.value = {
    name: '',
    description: '',
  }
  if (createFlowFormRef.value) {
    createFlowFormRef.value.resetValidation()
  }
}

function proceedToFlowBuilder() {
  // Validar el formulario antes de proceder
  if (!createFlowData.value.name || !createFlowData.value.description) return

  // Crear el flujo en la API
  createFlow()
}

// Función para crear el flujo en la API
async function createFlow() {
  saving.value = true
  try {
    // Preparar los datos para enviar
    const flowData = {
      name: createFlowData.value.name,
      description: createFlowData.value.description,
      is_active: true,
    }

    console.log('Enviando datos del flujo:', flowData)

    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flows', {
      method: 'POST',
      body: flowData,
      onResponseError({ response }) {
        console.error('Error al crear flujo:', response)
      },
    })

    console.log('Flujo creado exitosamente:', response)

    // Guardar el ID del flujo creado (la API devuelve { id: X, flow: {...} })
    currentFlowId.value = response.id
    console.log('ID del flujo guardado:', currentFlowId.value)

    // Guardar el ID del nuevo flujo en localStorage
    try {
      localStorage.setItem('Flow_id', response.id.toString())
      console.log('Flow ID del nuevo flujo guardado en localStorage:', response.id)
    } catch (error) {
      console.error('Error al guardar Flow ID del nuevo flujo en localStorage:', error)
    }

    // Transferir los datos al formulario principal
    formData.value.name = createFlowData.value.name
    formData.value.description = createFlowData.value.description

    // Cerrar el modal inicial y abrir el principal
    isCreateFlowModalVisible.value = false
    isAddDialogVisible.value = true

    // Recargar la lista de flujos
    fetchFlows()
  } catch (error) {
    console.error('Error al crear flujo:', error)
  } finally {
    saving.value = false
  }
}

// Función para resetear el formulario
function resetForm() {
  formData.value = {
    name: '',
    description: '',
    start_status_id: null,
    end_status_id: null,
    is_active: true,
  }
  currentFlowId.value = null
  flowElements.value = []
  flowBifurcations.value = []
  inputElementText.value = ''
  if (formRef.value) {
    formRef.value.resetValidation()
  }
}

// Función para continuar con un flujo existente
function continueFlow(flow) {
  // Guardar el ID del flujo en localStorage
  try {
    localStorage.setItem('Flow_id', flow.id.toString())
    console.log('Flow ID guardado en localStorage:', flow.id)
  } catch (error) {
    console.error('Error al guardar Flow ID en localStorage:', error)
  }

  // Guardar el ID del flujo que se está editando
  currentFlowId.value = flow.id

  // Cargar los datos del flujo existente
  formData.value = {
    name: flow.name,
    description: flow.description,
    start_status_id: flow.start_status_id,
    end_status_id: flow.end_status_id,
    is_active: flow.is_active,
  }

  // Abrir directamente el modal principal (saltándose el modal de creación)
  isAddDialogVisible.value = true
  console.log('Continuando con el flujo:', flow)
}

// Función para eliminar un flujo
async function deleteFlow(flow) {
  if (!confirm(`¿Estás seguro de que quieres eliminar el flujo "${flow.name}"?`)) {
    return
  }
  try {
    const response = await $api(`/caaaa000-ac0b-401a-8543-8acda4adc6b9/flows/${flow.id}`, {
      method: 'DELETE',
      onResponseError({ response }) {
        console.error('Error al eliminar flujo:', response)
      },
    })

    console.log('Flujo eliminado exitosamente:', response)
    fetchFlows() // Recargar la lista
  } catch (error) {
    console.error('Error al eliminar flujo:', error)
  }
}

// Función para obtener los status (para los selects)
async function fetchStatusOptions() {
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/freeStates', {
      method: 'GET',
    })

    statusOptions.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status:', error)
    statusOptions.value = []
  }
}

// Función para obtener el nombre del status por ID
function getStatusName(statusId) {
  if (!statusId) return 'No asignado'
  const status = statusOptions.value.find(s => s.id === statusId)
  
  return status ? status.name : `Status ${statusId}`
}

// Función para cerrar el modal de añadir status
function closeAddStatusModal() {
  isAddStatusModalVisible.value = false
}

function closeStartConversationModal() {
  isStartConversationModalVisible.value = false
}

// Añade estas nuevas funciones para manejar los eventos del componente hijo:
function onElementAdded(element) {
  console.log('Elemento añadido:', element)

  // Aquí puedes agregar lógica adicional si es necesario
}

function onElementEdited(data) {
  console.log('Elemento editado:', data)

  // Aquí puedes agregar lógica adicional si es necesario
}

function onBifurcationAdded(bifurcation) {
  console.log('Bifurcación añadida:', bifurcation)

  // Aquí puedes agregar lógica adicional si es necesario
}

// MODIFICA la función closeAddElementModal:
function closeAddElementModal() {
  isAddElementModalVisible.value = false
}

// AÑADE esta nueva función para manejar cuando se añade un elemento desde el componente hijo:
function onAddFlowElementAdded(element) {
  console.log('Elemento añadido desde AddFlowComponent:', element)
  flowElements.value.push(element)

  // Aquí puedes agregar lógica adicional si es necesario
}

// Modifica closeAddDialog si es necesario
function closeAddDialog() {
  isAddDialogVisible.value = false
  if (isCreateFlowModalVisible.value) {
    isCreateFlowModalVisible.value = false
  }
  resetForm()
  resetCreateFlowForm()
}

// La función saveFlow se mantiene igual pero ahora recibe el evento del componente hijo
async function saveFlow() {
  console.log('Configuración del flujo completada')
  console.log('Elementos del flujo:', flowElements.value)

  // Aquí podrías agregar lógica para guardar los elementos del flujo, configuraciones, etc.
  closeAddDialog()
}

function onStartConversationSave(configData) {
  console.log('Configuración de inicio de conversación guardada:', configData)

  // Aquí puedes procesar los datos recibidos del modal
  // Por ejemplo, añadir como elemento inicial del flujo
  if (configData) {
    const startElement = {
      id: 'start',
      name: 'Inicio de conversación',
      description: configData.welcomeMessage ?
        `${configData.welcomeMessage.substring(0, 50)}...` :
        'Mensaje de bienvenida configurado',
      icon: 'ri-chat-new-line',
      color: 'success',
      type: 'start',
      config: configData,
    }

    // Añadir al inicio del array de elementos
    flowElements.value.unshift(startElement)
  }
}

// Cargar datos al montar el componente
onMounted(() => {
  fetchFlows()
  fetchStatusOptions()
})
</script>

<style scoped>
/* Estilos para el dialog dividido */
.dialog-card {
  min-height: 800px;
}

.dialog-content {
  min-height: 700px;
}

.main-section {
  flex: 0 0 70%;
  border-right: 1px solid rgba(var(--v-border-color), 0.12);
}

.sidebar-section {
  flex: 0 0 30%;
  background-color: rgba(var(--v-theme-surface), 0.5);
}

.info-card {
  background-color: rgba(var(--v-theme-surface), 1);
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
  padding: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.info-label {
  font-weight: 500;
  font-size: 0.875rem;
}

/* Estilos para la pizarra de diagramas */
.diagram-canvas {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.canvas-header {
  border-bottom: 1px solid rgba(var(--v-border-color), 0.12);
  padding-bottom: 16px;
}

.diagram-area {
  flex: 1;
  min-height: 500px;
  max-height: 600px;
  background: linear-gradient(90deg, rgba(var(--v-theme-primary), 0.05) 1px, transparent 1px),
    linear-gradient(rgba(var(--v-theme-primary), 0.05) 1px, transparent 1px);
  background-size: 20px 20px;
  padding: 20px;
  overflow-y: auto;
  position: relative;
}

.flow-card {
  background: rgba(var(--v-theme-surface), 1);
  border: 2px solid rgba(var(--v-border-color), 0.12);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.flow-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.start-card {
  border-color: rgba(var(--v-theme-success), 0.5);
  background: linear-gradient(135deg, rgba(var(--v-theme-success), 0.1) 0%, rgba(var(--v-theme-surface), 1) 100%);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.card-header-left {
  display: flex;
  align-items: center;
}

.card-header-right {
  display: flex;
  align-items: center;
}

.card-title {
  font-weight: 600;
  font-size: 1rem;
  color: rgb(var(--v-theme-on-surface));
}

.card-content {
  color: rgb(var(--v-theme-on-surface-variant));
}

.connection-point {
  position: absolute;
  width: 24px;
  height: 24px;
  background: none;
  border-radius: 0;
  border: none;
}

.connection-point.bottom {
  bottom: -12px;
  left: 50%;
  transform: translateX(-50%);
  /* El punto se reemplaza por una flecha SVG */
}

.flow-element {
  margin-bottom: 20px;
}

/* Estilos para el modal de añadir elementos */
.element-type-card {
  transition: all 0.3s ease;
  cursor: pointer;
  border: 2px solid transparent;
}

.element-type-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.element-type-card.selected {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.1);
}

.cursor-pointer {
  cursor: pointer;
}

/* Estilos para el placeholder del contenido */
.content-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  border: 2px dashed rgba(var(--v-border-color), 0.3);
  border-radius: 8px;
  background-color: rgba(var(--v-theme-surface), 0.5);
  text-align: center;
}

/* Estilos para dropzones y archivos */
.dropzone-container {
  width: 100%;
}

.dropzone {
  border: 2px dashed rgba(var(--v-border-color), 0.3);
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  background-color: rgba(var(--v-theme-surface), 0.8);
}

.dropzone:hover,
.dropzone.dragover {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.05);
}

.dropzone-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.hidden-input {
  display: none;
}

.image-preview,
.video-preview {
  position: relative;
  display: inline-block;
  max-width: 100%;
}

.preview-image {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
  object-fit: cover;
}

.preview-video {
  max-width: 100%;
  max-height: 200px;
  border-radius: 8px;
}

.preview-overlay {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
}

.document-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: rgba(var(--v-theme-surface), 1);
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
}

.document-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.document-details {
  display: flex;
  flex-direction: column;
}

/* Estilos para la entrada de elementos */
.flow-input-container {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: rgba(var(--v-theme-surface), 0.95);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  margin-bottom: 16px;
}

.flow-input-card {
  background: rgba(var(--v-theme-surface), 1);
  border: 2px solid rgba(var(--v-border-color), 0.12);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.input-element {
  margin-top: 8px;
}

/* Estilos para la sección de bifurcaciones */
.bifurcations-list {
  max-height: 200px;
  overflow-y: auto;
}

.bifurcation-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
}

.bifurcation-item:last-child {
  border-bottom: none;
}

/* Estilos para el botón de añadir elemento */
.add-element-button-container {
  margin-top: 20px;
  padding: 16px;
  border: 2px dashed rgba(var(--v-border-color), 0.3);
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.05) 0%, rgba(var(--v-theme-surface), 0.5) 100%);
  transition: all 0.3s ease;
}

.add-element-button-container:hover {
  border-color: rgba(var(--v-theme-primary), 0.5);
  background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.1) 0%, rgba(var(--v-theme-surface), 0.8) 100%);
}

.add-element-btn {
  height: 50px;
  font-weight: 500;
  letter-spacing: 0.5px;
}

/* Estado vacío mejorado */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  margin-bottom: 20px;
}

/* Mensaje informativo */
.info-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 20px;
  text-align: center;
  margin-bottom: 20px;
  background-color: rgba(var(--v-theme-info), 0.05);
  border: 1px solid rgba(var(--v-theme-info), 0.2);
  border-radius: 12px;
}

/* Responsive adjustments */
@media (max-width: 960px) {
  .dialog-content {
    flex-direction: column;
  }

  .main-section {
    flex: 1 1 100%;
    border-right: none;
    border-bottom: 1px solid rgba(var(--v-border-color), 0.12);
  }

  .sidebar-section {
    flex: 1 1 100%;
  }

  .diagram-area {
    min-height: 300px;
  }
}
</style>
