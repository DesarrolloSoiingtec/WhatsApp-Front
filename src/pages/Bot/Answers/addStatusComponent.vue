<template>
  <VCard>
    <VCardTitle class="d-flex justify-space-between align-center pa-4">
      <span class="text-h5">Crear Estado</span>
      <VBtn
        icon
        variant="text"
        color="secondary"
        @click="closeModal"
      >
        <VIcon icon="ri-close-line" />
      </VBtn>
    </VCardTitle>
    <VCardText class="pa-4 pt-0">
      <VForm @submit.prevent="addStatus">
        <VAlert
          v-if="addStatusError"
          color="error"
          icon="ri-alert-line"
          variant="tonal"
          class="mb-3"
        >
          {{ addStatusError }}
        </VAlert>
        <VTextField
          v-model="newStatus.name"
          label="Nombre"
          placeholder="Ej: Verificado"
          required
          class="mb-3"
        />
        <VTextField
          v-model="newStatus.description"
          label="Descripción"
          placeholder="Ej: Usuario verificado en el sistema"
          required
          class="mb-3"
        />
      </VForm>
    </VCardText>
    <VCardActions class="pa-4 pt-0">
      <VSpacer />
      <VBtn
        variant="outlined"
        color="secondary"
        class="me-3"
        @click="closeModal"
      >
        <VIcon
          start
          icon="ri-close-line"
        />
        Cancelar
      </VBtn>
      <VBtn
        color="primary"
        :loading="isCreating"
        @click="addStatus"
      >
        <VIcon
          start
          icon="ri-save-line"
        />
        Guardar
      </VBtn>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref } from 'vue'

// Definir eventos que emite el componente
const emit = defineEmits(['status-created', 'close'])

// Variables reactivas
const newStatus = ref({
  name: '',
  description: '',
})

const addStatusError = ref('')
const isCreating = ref(false)

// Función para cerrar el modal
function closeModal() {
  // Limpiar formulario
  newStatus.value = {
    name: '',
    description: '',
  }
  addStatusError.value = ''
  
  // Emitir evento de cierre
  emit('close')
}

// Función para crear el status
async function addStatus() {
  // Validar campos requeridos
  if (!newStatus.value.name || !newStatus.value.description) {
    addStatusError.value = 'Todos los campos son requeridos'
    
    return
  }

  isCreating.value = true
  addStatusError.value = ''

  try {
    // Enviar petición POST para crear el status
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/status', {
      method: 'POST',
      body: {
        name: newStatus.value.name,
        description: newStatus.value.description,
      },
      onResponseError({ response }) {
        console.error('Error al crear status:', response)
        addStatusError.value = 'Error al crear el estado. Inténtalo de nuevo.'
      },
    })

    console.log('Status creado exitosamente:', response)
    
    // Emitir evento con el nuevo status creado
    emit('status-created', response)
    
    // Limpiar formulario
    newStatus.value = {
      name: '',
      description: '',
    }

  } catch (error) {
    console.error('Error al crear status:', error)
    addStatusError.value = 'Error al crear el estado. Inténtalo de nuevo.'
  } finally {
    isCreating.value = false
  }
}
</script>
