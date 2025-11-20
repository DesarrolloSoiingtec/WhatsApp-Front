<template>
  <VDialog
    v-model="isVisible"
    max-width="1200"
    persistent
  >
    <VCard class="dialog-card">
      <VCardTitle class="d-flex align-center pa-6 pb-4">
        <VIcon
          icon="ri-add-line"
          class="me-3"
          color="primary"
        />
        <span>Añadir Nuevo Flujo</span>
        <VSpacer />
        <VBtn
          icon="ri-close-line"
          variant="text"
          size="small"
          @click="closeDialog"
        />
      </VCardTitle>
      
      <VDivider />
      
      <VCardText class="pa-0">
        <div class="d-flex dialog-content">
          <!-- Pizarra de diagramas - 70% -->
          <div class="main-section pa-6">
            <div class="diagram-canvas">
              <div class="canvas-header mb-4">
                <h3 class="text-h6">
                  Constructor de Flujo
                </h3>
                <p class="text-caption text-medium-emphasis">
                  Arrastra y organiza los elementos para crear tu flujo de conversación
                </p>
              </div>
              
              <div class="diagram-area">
                <!-- Elemento inicial obligatorio: Inicio de conversación -->
                <div class="flow-element">
                  <div class="flow-card start-card">
                    <div class="card-header">
                      <div class="card-header-left">
                        <VIcon
                          icon="ri-chat-new-line"
                          color="success"
                          class="me-2"
                        />
                        <span class="card-title">Inicio de conversación</span>
                      </div>
                      <div class="card-header-right">
                        <VBtn
                          icon="ri-settings-3-line"
                          color="success"
                          variant="tonal"
                          size="small"
                          @click="openStartConversationModal"
                        />
                      </div>
                    </div>
                    <div class="card-content">
                      <p class="text-caption text-medium-emphasis mb-0">
                        Configurar mensaje de bienvenida y configuración inicial
                      </p>
                    </div>
                    <div class="connection-point bottom">
                      <!-- Flecha visual -->
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        style="display:block;margin:auto;"
                      >
                        <path
                          d="M12 5v12M12 17l-5-5M12 17l5-5"
                          stroke="#262b43"
                          stroke-width="2"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <!-- Elementos del flujo añadidos -->
                <div
                  v-for="(element, index) in flowElements"
                  :key="index"
                  class="flow-element"
                >
                  <div class="flow-card element-card">
                    <div class="card-header">
                      <div class="card-header-left">
                        <VIcon
                          :icon="element.icon"
                          :color="element.color"
                          class="me-2"
                        />
                        <span class="card-title">{{ element.name }}</span>
                      </div>
                      <div class="card-header-right">
                        <VBtn
                          icon="ri-settings-3-line"
                          color="primary"
                          variant="tonal"
                          size="small"
                          @click="editElement(element, index)"
                        />
                      </div>
                    </div>
                    <div class="card-content">
                      <p class="text-caption text-medium-emphasis mb-0">
                        {{ element.description || 'Elemento del flujo' }}
                      </p>
                    </div>
                    <div class="connection-point bottom">
                      <!-- Flecha visual -->
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        style="display:block;margin:auto;"
                      >
                        <path
                          d="M12 5v12M12 17l-5-5M12 17l5-5"
                          stroke="#262b43"
                          stroke-width="2"
                          fill="none"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <!-- Botón para añadir nuevo elemento (siempre visible debajo del último) -->
                <div class="add-element-button-container">
                  <VBtn
                    color="primary"
                    prepend-icon="ri-add-line"
                    variant="outlined"
                    block
                    class="add-element-btn"
                    @click="openAddElementModal"
                  >
                    Añadir nuevo elemento
                  </VBtn>
                </div>
                
                <!-- Mensaje cuando no hay elementos adicionales -->
                <div
                  v-if="flowElements.length === 0"
                  class="info-message mt-5"
                >
                  <VIcon
                    icon="ri-information-line"
                    size="24"
                    color="info"
                    class="mb-2"
                  />
                  <p class="text-body-2 font-weight-medium">
                    Configura el inicio de conversación y luego añade elementos adicionales
                  </p>
                  <p class="text-caption text-medium-emphasis">
                    El flujo siempre debe comenzar con la configuración de inicio
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Sidebar - 30% -->
          <div class="sidebar-section">
            <div class="pa-6">
              <h3 class="text-h6 mb-4">
                Configuración del Flujo
              </h3>
              
              <!-- Botón para añadir campos al flujo -->
              <div class="mb-4">
                <VBtn
                  color="primary"
                  prepend-icon="ri-add-line"
                  variant="flat"
                  block
                  @click="addFlowElement"
                >
                  Añadir Campo al Flujo
                </VBtn>
              </div>
              
              <VDivider class="mb-4" />
              
              <!-- Información básica del flujo -->
              <div class="info-card mb-4">
                <h4 class="text-subtitle-1 mb-3">
                  Información Básica
                </h4>
                <VTextField
                  v-model="formData.name"
                  label="Nombre del flujo"
                  placeholder="Ingresa el nombre del flujo"
                  variant="outlined"
                  density="compact"
                  class="mb-3"
                />
                <VTextarea
                  v-model="formData.description"
                  label="Descripción"
                  placeholder="Ingresa una descripción del flujo"
                  variant="outlined"
                  density="compact"
                  rows="2"
                />
              </div>
              
              <div class="info-card mb-4">
                <div class="info-item">
                  <span class="info-label">Estado:</span>
                  <VChip 
                    :color="formData.is_active ? 'success' : 'error'" 
                    size="small"
                    class="ml-2"
                  >
                    {{ formData.is_active ? 'Activo' : 'Inactivo' }}
                  </VChip>
                </div>
                <VSwitch
                  v-model="formData.is_active"
                  label="Flujo activo"
                  color="primary"
                  density="compact"
                  class="mt-2"
                />
              </div>
              
              <div class="info-card">
                <h4 class="text-subtitle-1 mb-2">
                  Bifurcaciones
                </h4>
                <div class="bifurcations-list">
                  <div
                    v-for="(bifurcation, index) in flowBifurcations"
                    :key="index"
                    class="bifurcation-item mb-2"
                  >
                    <VIcon
                      icon="ri-git-branch-line"
                      color="warning"
                      size="small"
                      class="me-2"
                    />
                    <span class="text-body-2">{{ bifurcation.name }}</span>
                  </div>
                  <div
                    v-if="flowBifurcations.length === 0"
                    class="text-caption text-medium-emphasis"
                  >
                    No hay bifurcaciones configuradas
                  </div>
                  <VBtn
                    color="warning"
                    prepend-icon="ri-git-branch-line"
                    variant="outlined"
                    size="small"
                    block
                    class="mt-3"
                    @click="addBifurcation"
                  >
                    Añadir Bifurcación
                  </VBtn>
                </div>
              </div>
            </div>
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
          color="primary"
          variant="flat"
          @click="saveFlow"
        >
          Guardar Flujo
        </VBtn>
      </VCardActions>
    </VCard>

    <!-- Modal para seleccionar tipo de elemento -->
    <VDialog
      v-model="isSelectElementTypeModalVisible"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-shuffle-line"
            class="me-3"
            color="primary"
          />
          <span>Selecciona el tipo de elemento</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeSelectElementTypeModal"
          />
        </VCardTitle>
        <VDivider />
        <VCardText class="pa-6">
          <div class="d-flex flex-column gap-4">
            <VBtn 
              color="primary" 
              variant="flat" 
              block
              prepend-icon="ri-arrow-down-circle-line"
              @click="handleContinueFlow"
            >
              Continuar el flujo
            </VBtn>
            <VBtn 
              color="info" 
              variant="flat" 
              block
              prepend-icon="ri-send-plane-line"
              @click="handleSendToOtherFlow"
            >
              Enviar a otro flujo
            </VBtn>
            <VBtn 
              color="error" 
              variant="flat" 
              block
              prepend-icon="ri-close-circle-line"
              @click="handleCloseConversation"
            >
              Cerrar la conversación
            </VBtn>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Modal para añadir elementos al flujo -->
    <VDialog
      v-model="isAddElementModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-add-circle-line"
            class="me-3"
            color="primary"
          />
          <span>Añadir Elemento al Flujo</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeAddElementModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <div class="mb-4">
            <h4 class="text-subtitle-1 mb-2">
              Configuración del Status
            </h4>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Por favor, selecciona un status para iniciar la conversación
            </p>
          </div>

          <!-- Select para status -->
          <VSelect
            v-model="selectedStatus"
            label="Status"
            placeholder="Selecciona un status"
            variant="outlined"
            density="compact"
            :items="statusOptions"
            item-title="name"
            item-value="id"
            class="mb-4"
            :loading="loadingStatus"
          >
            <template #no-data>
              <div class="pa-3 d-flex align-center justify-space-between">
                <span class="text-body-2">¿Sin estados disponibles?</span>
                <VBtn
                  color="primary"
                  variant="flat"
                  size="small"
                  prepend-icon="ri-add-line"
                  @click="openAddStatusModal"
                >
                  Crear uno
                </VBtn>
              </div>
            </template>
          </VSelect>

          <!-- Checkbox para añadir acción -->
          <div
            v-if="selectedStatus"
            class="mb-4"
          >
            <VCheckbox
              v-model="addAction"
              label="Añadir una acción a este status"
              color="primary"
              density="compact"
            />
          </div>

          <!-- Select para acciones -->
          <div
            v-if="selectedStatus && addAction"
            class="mb-4"
          >
            <VSelect
              v-model="selectedAction"
              label="Tipo de acción"
              placeholder="Selecciona una acción"
              variant="outlined"
              density="compact"
              :items="actionOptions"
              item-title="name"
              item-value="id"
              class="mb-4"
            />
          </div>

          <!-- Contenido adicional -->
          <div
            v-if="selectedStatus"
            class="mt-6"
          >
            <VDivider class="mb-4" />
            <h4 class="text-subtitle-1 mb-3">
              Contenido del Mensaje
            </h4>
            <p class="text-body-2 text-medium-emphasis mb-3">
              Selecciona el tipo de mensaje que se enviará
            </p>
            
            <!-- Selector de tipo de mensaje -->
            <VSelect
              v-model="messageType"
              label="Tipo de mensaje"
              placeholder="Selecciona un tipo de mensaje"
              variant="outlined"
              density="compact"
              :items="messageTypes"
              item-title="name"
              item-value="type"
              class="mb-4"
            />

            <!-- Contenido para texto plano -->
            <div
              v-if="messageType === 'text'"
              class="mb-4"
            >
              <VTextarea
                v-model="messageContent.text"
                label="Mensaje de texto"
                placeholder="Escribe tu mensaje aquí..."
                variant="outlined"
                density="compact"
                rows="4"
                :counter="550"
                :rules="[v => !v || v.length <= 550 || 'El mensaje no puede superar los 550 caracteres']"
                class="mb-2"
              />
              <div class="text-caption text-medium-emphasis">
                {{ messageContent.text ? messageContent.text.length : 0 }}/550 caracteres
              </div>
            </div>

            <!-- Contenido para imagen -->
            <div
              v-if="messageType === 'image'"
              class="mb-4"
            >
              <div class="dropzone-container">
                <input
                  ref="imageInput"
                  type="file"
                  accept="image/*"
                  class="hidden-input"
                  @change="handleImageUpload"
                >
                <div
                  class="dropzone"
                  :class="{ 'dragover': isDragOver }"
                  @click="triggerImageUpload"
                  @dragover.prevent="isDragOver = true"
                  @dragleave.prevent="isDragOver = false"
                  @drop.prevent="handleImageDrop"
                >
                  <div
                    v-if="!imagePreview"
                    class="dropzone-content"
                  >
                    <VIcon
                      icon="ri-image-line"
                      size="48"
                      color="primary"
                    />
                    <p class="text-body-2 font-weight-medium mt-2">
                      Arrastra una imagen o haz clic para seleccionar
                    </p>
                    <p class="text-caption text-medium-emphasis">
                      Formatos soportados: JPG, PNG, GIF (máx. 10MB)
                    </p>
                  </div>
                  <div
                    v-else
                    class="image-preview"
                  >
                    <img
                      :src="imagePreview"
                      alt="Preview"
                      class="preview-image"
                    >
                    <div class="preview-overlay">
                      <VBtn
                        icon="ri-close-line"
                        color="error"
                        variant="tonal"
                        size="small"
                        @click.stop="removeImage"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Contenido para video -->
            <div
              v-if="messageType === 'video'"
              class="mb-4"
            >
              <div class="dropzone-container">
                <input
                  ref="videoInput"
                  type="file"
                  accept="video/*,.gif"
                  class="hidden-input"
                  @change="handleVideoUpload"
                >
                <div
                  class="dropzone"
                  :class="{ 'dragover': isDragOver }"
                  @click="triggerVideoUpload"
                  @dragover.prevent="isDragOver = true"
                  @dragleave.prevent="isDragOver = false"
                  @drop.prevent="handleVideoDrop"
                >
                  <div
                    v-if="!videoPreview"
                    class="dropzone-content"
                  >
                    <VIcon
                      icon="ri-video-line"
                      size="48"
                      color="primary"
                    />
                    <p class="text-body-2 font-weight-medium mt-2">
                      Arrastra un video o haz clic para seleccionar
                    </p>
                    <p class="text-caption text-medium-emphasis">
                      Formatos soportados: MP4, AVI, MOV, GIF (máx. 50MB)
                    </p>
                  </div>
                  <div
                    v-else
                    class="video-preview"
                  >
                    <video
                      :src="videoPreview"
                      controls
                      class="preview-video"
                    />
                    <div class="preview-overlay">
                      <VBtn
                        icon="ri-close-line"
                        color="error"
                        variant="tonal"
                        size="small"
                        @click.stop="removeVideo"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Contenido para documento -->
            <div
              v-if="messageType === 'document'"
              class="mb-4"
            >
              <div class="dropzone-container">
                <input
                  ref="documentInput"
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                  class="hidden-input"
                  @change="handleDocumentUpload"
                >
                <div
                  class="dropzone"
                  :class="{ 'dragover': isDragOver }"
                  @click="triggerDocumentUpload"
                  @dragover.prevent="isDragOver = true"
                  @dragleave.prevent="isDragOver = false"
                  @drop.prevent="handleDocumentDrop"
                >
                  <div
                    v-if="!documentFile"
                    class="dropzone-content"
                  >
                    <VIcon
                      icon="ri-file-text-line"
                      size="48"
                      color="primary"
                    />
                    <p class="text-body-2 font-weight-medium mt-2">
                      Arrastra un documento o haz clic para seleccionar
                    </p>
                    <p class="text-caption text-medium-emphasis">
                      Formatos soportados: PDF, DOC, XLS, PPT, TXT (máx. 20MB)
                    </p>
                  </div>
                  <div
                    v-else
                    class="document-preview"
                  >
                    <div class="document-info">
                      <VIcon
                        icon="ri-file-text-line"
                        size="32"
                        color="primary"
                      />
                      <div class="document-details">
                        <p class="text-body-2 font-weight-medium">
                          {{ documentFile.name }}
                        </p>
                        <p class="text-caption text-medium-emphasis">
                          {{ formatFileSize(documentFile.size) }}
                        </p>
                      </div>
                    </div>
                    <VBtn
                      icon="ri-close-line"
                      color="error"
                      variant="tonal"
                      size="small"
                      @click.stop="removeDocument"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </VCardText>
        
        <VDivider />
        
        <VCardActions class="pa-6">
          <VSpacer />
          <VBtn
            color="secondary"
            variant="outlined"
            @click="closeAddElementModal"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="primary"
            variant="flat"
            :disabled="!selectedStatus"
            @click="confirmAddElement"
          >
            Añadir Elemento
          </VBtn>
        </VCardActions>
      </VCard>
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

    <!-- Modal de ResponseComponent -->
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
  </VDialog>
