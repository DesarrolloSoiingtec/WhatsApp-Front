<template>
  <VCard>
    <VCardTitle class="d-flex align-center pa-6 pb-4">
      <VIcon
        icon="ri-guide-line"
        class="me-3"
        color="primary"
      />
      <span>Seleccionar Mensaje de Guía</span>
      <VSpacer />
      <VBtn
        icon="ri-close-line"
        variant="text"
        size="small"
        @click="closeModal"
      />
    </VCardTitle>
    
    <VDivider />
    
    <VCardText class="pa-6">
      <div class="mb-4">
        <p class="text-body-2 text-medium-emphasis">
          Selecciona uno de los mensajes de guía creados previamente para añadir a tu flujo
        </p>
      </div>

      <!-- Buscador -->
      <div class="mb-4">
        <VTextField
          v-model="searchQuery"
          label="Buscar mensaje de guía"
          placeholder="Escribe para filtrar los mensajes..."
          variant="outlined"
          density="compact"
          prepend-inner-icon="ri-search-line"
          clearable
          @update:model-value="filterGuideMessages"
        />
      </div>

      <!-- Loading state -->
      <div
        v-if="loading"
        class="d-flex justify-center align-center py-8"
      >
        <VProgressCircular
          indeterminate
          color="primary"
          size="64"
        />
        <span class="ml-4 text-body-1">Cargando mensajes de guía...</span>
      </div>

      <!-- Lista de mensajes de guía -->
      <div
        v-else-if="filteredGuideMessages.length > 0"
        class="guide-messages-list"
      >
        <VCard
          v-for="guide in filteredGuideMessages"
          :key="guide.id"
          class="guide-message-card mb-3"
          :class="[
            { 'selected': selectedGuide?.id === guide.id }
          ]"
          variant="outlined"
          @click="selectGuide(guide)"
        >
          <VCardText class="pa-4">
            <div class="d-flex align-center justify-space-between">
              <div class="flex-grow-1">
                <h4 class="text-subtitle-1 font-weight-semibold mb-2">
                  {{ guide.name }}
                </h4>
                <p class="text-body-2 text-medium-emphasis mb-0">
                  {{ guide.description }}
                </p>
              </div>
              <div class="ml-4">
                <VIcon
                  :icon="selectedGuide?.id === guide.id ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-line'"
                  :color="selectedGuide?.id === guide.id ? 'success' : 'grey'"
                  size="24"
                />
              </div>
            </div>
          </VCardText>
        </VCard>
      </div>

      <!-- Estado vacío -->
      <div
        v-else-if="!loading && guideMessages.length === 0"
        class="empty-state"
      >
        <VIcon
          icon="ri-guide-line"
          size="64"
          color="grey"
          class="mb-4"
        />
        <h3 class="text-h6 mb-2">
          No hay mensajes de guía
        </h3>
        <p class="text-body-2 text-medium-emphasis mb-4">
          No se encontraron mensajes de guía creados previamente
        </p>
        <VBtn
          color="primary"
          prepend-icon="ri-add-line"
          variant="flat"
          @click="createNewGuide"
        >
          Crear primer mensaje de guía
        </VBtn>
      </div>

      <!-- Sin resultados de búsqueda -->
      <div
        v-else-if="!loading && filteredGuideMessages.length === 0"
        class="no-results"
      >
        <VIcon
          icon="ri-search-line"
          size="48"
          color="grey"
          class="mb-3"
        />
        <h4 class="text-subtitle-1 mb-2">
          Sin resultados
        </h4>
        <p class="text-body-2 text-medium-emphasis">
          No se encontraron mensajes que coincidan con "{{ searchQuery }}"
        </p>
      </div>

      <!-- Contador de resultados -->
      <div
        v-if="!loading && guideMessages.length > 0"
        class="d-flex align-center mt-4"
      >
        <VChip
          color="primary"
          size="small"
          variant="tonal"
        >
          {{ filteredGuideMessages.length }} de {{ guideMessages.length }} mensajes
        </VChip>
        <VSpacer />
        <VBtn
          color="primary"
          prepend-icon="ri-add-line"
          variant="outlined"
          size="small"
          @click="createNewGuide"
        >
          Crear nuevo
        </VBtn>
      </div>
    </VCardText>
    
    <VDivider />
    
    <VCardActions class="pa-6">
      <VSpacer />
      <VBtn
        color="secondary"
        variant="outlined"
        @click="closeModal"
      >
        Cancelar
      </VBtn>
      <VBtn
        color="primary"
        variant="flat"
        :disabled="!selectedGuide"
        @click="confirmSelection"
      >
        Seleccionar mensaje
      </VBtn>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// Emits
