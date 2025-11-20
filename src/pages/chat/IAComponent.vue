<template>
  <!-- Loading skeleton - Toda la tarjeta -->
  <VCard v-if="isLoading && !result" class="ai-modal-card" min-height="600">
    <VCardItem class="ai-header">
      <VSkeletonLoader type="heading" />
    </VCardItem>
    <VDivider />
    <VCardText>
      <VSkeletonLoader type="chip@4" class="mb-4" />
      <VDivider class="my-4" />
      <VSkeletonLoader type="heading" class="mb-4" />
      <VSkeletonLoader type="list-item-two-line@3" class="mb-4" />
      <VSkeletonLoader type="paragraph" class="mb-4" />
      <VSkeletonLoader type="actions" />
    </VCardText>
  </VCard>

  <!-- Tarjeta normal -->
  <VCard v-else class="ai-modal-card">
    <!-- Header del Modal -->
    <VCardItem class="ai-header">
      <VCardTitle class="d-flex align-center justify-space-between bt-4">
        <div class="d-flex align-center">
          <VIcon 
            icon="ri-robot-line" 
            color="primary" 
            size="28" 
            class="mr-3"
          />
          <div>
            <h2 class="text-h5 font-weight-bold mb-1">
              Asistente IA
            </h2>
            <p class="text-body-2 text-medium-emphasis mb-4">
              Redacta, traduce y corrige textos con inteligencia artificial
            </p>
          </div>
        </div>
        <VBtn
          icon
          variant="text"
          color="error"
          size="small"
          aria-label="Cerrar modal"
          @click="closeModal"
        >
          <VIcon
            icon="ri-close-line"
            size="20"
          />
        </VBtn>
      </VCardTitle>
    </VCardItem>

    <VDivider />

    <!-- Contenido Principal -->
    <VCardText class="pa-0">
      <!-- Navegación de pestañas -->
      <VTabs
        v-model="activeTab"
        color="primary"
        class="ai-tabs"
        grow
      >
        <VTab value="write">
          <VIcon
            icon="ri-edit-line"
            start
            size="18"
          />
          Redactar
        </VTab>
        <VTab value="translate">
          <VIcon
            icon="ri-translate-2"
            start
            size="18"
          />
          Traducir
        </VTab>
        <VTab value="correct">
          <VIcon
            icon="ri-edit-line"
            start
            size="18"
          />
          Corregir
        </VTab>
        <VTab value="improve">
          <VIcon
            icon="ri-magic-line"
            start
            size="18"
          />
          Mejorar
        </VTab>
      </VTabs>

      <VDivider />

      <!-- Contenido de las pestañas -->
      <VWindow
        v-model="activeTab"
        class="ai-content"
      >
        <!-- Pestaña de Redacción -->
        <VWindowItem
          value="write"
          class="ai-tab-content"
        >
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">
              ✍️ Redactar Texto
            </h3>
            
            <!-- Tipo de texto -->
            <VSelect
              v-model="writeConfig.type"
              :items="textTypes"
              label="Tipo de texto"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Tono -->
            <VSelect
              v-model="writeConfig.tone"
              :items="tones"
              label="Tono del texto"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-emotion-line"
            />

            <!-- Descripción del contenido -->
            <VTextarea
              v-model="writeConfig.description"
              label="Describe qué quieres escribir"
              placeholder="Ejemplo: Un email profesional para solicitar una reunión con el cliente..."
              variant="outlined"
              rows="4"
              class="mb-4"
              prepend-inner-icon="ri-lightbulb-line"
            />

            <!-- Longitud -->
            <VSlider
              v-model="writeConfig.length"
              :min="1"
              :max="5"
              :ticks="lengthLabels"
              show-ticks="always"
              tick-size="4"
              class="mb-4"
              color="primary"
            >
              <template #prepend>
                <VIcon icon="ri-text" />
              </template>
              <template #append>
                <VIcon icon="ri-file-text-line" />
              </template>
            </VSlider>
            <p class="text-caption text-center text-medium-emphasis mb-4">
              {{ lengthLabels[writeConfig.length] }}
            </p>

            <!-- Botón generar -->
            <VBtn
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!writeConfig.description || isLoading"
              block
              prepend-icon="ri-magic-line"
              class="generate-btn"
              @click="generateText"
            >
              <template v-if="isLoading">
                Generando...
              </template>
              <template v-else>
                Generar Texto
              </template>
            </VBtn>
          </div>
        </VWindowItem>

        <!-- Pestaña de Traducción -->
        <VWindowItem
          value="translate"
          class="ai-tab-content"
        >
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">
              🌐 Traducir Texto
            </h3>
            
            <!-- Selector de idiomas -->
            <div class="d-flex align-center gap-4 mb-4">
              <VSelect
                v-model="translateConfig.fromLang"
                :items="languages"
                label="Desde"
                variant="outlined"
                class="flex-grow-1"
                prepend-inner-icon="ri-translate-line"
              />
              
              <VBtn
                icon
                variant="text"
                color="primary"
                size="small"
                @click="swapLanguages"
              >
                <VIcon icon="ri-arrow-left-right-line" />
              </VBtn>
              
              <VSelect
                v-model="translateConfig.toLang"
                :items="languages"
                label="Hacia"
                variant="outlined"
                class="flex-grow-1"
                prepend-inner-icon="ri-global-line"
              />
            </div>

            <!-- Texto a traducir -->
            <VTextarea
              v-model="translateConfig.text"
              label="Texto a traducir"
              placeholder="Escribe o pega el texto que deseas traducir..."
              variant="outlined"
              rows="6"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Opciones adicionales -->
            <VCheckbox
              v-model="translateConfig.preserveFormat"
              label="Preservar formato original"
              class="mb-4"
            />

            <!-- Botón traducir -->
            <VBtn
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!translateConfig.text || isLoading"
              block
              prepend-icon="ri-translate-2"
              class="generate-btn"
              @click="translateText"
            >
              <template v-if="isLoading">
                Traduciendo...
              </template>
              <template v-else>
                Traducir
              </template>
            </VBtn>
          </div>
        </VWindowItem>

        <!-- Pestaña de Corrección -->
        <VWindowItem
          value="correct"
          class="ai-tab-content"
        >
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">
              ✅ Corrección Ortográfica
            </h3>
            
            <!-- Idioma del texto -->
            <VSelect
              v-model="correctConfig.language"
              :items="languages"
              label="Idioma del texto"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-global-line"
            />

            <!-- Texto a corregir -->
            <VTextarea
              v-model="correctConfig.text"
              label="Texto a corregir"
              placeholder="Pega aquí el texto que necesitas revisar..."
              variant="outlined"
              rows="8"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Opciones de corrección -->
            <div class="mb-4">
              <h4 class="text-subtitle-1 mb-2">
                Opciones de corrección:
              </h4>
              <VCheckbox
                v-model="correctConfig.grammar"
                label="Gramática"
                class="mb-1"
              />
              <VCheckbox
                v-model="correctConfig.spelling"
                label="Ortografía"
                class="mb-1"
              />
              <VCheckbox
                v-model="correctConfig.punctuation"
                label="Puntuación"
                class="mb-1"
              />
              <VCheckbox
                v-model="correctConfig.style"
                label="Estilo y coherencia"
                class="mb-1"
              />
            </div>

            <!-- Botón corregir -->
            <VBtn
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!correctConfig.text || isLoading"
              block
              prepend-icon="ri-spell-check-line"
              class="generate-btn"
              @click="correctText"
            >
              <template v-if="isLoading">
                Corrigiendo...
              </template>
              <template v-else>
                Corregir Texto
              </template>
            </VBtn>
          </div>
        </VWindowItem>

        <!-- Pestaña de Mejora -->
        <VWindowItem
          value="improve"
          class="ai-tab-content"
        >
          <div class="pa-6">
            <h3 class="text-h6 font-weight-bold mb-4">
              ✨ Mejorar Texto
            </h3>
            
            <!-- Tipo de mejora -->
            <VSelect
              v-model="improveConfig.type"
              :items="improvementTypes"
              label="Tipo de mejora"
              variant="outlined"
              class="mb-4"
              prepend-inner-icon="ri-magic-line"
            />

            <!-- Texto a mejorar -->
            <VTextarea
              v-model="improveConfig.text"
              label="Texto a mejorar"
              placeholder="Introduce el texto que quieres optimizar..."
              variant="outlined"
              rows="6"
              class="mb-4"
              prepend-inner-icon="ri-file-text-line"
            />

            <!-- Objetivo -->
            <VTextarea
              v-model="improveConfig.objective"
              label="Objetivo (opcional)"
              placeholder="Explica qué quieres lograr con el texto mejorado..."
              variant="outlined"
              rows="3"
              class="mb-4"
              prepend-inner-icon="ri-target-line"
            />

            <!-- Botón mejorar -->
            <VBtn
              color="primary"
              variant="flat"
              size="large"
              :loading="isLoading"
              :disabled="!improveConfig.text || isLoading"
              block
              prepend-icon="ri-magic-line"
              class="generate-btn"
              @click="improveText"
            >
              <template v-if="isLoading">
                Mejorando...
              </template>
              <template v-else>
                Mejorar Texto
              </template>
            </VBtn>
          </div>
        </VWindowItem>
      </VWindow>

      <!-- Área de resultados mejorada -->
      <Transition
        name="result-fade"
        appear
      >
        <div
          v-if="result && !isLoading"
          class="result-section"
        >
          <VDivider />
          <div class="pa-6">
            <!-- Header con animación -->
            <div class="result-header mb-6">
              <div class="d-flex align-center mb-2">
                <div class="success-indicator">
                  <VIcon
                    icon="ri-check-line"
                    color="white"
                    size="16"
                  />
                </div>
                <h3 class="text-h6 font-weight-bold ml-3">
                  Resultado generado
                </h3>
              </div>
              <p class="text-body-2 text-medium-emphasis mb-0">
                Tu contenido ha sido procesado exitosamente
              </p>
            </div>
            
            <!-- Resultado con mejor presentación -->
            <div class="result-container">
              <div class="result-actions mb-3">
                <VBtn
                  variant="outlined"
                  size="small"
                  color="primary"
                  prepend-icon="ri-clipboard-line"
                  class="mr-2"
                  @click="copyResult"
                >
                  Copiar
                </VBtn>
                <VBtn
                  variant="flat"
                  size="small"
                  color="primary"
                  prepend-icon="ri-add-line"
                  class="mr-2"
                  @click="insertResult"
                >
                  Insertar
                </VBtn>
                <VBtn
                  variant="text"
                  size="small"
                  color="error"
                  icon="ri-close-line"
                  @click="clearResult"
                />
              </div>
              
              <VCard
                class="result-card"
                elevation="0"
              >
                <VCardText class="pa-4">
                  <div
                    class="result-text"
                    v-html="formatResult(result)"
                  />
                </VCardText>
              </VCard>

              <!-- Estadísticas mejoradas -->
              <div class="result-stats mt-4">
                <div class="stats-grid">
                  <div class="stat-item">
                    <VIcon
                      icon="ri-file-text-line"
                      size="16"
                      color="primary"
                    />
                    <span class="stat-value">{{ getWordCount(result) }}</span>
                    <span class="stat-label">palabras</span>
                  </div>
                  <div class="stat-divider" />
                  <div class="stat-item">
                    <VIcon
                      icon="ri-character-recognition-line"
                      size="16"
                      color="primary"
                    />
                    <span class="stat-value">{{ getCharCount(result) }}</span>
                    <span class="stat-label">caracteres</span>
                  </div>
                  <div class="stat-divider" />
                  <div class="stat-item">
                    <VIcon
                      icon="ri-time-line"
                      size="16"
                      color="primary"
                    />
                    <span class="stat-value">{{ getReadingTime(result) }}</span>
                    <span class="stat-label">min lectura</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </VCardText>

    <VDivider />

    <!-- Footer -->
    <VCardActions class="ai-footer">
      <div class="w-100 d-flex justify-space-between align-center">
        <div class="d-flex align-center">
          <VIcon
            icon="ri-information-line"
            size="16"
            color="grey"
            class="mr-2"
          />
          <span class="text-caption text-medium-emphasis">
            Powered by Hermes-IA
          </span>
        </div>
        
        <div class="d-flex align-center ga-2">
          <VBtn
            variant="text"
            size="small"
            prepend-icon="ri-refresh-line"
            :disabled="isLoading"
            @click="resetForm"
          >
            Limpiar
          </VBtn>
          <VBtn
            variant="outlined"
            color="primary"
            size="small"
            prepend-icon="ri-close-line"
            @click="closeModal"
          >
            Cerrar
          </VBtn>
        </div>
      </div>
    </VCardActions>
    
    <!-- Toast Notifications -->
    <Teleport to="body">
      <Transition
        name="toast-slide"
        appear
      >
        <div
          v-if="showCopyNotification"
          class="toast-container copy-toast"
        >
          <VAlert
            type="success"
            variant="flat"
            class="toast-alert"
            prominent
          >
            <template #prepend>
              <VIcon
                icon="ri-check-line"
                size="20"
              />
            </template>
            <div class="toast-content">
              <div class="toast-title">
                ¡Copiado!
              </div>
              <div class="toast-message">
                El texto se ha copiado al portapapeles
              </div>
            </div>
          </VAlert>
        </div>
      </Transition>
      
      <Transition
        name="toast-slide"
        appear
      >
        <div
          v-if="showInsertNotification"
          class="toast-container insert-toast"
        >
          <VAlert
            type="info"
            variant="flat"
            class="toast-alert"
            prominent
          >
            <template #prepend>
              <VIcon
                icon="ri-add-line"
                size="20"
              />
            </template>
            <div class="toast-content">
              <div class="toast-title">
                ¡Insertado!
              </div>
              <div class="toast-message">
                El texto se ha insertado en el editor
              </div>
            </div>
          </VAlert>
        </div>
      </Transition>
    </Teleport>
  </VCard>
