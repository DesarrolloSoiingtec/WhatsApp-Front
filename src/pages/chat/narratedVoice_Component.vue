<template>
  <VDialog
    v-model="dialogVisible"
    max-width="600"
    persistent
    transition="dialog-bottom-transition"
  >
    <VCard class="narrated-voice-card">
      <!-- Header -->
      <VCardTitle class="voice-header">
        <div class="header-content">
          <div class="header-icon">
            <VIcon icon="ri-mic-line" size="24" />
          </div>
          <div class="header-text">
            <h3 class="header-title">Narración por Voz</h3>
            <span class="header-subtitle">{{ statusText }}</span>
          </div>
        </div>
        <VBtn
          icon
          variant="text"
          density="comfortable"
          @click="closeDialog"
        >
          <VIcon icon="ri-close-line" size="20" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <!-- Content -->
      <VCardText class="voice-content">
        <!-- Animation cuando está escuchando -->
        <div v-if="isRecording" class="recording-animation">
          <div class="recording-icon-container">
            <div class="pulse-ring" />
            <div class="pulse-ring delay-1" />
            <div class="pulse-ring delay-2" />
            <VIcon
              icon="ri-mic-fill"
              size="48"
              color="error"
              class="mic-icon"
            />
          </div>
          <p class="recording-hint">
            Presiona <kbd>Enter</kbd> para detener
          </p>
        </div>

        <!-- Animation cuando está procesando -->
        <div v-else-if="isProcessing" class="recording-animation">
          <div class="recording-icon-container">
            <VIcon
              icon="ri-loader-4-line"
              size="48"
              color="warning"
              class="processing-icon"
            />
          </div>
          <p class="recording-hint">
            Procesando últimas palabras...
          </p>
        </div>

        <!-- Estado inactivo -->
        <div v-else-if="!isRecording && !isProcessing && !transcribedText && !networkError" class="inactive-state">
          <VIcon
            icon="ri-mic-line"
            size="64"
            color="primary"
          />
          <p class="inactive-text">Presiona <kbd>Enter</kbd> o haz clic en "Grabar" para comenzar</p>
        </div>

        <!-- Texto transcrito o área de escritura manual -->
        <div v-if="!isProcessing && (transcribedText || networkError)" class="transcribed-container">
          <VTextarea
            v-model="transcribedText"
            :label="networkError ? '✏️ Escribe tu mensaje manualmente' : 'Texto transcrito'"
            :placeholder="networkError ? 'Escribe aquí tu mensaje y luego presiona Enviar...' : 'El texto aparecerá aquí...'"
            variant="outlined"
            rows="6"
            auto-grow
            hide-details
            autofocus
            class="transcribed-textarea"
          />

          <!-- Botón mejorar con IA (solo si hay texto transcrito) -->
          <div v-if="transcribedText && transcribedText.trim() !== ''" class="improve-button-container">
            <VBtn
              variant="tonal"
              color="purple"
              size="small"
              class="improve-button"
              @click="improveTextWithAI"
            >
              <VIcon icon="ri-magic-line" start size="18" />
              Mejorar con IA
            </VBtn>
          </div>

          <!-- Mensaje de ayuda -->
          <p v-if="transcribedText && transcribedText.trim() !== ''" class="text-caption text-center mt-3 send-hint">
            💡 Presiona <kbd>Enter</kbd> o haz clic en "Enviar" para enviar el mensaje
          </p>

          <p v-if="networkError && !transcribedText" class="text-caption text-center mt-2" style="color: rgb(var(--v-theme-warning));">
            💡 Como el reconocimiento de voz no está disponible, puedes escribir tu mensaje aquí
          </p>
        </div>

        <!-- Error de permisos -->
        <VAlert
          v-if="permissionError"
          type="error"
          variant="tonal"
          class="mt-4"
          closable
          @click:close="permissionError = false"
        >
          <template #prepend>
            <VIcon icon="ri-error-warning-line" />
          </template>
          <div class="alert-content">
            <strong>No se pudo acceder al micrófono</strong>
            <p class="text-caption mt-1">
              Por favor, permite el acceso al micrófono en la configuración de tu navegador.
            </p>
          </div>
        </VAlert>

        <!-- Error de compatibilidad -->
        <VAlert
          v-if="compatibilityError"
          type="warning"
          variant="tonal"
          class="mt-4"
        >
          <template #prepend>
            <VIcon icon="ri-information-line" />
          </template>
          <div class="alert-content">
            <strong>Navegador no compatible</strong>
            <p class="text-caption mt-1">
              Tu navegador no soporta la API de reconocimiento de voz. Por favor, usa Chrome o Edge.
            </p>
          </div>
        </VAlert>

        <!-- Error de red -->
        <VAlert
          v-if="networkError"
          type="warning"
          variant="tonal"
          class="mt-4"
          closable
          @click:close="networkError = false"
        >
          <template #prepend>
            <VIcon icon="ri-wifi-off-line" />
          </template>
          <div class="alert-content">
            <strong>Error de conexión al servicio de voz</strong>
            <p class="text-caption mt-2 mb-2">
              El reconocimiento de voz requiere conexión a internet. Posibles causas:
            </p>
            <ul class="text-caption mb-2" style="padding-left: 20px;">
              <li>Sin conexión a internet</li>
              <li>Firewall o proxy bloqueando la conexión</li>
              <li>Servicio de Google no disponible en tu región</li>
              <li>Navegador sin acceso HTTPS (requerido)</li>
            </ul>
            <p class="text-caption mb-2">
              <strong>Alternativa:</strong> Puedes escribir el texto manualmente en el campo de abajo.
            </p>
            <div class="d-flex gap-2">
              <VBtn
                size="small"
                variant="tonal"
                color="warning"
                @click="retryRecording"
              >
                <VIcon icon="ri-refresh-line" start size="16" />
                Reintentar
              </VBtn>
            </div>
          </div>
        </VAlert>
      </VCardText>

      <!-- Footer con controles -->
      <VDivider />
      <VCardActions class="voice-footer">
        <div class="footer-controls">
          <!-- Botón de Grabación (solo si no hay error de compatibilidad o red) -->
          <VBtn
            v-if="!compatibilityError && !networkError"
            :color="isRecording ? 'error' : 'primary'"
            :variant="isRecording ? 'flat' : 'tonal'"
            rounded
            class="record-button"
            @click="toggleRecording"
          >
            <VIcon
              :icon="isRecording ? 'ri-stop-circle-line' : 'ri-mic-line'"
              start
              size="18"
            />
            {{ isRecording ? 'Detener' : 'Grabar' }}
          </VBtn>

          <!-- Botón Clark -->
          <VBtn
            v-if="!compatibilityError && !networkError"
            color="clark"
            variant="tonal"
            rounded
            class="clark-button"
            @click="handleClarkAction"
          >
            <VIcon icon="ri-user-voice-line" start size="18" />
            Clark
          </VBtn>

          <!-- Mensaje cuando no está disponible el reconocimiento -->
          <div v-if="compatibilityError || networkError" class="text-caption text-medium-emphasis">
            <VIcon icon="ri-edit-line" size="16" class="mr-1" />
            Modo escritura manual
          </div>

          <VSpacer />

          <!-- Botones de acción -->
          <VBtn
            variant="text"
            color="secondary"
            @click="closeDialog"
          >
            Cancelar
          </VBtn>
          <VBtn
            variant="flat"
            color="success"
            :disabled="!transcribedText || transcribedText.trim() === ''"
            @click="sendTranscription"
          >
            <VIcon start icon="ri-send-plane-line" />
            Enviar
          </VBtn>
        </div>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'text-transcribed'])