const emit = defineEmits(['close', 'guide-selected', 'open-text-component'])

// Variables reactivas
const loading = ref(false)
const guideMessages = ref([])
const selectedGuide = ref(null)
const searchQuery = ref('')

// Computed para filtrar mensajes
const filteredGuideMessages = computed(() => {
  if (!searchQuery.value) return guideMessages.value
  const query = searchQuery.value.toLowerCase()
  
  return guideMessages.value.filter(guide =>
    guide.name.toLowerCase().includes(query) ||
    guide.description.toLowerCase().includes(query),
  )
})

// Función para obtener los mensajes de guía desde la API
async function fetchGuideMessages() {
  loading.value = true
  try {
    const response = await $api('/7c2b05c4-1383-4219-b466-c0d7d51331b5/guideMessages', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener mensajes de guía:', response)
        guideMessages.value = []
      },
    })
    
    console.log('Mensajes de guía obtenidos:', response)
    
    // Mapear la respuesta para asegurar la estructura correcta
    guideMessages.value = Array.isArray(response) 
      ? response.map(guide => ({
        id: guide.id,
        name: guide.name,
        description: guide.description,
        content: guide.content, // ← AÑADIR EL CONTENT AQUÍ
      }))
      : (response.data || []).map(guide => ({
        id: guide.id,
        name: guide.name,
        description: guide.description,
        content: guide.content, // ← AÑADIR EL CONTENT AQUÍ
      }))
        
  } catch (error) {
    console.error('Error al cargar mensajes de guía:', error)
    guideMessages.value = []
  } finally {
    loading.value = false
  }
}

// Función para filtrar mensajes (llamada desde el input)
function filterGuideMessages() {
  // La lógica de filtrado está en el computed, esta función existe para compatibilidad
}

// Función para seleccionar un mensaje de guía
function selectGuide(guide) {
  selectedGuide.value = guide
  console.log('Mensaje de guía seleccionado:', guide)
}

// Función para confirmar la selección
function confirmSelection() {
  if (selectedGuide.value) {
    console.log('Confirmando selección con guide completo:', selectedGuide.value)
    
    // Emitir evento directamente con el content que ya tenemos
    emit('open-text-component', {
      mode: 'edit',
      content: selectedGuide.value.content,
      guideData: selectedGuide.value,
    })
    
    closeModal()
  }
}

// Función para obtener el content completo de un mensaje de guía
async function fetchGuideMessageContent(guideId) {
  try {
    const response = await $api(`/7c2b05c4-1383-4219-b466-c0d7d51331b5/guideMessages/${guideId}`, {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener el contenido del mensaje:', response)
      },
    })
    
    console.log('Contenido del mensaje obtenido:', response)
    
    // Emitir evento para abrir textComponent con el content
    emit('open-text-component', {
      mode: 'edit',
      content: response.content || response,
      guideData: selectedGuide.value,
    })
    
    closeModal()
    
  } catch (error) {
    console.error('Error al obtener el contenido del mensaje:', error)
  }
}

// Función para cerrar el modal
function closeModal() {
  selectedGuide.value = null
  searchQuery.value = ''
  emit('close')
}

// Función para crear nuevo mensaje de guía
function createNewGuide() {
  // Emitir evento para abrir textComponent sin content (modo crear)
  emit('open-text-component', {
    mode: 'create',
  })
  
  closeModal()
  console.log('Abriendo textComponent para crear nuevo mensaje de guía')
}

// Cargar datos al montar el componente
onMounted(() => {
  fetchGuideMessages()
})
</script>

<style scoped>
.guide-messages-list {
  max-height: 400px;
  overflow-y: auto;
}

.guide-message-card {
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.guide-message-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: rgba(var(--v-theme-primary), 0.3);
}

.guide-message-card.selected {
  border-color: rgb(var(--v-theme-success));
  background-color: rgba(var(--v-theme-success), 0.05);
}

.empty-state,
.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

/* Scroll personalizado para la lista */
.guide-messages-list::-webkit-scrollbar {
  width: 6px;
}

.guide-messages-list::-webkit-scrollbar-track {
  background: rgba(var(--v-border-color), 0.1);
  border-radius: 3px;
}

.guide-messages-list::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-primary), 0.3);
  border-radius: 3px;
}

.guide-messages-list::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-primary), 0.5);
}
</style>
