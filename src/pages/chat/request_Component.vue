<template>
  <VDialog
    v-model="isVisible"
    max-width="600"
    class="request-dialog"
  >
    <VCard class="request-card">
      <VCardTitle class="d-flex align-center justify-space-between pa-6 pb-4">
        <div class="d-flex align-center gap-3">
          <VIcon
            icon="ri-chat-quote-line"
            size="24"
            color="primary"
          />
          <span class="text-h5 font-weight-medium">Respuestas Rápidas</span>
        </div>
        <VBtn
          icon
          variant="text"
          size="small"
          class="ml-2"
          @click="closeDialog"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>
      
      <VDivider />
      
      <VCardText class="pa-0">
        <!-- Tabs -->
        <VTabs
          v-model="currentTab"
          bg-color="transparent"
          color="primary"
          grow
        >
          <VTab
            value="public"
            class="tab-item"
          >
            <VIcon
              icon="ri-global-line"
              size="18"
              class="mr-2"
            />
            Públicas
            <VBadge
              v-if="publicResponses.length > 0"
              :content="publicResponses.length"
              color="primary"
              inline
              class="ml-2"
            />
          </VTab>
          <VTab
            value="private"
            class="tab-item"
          >
            <VIcon
              icon="ri-lock-line"
              size="18"
              class="mr-2"
            />
            Privadas
            <VBadge
              v-if="privateResponses.length > 0"
              :content="privateResponses.length"
              color="secondary"
              inline
              class="ml-2"
            />
          </VTab>
        </VTabs>

        <VDivider />

        <!-- Buscador -->
        <div class="search-section pa-4">
          <VTextField
            v-model="searchQuery"
            placeholder="Buscar respuesta rápida..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            autofocus
            @keydown.esc="closeDialog"
          />
        </div>
        
        <VDivider />
        
        <!-- Loading state -->
        <div
          v-if="loading"
          class="d-flex justify-center align-center pa-8"
        >
          <VProgressCircular
            indeterminate
            color="primary"
          />
          <span class="ml-3">Cargando respuestas...</span>
        </div>
        
        <!-- Contenido de las tabs -->
        <VWindow
          v-else
          v-model="currentTab"
        >
          <!-- Tab Públicas -->
          <VWindowItem value="public">
            <div class="responses-container">
              <div class="responses-list">
                <div 
                  v-for="(response, index) in filteredPublicResponses" 
                  :key="'public-' + response.id"
                  class="response-item"
                  :class="{ 'response-active': selectedIndex === index && currentTab === 'public' }"
                  @click="selectResponse(response)"
                  @mouseenter="setSelectedIndex(index, 'public')"
                >
                  <div class="response-header">
                    <VIcon
                      :icon="response.icon"
                      size="20"
                      class="mr-3"
                      :color="response.color"
                    />
                    <div class="response-title">
                      {{ response.title }}
                    </div>
                    <VChip 
                      size="x-small" 
                      variant="tonal" 
                      :style="{ backgroundColor: response.categoryColor + '20', color: response.categoryColor }"
                      class="ml-auto category-chip"
                    >
                      {{ response.category }}
                    </VChip>
                  </div>
                  <div class="response-preview">
                    {{ response.text.substring(0, 100) }}{{ response.text.length > 100 ? '...' : '' }}
                  </div>
                </div>
              </div>
              
              <!-- Estado vacío para públicas -->
              <div
                v-if="filteredPublicResponses.length === 0"
                class="empty-state"
              >
                <VIcon
                  icon="ri-global-line"
                  size="48"
                  color="success"
                  class="mb-4"
                />
                <div class="text-h6 text-medium-emphasis mb-2">
                  No hay respuestas públicas
                </div>
                <div class="text-body-2 text-medium-emphasis">
                  Las respuestas públicas son visibles para todos los usuarios
                </div>
              </div>
            </div>
          </VWindowItem>

          <!-- Tab Privadas -->
          <VWindowItem value="private">
            <div class="responses-container">
              <div class="responses-list">
                <div 
                  v-for="(response, index) in filteredPrivateResponses" 
                  :key="'private-' + response.id"
                  class="response-item"
                  :class="{ 'response-active': selectedIndex === index && currentTab === 'private' }"
                  @click="selectResponse(response)"
                  @mouseenter="setSelectedIndex(index, 'private')"
                >
                  <div class="response-header">
                    <VIcon
                      :icon="response.icon"
                      size="20"
                      class="mr-3"
                      :color="response.color"
                    />
                    <div class="response-title">
                      {{ response.title }}
                    </div>
                    <VChip 
                      size="x-small" 
                      variant="tonal" 
                      :style="{ backgroundColor: response.categoryColor + '20', color: response.categoryColor }"
                      class="ml-auto category-chip"
                    >
                      {{ response.category }}
                    </VChip>
                  </div>
                  <div class="response-preview">
                    {{ response.text.substring(0, 100) }}{{ response.text.length > 100 ? '...' : '' }}
                  </div>
                </div>
              </div>
              
              <!-- Estado vacío para privadas -->
              <div
                v-if="filteredPrivateResponses.length === 0"
                class="empty-state"
              >
                <VIcon
                  icon="ri-lock-line"
                  size="48"
                  color="secondary"
                  class="mb-4"
                />
                <div class="text-h6 text-medium-emphasis mb-2">
                  No hay respuestas privadas
                </div>
                <div class="text-body-2 text-medium-emphasis">
                  Las respuestas privadas solo son visibles para ti
                </div>
              </div>
            </div>
          </VWindowItem>
        </VWindow>
      </VCardText>
      
      <VDivider />
      
      <VCardActions class="pa-4">
        <div class="d-flex align-center w-100">
          <div class="text-caption text-medium-emphasis footer-text">
            <div>Usa ↑↓ para navegar, Enter para seleccionar, Tab para cambiar</div>
            <div>Esc para cerrar</div>
          </div>
          <VSpacer />
          <VBtn
            variant="outlined"
            color="grey"
            @click="closeDialog"
          >
            Cancelar
          </VBtn>
        </div>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'response-selected'])