</template>

<script setup>
import { ref, computed } from 'vue'

// Definir emisores
const emit = defineEmits(['close', 'insertText'])

// Estado reactivo
const activeTab = ref('write')
const isLoading = ref(false)
const result = ref('')
const showCopyNotification = ref(false)
const showInsertNotification = ref(false)

// Configuraciones para cada pestaña
const writeConfig = ref({
  type: 'email',
  tone: 'professional',
  description: '',
  length: 3,
})

const translateConfig = ref({
  fromLang: 'es',
  toLang: 'en',
  text: '',
  preserveFormat: true,
})

const correctConfig = ref({
  language: 'es',
  text: '',
  grammar: true,
  spelling: true,
  punctuation: true,
  style: false,
})

const improveConfig = ref({
  type: 'clarity',
  text: '',
  objective: '',
})

// Datos estáticos
const textTypes = [
  { title: 'Email profesional', value: 'email' },
  { title: 'Carta formal', value: 'letter' },
  { title: 'Artículo de blog', value: 'blog' },
  { title: 'Descripción de producto', value: 'product' },
  { title: 'Publicación en redes sociales', value: 'social' },
  { title: 'Propuesta comercial', value: 'proposal' },
  { title: 'Comunicado de prensa', value: 'press' },
  { title: 'Contenido creativo', value: 'creative' },
]