// Refs
const isRecording = ref(false)
const isProcessing = ref(false)
const transcribedText = ref('')
const permissionError = ref(false)
const compatibilityError = ref(false)
const networkError = ref(false)
const recognition = ref(null)
const startTimeout = ref(null)

// Computed
const dialogVisible = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const statusText = computed(() => {
  if (networkError.value) {
    return 'Error de conexión - Reintentar'
  }
  if (permissionError.value) {
    return 'Permiso de micrófono denegado'
  }
  if (isProcessing.value) {
    return 'Procesando últimas palabras...'
  }
  if (isRecording.value) {
    return 'Escuchando... Habla ahora'
  }
  if (transcribedText.value) {
    return 'Transcripción completada'
  }
  return 'Listo para grabar'
})

// Watch para inicializar cuando se abre el dialog
watch(dialogVisible, (newVal) => {
  if (newVal) {
    // Verificar requisitos antes de inicializar
    checkRequirements()
    initializeSpeechRecognition()

    // Agregar listener de teclado para Enter
    window.addEventListener('keydown', handleKeyPress)
  } else {
    cleanup()

    // Remover listener de teclado
    window.removeEventListener('keydown', handleKeyPress)
  }
})

// Función para verificar requisitos
function checkRequirements() {
  console.log('═══════════════════════════════════════════')
  console.log('🔍 DIAGNÓSTICO DE RECONOCIMIENTO DE VOZ')
  console.log('═══════════════════════════════════════════')

  // Información del navegador
  const isChrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor)
  const isEdge = /Edg/.test(navigator.userAgent)
  console.log('📱 Navegador:', navigator.userAgent)
  console.log('   - Es Chrome:', isChrome)
  console.log('   - Es Edge:', isEdge)

  // Protocolo de seguridad
  const isHTTPS = window.location.protocol === 'https:'
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  console.log('🔒 Protocolo:', window.location.protocol)
  console.log('   - Es HTTPS:', isHTTPS)
  console.log('   - Es localhost:', isLocalhost)
  console.log('   - URL completa:', window.location.href)

  // Conexión
  console.log('🌐 Estado de red:')
  console.log('   - Online:', navigator.onLine)
  console.log('   - Connection:', navigator.connection?.effectiveType || 'desconocido')

  // API disponible
  const hasSpeechRecognition = !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  console.log('🎤 Web Speech API:')
  console.log('   - Disponible:', hasSpeechRecognition)
  console.log('   - window.SpeechRecognition:', !!window.SpeechRecognition)
  console.log('   - window.webkitSpeechRecognition:', !!window.webkitSpeechRecognition)

  console.log('═══════════════════════════════════════════')

  // Advertencias
  if (!isHTTPS && !isLocalhost) {
    console.error('❌ ERROR CRÍTICO: La API de reconocimiento de voz REQUIERE HTTPS')
    console.error('   Solución: Accede a la aplicación mediante https:// en lugar de http://')
    networkError.value = true
  }

  if (!navigator.onLine) {
    console.warn('⚠️ ADVERTENCIA: Sin conexión a internet detectada')
    networkError.value = true
  }

  if (!hasSpeechRecognition) {
    console.error('❌ ERROR: Web Speech API no está disponible en este navegador')
    compatibilityError.value = true
  }
}