// Estado local
const isVisible = ref(props.modelValue)
const searchQuery = ref('')
const selectedIndex = ref(0)
const currentTab = ref('public')
const quickResponses = ref([])
const loading = ref(false)

// Función para obtener respuestas rápidas de la API
const fetchQuickResponses = async () => {
  loading.value = true
  try {
    const response = await $api('/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies/chat', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching quick responses:', response)
        useDefaultResponses()
      },
    })
    
    console.log('Quick responses from API:', response)
    
    if (response && typeof response === 'object') {
      const allResponses = []
      
      // Procesar respuestas públicas
      if (response.public && Array.isArray(response.public)) {
        const publicItems = response.public.map(item => ({
          id: item.id,
          title: item.quick_reply?.name || 'Sin título',
          text: item.quick_reply?.content || 'Sin contenido',
          category: item.category?.name || 'Sin categoría',
          categoryColor: item.category?.color || '#6B7280',
          icon: getCategoryIcon(item.category?.name),
          color: getCategoryColor(item.category?.name),
          isPrivate: false,
        }))

        allResponses.push(...publicItems)
      }
      
      // Procesar respuestas privadas
      if (response.private && Array.isArray(response.private)) {
        const privateItems = response.private.map(item => ({
          id: item.id,
          title: item.quick_reply?.name || 'Sin título',
          text: item.quick_reply?.content || 'Sin contenido',
          category: item.category?.name || 'Sin categoría',
          categoryColor: item.category?.color || '#6B7280',
          icon: getCategoryIcon(item.category?.name),
          color: getCategoryColor(item.category?.name),
          isPrivate: true,
        }))

        allResponses.push(...privateItems)
      }
      
      quickResponses.value = allResponses
      
      // Si no hay datos, usar respuestas por defecto
      if (allResponses.length === 0) {
        useDefaultResponses()
      }
    } else {
      useDefaultResponses()
    }
  } catch (error) {
    console.error('Error al obtener respuestas rápidas:', error)
    useDefaultResponses()
  } finally {
    loading.value = false
  }
}

// Función para usar respuestas por defecto
const useDefaultResponses = () => {
  quickResponses.value = [
    {
      id: 1,
      title: 'Saludo cordial',
      text: '¡Hola! Espero que tengas un excelente día. ¿En qué puedo ayudarte?',
      category: 'Saludos',
      categoryColor: '#1976D2',
      icon: 'ri-hand-heart-line',
      color: 'primary',
      isPrivate: false,
    },
    {
      id: 2,
      title: 'Agradecimiento',
      text: 'Muchas gracias por tu mensaje. Aprecio mucho tu tiempo y consideración.',
      category: 'Cortesía',
      categoryColor: '#4CAF50',
      icon: 'ri-heart-line',
      color: 'success',
      isPrivate: false,
    },
    {
      id: 3,
      title: 'Nota personal',
      text: 'Recordatorio personal: seguir con este tema mañana por la mañana.',
      category: 'Personal',
      categoryColor: '#FF9800',
      icon: 'ri-sticky-note-line',
      color: 'warning',
      isPrivate: true,
    },
    {
      id: 4,
      title: 'Recordatorio privado',
      text: 'Llamar a cliente después de las 3 PM para discutir propuesta.',
      category: 'Recordatorios',
      categoryColor: '#2196F3',
      icon: 'ri-alarm-line',
      color: 'info',
      isPrivate: true,
    },
  ]
}