</template>

<script setup>
import { ref, watch, toRefs } from 'vue'
import AddStatusComponent from './addStatusComponent.vue'
import StartConversationComponent from './startConversation.vue'
import ResponseComponent from './responseComponent.vue'
import SendOtherFlowComponent from './sendOtherFlowComponent.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  formData: {
    type: Object,
    required: true,
  },
  flowElements: {
    type: Array,
    default: () => [],
  },
  flowBifurcations: {
    type: Array,
    default: () => [],
  },
  currentFlowId: {
    type: Number,
    default: null,
  },
  statusOptions: {
    type: Array,
    default: () => [],
  },
})

// Emits
const emit = defineEmits([
  'update:modelValue',
  'update:formData',
  'update:flowElements',
  'update:flowBifurcations',
  'save',
  'close',
  'element-added',
  'element-edited',
  'bifurcation-added',
])

// Destructure props for reactive references
const { modelValue, formData, flowElements, flowBifurcations, statusOptions } = toRefs(props)

// Local state
const isVisible = ref(modelValue.value)
const isSelectElementTypeModalVisible = ref(false)
const isAddElementModalVisible = ref(false)
const isAddStatusModalVisible = ref(false)
const isStartConversationModalVisible = ref(false)
const isResponseComponentVisible = ref(false)
const isSendOtherFlowModalVisible = ref(false)

