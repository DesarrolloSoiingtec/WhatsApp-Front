<template>
  <VCard>
    <VCardTitle class="d-flex align-center pa-6 pb-4">
      <VIcon
        icon="ri-guide-line"
        class="me-3"
        color="primary"
      />
      <span>Añadir nuevo mensaje de Guía</span>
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
      <!-- Vista previa del mensaje -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-eye-line"
            color="secondary"
            class="me-2"
          />
          Vista previa del mensaje
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Este es el mensaje que se guardará como guía reutilizable
        </p>
        
        <VCard
          variant="outlined"
          class="pa-4"
        >
          <div class="message-preview">
            <div class="text-body-1 message-content">
              {{ messageText }}
            </div>
          </div>
        </VCard>
      </div>

      <VDivider class="mb-6" />

      <!-- Formulario para datos de la guía -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-4">
          <VIcon
            icon="ri-file-edit-line"
            color="primary"
            class="me-2"
          />
          Información de la guía
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Proporciona un nombre y descripción para identificar fácilmente esta guía
        </p>

        <!-- Campo nombre -->
        <div class="mb-4">
          <VTextField
            v-model="guideName"
            label="Nombre de la guía"
            placeholder="Ej: Mensaje de bienvenida, Respuesta de soporte..."
            variant="outlined"
            density="compact"
            :counter="100"
            :rules="[
              v => !!v || 'El nombre es requerido',
              v => (v && v.length <= 100) || 'El nombre no puede superar los 100 caracteres'
            ]"
            class="mb-2"
          />
          <div class="text-caption text-medium-emphasis">
            {{ guideName ? guideName.length : 0 }}/100 caracteres
          </div>
        </div>

        <!-- Campo descripción -->
        <div class="mb-4">
          <VTextarea
            v-model="guideDescription"
            label="Descripción de la guía"
            placeholder="Describe brevemente cuándo y cómo usar esta guía..."
            variant="outlined"
            density="compact"
            rows="3"
            :counter="250"
            :rules="[
              v => !!v || 'La descripción es requerida',
              v => (v && v.length <= 250) || 'La descripción no puede superar los 250 caracteres'
            ]"
            class="mb-2"
          />
          <div class="text-caption text-medium-emphasis">
            {{ guideDescription ? guideDescription.length : 0 }}/250 caracteres
          </div>
        </div>
      </div>

      <!-- Resumen de la guía -->
      <div
        v-if="guideName && guideDescription"
        class="mt-6"
      >
        <VDivider class="mb-4" />
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-bookmark-line"
            color="success"
            class="me-2"
          />
          Resumen de la guía
        </h4>
        
        <VCard
          variant="tonal"
          color="success"
          class="pa-4"
        >
          <div class="d-flex align-center mb-3">
            <VIcon
              icon="ri-checkbox-circle-line"
              color="success"
              class="me-3"
            />
            <div>
              <p class="text-body-1 font-weight-medium mb-1">
                {{ guideName }}
              </p>
              <p class="text-body-2 text-medium-emphasis mb-0">
                {{ guideDescription }}
              </p>
            </div>
          </div>
          <VDivider class="mb-3" />
          <div class="text-caption text-medium-emphasis">
            <VIcon
              icon="ri-message-2-line"
              size="14"
              class="me-1"
            />
            Mensaje: {{ messageText.substring(0, 80) }}{{ messageText.length > 80 ? '...' : '' }}
          </div>
        </VCard>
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
        @click="saveGuide"
      >
        {{ saving ? 'Guardando...' : 'Guardar guía' }}
      </VBtn>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  messageText: {
    type: String,
    required: true,
  },
})

// Emits
const emit = defineEmits(['guide-created', 'close'])

// Variables reactivas
const guideName = ref('')
const guideDescription = ref('')
const saving = ref(false)

// Computed para validación del formulario
const isFormValid = computed(() => {
  return guideName.value && 
         guideName.value.trim() !== '' && 
         guideName.value.length <= 100 &&
         guideDescription.value && 
         guideDescription.value.trim() !== '' && 
         guideDescription.value.length <= 250
})

// Función para guardar la guía
async function saveGuide() {
  if (!isFormValid.value) return
  
  saving.value = true
  
  try {
    // Preparar datos para la API
    const requestData = {
      content: props.messageText,
      name: guideName.value.trim(),
      description: guideDescription.value.trim(),
    }
    
    console.log('Enviando datos de la guía:', requestData)
    
    // Realizar petición POST a la API
    const response = await $api('/7c2b05c4-1383-4219-b466-c0d7d51331b5/guideMessages', {
      method: 'POST',
      body: requestData,
      onResponseError({ response }) {
        console.error('Error al guardar la guía:', response)
        throw new Error('Error al guardar la guía en el servidor')
      },
    })
    
    console.log('Guía guardada exitosamente:', response)
    
    // Preparar datos de respuesta para el componente padre
    const guideData = {
      id: response.id || Date.now(), // Usar ID de respuesta o timestamp como fallback
      name: guideName.value.trim(),
      description: guideDescription.value.trim(),
      content: props.messageText,
      createdAt: response.createdAt || new Date().toISOString(),
    }
    
    // Emitir los datos de la guía creada
    emit('guide-created', guideData)
    
    // Solo cerrar este componente (no el textComponent)
    emit('close')
    
  } catch (error) {
    console.error('Error al guardar la guía:', error)
    
    // Aquí puedes mostrar un mensaje de error al usuario
    // Por ejemplo, usando un toast o alert
    // $toast.error('Error al guardar la guía. Intenta nuevamente.')
    
    // Por ahora solo logueamos el error
    alert('Error al guardar la guía. Por favor, intenta nuevamente.')
    
  } finally {
    saving.value = false
  }
}

// Función para cerrar el dialog
function closeDialog() {
  resetForm()
  emit('close')
}

// Función para resetear el formulario
function resetForm() {
  guideName.value = ''
  guideDescription.value = ''
}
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
  color: rgb(var(--v-theme-on-surface));
}
</style>
