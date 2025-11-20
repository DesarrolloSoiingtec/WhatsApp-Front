<template>
  <!-- Dialog de Multimedia -->
  <VDialog
    v-model="isOpen"
    max-width="800"
    persistent
    class="multimedia-dialog"
    :retain-focus="!showMediaViewer"
  >
    <VCard class="multimedia-card">
      <!-- Header del Dialog -->
      <VCardTitle class="multimedia-header">
        <div class="header-content">
          <VIcon
            icon="ri-file-list-3-line"
            size="24"
            class="mr-3"
            color="primary"
          />
          <span>Multimedia del Chat</span>
        </div>
        <VBtn
          icon
          variant="text"
          size="small"
          @click="closeDialog"
        >
          <VIcon
            icon="ri-close-line"
            size="20"
          />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <!-- Contenido del Dialog -->
      <VCardText class="multimedia-content">
        <!-- Loading State -->
        <div
          v-if="loading"
          class="loading-container"
        >
          <VProgressCircular
            indeterminate
            color="primary"
            size="48"
          />
          <p class="loading-text">Cargando archivos multimedia...</p>
        </div>

        <!-- Error State -->
        <div
          v-else-if="error"
          class="error-container"
        >
          <VIcon
            icon="ri-error-warning-line"
            size="48"
            color="error"
            class="mb-3"
          />
          <p class="error-text">{{ error }}</p>
          <VBtn
            color="primary"
            variant="outlined"
            @click="loadMultimedia"
          >
            Reintentar
          </VBtn>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="multimediaFiles.length === 0"
          class="empty-container"
        >
          <VIcon
            icon="ri-folder-open-line"
            size="64"
            color="grey"
            class="mb-3"
          />
          <h3 class="empty-title">No hay archivos multimedia</h3>
          <p class="empty-description">
            Este chat no tiene archivos compartidos a�n
          </p>
        </div>

        <!-- Files Grid -->
        <div
          v-else
          class="files-grid"
        >
          <div
            v-for="file in multimediaFiles"
            :key="file.id"
            class="file-item"
            @click="openFile(file)"
          >
            <!-- Image Preview -->
            <div
              v-if="isImage(file.type)"
              class="file-preview image-preview"
            >
              <img
                :src="getFileUrl(file.path)"
                :alt="file.name"
                class="preview-image"
                @error="handleImageError"
              >
              <div class="file-overlay">
                <VIcon
                  icon="ri-eye-line"
                  size="24"
                  color="white"
                />
              </div>
            </div>

            <!-- Video Preview -->
            <div
              v-else-if="isVideo(file.type)"
              class="file-preview video-preview"
            >
              <video
                :src="getFileUrl(file.path)"
                class="preview-video"
                preload="metadata"
              >
                <source :src="getFileUrl(file.path)" :type="file.type">
              </video>
              <div class="file-overlay">
                <VIcon
                  icon="ri-play-circle-line"
                  size="32"
                  color="white"
                />
              </div>
              <div class="video-duration">
                {{ formatDuration(file.duration) }}
              </div>
            </div>

            <!-- Document Preview -->
            <div
              v-else
              class="file-preview document-preview"
            >
              <div class="document-icon">
                <VIcon
                  :icon="getDocumentIcon(file.type)"
                  size="32"
                  :color="getDocumentColor(file.type)"
                />
              </div>
              <div class="file-overlay">
                <VIcon
                  icon="ri-download-line"
                  size="24"
                  color="white"
                />
              </div>
            </div>

            <!-- File Info -->
            <div class="file-info">
              <div class="file-name">{{ getFileName(file.path) }}</div>
              <div class="file-details">
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
                <span class="file-date">{{ formatDate(file.timestamp) }}</span>
              </div>
            </div>
          </div>
        </div>
      </VCardText>

      <!-- Footer del Dialog -->
      <VCardActions class="multimedia-footer">
        <VSpacer />
        <VBtn
          color="grey"
          variant="text"
          @click="closeDialog"
        >
          Cerrar
        </VBtn>
      </VCardActions>
    </VCard>

    <!-- Modal de Vista de Multimedia (por encima del dialog principal) -->
    <VDialog
      v-model="showMediaViewer"
      class="media-viewer-dialog"
      :z-index="10000"
      @click:outside="closeMediaViewer"
    >
      <VCard 
        class="media-viewer-card"
        @click.stop
      >
        <!-- Header del Viewer -->
        <VCardTitle class="media-viewer-header">
          <div class="viewer-header-content">
            <VIcon
              :icon="currentMedia?.type && isImage(currentMedia.type) ? 'ri-image-line' : 'ri-play-circle-line'"
              size="20"
              class="mr-2"
            />
            <span>{{ currentMedia?.path ? getFileName(currentMedia.path) : 'Archivo' }}</span>
          </div>
          <div class="viewer-actions">
            <!-- Botón anterior -->
            <VBtn
              v-if="canNavigate && currentMediaIndex > 0"
              icon
              variant="text"
              size="small"
              @click.stop="previousMedia"
            >
              <VIcon
                icon="ri-arrow-left-line"
                size="20"
              />
            </VBtn>

            <!-- Contador -->
            <span
              v-if="canNavigate"
              class="media-counter"
            >
              {{ currentMediaIndex + 1 }} / {{ viewableFiles.length }}
            </span>

            <!-- Botón siguiente -->
            <VBtn
              v-if="canNavigate && currentMediaIndex < viewableFiles.length - 1"
              icon
              variant="text"
              size="small"
              @click.stop="nextMedia"
            >
              <VIcon
                icon="ri-arrow-right-line"
                size="20"
              />
            </VBtn>

            <!-- Botón cerrar -->
            <VBtn
              icon
              variant="text"
              size="small"
              @click.stop="closeMediaViewer"
            >
              <VIcon
                icon="ri-close-line"
                size="20"
              />
            </VBtn>
          </div>
        </VCardTitle>

        <!-- Contenido del Viewer -->
        <VCardText 
          class="media-viewer-content"
          @click.stop
        >
          <!-- Imagen -->
          <div
            v-if="currentMedia && isImage(currentMedia.type)"
            class="image-viewer-container"
            @click.stop
          >
            <img
              :src="getFileUrl(currentMedia.path)"
              :alt="getFileName(currentMedia.path)"
              class="viewer-image"
              @error="handleImageError"
              @click.stop
            >
          </div>

          <!-- Video -->
          <div
            v-else-if="currentMedia && isVideo(currentMedia.type)"
            class="video-viewer-container"
            @click.stop
          >
            <video
              :src="getFileUrl(currentMedia.path)"
              class="viewer-video"
              controls
              preload="metadata"
              @click.stop
            >
              <source :src="getFileUrl(currentMedia.path)" :type="currentMedia.type">
              Tu navegador no soporta el elemento video.
            </video>
          </div>
        </VCardText>

        <!-- Footer del Viewer -->
        <VCardActions class="media-viewer-footer">
          <div class="media-info">
            <span class="media-size">{{ currentMedia?.size ? formatFileSize(currentMedia.size) : '' }}</span>
            <span class="media-date">{{ currentMedia?.created_at ? formatDate(currentMedia.created_at) : formatDate(currentMedia?.timestamp) }}</span>
          </div>
          <VSpacer />
          <VBtn
            color="primary"
            variant="outlined"
            @click.stop="downloadCurrentMedia"
          >
            <VIcon
              icon="ri-download-line"
              size="16"
              class="mr-1"
            />
            Descargar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </VDialog>