// Variables para el modal de añadir elementos
const selectedStatus = ref(null)
const addAction = ref(false)
const selectedAction = ref(null)
const loadingStatus = ref(false)

// Variables para el sistema de mensajes
const messageType = ref(null)
const messageContent = ref({ text: '' })
const isDragOver = ref(false)
const imagePreview = ref(null)
const videoPreview = ref(null)
const documentFile = ref(null)

// Referencias para los inputs de archivo
const imageInput = ref(null)
const videoInput = ref(null)
const documentInput = ref(null)

// Opciones de acciones disponibles
const actionOptions = ref([
  { id: 1, name: 'Iniciar Conversación' },
  { id: 2, name: 'Enviar a un Agente' },
  { id: 3, name: 'Cerrar Conversación' },
])

// Tipos de mensajes disponibles
const messageTypes = ref([
  { type: 'text', name: 'Texto plano' },
  { type: 'image', name: 'Imagen' },
  { type: 'video', name: 'Video' },
  { type: 'document', name: 'Documento' },
])

// Watchers
watch(modelValue, newVal => {
  isVisible.value = newVal
})

watch(isVisible, newVal => {
  emit('update:modelValue', newVal)
})

// Methods
function closeDialog() {
  isVisible.value = false
  emit('close')
}

function saveFlow() {
  emit('save')
}

