<template>
  <VDialog
    v-model="dialogModel"
    max-width="600px"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center">
        <span>Actividad Económica</span>
        <VBtn
          icon
          variant="text"
          @click="closeDialog"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pt-5">
        <div
          v-if="processedActivity"
          class="mb-4"
        >
          <h3 class="text-subtitle-1 font-weight-bold mb-2">
            Actividad Seleccionada:
          </h3>
          <VCard
            variant="outlined"
            class="pa-3"
          >
            <div class="d-flex align-center">
              <VIcon
                icon="ri-check-line"
                color="success"
                class="me-2"
              />
              <span class="text-body-1">{{ processedActivity.name }}</span>
            </div>
            <div class="mt-2 text-caption text-grey">
              ID: {{ processedActivity.id }}
            </div>
          </VCard>
        </div>

        <div
          v-else
          class="mb-4 text-center pa-4"
        >
          <VIcon
            icon="ri-information-line"
            color="info"
            size="large"
            class="mb-2"
          />
          <p>No hay actividad económica seleccionada actualmente.</p>
        </div>

        <!-- Aquí puedes agregar un formulario para crear nuevas actividades económicas -->
      </VCardText>

      <VCardActions class="pt-0 pb-4 px-6">
        <VSpacer />
        <VBtn
          variant="text"
          color="default"
          @click="closeDialog"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          :loading="isLoading"
          @click="saveActivity"
        >
          Guardar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// Props
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    default: false,
  },
  selectedActivity: {
    type: [Object, Number, String],
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:isDialogVisible', 'activityCreated'])

// Estado local
const isLoading = ref(false)

const newActivity = ref({
  name: '',
  code: '',
  description: '',
})

// Computed property para manejar v-model del diálogo
const dialogModel = computed({
  get: () => props.isDialogVisible,
  set: value => emit('update:isDialogVisible', value),
})

// Actividad procesada para mostrar
const processedActivity = computed(() => {
  console.log('Procesando actividad:', props.selectedActivity)
  
  if (!props.selectedActivity) return null
  
  // Si es un objeto, lo usamos directamente
  if (typeof props.selectedActivity === 'object') {
    return props.selectedActivity
  }
  
  // Si es un ID (número o string), podríamos buscar el objeto completo
  // Esto es un placeholder - necesitarías implementar la lógica real
  return {
    id: props.selectedActivity,
    name: `Actividad ID: ${props.selectedActivity}`,
  }
})

// Observar cambios en selectedActivity para mostrar detalles
watch(() => props.selectedActivity, newValue => {
  console.log('Actividad seleccionada recibida:', newValue)
}, { immediate: true })

// Métodos
const closeDialog = () => {
  dialogModel.value = false
}

const saveActivity = async () => {
  try {
    isLoading.value = true
    
    // Aquí iría la lógica para guardar la nueva actividad económica
    // Por ejemplo, una llamada a la API
    
    // Simular un retraso para demostración
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Emitir evento con la nueva actividad creada
    emit('activityCreated', { ...newActivity.value, id: Date.now() })
    
    // Limpiar formulario y cerrar diálogo
    newActivity.value = { name: '', code: '', description: '' }
    closeDialog()
    
  } catch (error) {
    console.error('Error al guardar la actividad económica:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.v-card-title {
  font-size: 1.25rem;
  font-weight: 600;
}
</style>