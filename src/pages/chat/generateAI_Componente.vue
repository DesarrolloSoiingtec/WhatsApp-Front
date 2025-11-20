<template>
  <VDialog
    v-model="isDialogOpen"
    max-width="600"
    persistent
    transition="dialog-bottom-transition"
  >
    <VCard class="generate-ia-card">
      <!-- Header -->
      <VCardTitle class="generate-header">
        <div class="header-content">
          <div class="header-icon">
            <VIcon icon="ri-edit-line" size="24" />
          </div>
          <div class="header-text">
            <h3 class="header-title">Generar Mensaje con Clark</h3>
            <span class="header-subtitle">Deja que Clark te ayude a redactar el mensaje perfecto</span>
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
      <VCardText class="generate-content">
        <div class="input-section">
          <label class="input-label">
            <VIcon icon="ri-lightbulb-line" size="18" class="mr-2" color="primary" />
            ¿Cuál es la idea central del mensaje que deseas generar?
          </label>
          <VTextarea
            v-model="centralIdea"
            placeholder="Ej: Quiero enviar un mensaje de agradecimiento por la reunión de ayer..."
            variant="outlined"
            rows="4"
            auto-grow
            hide-details="auto"
            class="mt-3"
            :error-messages="errorMessage"
          >
            <template #prepend-inner>
              <VIcon icon="ri-quill-pen-line" size="20" color="primary" />
            </template>
          </VTextarea>

          <div class="helper-text mt-3" style="color: rgb(var(--v-theme-primary));">
            <VIcon icon="ri-information-line" size="16" class="mr-1" color="primary" />
            <span>Describe brevemente el propósito o tema principal de tu mensaje</span>
          </div>
        </div>
      </VCardText>

      <!-- Footer -->
      <VDivider />
      <VCardActions class="generate-footer">
        <VSpacer />
        <VBtn
          variant="text"
          color="secondary"
          @click="closeDialog"
        >
          Cancelar
        </VBtn>
        <VBtn
          variant="flat"
          color="primary"
          :disabled="!centralIdea.trim()"
          :loading="isGenerating"
          @click="generateMessage"
        >
          <VIcon start icon="ri-magic-line" />
          Generar Mensaje
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { $api } from '@/utils/api.js'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'message-generated'])

// Local state
const centralIdea = ref('')
const errorMessage = ref('')
const isGenerating = ref(false)

// Computed
const isDialogOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

// Watchers
watch(isDialogOpen, (newValue) => {
  if (!newValue) {
    // Limpiar el formulario cuando se cierra el di�logo
    resetForm()
  }
})

// Methods
function closeDialog() {
  isDialogOpen.value = false
}

function resetForm() {
  centralIdea.value = ''
  errorMessage.value = ''
  isGenerating.value = false
}

async function generateMessage() {
  if (!centralIdea.value.trim()) {
    errorMessage.value = 'Por favor, ingresa una idea para generar el mensaje'
    return
  }

  isGenerating.value = true
  errorMessage.value = ''

  try {
    console.log('🤖 Generando mensaje con IA...')
    console.log('📝 Idea central:', centralIdea.value)

    // Obtener el token de acceso si existe
    const accessToken = localStorage.getItem('accessToken')

    // Obtener información del usuario desde localStorage
    const userString = localStorage.getItem('user')
    const user = userString ? JSON.parse(userString) : {}
    const userName = user.name || ''
    const userLastname = user.lastname || ''

    console.log('👤 Usuario:', userName, userLastname)

    // URL del endpoint
    const streamUrl = `https://7a08b8add6f3.ngrok.app/api/b3f2a9c8-6b4e-4f1d-9a13-5d2c7e8f0b6a/whatsapp/generated`

    // Datos de la petición
    const requestData = {
      prompt: centralIdea.value.trim(),
      name: userName,
      lastname: userLastname
    }

    // Enviar la petición POST
    const response = await fetch(streamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken && { 'Authorization': `Bearer ${accessToken}` }),
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`)
    }

    const data = await response.json()
    console.log('✅ Respuesta de la API:', data)

    // Emitir el evento con la respuesta generada
    emit('message-generated', data)

    // Cerrar el diálogo
    closeDialog()
  } catch (error) {
    console.error('❌ Error al generar mensaje:', error)
    errorMessage.value = 'Ocurrió un error al generar el mensaje. Intenta de nuevo.'
  } finally {
    isGenerating.value = false
  }
}
</script>

<style scoped>
/* Card Container */
.generate-ia-card {
  border-radius: 16px !important;
  overflow: hidden;
}

/* Header Styles */
.generate-header {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: rgb(var(--v-theme-success-container));
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(var(--v-theme-on-success-container));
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
  margin-top: 2px;
}

/* Content Area */
.generate-content {
  padding: 32px 24px;
  background: rgb(var(--v-theme-background));
}

.input-section {
  width: 100%;
}

.input-label {
  display: flex;
  align-items: center;
  font-size: 0.95rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.helper-text {
  display: flex;
  align-items: center;
  font-size: 0.8rem;
  color: rgb(var(--v-theme-on-surface-variant));
  padding: 8px 12px;
  background: rgba(var(--v-theme-primary), 0.05);
  border-radius: 8px;
  border-left: 3px solid rgb(var(--v-theme-primary));
}

/* Footer */
.generate-footer {
  padding: 16px 24px;
  background: rgb(var(--v-theme-surface));
}

/* Textarea customization */
:deep(.v-textarea) {
  border-radius: 12px;
}

:deep(.v-textarea .v-field) {
  border-radius: 12px;
}

:deep(.v-textarea textarea) {
  font-size: 0.95rem;
  line-height: 1.6;
}

/* Responsive */
@media (max-width: 600px) {
  .generate-content {
    padding: 24px 16px;
  }

  .generate-header {
    padding: 16px;
  }

  .header-content {
    gap: 12px;
  }

  .header-icon {
    width: 40px;
    height: 40px;
  }

  .header-title {
    font-size: 1.1rem;
  }

  .header-subtitle {
    font-size: 0.8rem;
  }
}
</style>