const tones = [
  { title: 'Profesional', value: 'professional' },
  { title: 'Amigable', value: 'friendly' },
  { title: 'Formal', value: 'formal' },
  { title: 'Casual', value: 'casual' },
  { title: 'Persuasivo', value: 'persuasive' },
  { title: 'Entusiasta', value: 'enthusiastic' },
  { title: 'Informativo', value: 'informative' },
  { title: 'Empático', value: 'empathetic' },
]

const languages = [
  { title: 'Español', value: 'es' },
  { title: 'Inglés', value: 'en' },
  { title: 'Francés', value: 'fr' },
  { title: 'Alemán', value: 'de' },
  { title: 'Italiano', value: 'it' },
  { title: 'Portugués', value: 'pt' },
  { title: 'Japonés', value: 'ja' },
  { title: 'Chino', value: 'zh' },
  { title: 'Ruso', value: 'ru' },
  { title: 'Árabe', value: 'ar' },
]

const improvementTypes = [
  { title: 'Claridad y coherencia', value: 'clarity' },
  { title: 'Tono y estilo', value: 'tone' },
  { title: 'Estructura y organización', value: 'structure' },
  { title: 'Vocabulario y expresión', value: 'vocabulary' },
  { title: 'Persuasión y impacto', value: 'persuasion' },
  { title: 'Concisión', value: 'concision' },
  { title: 'Fluidez', value: 'fluency' },
]