// Methods
function initializeSpeechRecognition() {
  // Verificar compatibilidad del navegador
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    compatibilityError.value = true
    console.error('El navegador no soporta la API de reconocimiento de voz')
    return
  }

  try {
    // Crear instancia de reconocimiento
    recognition.value = new SpeechRecognition()

    // Configuraciones optimizadas
    recognition.value.continuous = true // Grabación continua
    recognition.value.interimResults = true // Resultados intermedios
    recognition.value.lang = 'es-ES' // Idioma español
    recognition.value.maxAlternatives = 1 // Una alternativa para mejor rendimiento

    // Evento cuando comienza el reconocimiento
    recognition.value.onstart = () => {
      console.log('✅ Reconocimiento de voz iniciado correctamente')
      networkError.value = false // Limpiar error de red si inició correctamente

      // Limpiar timeout si el reconocimiento comenzó correctamente
      if (startTimeout.value) {
        clearTimeout(startTimeout.value)
        startTimeout.value = null
      }
    }

    // Evento cuando se obtienen resultados
    recognition.value.onresult = (event) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }

      // Actualizar el texto transcrito
      if (finalTranscript) {
        transcribedText.value += finalTranscript
        console.log('📝 Texto transcrito:', finalTranscript)
      }
    }

    // Evento de error
    recognition.value.onerror = (event) => {
      console.error('❌ Error de reconocimiento de voz:', event.error, event)

      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        permissionError.value = true
        isRecording.value = false
      } else if (event.error === 'no-speech') {
        console.log('⚠️ No se detectó habla - continuando...')
        // No detenemos la grabación para errores de "no-speech"
      } else if (event.error === 'audio-capture') {
        permissionError.value = true
        isRecording.value = false
      } else if (event.error === 'network') {
        networkError.value = true
        isRecording.value = false
        console.error('🌐 Error de red: No se pudo conectar al servicio de reconocimiento de voz')
        console.error('💡 Sugerencia: Verifica tu conexión a internet o prueba con otro navegador')
      } else if (event.error === 'service-not-allowed') {
        networkError.value = true // Usar networkError en lugar de compatibilityError
        isRecording.value = false
        console.error('🚫 Servicio no permitido: El reconocimiento de voz puede estar bloqueado')
      } else if (event.error === 'aborted') {
        console.log('⚠️ Reconocimiento abortado')
        isRecording.value = false
      } else {
        // Otros errores desconocidos - mostrar como error de red
        console.error('❓ Error desconocido:', event.error)
        networkError.value = true
        isRecording.value = false
      }
    }

    // Evento cuando termina el reconocimiento
    recognition.value.onend = () => {
      console.log('⏹️ Reconocimiento de voz finalizado')

      // Limpiar timeout si existe
      if (startTimeout.value) {
        clearTimeout(startTimeout.value)
        startTimeout.value = null
      }

      // Solo reiniciar si el usuario aún quiere grabar y no hay errores
      if (isRecording.value && !networkError.value && !permissionError.value) {
        // Si se detuvo inesperadamente y aún debería estar grabando, reiniciar
        console.log('🔄 Reiniciando reconocimiento...')
        try {
          setTimeout(() => {
            if (isRecording.value && recognition.value) {
              recognition.value.start()
            }
          }, 100) // Pequeño delay antes de reiniciar
        } catch (error) {
          console.error('Error al reiniciar:', error)
          isRecording.value = false
          networkError.value = true
        }
      } else if (isRecording.value && (networkError.value || permissionError.value)) {
        // Si hay errores, detener completamente
        isRecording.value = false
        console.log('⚠️ Detenido por errores')
      }
    }

    console.log('🎤 Reconocimiento de voz inicializado')
  } catch (error) {
    console.error('❌ Error al inicializar reconocimiento:', error)
    compatibilityError.value = true
  }
}

