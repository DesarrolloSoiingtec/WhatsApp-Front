<template>
  <!-- Dialog de Previsualización de Archivos -->
  <VDialog
    v-model="internalValue"
    max-width="600"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center">
        <span>Previsualizar archivo</span>
        <VBtn
          icon="ri-close-line"
          variant="text"
          size="small"
          @click="closePreview"
        />
      </VCardTitle>
      
      <VCardText>
        <div
          v-if="file"
          class="file-preview-container"
        >
          <!-- Previsualización de imagen -->
          <div
            v-if="isImageFile(file)"
            class="image-preview"
          >
            <VImg
              :src="fileUrl"
              :alt="file.name"
              max-height="400"
              contain
              class="preview-image"
            />
          </div>
          
          <!-- Previsualización MEJORADA de documentos -->
          <div
            v-else
            class="modern-document-preview"
            :class="`doc-type-${getDocumentTypeClass(file)}`"
          >
            <!-- Patrón decorativo de fondo -->
            <div class="document-pattern"></div>
            
            <!-- Contenedor principal del documento -->
            <div class="document-main-content">
              <!-- Icono del documento con animación -->
              <div class="document-icon-wrapper">
                <div class="icon-background-circle">
                  <div class="icon-pulse-effect"></div>
                </div>
                <VIcon
                  :icon="getFileIcon(file)"
                  size="56"
                  class="document-main-icon"
                />
                <div class="file-extension-badge">
                  {{ getFileExtension(file.name).replace('.', '').toUpperCase() }}
                </div>
              </div>

              <!-- Información del archivo -->
              <div class="document-details">
                <h3 class="document-title">{{ getFileName(file.name) }}</h3>
                <p class="document-subtitle">{{ getDocumentTypeName(file) }}</p>
                
                <!-- Metadatos en diseño de tarjetas -->
                <div class="metadata-cards">
                  <div class="meta-card">
                    <div class="meta-icon">
                      <VIcon icon="ri-file-3-line" size="16" />
                    </div>
                    <div class="meta-info">
                      <span class="meta-label">Tipo</span>
                      <span class="meta-value">{{ getFileExtension(file.name).toUpperCase() }}</span>
                    </div>
                  </div>
                  
                  <div class="meta-card">
                    <div class="meta-icon">
                      <VIcon icon="ri-hard-drive-2-line" size="16" />
                    </div>
                    <div class="meta-info">
                      <span class="meta-label">Tamaño</span>
                      <span class="meta-value">{{ formatFileSize(file.size) }}</span>
                    </div>
                  </div>
                  
                  <div class="meta-card">
                    <div class="meta-icon">
                      <VIcon icon="ri-calendar-2-line" size="16" />
                    </div>
                    <div class="meta-info">
                      <span class="meta-label">Modificado</span>
                      <span class="meta-value">{{ formatFileDate(file) }}</span>
                    </div>
                  </div>
                </div>

                <!-- Vista previa simulada del contenido -->
                <div 
                  v-if="shouldShowContentPreview(file)" 
                  class="content-preview-box"
                >
                  <div class="preview-header">
                    <VIcon icon="ri-file-text-line" size="14" />
                    <span>Vista previa del contenido</span>
                  </div>
                  <div class="preview-content-lines">
                    <div 
                      v-for="i in 4" 
                      :key="i" 
                      class="content-line-item"
                      :style="{ width: getLineWidth(i) }"
                    ></div>
                  </div>
                </div>

                <!-- Acciones rápidas -->
                <div class="quick-actions">
                  <VBtn
                    variant="flat"
                    :color="getDocumentColor(file)"
                    size="small"
                    prepend-icon="ri-download-line"
                    class="action-button"
                  >
                    Descargar
                  </VBtn>
                  <VBtn
                    variant="outlined"
                    size="small"
                    prepend-icon="ri-share-line"
                    class="action-button"
                  >
                    Compartir
                  </VBtn>
                </div>
              </div>
            </div>

            <!-- Indicadores visuales del tipo de archivo -->
            <div class="file-type-indicator">
              <div class="indicator-line"></div>
            </div>
          </div>
        </div>
        
        <!-- Input para mensaje con emoji -->
        <div class="message-input-container">
          <!-- Emoji Picker -->
          <div
            v-if="showEmojiPicker"
            class="emoji-picker-container"
          >
            <EmojiPicker 
              :native="true"
              theme="light"
              @select="onSelectEmoji"
            />
          </div>
          
          <div class="input-with-emoji">
            <VBtn
              icon
              variant="text"
              size="small"
              class="emoji-button"
              @click="showEmojiPicker = !showEmojiPicker"
            >
              <VIcon
                icon="ri-emotion-line"
                size="18"
              />
            </VBtn>
            <VTextField
              ref="messageInput"
              v-model="messageText"
              placeholder="Añadir un mensaje..."
              variant="outlined"
              density="compact"
              hide-details
              class="message-input"
              @input="handleMessageInput"
              @keydown="handleInputKeydown"
              @keydown.enter.prevent="sendFile"
            />
            <VBtn
              icon
              variant="flat"
              size="small"
              color="primary"
              class="send-button"
              :disabled="!props.file || sendingFile"
              :loading="sendingFile"
              @click="sendFile"
            >
              <VIcon
                icon="ri-send-plane-line"
                size="18"
                color="white"
              />
            </VBtn>
          </div>
        </div>
      </VCardText>
    </VCard>
  </VDialog>
  
  <!-- Componente de Respuestas Rápidas -->
  <RequestComponent 
    v-model="showRequestDialog" 
    @response-selected="handleResponseSelected"
  />
