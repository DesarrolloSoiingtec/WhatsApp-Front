<template>
  <div
    class="audio-message"
    :class="{
      'outgoing': isOutgoing,
      'incoming': !isOutgoing
    }"
  >
    <div class="audio-container">
      <!-- Play/Pause Button -->
      <div class="audio-button-container">
        <button
          class="audio-play-button"
          :class="{
            'playing': isPlaying,
            'loading': isLoading
          }"
          :disabled="isLoading"
          @click="togglePlayPause"
        >
          <!-- Default icons -->
          <VIcon
            v-if="isLoading"
            icon="ri-loader-4-line"
            size="20"
            class="audio-icon-default loading-icon"
          />
          <VIcon
            v-else-if="isPlaying"
            icon="ri-pause-fill"
            size="20"
            class="audio-icon-default"
          />
          <VIcon
            v-else
            icon="ri-play-fill"
            size="20"
            class="audio-icon-default"
          />

          <!-- Hover icon -->
          <VIcon
            v-if="!isLoading"
            :icon="isPlaying ? 'ri-pause-fill' : 'ri-play-fill'"
            size="20"
            class="audio-icon-hover"
          />
        </button>
      </div>

      <!-- Waveform and Meta Container -->
      <div class="waveform-meta-container">
        <!-- Waveform -->
        <div class="waveform-container" @click="seekToPosition">
          <div
            v-if="waveformBars.length > 0"
            class="waveform"
          >
            <div
              v-for="(height, index) in waveformBars"
              :key="index"
              class="waveform-bar"
              :class="{ 'played': index < playedBars }"
              :style="{ height: `${height}%` }"
            />
          </div>
          <div v-else class="waveform-placeholder">
            <div
              v-for="i in 20"
              :key="i"
              class="waveform-bar"
              :class="{ 'played': ((i-1) / 19) * 100 < progressPercentage }"
              :style="{ height: `${Math.random() * 60 + 20}%` }"
            />
          </div>
        </div>

        <!-- Duration and Meta -->
        <div class="audio-meta">
          <div class="duration">{{ displayTime }}</div>
          <div class="timestamp-status">
            <span class="timestamp">{{ formatTime(message?.created_at) || 'Sin hora' }}</span>
            <VIcon
              v-if="isOutgoing && message"
              :icon="message.read ? 'ri-check-double-line' : 'ri-check-line'"
              size="12"
              :class="message.read ? 'read' : 'sent'"
            />
          </div>
        </div>
      </div>
    </div>

    <audio
      ref="audioElement"
      preload="metadata"
      @loadedmetadata="onLoadedMetadata"
      @timeupdate="onTimeUpdate"
      @ended="onAudioEnded"
      @error="onAudioError"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'

const props = defineProps({
  message: {
    type: Object,
    required: true,
    default: () => ({})
  }
})

const emit = defineEmits(['play', 'pause', 'ended'])

// Reactive state
const audioElement = ref(null)
const isPlaying = ref(false)
const isLoading = ref(false)
const currentTime = ref(0)
const totalDuration = ref(0)

// Variables simplificadas - solo reproducción básica

// Computed properties
const isOutgoing = computed(() => {
  if (!props.message) return false
  return props.message.user_id !== null && props.message.user_id !== undefined
})

const audioUrl = computed(() => {
  if (!props.message) return ''

  // Primero intentar obtener la URL desde raw_payload
  if (props.message.raw_payload) {
    try {
      const rawPayload = typeof props.message.raw_payload === 'string'
        ? JSON.parse(props.message.raw_payload)
        : props.message.raw_payload

      if (rawPayload?.audioMessage?.url) {
        return rawPayload.audioMessage.url
      }
    } catch (error) {
      console.warn('Error parsing audio URL from raw_payload:', error)
    }
  }

  // Fallback: usar document.path si existe
  if (props.message.document?.path) {
    return `https://webhookapi.ngrok.app/storage/${props.message.document.path}`
  }

  return ''
})


const audioDuration = computed(() => {
  // Prioridad 1: Duración desde raw_payload (más confiable)
  if (props.message?.raw_payload) {
    try {
      const rawPayload = typeof props.message.raw_payload === 'string'
        ? JSON.parse(props.message.raw_payload)
        : props.message.raw_payload

      if (rawPayload?.audioMessage?.seconds) {
        console.log(`Duration from raw_payload: ${rawPayload.audioMessage.seconds}s`)
        return rawPayload.audioMessage.seconds
      }
    } catch (error) {
      console.warn('Error parsing audio duration from raw_payload:', error)
    }
  }

  // Prioridad 2: Duración desde metadatos del elemento audio
  if (totalDuration.value > 0) {
    console.log(`Duration from metadata: ${totalDuration.value}s`)
    return totalDuration.value
  }

  // Fallback: Sin duración conocida
  console.log('No duration available')
  return 0
})