const lengthLabels = {
  1: 'Corto',
  3: 'Medio',
  5: 'Largo',
}

// Métodos principales
const closeModal = () => {
  emit('close')
}

const generateText = async () => {
  isLoading.value = true
  try {
    // Construir parámetros de query para GET
    const queryParams = new URLSearchParams({
      type: writeConfig.value.type,
      tone: writeConfig.value.tone,
      description: writeConfig.value.description,
      length: writeConfig.value.length,
      lengthLabel: lengthLabels[writeConfig.value.length],
    })

    const response = await $api(`0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/write?${queryParams}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al generar texto:', response)
      },
    })

    // Manejar la respuesta
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.message ?? response.generatedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto generado exitosamente'
    }

  } catch (error) {
    console.error('Error al generar texto:', error)
    result.value = 'Error: No se pudo generar el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

const translateText = async () => {
  isLoading.value = true
  try {
    // Construir parámetros de query para GET
    const queryParams = new URLSearchParams({
      fromLang: translateConfig.value.fromLang,
      toLang: translateConfig.value.toLang,
      text: translateConfig.value.text,
      preserveFormat: translateConfig.value.preserveFormat,
    })

    const response = await $api(`0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/translate?${queryParams}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al traducir:', response)
      },
    })

    // Manejar la respuesta
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.translatedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto traducido exitosamente'
    }
    
  } catch (error) {
    console.error('Error al traducir:', error)
    result.value = 'Error: No se pudo traducir el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}


const correctText = async () => {
  isLoading.value = true
  try {
    const requestData = {
      language: correctConfig.value.language,
      text: correctConfig.value.text,
      options: {
        grammar: correctConfig.value.grammar,
        spelling: correctConfig.value.spelling,
        punctuation: correctConfig.value.punctuation,
        style: correctConfig.value.style,
      },
    }

    const response = await $api('0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/correct', {
      method: 'POST',
      body: requestData,
      onResponseError({ response }) {
        console.error('Error al corregir:', response)
      },
    })

    // Manejar la respuesta (igual que translateText)
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.correctedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto corregido exitosamente'
    }
   
  } catch (error) {
    console.error('Error al corregir:', error)
    result.value = 'Error: No se pudo corregir el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

const improveText = async () => {
  isLoading.value = true
  try {
    const requestData = {
      type: improveConfig.value.type,
      text: improveConfig.value.text,
      objective: improveConfig.value.objective,
    }

    const response = await $api('0fdd97fa-8296-4324-913e-31bc2d21e4b4/IA/improve', {
      method: 'POST',
      body: requestData,
      onResponseError({ response }) {
        console.error('Error al mejorar texto:', response)
      },
    })

    // Manejar la respuesta
    if (typeof response === 'string') {
      result.value = response
    } else if (response && typeof response === 'object') {
      result.value = response.improvedText ?? response.result ?? JSON.stringify(response)
    } else {
      result.value = 'Texto mejorado exitosamente'
    }
    
  } catch (error) {
    console.error('Error al mejorar texto:', error)
    result.value = 'Error: No se pudo mejorar el texto. Verifique la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}


// Métodos auxiliares
const swapLanguages = () => {
  const temp = translateConfig.value.fromLang

  translateConfig.value.fromLang = translateConfig.value.toLang
  translateConfig.value.toLang = temp
}

const copyResult = async () => {
  try {
    await navigator.clipboard.writeText(result.value)
    showCopyNotification.value = true
    setTimeout(() => {
      showCopyNotification.value = false
    }, 3000)
  } catch (error) {
    console.error('Error al copiar:', error)

    // Mostrar notificación de error si es necesario
  }
}

const insertResult = () => {
  // Emitir evento para insertar el resultado en el editor principal
  emit('insertText', result.value)
  showInsertNotification.value = true
  setTimeout(() => {
    showInsertNotification.value = false
  }, 3000)
}

const formatResult = text => {
  // Formatear el texto con saltos de línea y párrafos
  return text
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>')
    .replace(/$/, '</p>')
}

const getReadingTime = text => {
  const wordsPerMinute = 200
  const words = getWordCount(text)
  
  return Math.max(1, Math.round(words / wordsPerMinute))
}

const clearResult = () => {
  result.value = ''
}

const resetForm = () => {
  // Resetear todas las configuraciones
  writeConfig.value = {
    type: 'email',
    tone: 'professional',
    description: '',
    length: 3,
  }
  
  translateConfig.value = {
    fromLang: 'es',
    toLang: 'en',
    text: '',
    preserveFormat: true,
  }
  
  correctConfig.value = {
    language: 'es',
    text: '',
    grammar: true,
    spelling: true,
    punctuation: true,
    style: false,
  }
  
  improveConfig.value = {
    type: 'clarity',
    text: '',
    objective: '',
  }
  
  result.value = ''
  activeTab.value = 'write'
}

const getWordCount = text => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length
}

const getCharCount = text => {
  return text.length
}
</script>

<style scoped>
.ai-modal-card {
  max-width: 1000px;
  margin: 0 auto;
  border-radius: 20px !important;
  overflow: hidden;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15) !important;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.ai-header {
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-primary), 0.05) 0%, 
    rgba(var(--v-theme-surface), 0.95) 50%,
    rgba(var(--v-theme-secondary), 0.03) 100%);
  color: rgb(var(--v-theme-on-surface));
  padding: 28px 36px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}