</template>

<script setup>
import { ref, computed, nextTick, defineProps, defineEmits } from 'vue'
import EmojiPicker from 'vue3-emoji-picker'
import 'vue3-emoji-picker/css'
import RequestComponent from './request_Component.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  file: {
    type: File,
    default: null,
  },
  fileUrl: {
    type: String,
    default: '',
  },
  phoneNumber: {
    type: String,
    default: '',
  },
  userId: {
    type: [String, Number],
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'send-file', 'close'])

// Variables de estado
const sendingFile = ref(false)
const messageText = ref('')
const showEmojiPicker = ref(false)
const showRequestDialog = ref(false)
const messageInput = ref(null)

// Computed para manejar v-model
const internalValue = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

// Función para obtener solo el nombre del archivo sin extensión
function getFileName(filename) {
  const lastDotIndex = filename.lastIndexOf('.')
  return lastDotIndex !== -1 ? filename.substring(0, lastDotIndex) : filename
}

// Función para obtener ancho de línea para preview
function getLineWidth(index) {
  const widths = ['100%', '85%', '95%', '75%']
  return widths[index - 1]
}

// Función para verificar si es un archivo de imagen
function isImageFile(file) {
  return file && file.type.startsWith('image/')
}

// Función mejorada para obtener icono según tipo de archivo
function getFileIcon(file) {
  if (!file) return 'ri-file-line'

  const type = file.type.toLowerCase()
  const extension = getFileExtension(file.name).toLowerCase()

  // Iconos específicos por tipo
  if (type.startsWith('image/')) return 'ri-image-2-line'
  if (type.startsWith('video/')) return 'ri-video-line'
  if (type.startsWith('audio/')) return 'ri-music-2-line'

  // Documentos con iconos específicos
  if (type.includes('pdf') || extension === '.pdf') return 'ri-file-pdf-2-line'
  if (type.includes('word') || extension.includes('.doc')) return 'ri-file-word-2-line'
  if (type.includes('excel') || extension.includes('.xls')) return 'ri-file-excel-2-line'
  if (type.includes('powerpoint') || extension.includes('.ppt')) return 'ri-slideshow-3-line'
  if (extension === '.txt') return 'ri-file-text-line'
  if (type.includes('zip') || extension.includes('.zip') || extension.includes('.rar')) return 'ri-file-zip-line'
  if (extension.includes('.csv')) return 'ri-file-chart-line'
  if (extension.includes('.json')) return 'ri-code-box-line'
  if (extension.includes('.xml')) return 'ri-file-code-line'

  return 'ri-file-3-line'
}