const waveformData = computed(() => {
  if (!props.message || !props.message.raw_payload) return ''

  try {
    const rawPayload = typeof props.message.raw_payload === 'string'
      ? JSON.parse(props.message.raw_payload)
      : props.message.raw_payload
    return rawPayload?.audioMessage?.waveform || ''
  } catch (error) {
    console.warn('Error parsing waveform data:', error)
    return ''
  }
})

const waveformBars = computed(() => {
  // Si tenemos datos de waveform, usarlos
  if (waveformData.value) {
    try {
      const decoded = atob(waveformData.value)
      const bytes = new Uint8Array(decoded.length)
      for (let i = 0; i < decoded.length; i++) {
        bytes[i] = decoded.charCodeAt(i)
      }

      const bars = []
      for (let i = 0; i < Math.min(bytes.length, 40); i += 2) {
        const value = bytes[i]
        const height = Math.max((value / 255) * 100, 10)
        bars.push(height)
      }
      return bars
    } catch (error) {
      console.warn('Error parsing waveform bars:', error)
    }
  }

  // Fallback: barras estáticas con patrón simple
  return Array.from({ length: 20 }, (_, i) => {
    const baseHeight = Math.sin((i / 20) * Math.PI * 2) * 35 + 55
    return Math.max(baseHeight, 25)
  })
})

const progressPercentage = computed(() => {
  if (totalDuration.value === 0) return 0
  return (currentTime.value / totalDuration.value) * 100
})

const playedBars = computed(() => {
  const totalBars = waveformBars.value.length
  return Math.floor((progressPercentage.value / 100) * totalBars)
})

const displayTime = computed(() => {
  // Si está reproduciendo, mostrar tiempo actual
  if (isPlaying.value && currentTime.value > 0) {
    return formatDuration(currentTime.value)
  }

  // Si no está reproduciendo, mostrar duración total disponible
  const duration = audioDuration.value || totalDuration.value
  if (duration > 0) {
    return formatDuration(duration)
  }

  // Fallback: duración desconocida
  return '0:00'
})

// Methods
function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}


function formatTime(timestamp) {
  if (!timestamp) return ''
  try {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  } catch (error) {
    console.warn('Error formatting time:', error)
    return ''
  }
}

async function togglePlayPause() {
  if (!audioElement.value || isLoading.value || !props.message) return

  try {
    if (isPlaying.value) {
      audioElement.value.pause()
      isPlaying.value = false
      emit('pause', props.message.id)
    } else {
      const url = audioUrl.value
      if (!url) {
        console.warn('No audio URL available')
        return
      }

      isLoading.value = true

      if (!audioElement.value.src || audioElement.value.src !== url) {
        audioElement.value.src = url
      }

      await audioElement.value.play()
      isPlaying.value = true
      emit('play', props.message.id)
    }
  } catch (error) {
    console.error('Error toggling audio:', error)
    isPlaying.value = false
  } finally {
    isLoading.value = false
  }
}

function seekToPosition(event) {
  if (!audioElement.value || totalDuration.value === 0) return

  const rect = event.currentTarget.getBoundingClientRect()
  const clickX = event.clientX - rect.left
  const percentage = Math.max(0, Math.min(1, clickX / rect.width))
  const newTime = percentage * totalDuration.value

  audioElement.value.currentTime = newTime
  currentTime.value = newTime
}

// Event handlers
function onLoadedMetadata() {
  if (audioElement.value) {
    const metadataDuration = audioElement.value.duration
    if (metadataDuration && !isNaN(metadataDuration) && isFinite(metadataDuration)) {
      totalDuration.value = metadataDuration
      console.log(`Audio metadata loaded: ${formatDuration(metadataDuration)}`)
    }
  }
}

// Función para precargar metadatos del audio
async function loadAudioMetadata() {
  if (!audioElement.value || !audioUrl.value) return

  try {
    // Solo cargar metadatos si aún no tenemos la duración
    if (totalDuration.value === 0) {
      audioElement.value.src = audioUrl.value

      // Los metadatos se cargarán automáticamente con preload="metadata"
      // y onLoadedMetadata se ejecutará
    }
  } catch (error) {
    console.warn('Error loading audio metadata:', error)
  }
}

function onTimeUpdate() {
  if (audioElement.value) {
    currentTime.value = audioElement.value.currentTime
  }
}

function onAudioEnded() {
  isPlaying.value = false
  currentTime.value = 0
  if (props.message?.id) {
    emit('ended', props.message.id)
  }
}

function onAudioError(error) {
  console.error('Audio error:', error)
  isLoading.value = false
  isPlaying.value = false
}