.ai-tabs {
  background: linear-gradient(to right, 
    rgba(var(--v-theme-surface), 0.8) 0%, 
    rgba(var(--v-theme-primary), 0.02) 50%,
    rgba(var(--v-theme-surface), 0.8) 100%);
  flex-shrink: 0;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.05);
  padding: 0 8px;
}

.ai-content {
  flex: 1;
  overflow-y: auto;
}

.ai-tab-content {
  min-height: 420px;
  padding: 0;
}

.ai-tab-content .pa-6 {
  padding: 32px 36px !important;
}

.result-section {
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-success), 0.05) 0%, 
    rgba(var(--v-theme-primary), 0.02) 100%);
  border-top: 1px solid rgba(var(--v-theme-success), 0.1);
}

.result-header {
  position: relative;
}

.success-indicator {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, 
    rgb(var(--v-theme-success)) 0%, 
    rgb(var(--v-theme-primary)) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 8px rgba(var(--v-theme-success), 0.2);
  animation: scaleIn 0.4s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.result-container {
  position: relative;
}

.result-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.result-stats {
  background: rgba(var(--v-theme-surface), 0.6);
  border-radius: 12px;
  padding: 16px;
  backdrop-filter: blur(8px);
}

.stats-grid {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
  text-align: center;
}

.stat-value {
  font-weight: 600;
  font-size: 1.1rem;
  color: rgb(var(--v-theme-primary));
}

.stat-label {
  font-size: 0.75rem;
  color: rgb(var(--v-theme-secundary));
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: rgba(var(--v-theme-on-surface), 0.12);
  flex-shrink: 0;
}

.result-card {
  border: 1px solid rgba(var(--v-theme-primary), 0.12);
  background: rgba(var(--v-theme-surface), 0.8);
  backdrop-filter: blur(10px);
  border-radius: 12px !important;
  overflow: hidden;
}

.result-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.8;
  margin: 0;
  color: rgb(var(--v-theme-on-surface));
  font-size: 0.95rem;
}