</template>

<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  chatId: {
    type: String,
    required: true,
  },
})

// Emits
const emit = defineEmits(['update:modelValue'])

// Reactive data
const loading = ref(false)
const error = ref(null)
const multimediaFiles = ref([])

// Variables para el viewer de multimedia
const showMediaViewer = ref(false)
const currentMedia = ref(null)
const currentMediaIndex = ref(0)
const viewableFiles = ref([])

// Computed para el estado del dialog
const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

// Computed para saber si se puede navegar entre archivos
const canNavigate = computed(() => viewableFiles.value.length > 1)

// Watcher para cargar multimedia cuando se abra el dialog
watch(isOpen, (newValue) => {
  if (newValue && props.chatId) {
    loadMultimedia()
  }
})



// Funci�n para cargar archivos multimedia
async function loadMultimedia() {
  if (!props.chatId) return

  loading.value = true
  error.value = null

  try {
    console.log('Solicitando multimedia para chatId:', props.chatId)

    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/get/multimedia?chatId=${props.chatId}`, {
      method: 'GET',
    })

    const data = await (response.json ? response.json() : response)

    console.log('Datos recibidos del backend:', data)

    if (data && data.success) {
      multimediaFiles.value = data.files || []
      console.log('Archivos multimedia cargados:', multimediaFiles.value)

      // Log de URLs generadas para verificar
      if (multimediaFiles.value.length > 0) {
        console.log('URL de ejemplo generada:', getFileUrl(multimediaFiles.value[0].path))
      }
    } else {
      throw new Error(data.message || 'Error al cargar archivos multimedia')
    }
  } catch (err) {
    console.error('Error cargando multimedia:', err)
    error.value = `Error al cargar archivos: ${err.message}`
  } finally {
    loading.value = false
  }
}

// Funci�n para cerrar el dialog
function closeDialog() {
  isOpen.value = false
  // Limpiar datos cuando se cierre
  multimediaFiles.value = []
  error.value = null
}

// Funci�n para abrir/descargar archivo
function openFile(file) {
  if (isImage(file.type) || isVideo(file.type)) {
    // Abrir imágenes y videos en el modal viewer
    openMediaViewer(file)
  } else {
    // Abrir documentos (PDFs, etc.) en nueva ventana
    const fileUrl = getFileUrl(file.path)
    window.open(fileUrl, '_blank')
  }
}

// Funci�n para abrir el viewer de multimedia
function openMediaViewer(file) {
  // Validar que el archivo existe y tiene los datos necesarios
  if (!file || !file.path) {
    console.error('Archivo no válido para abrir en viewer:', file)
    return
  }

  // Filtrar solo archivos visualizables (im�genes y videos)
  viewableFiles.value = multimediaFiles.value.filter(f =>
    f && f.type && (isImage(f.type) || isVideo(f.type))
  )

  // Encontrar el �ndice del archivo actual
  currentMediaIndex.value = viewableFiles.value.findIndex(f => f.id === file.id)

  // Si no se encontró el archivo, usar el primer archivo disponible
  if (currentMediaIndex.value === -1 && viewableFiles.value.length > 0) {
    currentMediaIndex.value = 0
    currentMedia.value = viewableFiles.value[0]
  } else {
    currentMedia.value = file
  }

  // Mostrar el viewer
  showMediaViewer.value = true
}

// Funci�n para cerrar el viewer
function closeMediaViewer() {
  // Cerrar el modal de forma segura
  if (showMediaViewer.value) {
    showMediaViewer.value = false
    
    // Limpiar datos después de un pequeño delay para evitar errores
    setTimeout(() => {
      currentMedia.value = null
      currentMediaIndex.value = 0
      viewableFiles.value = []
    }, 50)
  }
}

// Funci�n para manejar el clic en el overlay del viewer
function handleViewerOverlayClick(event) {
  // Solo cerrar si se hace clic directamente en el overlay, no en el contenido
  if (event.target === event.currentTarget) {
    closeMediaViewer()
  }
}

// Funci�n para navegar al archivo anterior
function previousMedia() {
  if (currentMediaIndex.value > 0 && viewableFiles.value.length > 0) {
    currentMediaIndex.value--
    const nextFile = viewableFiles.value[currentMediaIndex.value]
    if (nextFile && nextFile.path) {
      currentMedia.value = nextFile
    }
  }
}

// Funci�n para navegar al archivo siguiente
function nextMedia() {
  if (currentMediaIndex.value < viewableFiles.value.length - 1 && viewableFiles.value.length > 0) {
    currentMediaIndex.value++
    const nextFile = viewableFiles.value[currentMediaIndex.value]
    if (nextFile && nextFile.path) {
      currentMedia.value = nextFile
    }
  }
}

// Funci�n para descargar el archivo actual del viewer
function downloadCurrentMedia() {
  if (currentMedia.value) {
    const fileUrl = getFileUrl(currentMedia.value.path)
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = getFileName(currentMedia.value.path)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

// Funci�n para obtener URL completa del archivo
function getFileUrl(filePath) {
  // Si ya es una URL completa, devolverla tal como está
  if (filePath.startsWith('http')) {
    return filePath
  }

  // Construir la URL con la base correcta
  const baseUrl = 'https://webhookapi.ngrok.app/storage'
  return `${baseUrl}/${filePath}`
}

// Funci�n para verificar si es imagen
function isImage(type) {
  return type && type.startsWith('image/')
}

// Funci�n para verificar si es video
function isVideo(type) {
  return type && type.startsWith('video/')
}

// Funci�n para obtener nombre del archivo
function getFileName(path) {
  if (!path || typeof path !== 'string') {
    return 'Archivo'
  }
  return path.split('/').pop() || path.split('\\').pop() || 'Archivo'
}

// Funci�n para formatear tama�o de archivo
function formatFileSize(bytes) {
  if (!bytes) return '0 B'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Funci�n para formatear fecha
function formatDate(timestamp) {
  if (!timestamp) return ''

  const date = new Date(timestamp)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

// Funci�n para formatear duraci�n de video
function formatDuration(duration) {
  if (!duration) return ''

  const minutes = Math.floor(duration / 60)
  const seconds = Math.floor(duration % 60)

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

// Funci�n para obtener icono de documento
function getDocumentIcon(type) {
  if (!type) return 'ri-file-line'

  if (type.includes('pdf')) return 'ri-file-pdf-line'
  if (type.includes('word') || type.includes('doc')) return 'ri-file-word-line'
  if (type.includes('excel') || type.includes('sheet') || type === 'xlsx') return 'ri-file-excel-line'
  if (type.includes('powerpoint') || type.includes('presentation')) return 'ri-file-ppt-line'
  if (type.includes('zip') || type.includes('rar')) return 'ri-file-zip-line'
  if (type.includes('text')) return 'ri-file-text-line'

  return 'ri-file-line'
}

// Funci�n para obtener color de documento
function getDocumentColor(type) {
  if (!type) return 'grey'

  if (type.includes('pdf')) return 'error'
  if (type.includes('word') || type.includes('doc')) return 'primary'
  if (type.includes('excel') || type.includes('sheet') || type === 'xlsx') return 'success'
  if (type.includes('powerpoint') || type.includes('presentation')) return 'warning'
  if (type.includes('zip') || type.includes('rar')) return 'info'
  if (type.includes('text')) return 'secondary'

  return 'grey'
}

// Funci�n para manejar errores de imagen
function handleImageError(event) {
  event.target.style.display = 'none'
  // Mostrar �cono de error o placeholder
}

// Funci�n para manejar teclas del teclado
function handleKeydown(event) {
  if (!showMediaViewer.value) return
  
  switch (event.key) {
    case 'Escape':
      event.preventDefault()
      event.stopPropagation()
      closeMediaViewer()
      break
    case 'ArrowLeft':
      event.preventDefault()
      previousMedia()
      break
    case 'ArrowRight':
      event.preventDefault()
      nextMedia()
      break
  }
}

// Agregar y remover event listeners para el teclado
onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.multimedia-dialog {
  z-index: 9999;
}

.multimedia-card {
  height: 80vh;
  display: flex;
  flex-direction: column;
}

.multimedia-header {
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-content {
  display: flex;
  align-items: center;
  font-weight: 600;
  font-size: 1.2rem;
}

.multimedia-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px;
}

.loading-container,
.error-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  text-align: center;
}

.loading-text,
.error-text {
  margin-top: 16px;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.empty-title {
  margin-bottom: 8px;
  color: rgba(var(--v-theme-on-surface), 0.8);
}

.empty-description {
  color: rgba(var(--v-theme-on-surface), 0.6);
  margin: 0;
}

.files-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.file-item {
  border: 1px solid rgba(var(--v-theme-outline), 0.2);
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgb(var(--v-theme-surface));
}

.file-item:hover {
  border-color: rgba(var(--v-theme-primary), 0.5);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(var(--v-theme-primary), 0.1);
}

.file-preview {
  position: relative;
  height: 120px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-preview,
.video-preview {
  background: transparent;
  padding: 0;
}

.document-preview {
  background: rgba(var(--v-theme-surface-variant), 0.3);
}

.preview-image,
.preview-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.file-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.file-item:hover .file-overlay {
  opacity: 1;
}

.video-duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.75rem;
}

.file-info {
  padding: 12px;
}

.file-name {
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-details {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.multimedia-footer {
  padding: 16px 24px;
  border-top: 1px solid rgba(var(--v-theme-outline), 0.2);
}

/* Scrollbar personalizado */
.multimedia-content::-webkit-scrollbar {
  width: 6px;
}

.multimedia-content::-webkit-scrollbar-track {
  background: transparent;
}

.multimedia-content::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.multimedia-content::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
}

/* Estilos para el Modal Viewer */
.media-viewer-dialog {
  z-index: 10000 !important;
}

.media-viewer-dialog .v-overlay {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.media-viewer-dialog .v-overlay__content {
  z-index: 10001 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100vw !important;
  height: 100vh !important;
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  transform: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

.media-viewer-dialog .v-overlay__scrim {
  background: rgba(0, 0, 0, 0.7) !important;
}

.media-viewer-card {
  width: 900px;
  height: 700px;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: rgb(var(--v-theme-surface));
  margin: auto;
  border-radius: 12px;
  position: relative;
}

.media-viewer-header {
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(var(--v-theme-outline), 0.2);
  flex-shrink: 0;
}

.viewer-header-content {
  display: flex;
  align-items: center;
  font-weight: 600;
  font-size: 1.1rem;
}

.viewer-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.media-counter {
  font-size: 0.9rem;
  color: rgba(var(--v-theme-on-surface), 0.7);
  margin: 0 8px;
  font-weight: 500;
}

.media-viewer-content {
  flex: 1;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--v-theme-surface-variant), 0.1);
  overflow: hidden;
  min-height: 0; /* Importante para flex shrinking */
}

.image-viewer-container,
.video-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-image {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
}

.viewer-video {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 4px;
}

.media-viewer-footer {
  padding: 16px 24px;
  border-top: 1px solid rgba(var(--v-theme-outline), 0.2);
  flex-shrink: 0;
}

.media-info {
  display: flex;
  gap: 16px;
  font-size: 0.9rem;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.media-size,
.media-date {
  font-weight: 500;
}

/* Responsive para pantallas pequeñas */
@media (max-width: 768px) {
  .media-viewer-card {
    width: 95vw;
    height: 80vh;
    max-width: 95vw;
    max-height: 80vh;
  }

  .media-viewer-header {
    padding: 12px 16px;
  }

  .viewer-header-content {
    font-size: 1rem;
  }

  .media-counter {
    font-size: 0.8rem;
  }

  .media-viewer-footer {
    padding: 12px 16px;
  }

  .media-info {
    flex-direction: column;
    gap: 4px;
  }

  .media-viewer-content {
    padding: 8px;
  }
}

@media (max-width: 480px) {
  .media-viewer-card {
    width: 98vw;
    height: 85vh;
    max-width: 98vw;
    max-height: 85vh;
  }
}
</style>