// Función para obtener clase CSS del tipo de documento
function getDocumentTypeClass(file) {
  if (!file) return 'generic'

  const type = file.type.toLowerCase()
  const extension = getFileExtension(file.name).toLowerCase()

  if (type.includes('pdf') || extension === '.pdf') return 'pdf'
  if (type.includes('word') || extension.includes('.doc')) return 'word'
  if (type.includes('excel') || extension.includes('.xls')) return 'excel'
  if (type.includes('powerpoint') || extension.includes('.ppt')) return 'powerpoint'
  if (extension === '.txt') return 'text'
  if (type.includes('zip') || extension.includes('.zip') || extension.includes('.rar')) return 'archive'
  if (extension.includes('.csv')) return 'csv'
  if (extension.includes('.json') || extension.includes('.xml')) return 'code'

  return 'generic'
}

// Función para obtener color temático del documento
function getDocumentColor(file) {
  const typeClass = getDocumentTypeClass(file)

  const colorMap = {
    pdf: '#DC2626',
    word: '#2563EB',
    excel: '#16A34A',
    powerpoint: '#EA580C',
    text: '#6B7280',
    archive: '#9333EA',
    csv: '#0891B2',
    code: '#7C3AED',
    generic: 'primary'
  }

  return colorMap[typeClass] || 'primary'
}

// Función para obtener nombre descriptivo del tipo de documento
function getDocumentTypeName(file) {
  const typeClass = getDocumentTypeClass(file)

  const nameMap = {
    pdf: 'Documento PDF',
    word: 'Documento Word',
    excel: 'Hoja de Cálculo',
    powerpoint: 'Presentación',
    text: 'Archivo de Texto',
    archive: 'Archivo Comprimido',
    csv: 'Datos CSV',
    code: 'Archivo de Código',
    generic: 'Documento'
  }

  return nameMap[typeClass] || 'Documento'
}

// Función para verificar si debe mostrar preview del contenido
function shouldShowContentPreview(file) {
  const typeClass = getDocumentTypeClass(file)
  return ['pdf', 'word', 'text', 'csv', 'code'].includes(typeClass)
}

// Función para formatear fecha del archivo
function formatFileDate(file) {
  if (!file.lastModified) {
    return 'Fecha desconocida'
  }

  const date = new Date(file.lastModified)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Ayer'
  if (diffDays < 7) return `Hace ${diffDays} días`

  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// Función para formatear el tamaño del archivo
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Función para cerrar la previsualización
function closePreview() {
  emit('close')
  emit('update:modelValue', false)
}

// Función para manejar la selección de emoji
function onSelectEmoji(emoji) {
  messageText.value += emoji.i
  showEmojiPicker.value = false
}

// Función para manejo de respuestas rápidas
function handleMessageInput(event) {
  checkForQuickResponses()
}

function checkForQuickResponses() {
  const text = messageText.value
  
  if (text === '/') {
    showRequestDialog.value = true
    nextTick(() => {
      messageText.value = ''
    })
  }
}

function handleResponseSelected(responseText) {
  messageText.value = responseText
  
  nextTick(() => {
    if (messageInput.value && messageInput.value.$el) {
      const input = messageInput.value.$el.querySelector('input')
      if (input) {
        input.focus()
        input.setSelectionRange(messageText.value.length, messageText.value.length)
      }
    }
  })
}

function handleInputKeydown(event) {
  if (event.key === 'Escape') {
    if (showRequestDialog.value) {
      showRequestDialog.value = false
    }
  }
}

// Función para obtener la extensión del archivo
function getFileExtension(filename) {
  return '.' + filename.split('.').pop().toLowerCase()
}

// Función para obtener el tipo de archivo sin MIME
function getFileType(file) {
  const extension = getFileExtension(file.name)
  
  const typeMap = {
    '.pdf': 'pdf',
    '.doc': 'doc',
    '.docx': 'docx',
    '.xls': 'xls',
    '.xlsx': 'xlsx',
    '.ppt': 'ppt',
    '.pptx': 'pptx',
    '.jpg': 'jpg',
    '.jpeg': 'jpeg',
    '.png': 'png',
    '.gif': 'gif',
    '.txt': 'txt',
    '.zip': 'zip',
    '.rar': 'rar',
    '.mp4': 'mp4',
    '.mp3': 'mp3',
    '.csv': 'csv',
    '.json': 'json',
    '.xml': 'xml',
  }
  
  return typeMap[extension] || extension.replace('.', '')
}

// Función para convertir archivo a datos binarios
function fileToByteArray(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = function(event) {
      const arrayBuffer = event.target.result
      const byteArray = new Uint8Array(arrayBuffer)
      resolve(Array.from(byteArray))
    }
    
    reader.onerror = function(error) {
      reject(error)
    }
    
    reader.readAsArrayBuffer(file)
  })
}