.result-text p {
  margin-bottom: 12px;
}

.result-text p:last-child {
  margin-bottom: 0;
}

.ai-footer {
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-surface), 0.95) 0%, 
    rgba(var(--v-theme-primary), 0.02) 100%);
  padding: 24px 36px;
  flex-shrink: 0;
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.06);
}

/* Scrollbar personalizado para el contenido */
.ai-content::-webkit-scrollbar {
  width: 6px;
}

.ai-content::-webkit-scrollbar-track {
  background: rgba(var(--v-theme-on-surface), 0.05);
}

.ai-content::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.ai-content::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
}

/* Mejoras generales de espaciado */
.v-select {
  margin-bottom: 20px !important;
}

.v-textarea {
  margin-bottom: 20px !important;
}

.v-slider {
  margin-bottom: 20px !important;
}

.v-checkbox {
  margin-bottom: 8px !important;
}

/* Responsive mejorado */
@media (max-width: 1024px) {
  .ai-modal-card {
    max-width: calc(100vw - 32px);
    margin: 16px;
  }
  
  .ai-header {
    padding: 24px 28px;
  }
  
  .ai-tab-content .pa-6 {
    padding: 28px 28px !important;
  }
  
  .ai-footer {
    padding: 20px 28px;
  }
}

@media (max-width: 768px) {
  .ai-modal-card {
    margin: 12px;
    max-width: calc(100vw - 24px);
    max-height: calc(100vh - 24px);
    border-radius: 16px !important;
  }
  
  .ai-header {
    padding: 20px 24px;
  }
  
  .ai-header h2 {
    font-size: 1.25rem !important;
  }
  
  .ai-header p {
    font-size: 0.875rem !important;
  }
  
  .ai-tabs {
    padding: 0 4px;
  }
  
  .ai-tab-content {
    min-height: 350px;
  }
  
  .ai-tab-content .pa-6 {
    padding: 24px 20px !important;
  }
  
  .ai-footer {
    padding: 16px 20px;
  }
  
  .ai-footer .d-flex {
    flex-direction: column;
    gap: 12px;
    align-items: stretch !important;
  }
  
  .result-section .pa-6 {
    padding: 24px 20px !important;
  }
  
  .loading-section .pa-6 {
    padding: 24px 20px !important;
  }
  
  .stats-grid {
    flex-direction: column;
    gap: 16px;
  }
  
  .stat-divider {
    width: 100%;
    height: 1px;
  }
  
  .result-actions {
    justify-content: center;
    gap: 8px;
  }
  
  .loading-actions {
    justify-content: center;
    gap: 8px;
  }
  
  .result-actions .v-btn {
    flex: 1;
    min-width: 0;
  }
}