// Watch para limpiar cuando el mensaje cambie
watch(() => props.message, (newMessage, oldMessage) => {
  if (newMessage?.id !== oldMessage?.id) {
    if (audioElement.value) {
      audioElement.value.pause()
      isPlaying.value = false
      currentTime.value = 0
    }

    // Resetear duración y cargar metadatos para el nuevo mensaje
    totalDuration.value = 0
    nextTick(() => {
      loadAudioMetadata()
    })
  }
}, { deep: true })

// Lifecycle hooks
onMounted(() => {
  // Intentar cargar metadatos del audio cuando se monta el componente
  nextTick(() => {
    loadAudioMetadata()
  })
})

onUnmounted(() => {
  if (audioElement.value) {
    audioElement.value.pause()
    audioElement.value.src = ''
  }

  // Limpiar referencias
  isPlaying.value = false
  isLoading.value = false
  currentTime.value = 0
  totalDuration.value = 0
})
</script>

<style scoped>
.audio-message {
  max-width: 320px;
  margin: 2px 0;
}

.audio-message.outgoing {
  margin-left: auto;
}

.audio-message.incoming {
  margin-right: auto;
}

.audio-container {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 14px 18px;
  background: #969ba4;
  border-radius: 12px;
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  transition: all 0.2s ease;
}

.audio-message.outgoing .audio-container {
  background: #969ba4;
  color: white;
}

.audio-message.incoming .audio-container {
  background: #c1c6d3;
  border: 1px solid #b3b9c5;
  color: white;
}

/* Audio Button Container */
.audio-button-container {
  flex-shrink: 0;
  align-self: flex-start;
  margin-top: 1px;
}

/* Audio Play Button - Basado en document-icon-new con tema audio verde */
.audio-play-button {
  background: rgba(37, 211, 102, 0.15);
  color: rgb(37, 211, 102);
  padding: 8px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
  position: relative;
  width: 36px;
  height: 36px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Iconos superpuestos para el efecto hover */
.audio-icon-default {
  opacity: 1;
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.audio-icon-hover {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Efecto hover del botón */
.audio-play-button:hover {
  background: rgba(37, 211, 102, 0.25);
  transform: scale(1.05);
}

.audio-play-button:hover .audio-icon-default {
  opacity: 0;
}

.audio-play-button:hover .audio-icon-hover {
  opacity: 1;
}

/* Estado deshabilitado */
.audio-play-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
}

.audio-play-button:disabled:hover {
  background: rgba(37, 211, 102, 0.15);
  transform: none;
}

.audio-play-button:disabled:hover .audio-icon-default {
  opacity: 1;
}

.audio-play-button:disabled:hover .audio-icon-hover {
  opacity: 0;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

.play-icon {
  margin-left: 1px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.4;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

/* Nuevo contenedor para waveform y meta */
.waveform-meta-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.waveform-container {
  width: 100%;
  height: 38px;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 6px 0;
}

.waveform, .waveform-placeholder {
  display: flex;
  align-items: flex-end;
  gap: 1px;
  height: 100%;
  width: 100%;
  justify-content: space-between;
}

.waveform-bar {
  width: 3px;
  min-height: 8px;
  max-height: 100%;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 2px;
  transition: background-color 0.2s ease;
}

.waveform-bar.played {
  background: rgba(255, 255, 255, 0.9);
}

.audio-message.outgoing .waveform-bar {
  background: rgba(255, 255, 255, 0.4);
}

.audio-message.outgoing .waveform-bar.played {
  background: white;
}

.audio-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.duration {
  font-size: 11px;
  font-weight: 400;
  color: white;
}

.timestamp-status {
  display: flex;
  align-items: center;
  gap: 4px;
}

.timestamp {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 400;
}

.read {
  color: rgba(255, 255, 255, 0.9);
}

.sent {
  color: rgba(255, 255, 255, 0.7);
}

.audio-message.outgoing .duration,
.audio-message.outgoing .timestamp {
  color: white;
}

.audio-message.outgoing .read,
.audio-message.outgoing .sent {
  color: rgba(255, 255, 255, 0.8);
}

/* Responsive */
@media (max-width: 640px) {
  .audio-message {
    max-width: 280px;
  }

  .audio-container {
    gap: 12px;
    padding: 12px 14px;
  }

  .waveform-meta-container {
    gap: 4px;
  }

  .audio-play-button {
    width: 34px;
    height: 34px;
    padding: 7px;
  }

  .audio-play-button .v-icon {
    font-size: 18px !important;
  }

  .waveform-container {
    height: 34px;
    padding: 5px 0;
  }

  .waveform-bar {
    width: 2.5px;
    min-height: 6px;
  }
}
</style>
