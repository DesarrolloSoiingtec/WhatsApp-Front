<template>
  <VDialog
    v-model="isVisible"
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
          @click="closeDialog"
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
          @click="closeDialog"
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
  </VDialog>
</template>

<script setup>
import { ref, watch, toRefs } from 'vue'
import AddStatusComponent from './addStatusComponent.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  statusOptions: {
    type: Array,
    default: () => [],
  },
  currentFlowId: {
    type: Number,
    default: null,
  },
  flowElements: {
    type: Array,
    default: () => [],
  },
})

// Emits
const emit = defineEmits([
  'update:modelValue',
  'close',
  'element-added',
  'status-options-updated',
])

// Destructure props
const { modelValue, statusOptions, currentFlowId, flowElements } = toRefs(props)

// Local state
const isVisible = ref(modelValue.value)
const selectedStatus = ref(null)
const addAction = ref(false)
const selectedAction = ref(null)
const loadingStatus = ref(false)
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

// Modal de añadir status
const isAddStatusModalVisible = ref(false)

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
  if (!newVal) {
    resetForm()
  }
})

// Methods
function closeDialog() {
  isVisible.value = false
  emit('close')
}

function resetForm() {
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

// Funciones para el modal de añadir status
function openAddStatusModal() {
  isAddStatusModalVisible.value = true
}

function closeAddStatusModal() {
  isAddStatusModalVisible.value = false
}

function onStatusCreated(newStatus) {
  // Actualizar la lista de status options
  const updatedOptions = [...statusOptions.value, newStatus]

  emit('status-options-updated', updatedOptions)
  
  // Seleccionar automáticamente el nuevo status
  selectedStatus.value = newStatus.id
  
  // Cerrar el modal
  closeAddStatusModal()
  
  console.log('Nuevo status creado y seleccionado:', newStatus)
}

// Funciones para manejo de archivos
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

// Función para confirmar añadir elemento
async function confirmAddElement() {
  console.log('currentFlowId al confirmar elemento:', currentFlowId.value)
  console.log('selectedStatus:', selectedStatus.value)
  
  if (!selectedStatus.value || !currentFlowId.value) {
    console.error('Faltan datos requeridos: status o flow ID')
    console.error('selectedStatus:', selectedStatus.value)
    console.error('currentFlowId:', currentFlowId.value)
    
    return
  }
  
  try {
    // Preparar los datos base
    const requestData = {
      flow_id: currentFlowId.value,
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
    
    emit('element-added', newElement)
    closeDialog()
    
  } catch (error) {
    console.error('Error al confirmar elemento:', error)
  }
}
</script>

<style scoped>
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
</style>