function addFlowElement() {
  const newElement = {
    id: flowElements.value.length + 1,
    name: `Elemento ${flowElements.value.length + 1}`,
    icon: 'ri-message-line',
    color: 'primary',
    type: 'message',
  }
  
  const updatedElements = [...flowElements.value, newElement]

  emit('update:flowElements', updatedElements)
}

function editElement(element, index) {
  console.log('Editando elemento:', element, 'en índice:', index)
  emit('element-edited', { element, index })
}

function addBifurcation() {
  const newBifurcation = {
    id: flowBifurcations.value.length + 1,
    name: `Bifurcación ${flowBifurcations.value.length + 1}`,
    type: 'condition',
  }
  
  const updatedBifurcations = [...flowBifurcations.value, newBifurcation]

  emit('update:flowBifurcations', updatedBifurcations)
  emit('bifurcation-added', newBifurcation)
}

// Modal functions
function openAddElementModal() {
  isSelectElementTypeModalVisible.value = true
  resetElementForm()
}

function closeSelectElementTypeModal() {
  isSelectElementTypeModalVisible.value = false
}

function closeAddElementModal() {
  isAddElementModalVisible.value = false
  resetElementForm()
}

function resetElementForm() {
  selectedStatus.value = null
  addAction.value = false
  selectedAction.value = null
  messageType.value = null
  messageContent.value = { text: '' }
  imagePreview.value = null
  videoPreview.value = null
  documentFile.value = null
  isDragOver.value = false
}