// Función para validar los datos antes del envío
function validateSendData() {
  if (!props.file) {
    throw new Error('No hay archivo seleccionado')
  }
  
  if (!props.phoneNumber || props.phoneNumber.trim() === '') {
    throw new Error('Número de teléfono requerido')
  }
  
  return true
}

// Función para enviar el archivo
async function sendFile() {
  if (sendingFile.value) return

  sendingFile.value = true

  try {
    validateSendData()

    let requestBody

    // Verificar si es un archivo de biblioteca
    if (props.file.isFromLibrary) {
      // Para archivos de biblioteca, usar el ID y path del servidor
      requestBody = {
        number: props.phoneNumber.trim(),
        message: messageText.value.trim(),
        user_id: props.userId || null,
        library_file_id: props.file.libraryId,
        library_file_path: props.file.path,
      }
    } else {
      // Para archivos normales, convertir a bytes como antes
      const fileBytes = await fileToByteArray(props.file)

      const documentInfo = {
        name: props.file.name,
        size: formatFileSize(props.file.size),
        type: getFileType(props.file),
        extension: getFileExtension(props.file.name),
        file: fileBytes,
      }

      requestBody = {
        number: props.phoneNumber.trim(),
        message: messageText.value.trim(),
        user_id: props.userId || null,
        document: documentInfo,
      }
    }
    
    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/send`, {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    if (response) {
      emit('send-file', {
        file: props.file,
        message: messageText.value.trim(),
        response: response,
        success: true,
      })
      
      messageText.value = ''
      closePreview()
    }
    
  } catch (error) {
    console.error('Error al enviar archivo:', error)
    
    emit('send-file', {
      file: props.file,
      message: messageText.value.trim(),
      error: error.message || 'Error desconocido al enviar archivo',
      success: false,
    })
    
  } finally {
    sendingFile.value = false
  }
}
</script>

<style scoped>
/* Contenedor principal */
.file-preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
}

.image-preview {
  display: flex;
  justify-content: center;
  width: 100%;
}

.preview-image {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* NUEVO DISEÑO MODERNO PARA DOCUMENTOS */
.modern-document-preview {
  position: relative;
  width: 100%;
  max-width: 480px;
  background: rgb(var(--v-theme-surface));
  border-radius: 20px;
  overflow: hidden;
  box-shadow:
    0 10px 40px rgba(var(--v-theme-shadow), 0.08),
    0 2px 10px rgba(var(--v-theme-shadow), 0.04);
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.modern-document-preview:hover {
  transform: translateY(-4px);
  box-shadow:
    0 20px 60px rgba(var(--v-theme-shadow), 0.12),
    0 4px 15px rgba(var(--v-theme-shadow), 0.06);
}

/* Patrón decorativo de fondo */
.document-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 150px;
  background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.05) 0%, transparent 100%);
  opacity: 0.5;
}

.document-pattern::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--v-theme-primary), 0.08) 0%, transparent 70%);
}

/* Contenido principal */
.document-main-content {
  position: relative;
  padding: 32px 24px 24px;
  z-index: 1;
}

/* Icono del documento con efectos */
.document-icon-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 24px;
}

.icon-background-circle {
  position: absolute;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(var(--v-theme-primary), 0.1) 0%, rgba(var(--v-theme-primary), 0.05) 100%);
}

.icon-pulse-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(var(--v-theme-primary), 0.1);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.15);
    opacity: 0;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.5;
  }
}

.document-main-icon {
  position: relative;
  z-index: 2;
  color: rgb(var(--v-theme-primary));
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
}

.file-extension-badge {
  position: absolute;
  bottom: -8px;
  right: calc(50% - 50px);
  background: linear-gradient(135deg, rgb(var(--v-theme-primary)) 0%, rgba(var(--v-theme-primary), 0.8) 100%);
  color: white;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 12px;
  letter-spacing: 1px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  z-index: 3;
}

/* Detalles del documento */
.document-details {
  text-align: center;
}

.document-title {
  font-size: 20px;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0 0 4px;
  word-break: break-word;
  line-height: 1.3;
}

.document-subtitle {
  font-size: 14px;
  color: rgb(var(--v-theme-secondary));
  margin: 0 0 20px;
  font-weight: 400;
}

/* Tarjetas de metadatos */
.metadata-cards {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.meta-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: rgb(var(--v-theme-surface-container));
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(var(--v-theme-shadow), 0.06);
  transition: all 0.3s ease;
}

.meta-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--v-theme-shadow), 0.1);
}

.meta-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
}

.meta-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-label {
  font-size: 11px;
  color: rgb(var(--v-theme-secondary));
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
}

.meta-value {
  font-size: 13px;
  color: rgb(var(--v-theme-on-surface));
  font-weight: 600;
}

/* Vista previa del contenido */
.content-preview-box {
  background: rgb(var(--v-theme-surface-bright));
  border: 1px solid rgb(var(--v-theme-outline-variant));
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 12px;
  color: rgb(var(--v-theme-secondary));
  font-weight: 500;
}

.preview-content-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.content-line-item {
  height: 8px;
  background: linear-gradient(90deg, #e2e8f0 0%, #f1f5f9 100%);
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}

.content-line-item::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%);
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

/* Acciones rápidas */
.quick-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.action-button {
  text-transform: none;
  font-weight: 500;
  letter-spacing: 0.2px;
  border-radius: 10px;
  padding: 0 16px;
}

/* Indicador del tipo de archivo */
.file-type-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(var(--v-theme-primary), 0.1);
}

.indicator-line {
  height: 100%;
  background: linear-gradient(90deg, transparent 0%, rgb(var(--v-theme-primary)) 50%, transparent 100%);
  animation: slide 3s ease-in-out infinite;
}

@keyframes slide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

/* Colores específicos por tipo de documento */
.doc-type-pdf .document-main-icon,
.doc-type-pdf .meta-icon,
.doc-type-pdf .file-extension-badge {
  color: #DC2626;
  background-color: #DC2626;
}

.doc-type-pdf .icon-background-circle,
.doc-type-pdf .icon-pulse-effect {
  background: rgba(220, 38, 38, 0.1);
}

.doc-type-word .document-main-icon,
.doc-type-word .meta-icon,
.doc-type-word .file-extension-badge {
  color: #2563EB;
  background-color: #2563EB;
}

.doc-type-word .icon-background-circle,
.doc-type-word .icon-pulse-effect {
  background: rgba(37, 99, 235, 0.1);
}

.doc-type-excel .document-main-icon,
.doc-type-excel .meta-icon,
.doc-type-excel .file-extension-badge {
  color: #16A34A;
  background-color: #16A34A;
}

.doc-type-excel .icon-background-circle,
.doc-type-excel .icon-pulse-effect {
  background: rgba(22, 163, 74, 0.1);
}

.doc-type-powerpoint .document-main-icon,
.doc-type-powerpoint .meta-icon,
.doc-type-powerpoint .file-extension-badge {
  color: #EA580C;
  background-color: #EA580C;
}

.doc-type-powerpoint .icon-background-circle,
.doc-type-powerpoint .icon-pulse-effect {
  background: rgba(234, 88, 12, 0.1);
}

.doc-type-archive .document-main-icon,
.doc-type-archive .meta-icon,
.doc-type-archive .file-extension-badge {
  color: #9333EA;
  background-color: #9333EA;
}

.doc-type-archive .icon-background-circle,
.doc-type-archive .icon-pulse-effect {
  background: rgba(147, 51, 234, 0.1);
}

.doc-type-text .document-main-icon,
.doc-type-text .meta-icon,
.doc-type-text .file-extension-badge {
  color: #6B7280;
  background-color: #6B7280;
}

.doc-type-text .icon-background-circle,
.doc-type-text .icon-pulse-effect {
  background: rgba(107, 114, 128, 0.1);
}

.doc-type-csv .document-main-icon,
.doc-type-csv .meta-icon,
.doc-type-csv .file-extension-badge {
  color: #0891B2;
  background-color: #0891B2;
}

.doc-type-csv .icon-background-circle,
.doc-type-csv .icon-pulse-effect {
  background: rgba(8, 145, 178, 0.1);
}

.doc-type-code .document-main-icon,
.doc-type-code .meta-icon,
.doc-type-code .file-extension-badge {
  color: #7C3AED;
  background-color: #7C3AED;
}

.doc-type-code .icon-background-circle,
.doc-type-code .icon-pulse-effect {
  background: rgba(124, 58, 237, 0.1);
}

/* Para los meta-icon, necesitamos ajustar el background */
.doc-type-pdf .meta-icon {
  background: rgba(220, 38, 38, 0.1);
  color: #DC2626;
}

.doc-type-word .meta-icon {
  background: rgba(37, 99, 235, 0.1);
  color: #2563EB;
}

.doc-type-excel .meta-icon {
  background: rgba(22, 163, 74, 0.1);
  color: #16A34A;
}

.doc-type-powerpoint .meta-icon {
  background: rgba(234, 88, 12, 0.1);
  color: #EA580C;
}

.doc-type-archive .meta-icon {
  background: rgba(147, 51, 234, 0.1);
  color: #9333EA;
}

.doc-type-text .meta-icon {
  background: rgba(107, 114, 128, 0.1);
  color: #6B7280;
}

.doc-type-csv .meta-icon {
  background: rgba(8, 145, 178, 0.1);
  color: #0891B2;
}

.doc-type-code .meta-icon {
  background: rgba(124, 58, 237, 0.1);
  color: #7C3AED;
}

/* Nota: El tema oscuro ahora se maneja automáticamente con las variables de tema de Vuetify */

/* Responsive */
@media (max-width: 600px) {
  .modern-document-preview {
    max-width: 100%;
    border-radius: 16px;
  }

  .document-main-content {
    padding: 24px 16px 20px;
  }

  .metadata-cards {
    flex-direction: column;
    width: 100%;
  }

  .meta-card {
    width: 100%;
    justify-content: flex-start;
  }

  .document-title {
    font-size: 18px;
  }

  .quick-actions {
    flex-direction: column;
    width: 100%;
  }

  .action-button {
    width: 100%;
  }
}

@media (max-width: 400px) {
  .document-main-icon {
    font-size: 48px !important;
  }

  .icon-background-circle,
  .icon-pulse-effect {
    width: 80px;
    height: 80px;
  }
}

/* Animación de entrada */
.modern-document-preview {
  animation: slideInUp 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

@keyframes slideInUp {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Estilos para el input de mensaje (sin cambios) */
.message-input-container {
  position: relative;
  width: 100%;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.12);
}

.input-with-emoji {
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
}

.message-input {
  flex: 1;
}

.emoji-button {
  flex-shrink: 0;
  color: rgb(var(--v-theme-on-surface)) !important;
  transition: all 0.2s ease;
}

.emoji-button:hover {
  color: rgb(var(--v-theme-primary)) !important;
  transform: scale(1.1);
}

.send-button {
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.send-button:hover:not(:disabled) {
  transform: scale(1.05);
}

.send-button:disabled {
  background-color: rgb(var(--v-theme-on-surface-variant)) !important;
  opacity: 0.6;
}

.emoji-picker-container {
  position: absolute;
  bottom: 100%;
  left: 0;
  z-index: 1000;
  margin-bottom: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  border-radius: 12px;
  overflow: hidden;
  animation: fadeInUp 0.3s ease;
}

@keyframes fadeInUp {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Efecto hover para toda la tarjeta */
.modern-document-preview::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, transparent 0%, rgba(var(--v-theme-primary), 0.03) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  border-radius: 20px;
}

.modern-document-preview:hover::before {
  opacity: 1;
}

/* Mejora para el indicador de tipo de archivo */
.file-type-indicator {
  overflow: hidden;
}

.doc-type-pdf .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #DC2626 50%, transparent 100%);
}

.doc-type-word .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #2563EB 50%, transparent 100%);
}

.doc-type-excel .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #16A34A 50%, transparent 100%);
}

.doc-type-powerpoint .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #EA580C 50%, transparent 100%);
}

.doc-type-archive .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #9333EA 50%, transparent 100%);
}

.doc-type-text .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #6B7280 50%, transparent 100%);
}

.doc-type-csv .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #0891B2 50%, transparent 100%);
}

.doc-type-code .indicator-line {
  background: linear-gradient(90deg, transparent 0%, #7C3AED 50%, transparent 100%);
}
</style>