// Funciones auxiliares para mapear categorías
const getCategoryIcon = categoryName => {
  const iconMap = {
    'Saludos': 'ri-hand-heart-line',
    'Cortesía': 'ri-heart-line',
    'Reuniones': 'ri-calendar-check-line',
    'Consultas': 'ri-question-line',
    'Disculpas': 'ri-time-line',
    'Seguimiento': 'ri-refresh-line',
    'Cierre': 'ri-check-line',
    'Disponibilidad': 'ri-phone-line',
    'Confirmación': 'ri-mail-check-line',
    'Reagendar': 'ri-calendar-line',
    'Personal': 'ri-sticky-note-line',
    'Recordatorios': 'ri-alarm-line',
  }
  
  return iconMap[categoryName] || 'ri-chat-quote-line'
}

const getCategoryColor = categoryName => {
  const colorMap = {
    'Saludos': 'primary',
    'Cortesía': 'success',
    'Reuniones': 'info',
    'Consultas': 'warning',
    'Disculpas': 'error',
    'Seguimiento': 'secondary',
    'Cierre': 'primary',
    'Disponibilidad': 'success',
    'Confirmación': 'info',
    'Reagendar': 'warning',
    'Personal': 'warning',
    'Recordatorios': 'info',
  }
  
  return colorMap[categoryName] || 'primary'
}

// Computed properties separadas por tipo (CORREGIDAS)
const publicResponses = computed(() => {
  return quickResponses.value.filter(response => !response.isPrivate)
})

const privateResponses = computed(() => {
  return quickResponses.value.filter(response => response.isPrivate)
})

const filteredPublicResponses = computed(() => {
  const responses = publicResponses.value
  if (!searchQuery.value) return responses
  
  return responses.filter(response => 
    response.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    response.text.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    response.category.toLowerCase().includes(searchQuery.value.toLowerCase()),
  )
})

const filteredPrivateResponses = computed(() => {
  const responses = privateResponses.value
  if (!searchQuery.value) return responses
  
  return responses.filter(response => 
    response.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    response.text.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    response.category.toLowerCase().includes(searchQuery.value.toLowerCase()),
  )
})

const currentFilteredResponses = computed(() => {
  return currentTab.value === 'public' ? filteredPublicResponses.value : filteredPrivateResponses.value
})

// Watchers
watch(() => props.modelValue, newValue => {
  isVisible.value = newValue
  if (newValue) {
    resetDialog()
    fetchQuickResponses() // Cargar datos cuando se abra el modal
  }
})

watch(isVisible, newValue => {
  emit('update:modelValue', newValue)
})

watch(searchQuery, () => {
  selectedIndex.value = 0
})

watch(currentTab, () => {
  selectedIndex.value = 0
})

// Funciones
function resetDialog() {
  searchQuery.value = ''
  selectedIndex.value = 0
  currentTab.value = 'public'
}

function setSelectedIndex(index, tab) {
  if (currentTab.value === tab) {
    selectedIndex.value = index
  }
}

function selectResponse(response) {
  emit('response-selected', response.text)
  closeDialog()
}

function closeDialog() {
  isVisible.value = false
}

function handleKeydown(event) {
  if (!isVisible.value || currentFilteredResponses.value.length === 0) return
  
  switch (event.key) {
  case 'ArrowUp':
    event.preventDefault()
    selectedIndex.value = Math.max(0, selectedIndex.value - 1)
    break
      
  case 'ArrowDown':
    event.preventDefault()
    selectedIndex.value = Math.min(currentFilteredResponses.value.length - 1, selectedIndex.value + 1)
    break
      
  case 'Enter':
    event.preventDefault()

    const selectedResponse = currentFilteredResponses.value[selectedIndex.value]
    if (selectedResponse) {
      selectResponse(selectedResponse)
    }
    break
      
  case 'Tab':
    event.preventDefault()
    currentTab.value = currentTab.value === 'public' ? 'private' : 'public'
    break
      
  case 'Escape':
    event.preventDefault()
    closeDialog()
    break
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.request-dialog {
  z-index: 2500;
}

.request-card {
  border-radius: 16px;
  overflow: hidden;
  max-width: 100%;
}

.search-section {
  background: rgba(var(--v-theme-surface), 0.5);
}

.tab-item {
  text-transform: none;
  font-weight: 500;
}

.v-tab--selected {
  color: rgb(var(--v-theme-primary));
}

.responses-container {
  max-height: 350px;
}

.responses-list {
  padding: 8px 0;
}

.response-item {
  padding: 16px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.response-item:hover,
.response-item.response-active {
  background: rgba(var(--v-theme-primary), 0.08);
  border-left-color: rgb(var(--v-theme-primary));
  transform: translateX(2px);
}

.response-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  min-width: 0;
}

.response-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.87);
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.response-preview {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  line-height: 1.4;
  margin-left: 32px;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.category-chip {
  border: 1px solid currentColor;
  font-weight: 500;
  flex-shrink: 0;
}

.footer-text {
  line-height: 1.3;
}

/* Scrollbar personalizada */
.responses-container::-webkit-scrollbar {
  width: 6px;
}

.responses-container::-webkit-scrollbar-track {
  background: transparent;
}

.responses-container::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.responses-container::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
}
</style>