// Start conversation modal
function openStartConversationModal() {
  isStartConversationModalVisible.value = true
}

function closeStartConversationModal() {
  isStartConversationModalVisible.value = false
}

function onStartConversationSave(configData) {
  console.log('Configuración de inicio de conversación guardada:', configData)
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
    
    const updatedElements = [startElement, ...flowElements.value]

    emit('update:flowElements', updatedElements)
  }
}

// Handle flow type selection
function handleContinueFlow() {
  closeSelectElementTypeModal()
  isResponseComponentVisible.value = true
}

function handleSendToOtherFlow() {
  closeSelectElementTypeModal()
  isSendOtherFlowModalVisible.value = true
}

function handleCloseConversation() {
  closeSelectElementTypeModal()

  // Implementar lógica para cerrar conversación
  console.log('Cerrar conversación seleccionado')
}

// Response component handlers
function onResponseCreated(responseData) {
  console.log('Respuesta creada:', responseData)
  
  const apiData = responseData.responseData || {}
  const parameters = Array.isArray(apiData.parameters) ? apiData.parameters : []
  const parametersText = parameters.length > 0 ? parameters.join(', ') : 'Sin parámetros'
  
  const newElement = {
    id: flowElements.value.length + 1,
    name: `Respuesta ${flowElements.value.length + 1}`,
    description: `Parámetros: ${parametersText}`,
    icon: 'ri-reply-line',
    color: 'primary',
    type: 'response',
    responseData: responseData,
    apiData: apiData,
    summary: {
      parametersCount: parameters.length,
      matchResponsesCount: responseData.matchCount || 0,
      hasExceptionResponse: responseData.hasException || false,
      statusId: apiData.status_id || null,
    },
  }
  
  const updatedElements = [...flowElements.value, newElement]

  emit('update:flowElements', updatedElements)
  
  closeResponseComponent()
}