async function toggleRecording() {
  if (!recognition.value) {
    initializeSpeechRecognition()
    if (!recognition.value) return
  }

  if (isRecording.value) {
    // Detener Grabación
    try {
      recognition.value.stop()
      console.log('🛑 Deteniendo grabación...')
      console.log('⏳ Esperando a que se procese la última parte...')
    } catch (e) {
      console.error('Error al detener:', e)
    }

    // Cambiar a estado de procesamiento
    isRecording.value = false
    isProcessing.value = true

    // Limpiar timeout de inicio si existe
    if (startTimeout.value) {
      clearTimeout(startTimeout.value)
      startTimeout.value = null
    }

    // Esperar un momento para que se procesen las últimas palabras
    setTimeout(() => {
      isProcessing.value = false
      console.log('✅ Grabación detenida completamente.')
    }, 800) // 800ms para capturar las últimas palabras
  } else {
    // Iniciar Grabación
    try {
      // Limpiar errores previos
      permissionError.value = false
      networkError.value = false

      // Asegurarse de que no esté ya iniciado
      try {
        recognition.value.abort() // Abortar cualquier reconocimiento previo
      } catch (e) {
        // Ignorar si no había nada que abortar
      }

      // Solicitar permiso de micrófono
      await navigator.mediaDevices.getUserMedia({ audio: true })

      // Establecer timeout para detectar si el servicio no responde
      startTimeout.value = setTimeout(() => {
        if (!networkError.value && !permissionError.value) {
          console.error('⏱️ Timeout: El servicio de reconocimiento no respondió en 5 segundos')
          networkError.value = true
          isRecording.value = false

          if (recognition.value) {
            try {
              recognition.value.abort()
            } catch (e) {
              console.error('Error al detener:', e)
            }
          }
        }
      }, 5000) // 5 segundos de timeout

      // Iniciar reconocimiento
      recognition.value.start()
      isRecording.value = true
      console.log('🎙️ Intentando iniciar grabación...')
    } catch (error) {
      console.error('Error al acceder al micrófono:', error)

      // Si el error es porque ya está iniciado, intentar detener primero
      if (error.message && error.message.includes('already started')) {
        console.log('🔄 Reconocimiento ya iniciado, reiniciando...')
        try {
          recognition.value.abort()
          // Esperar un poco antes de reintentar
          setTimeout(() => {
            if (!isRecording.value) {
              toggleRecording()
            }
          }, 100)
        } catch (e) {
          console.error('Error al reiniciar:', e)
          networkError.value = true
        }
      } else {
        permissionError.value = true
        isRecording.value = false
      }

      // Limpiar timeout en caso de error
      if (startTimeout.value) {
        clearTimeout(startTimeout.value)
        startTimeout.value = null
      }
    }
  }
}

