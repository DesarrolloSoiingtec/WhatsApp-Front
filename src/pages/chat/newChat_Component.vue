<template>
  <VDialog
    v-model="isVisible"
    max-width="420"
    class="new-chat-dialog"
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between">
        <span>Nueva conversación</span>
        <VBtn
          icon
          variant="text"
          size="small"
          @click="closeModal"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>
      
      <VCardText class="pb-0">
        <VTextField
          v-model="chatNumber"
          label="Número de teléfono"
          placeholder="Ej: +1234567890"
          variant="outlined"
          density="comfortable"
          prepend-inner-icon="ri-phone-line"
          :error-messages="errorMessage"
          autofocus
          @keydown.enter="createChat"
        />
        <div class="text-caption text-medium-emphasis mt-2">
          Ingresa el número de teléfono con código de país
        </div>
        <br>
        <br>
      </VCardText>
      
      <VCardActions class="px-6 pb-4">
        <VSpacer />
        <VBtn
          variant="text"
          @click="closeModal"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          variant="flat"
          :loading="isCreating"
          :disabled="!chatNumber.trim()"
          @click="createChat"
        >
          Crear chat
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, watch } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'chat-created'])

// Estado local
const isVisible = ref(props.modelValue)
const isCreating = ref(false)
const chatNumber = ref('')
const errorMessage = ref('')

// Watchers
watch(() => props.modelValue, newValue => {
  isVisible.value = newValue
  if (newValue) {
    resetForm()
  }
})

watch(isVisible, newValue => {
  emit('update:modelValue', newValue)
})

// Funciones
function resetForm() {
  chatNumber.value = ''
  errorMessage.value = ''
}

function validateNumber() {
  const numero = chatNumber.value.trim()
  
  if (!numero) {
    errorMessage.value = 'El número es requerido'
    
    return false
  }

  if (!numero.match(/^\+?\d+$/)) {
    errorMessage.value = 'Número inválido'
    
    return false
  }

  errorMessage.value = ''
  
  return true
}

async function createChat() {
  if (!validateNumber()) return
  
  isCreating.value = true
  
  try {
    // Simular validación/procesamiento
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const numero = chatNumber.value.trim()

    const numeroCompleto = numero.includes('@s.whatsapp.net') 
      ? numero 
      : numero.replace(/^\+/, '') + '@s.whatsapp.net'
    
    // Emitir evento con el número procesado
    emit('chat-created', {
      originalNumber: numero,
      formattedNumber: numeroCompleto,
    })
    
    console.log('Chat creado con número:', numeroCompleto)
    
    // Cerrar modal
    closeModal()
    
  } catch (error) {
    console.error('Error creando chat:', error)
    errorMessage.value = 'Error al crear el chat'
  } finally {
    isCreating.value = false
  }
}

function closeModal() {
  isVisible.value = false
}
</script>

<style scoped>
.new-chat-dialog {
  z-index: 2000;
}
</style>