@media (max-width: 480px) {
  .ai-modal-card {
    margin: 8px;
    max-width: calc(100vw - 16px);
    border-radius: 12px !important;
  }
  
  .ai-header {
    padding: 16px 16px;
  }
  
  .ai-tab-content .pa-6 {
    padding: 20px 16px !important;
  }
  
  .ai-footer {
    padding: 12px 16px;
  }
  
  .result-section .pa-6 {
    padding: 20px 16px !important;
  }
  
  .loading-section .pa-6 {
    padding: 20px 16px !important;
  }
  
  .stats-grid {
    gap: 12px;
  }
  
  .stat-item {
    padding: 8px;
    background: rgba(var(--v-theme-surface), 0.8);
    border-radius: 8px;
  }
  
  .v-select, .v-textarea {
    margin-bottom: 16px !important;
  }
}

/* Toast Notifications */
.toast-container {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 9999;
  max-width: 400px;
  width: auto;
}

.toast-alert {
  border-radius: 12px !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15) !important;
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.toast-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toast-title {
  font-weight: 600;
  font-size: 0.95rem;
  line-height: 1.2;
}

.toast-message {
  font-size: 0.85rem;
  opacity: 0.9;
  line-height: 1.3;
}

/* Toast animations */
.toast-slide-enter-active {
  transition: all 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.toast-slide-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.toast-slide-enter-from {
  opacity: 0;
  transform: translateX(100%) scale(0.98);
}

.toast-slide-leave-to {
  opacity: 0;
  transform: translateX(100%) scale(1.02);
}

.copy-toast {
  animation: slideInRight 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.insert-toast {
  animation: slideInRight 0.25s cubic-bezier(0.4, 0.0, 0.2, 1) 0.05s both;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(100%) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

/* Toast responsive */
@media (max-width: 768px) {
  .toast-container {
    top: 16px;
    right: 16px;
    left: 16px;
    max-width: none;
  }
  
  .toast-slide-enter-from {
    transform: translateY(-100%) scale(0.95);
  }
  
  .toast-slide-leave-to {
    transform: translateY(-100%) scale(1.05);
  }
  
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateY(-100%) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
}

/* Animaciones mejoradas */
/* fadeIn keyframe removido ya que no se usa */

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* Keyframes de pulse simplificado para skeletons */
@keyframes shimmer {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

/* Transiciones de componentes - suavizadas */
.result-fade-enter-active {
  transition: all 0.25s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.result-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.result-fade-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.99);
}

.result-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(1.01);
}

.result-section {
  animation: slideInUp 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
}

/* Hover effects - suavizados */
.v-btn {
  transition: all 0.15s cubic-bezier(0.4, 0.0, 0.2, 1) !important;
}

.v-btn:hover {
  transform: translateY(-0.5px);
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.15) !important;
}

.v-tabs .v-tab {
  transition: all 0.15s cubic-bezier(0.4, 0.0, 0.2, 1) !important;
}

.v-tabs .v-tab:hover {
  background-color: rgba(var(--v-theme-primary), 0.04) !important;
  transform: none !important;
}

.v-card {
  transition: all 0.2s cubic-bezier(0.4, 0.0, 0.2, 1) !important;
}

/* Loading animations mejoradas */
.loading-pulse {
  animation: pulse 2s ease-in-out infinite;
}

/* Mejorar la visibilidad de skeleton loading */
.loading-section .v-skeleton {
  background: linear-gradient(90deg, 
    rgba(var(--v-theme-on-surface), 0.08) 25%, 
    rgba(var(--v-theme-on-surface), 0.15) 50%, 
    rgba(var(--v-theme-on-surface), 0.08) 75%);
  background-size: 200px 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}

.v-theme--dark .loading-section .v-skeleton {
  background: linear-gradient(90deg, 
    rgba(var(--v-theme-on-surface), 0.12) 25%, 
    rgba(var(--v-theme-on-surface), 0.2) 50%, 
    rgba(var(--v-theme-on-surface), 0.12) 75%);
  background-size: 200px 100%;
}

.loading-fade-enter-active {
  transition: all 0.2s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.loading-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0.0, 0.2, 1);
}

.loading-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.loading-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.loading-section {
  background: linear-gradient(135deg, 
    rgba(var(--v-theme-primary), 0.03) 0%, 
    rgba(var(--v-theme-secondary), 0.02) 100%);
  border-top: 1px solid rgba(var(--v-theme-primary), 0.08);
}

.loading-header {
  position: relative;
}

.loading-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.loading-card {
  border: 1px solid rgba(var(--v-theme-primary), 0.08);
  background: rgba(var(--v-theme-surface), 0.6);
  backdrop-filter: blur(8px);
  border-radius: 12px !important;
  overflow: hidden;
}

.loading-stats {
  background: rgba(var(--v-theme-surface), 0.4);
  border-radius: 12px;
  padding: 16px;
  backdrop-filter: blur(6px);
}

.generate-btn {
  position: relative;
  overflow: hidden;
}

.generate-btn:disabled {
  opacity: 0.7 !important;
}

/* Mejoras para modo oscuro */
.v-theme--dark .ai-header {
  background-color: rgb(var(--v-theme-surface));
}

.v-theme--dark .result-section {
  background-color: rgba(var(--v-theme-success), 0.08);
}

.v-theme--dark .result-card {
  border-color: rgba(var(--v-theme-success), 0.3);
}
</style>