function improveTextWithAI() {
  console.log('🪄 Mejorar texto con IA (función pendiente de implementar)')
  console.log('Texto a mejorar:', transcribedText.value)
  // TODO: Implementar mejora de texto con IA
}

function handleClarkAction() {
  console.log('🎙️ Acción Clark activada (función pendiente de implementar)')
  // TODO: Implementar funcionalidad de Clark
}

function handleKeyPress(event) {
  if (event.key !== 'Enter') return

  event.preventDefault()

  // No permitir acciones mientras está procesando
  if (isProcessing.value) {
    console.log('⏳ Esperando a que termine de procesar...')
    return
  }

  // Primer caso: No está grabando y no hay texto - Iniciar grabación
  if (!isRecording.value && (!transcribedText.value || transcribedText.value.trim() === '')) {
    console.log('⌨️ Primer Enter - Iniciando grabación...')
    toggleRecording()
  }
  // Segundo caso: Está grabando - Detener y mostrar transcripción
  else if (isRecording.value) {
    console.log('⌨️ Segundo Enter - Deteniendo grabación...')
    console.log('⏳ Esperando a que se procese la última parte...')

    // Detener la grabación
    if (recognition.value) {
      try {
        recognition.value.stop()
      } catch (e) {
        console.error('Error al detener:', e)
      }
    }

    // Cambiar a estado de procesamiento
    isRecording.value = false
    isProcessing.value = true

    // Limpiar timeout de inicio
    if (startTimeout.value) {
      clearTimeout(startTimeout.value)
      startTimeout.value = null
    }

    // Esperar un momento para que se procesen las últimas palabras
    setTimeout(() => {
      isProcessing.value = false
      console.log('✅ Grabación detenida. Revisa la transcripción y presiona Enter de nuevo para enviar.')
    }, 800) // 800ms para capturar las últimas palabras
  }
  // Tercer caso: No está grabando pero hay texto transcrito - Enviar
  else if (!isRecording.value && transcribedText.value && transcribedText.value.trim() !== '') {
    console.log('⌨️ Tercer Enter - Enviando transcripción...')
    sendTranscription()
  }
}

function sendTranscription() {
  if (transcribedText.value && transcribedText.value.trim() !== '') {
    // Emitir el texto transcrito al componente padre
    emit('text-transcribed', transcribedText.value.trim())

    // Cerrar el dialog
    closeDialog()
  }
}

function closeDialog() {
  // Detener Grabación si está activa
  if (isRecording.value && recognition.value) {
    recognition.value.stop()
    isRecording.value = false
  }

  // Cerrar el dialog
  dialogVisible.value = false
}

function retryRecording() {
  // Limpiar el error de red
  networkError.value = false

  // Reintentar la grabación
  toggleRecording()
}

function cleanup() {
  // Detener reconocimiento
  if (recognition.value) {
    try {
      recognition.value.stop()
    } catch (e) {
      console.error('Error al detener reconocimiento en cleanup:', e)
    }
    recognition.value = null
  }

  // Limpiar timeout
  if (startTimeout.value) {
    clearTimeout(startTimeout.value)
    startTimeout.value = null
  }

  // Resetear estádos
  isRecording.value = false
  isProcessing.value = false
  transcribedText.value = ''
  permissionError.value = false
  compatibilityError.value = false
  networkError.value = false
}