function closeResponseComponent() {
  isResponseComponentVisible.value = false
}

// Send other flow handlers
function onFlowSent(flowData) {
  console.log('Flujo enviado:', flowData)
  closeSendOtherFlowModal()
}

function closeSendOtherFlowModal() {
  isSendOtherFlowModalVisible.value = false
}

// Add status handlers
function openAddStatusModal() {
  isAddStatusModalVisible.value = true
}

function closeAddStatusModal() {
  isAddStatusModalVisible.value = false
}

function onStatusCreated(newStatus) {
  // Actualizar la lista de status options
  const updatedOptions = [...statusOptions.value, newStatus]


  // Necesitamos emitir un evento para actualizar statusOptions en el padre
  emit('status-options-updated', updatedOptions)
  
  // Seleccionar automáticamente el nuevo status
  selectedStatus.value = newStatus.id
  
  // Cerrar el modal
  closeAddStatusModal()
  
  console.log('Nuevo status creado y seleccionado:', newStatus)
}

// File handling functions
function triggerImageUpload() {
  imageInput.value?.click()
}

function triggerVideoUpload() {
  videoInput.value?.click()
}

function triggerDocumentUpload() {
  documentInput.value?.click()
}

function handleImageUpload(event) {
  const file = event.target.files[0]
  if (file && file.type.startsWith('image/')) {
    if (file.size > 10 * 1024 * 1024) { // 10MB
      alert('La imagen no puede superar los 10MB')
      
      return
    }
    const reader = new FileReader()

    reader.onload = e => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function handleVideoUpload(event) {
  const file = event.target.files[0]
  if (file && (file.type.startsWith('video/') || file.type === 'image/gif')) {
    if (file.size > 50 * 1024 * 1024) { // 50MB
      alert('El video no puede superar los 50MB')
      
      return
    }
    const reader = new FileReader()

    reader.onload = e => {
      videoPreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function handleDocumentUpload(event) {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 20 * 1024 * 1024) { // 20MB
      alert('El documento no puede superar los 20MB')
      
      return
    }
    documentFile.value = file
  }
}

function handleImageDrop(event) {
  isDragOver.value = false

  const file = event.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) {
    if (file.size > 10 * 1024 * 1024) {
      alert('La imagen no puede superar los 10MB')
      
      return
    }
    const reader = new FileReader()

    reader.onload = e => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function handleVideoDrop(event) {
  isDragOver.value = false

  const file = event.dataTransfer.files[0]
  if (file && (file.type.startsWith('video/') || file.type === 'image/gif')) {
    if (file.size > 50 * 1024 * 1024) {
      alert('El video no puede superar los 50MB')
      
      return
    }
    const reader = new FileReader()

    reader.onload = e => {
      videoPreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function handleDocumentDrop(event) {
  isDragOver.value = false

  const file = event.dataTransfer.files[0]
  if (file) {
    if (file.size > 20 * 1024 * 1024) {
      alert('El documento no puede superar los 20MB')
      
      return
    }
    documentFile.value = file
  }
}

function removeImage() {
  imagePreview.value = null
  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

function removeVideo() {
  videoPreview.value = null
  if (videoInput.value) {
    videoInput.value.value = ''
  }
}

function removeDocument() {
  documentFile.value = null
  if (documentInput.value) {
    documentInput.value.value = ''
  }
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Confirm add element
async function confirmAddElement() {
  console.log('currentFlowId al confirmar elemento:', props.currentFlowId)
  console.log('selectedStatus:', selectedStatus.value)
  
  if (!selectedStatus.value || !props.currentFlowId) {
    console.error('Faltan datos requeridos: status o flow ID')
    
    return
  }
  
  try {
    // Preparar los datos base
    const requestData = {
      flow_id: props.currentFlowId,
      status_id: selectedStatus.value,
    }
    
    // Añadir action_id si se marcó "añadir una acción"
    if (addAction.value && selectedAction.value) {
      requestData.action_id = selectedAction.value
    }
    
    // Añadir tipo de mensaje si se seleccionó uno
    if (messageType.value) {
      requestData.type = messageType.value
      
      // Según el tipo de mensaje, añadir el contenido correspondiente
      if (messageType.value === 'text' && messageContent.value.text) {
        requestData.content = messageContent.value.text
      }
    }
    
    console.log('Enviando datos del elemento:', requestData)
    
    // Si hay archivos (imagen, video o documento), usar FormData
    if ((messageType.value === 'image' && imageInput.value?.files[0]) ||
        (messageType.value === 'video' && videoInput.value?.files[0]) ||
        (messageType.value === 'document' && documentFile.value)) {
      
      const formData = new FormData()
      
      // Añadir todos los datos como strings en FormData
      Object.keys(requestData).forEach(key => {
        formData.append(key, requestData[key])
      })
      
      // Añadir el archivo correspondiente
      if (messageType.value === 'image' && imageInput.value?.files[0]) {
        formData.append('file', imageInput.value.files[0])
      } else if (messageType.value === 'video' && videoInput.value?.files[0]) {
        formData.append('file', videoInput.value.files[0])
      } else if (messageType.value === 'document' && documentFile.value) {
        formData.append('file', documentFile.value)
      }
      
      // Enviar con FormData
      const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/assignItem', {
        method: 'POST',
        body: formData,
        onResponseError({ response }) {
          console.error('Error al asignar elemento:', response)
        },
      })
      
      console.log('Elemento asignado exitosamente:', response)
      
    } else {
      // Si no hay archivos, enviar como JSON normal
      const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/assignItem', {
        method: 'POST',
        body: requestData,
        onResponseError({ response }) {
          console.error('Error al asignar elemento:', response)
        },
      })
      
      console.log('Elemento asignado exitosamente:', response)
    }
    
    // Encontrar el status seleccionado para actualizar la UI
    const statusData = statusOptions.value.find(s => s.id === selectedStatus.value)
    
    const newElement = {
      id: flowElements.value.length + 1,
      name: statusData ? statusData.name : 'Status',
      description: statusData ? statusData.description : '',
      icon: 'ri-bookmark-line',
      color: 'primary',
      type: 'status',
      statusId: selectedStatus.value,
      hasAction: addAction.value,
      actionId: selectedAction.value,
      messageType: messageType.value,
      messageContent: messageType.value === 'text' ? messageContent.value.text : null,
    }
    
    const updatedElements = [...flowElements.value, newElement]

    emit('update:flowElements', updatedElements)
    emit('element-added', newElement)
    
    closeAddElementModal()
    
  } catch (error) {
    console.error('Error al confirmar elemento:', error)
  }
}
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
}

.flow-element {
  margin-bottom: 20px;
}

.element-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
}

.element-item:last-child {
  border-bottom: none;
}

.flow-elements-list {
  max-height: 200px;
  overflow-y: auto;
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