// Lifecycle hooks
onMounted(() => {
  if (dialogVisible.value) {
    initializeSpeechRecognition()
  }
})

onBeforeUnmount(() => {
  cleanup()

  // Asegurar que se remueva el listener de teclado
  window.removeEventListener('keydown', handleKeyPress)
})
</script>

<style scoped>
/* Card Container */
.narrated-voice-card {
  border-radius: 16px !important;
  overflow: hidden;
}

/* Header Styles */
.voice-header {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  padding: 16px 24px 12px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: rgb(var(--v-theme-primary-container));
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(var(--v-theme-on-primary-container));
}

.header-text {
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
  color: rgb(var(--v-theme-on-surface));
}

.header-subtitle {
  font-size: 0.875rem;
  color: rgb(var(--v-theme-secondary));
}

/* Content Area */
.voice-content {
  padding: 32px 24px;
  min-height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgb(var(--v-theme-background));
}

/* Recording Animation */
.recording-animation {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  gap: 20px;
}

.recording-icon-container {
  position: relative;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pulse-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 3px solid rgb(var(--v-theme-error));
  border-radius: 50%;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  opacity: 0;
}

.pulse-ring.delay-1 {
  animation-delay: 0.4s;
}

.pulse-ring.delay-2 {
  animation-delay: 0.8s;
}

@keyframes pulse {
  0% {
    transform: scale(0.8);
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    transform: scale(1.4);
    opacity: 0;
  }
}

.mic-icon {
  z-index: 1;
  animation: mic-pulse 1.5s ease-in-out infinite;
  position: relative;
}

@keyframes mic-pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.processing-icon {
  z-index: 1;
  animation: processing-spin 1s linear infinite;
  position: relative;
}

@keyframes processing-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.recording-hint {
  margin: 0;
  font-size: 0.875rem;
  color: rgb(var(--v-theme-on-surface-variant));
  text-align: center;
  width: 200px;
  animation: fade-in 0.5s ease-in-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.recording-hint kbd {
  background: rgb(var(--v-theme-surface-variant));
  color: rgb(var(--v-theme-on-surface));
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid rgba(var(--v-theme-outline), 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Send Hint */
.send-hint {
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
  animation: fade-in 0.5s ease-in-out;
}

.send-hint kbd {
  background: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid rgba(var(--v-theme-primary), 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Inactive State */
.inactive-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}

.inactive-text {
  color: rgb(var(--v-theme-secondary));
  font-size: 0.875rem;
  margin: 0;
}

.inactive-text kbd {
  background: rgb(var(--v-theme-primary-container));
  color: rgb(var(--v-theme-on-primary-container));
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid rgba(var(--v-theme-primary), 0.3);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Transcribed Text */
.transcribed-container {
  width: 100%;
  margin-top: 16px;
}

.transcribed-textarea {
  width: 100%;
}

/* Improve Button */
.improve-button-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
  padding-right: 4px;
}

.improve-button {
  font-weight: 500;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.improve-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.improve-button :deep(.v-icon) {
  animation: sparkle 3s ease-in-out infinite;
}

@keyframes sparkle {
  0%, 100% {
    opacity: 1;
    filter: brightness(1);
  }
  50% {
    opacity: 0.8;
    filter: brightness(1.5) drop-shadow(0 0 4px rgba(156, 39, 176, 0.6));
  }
}

/* Alert Content */
.alert-content {
  display: flex;
  flex-direction: column;
}

/* Footer */
.voice-footer {
  padding: 16px 24px;
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid rgb(var(--v-theme-outline-variant));
}

.footer-controls {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 12px;
}

.record-button {
  font-weight: 600;
  letter-spacing: 0.5px;
}

.clark-button {
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Responsive */
@media (max-width: 600px) {
  .voice-content {
    padding: 24px 16px;
    min-height: 250px;
  }

  .recording-animation {
    width: 100px;
    height: 100px;
  }

  .footer-controls {
    flex-direction: column;
  }

  .record-button {
    width: 100%;
  }
}
</style>
