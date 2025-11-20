<template>
  <VCard>
    <VCardTitle class="d-flex align-center pa-6 pb-4">
      <VIcon
        icon="ri-chat-3-line"
        class="me-3"
        color="primary"
      />
      <span>Seleccionar Tipo de Mensaje</span>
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
      <div class="mb-4">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-list-check-2"
            color="secondary"
            class="me-2"
          />
          Tipos de mensaje disponibles
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Selecciona un tipo de mensaje para continuar con la configuración
        </p>
      </div>

      <!-- Loading state -->
      <div
        v-if="loading"
        class="text-center py-8"
      >
        <VProgressCircular
          indeterminate
          color="primary"
          size="48"
          class="mb-4"
        />
        <p class="text-body-2 text-medium-emphasis">
          Cargando tipos de mensaje...
        </p>
      </div>

      <!-- Lista de tipos de mensaje -->
      <div
        v-else-if="messageTypes.length > 0"
        class="message-types-list"
      >
        <div
          v-for="messageType in messageTypes"
          :key="messageType.id"
          class="message-type-item"
          :class="{ 'selected': selectedType?.id === messageType.id }"
          @click="selectMessageType(messageType)"
        >
          <VRadio
            :model-value="selectedType?.id"
            :value="messageType.id"
            color="primary"
            class="me-3"
            @click.stop
          />
          <div class="message-type-content">
            <span class="message-type-name">{{ messageType.name }}</span>
          </div>
        </div>
      </div>

      <!-- Estado vacío -->
      <div
        v-else
        class="empty-state text-center py-8"
      >
        <VIcon
          icon="ri-inbox-line"
          size="64"
          color="secondary"
          class="mb-4"
        />
        <h4 class="text-h6 mb-2">
          No hay tipos de mensaje disponibles
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          No se encontraron tipos de mensaje en el sistema
        </p>
        <VBtn
          color="primary"
          variant="outlined"
          prepend-icon="ri-refresh-line"
          @click="fetchMessageTypes"
        >
          Recargar
        </VBtn>
      </div>

      <!-- Tipo seleccionado - Vista previa -->
      <div
        v-if="selectedType"
        class="mt-6"
      >
        <VDivider class="mb-4" />
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-eye-line"
            color="success"
            class="me-2"
          />
          Tipo seleccionado
        </h4>
        <VCard
          variant="tonal"
          color="success"
          class="pa-4"
        >
          <div class="d-flex align-center">
            <VIcon
              icon="ri-check-circle-line"
              color="success"
              class="me-3"
            />
            <div>
              <p class="text-body-1 font-weight-medium mb-0">
                {{ selectedType.name }}
              </p>
            </div>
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
        color="primary"
        variant="flat"
        :disabled="!selectedType"
        :loading="loadingTextValidation"
        @click="confirmSelection"
      >
        {{ loadingTextValidation ? 'Validando...' : 'Seleccionar' }}
      </VBtn>
    </VCardActions>
  </VCard>

  <!-- Modal para el componente de guideMessages -->
  <VDialog
    v-model="isGuideMessagesComponentVisible"
    max-width="800"
    persistent
  >
    <GuideMessagesComponent
      @open-text-component="openTextComponentFromGuide"
      @close="closeGuideMessagesComponent"
    />
  </VDialog>

  <!-- Modal para el componente de texto -->
  <VDialog
    v-model="isTextComponentVisible"
    max-width="800"
    persistent
  >
    <TextComponent
      v-bind="textComponentProps"
      @text-created="onTextComponentResult"
      @close="closeTextComponent"
    />
  </VDialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import TextComponent from './textComponent.vue'
import GuideMessagesComponent from './guideMessagesComponent.vue'

// Emits
const emit = defineEmits(['type-created', 'close'])

// Variables reactivas
const loading = ref(false)
const messageTypes = ref([])
const selectedType = ref(null)
const isTextComponentVisible = ref(false)
const isGuideMessagesComponentVisible = ref(false)
const loadingTextValidation = ref(false)
const textComponentProps = ref({})

// Función para obtener tipos de mensaje desde la API
async function fetchMessageTypes() {
  loading.value = true
  try {
    const response = await $api('/20dc6cc4-6421-4289-9f8b-13cc8a7dcb02/messageTypes', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener tipos de mensaje:', response)
        messageTypes.value = []
      },
    })
    
    console.log('Tipos de mensaje obtenidos:', response)
    
    // Mapear la respuesta para asegurar la estructura correcta
    messageTypes.value = Array.isArray(response) 
      ? response.map(type => ({
        id: type.id,
        name: type.name,
      }))
      : (response.data || []).map(type => ({
        id: type.id,
        name: type.name,
      }))
    
  } catch (error) {
    console.error('Error al cargar tipos de mensaje:', error)
    messageTypes.value = []
  } finally {
    loading.value = false
  }
}

// Función para seleccionar un tipo de mensaje
function selectMessageType(messageType) {
  selectedType.value = messageType
}

// Función para confirmar la selección
async function confirmSelection() {
  if (!selectedType.value) return
  
  // Si se selecciona "Texto", hacer validación especial
  if (selectedType.value.name.toLowerCase() === 'texto') {
    await handleTextSelection()
  } else {
    // Para otros tipos, emitir directamente
    emit('type-created', {
      type: selectedType.value.id,
      name: selectedType.value.name,
    })
    closeDialog()
  }
}

// Función especial para manejar la selección de "Texto"
async function handleTextSelection() {
  loadingTextValidation.value = true
  
  try {
    // Hacer petición GET para validar guideMessages
    const response = await $api('/7c2b05c4-1383-4219-b466-c0d7d51331b5/guideMessages', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener guideMessages:', response)
      },
    })
    
    console.log('GuideMessages obtenidos:', response)
    
    // Si la API retorna algo (no está vacía)
    if (response && (Array.isArray(response) ? response.length > 0 : response.data?.length > 0)) {
      // Abrir el componente de guideMessages
      isGuideMessagesComponentVisible.value = true
    } else {
      // Si no hay datos, abrir el componente de texto directamente
      openTextComponentDirectly()
    }
    
  } catch (error) {
    console.error('Error al validar guideMessages:', error)

    // En caso de error, abrir el componente de texto como fallback
    openTextComponentDirectly()
  } finally {
    loadingTextValidation.value = false
  }
}

// Función para abrir textComponent directamente (modo crear)
function openTextComponentDirectly() {
  textComponentProps.value = {
    mode: 'create',
  }
  isTextComponentVisible.value = true
}

// Función para manejar el evento open-text-component del guideMessagesComponent
function openTextComponentFromGuide(data) {
  console.log('Abriendo textComponent desde guideMessages con datos:', data)
  
  // Cerrar el modal de guideMessages
  isGuideMessagesComponentVisible.value = false
  
  // Configurar props según el modo
  if (data.mode === 'edit') {
    textComponentProps.value = {
      content: data.content,
      guideData: data.guideData,
      mode: 'edit',
    }
  } else {
    textComponentProps.value = {
      mode: 'create',
    }
  }
  
  // Abrir textComponent
  isTextComponentVisible.value = true
}

// Función para manejar el resultado del componente de guideMessages
function onGuideMessagesComponentResult(guideData) {
  // Esta función ya no se usa porque ahora vamos directamente a textComponent
  closeGuideMessagesComponent()
}

// Función para cerrar el componente de guideMessages
function closeGuideMessagesComponent() {
  isGuideMessagesComponentVisible.value = false
}

// Función para manejar el resultado del componente de texto
function onTextComponentResult(textData) {
  console.log('Resultado del textComponent:', textData)
  
  // Emitir los datos del texto junto con el tipo
  emit('type-created', {
    type: selectedType.value.id,
    name: selectedType.value.name,
    textData: textData,
  })
  
  closeTextComponent()
  closeDialog()
}

// Función para cerrar el componente de texto
function closeTextComponent() {
  isTextComponentVisible.value = false
  textComponentProps.value = {}
}

// Función para cerrar el dialog
function closeDialog() {
  selectedType.value = null
  emit('close')
}

// Cargar tipos al montar el componente
onMounted(() => {
  fetchMessageTypes()
})
</script>

<style scoped>
.message-types-list {
  max-height: 400px;
  overflow-y: auto;
}

.message-type-item {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 8px;
  border: 2px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: rgba(var(--v-theme-surface), 1);
}

.message-type-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-color: rgba(var(--v-theme-primary), 0.3);
}

.message-type-item.selected {
  border-color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.05);
}

.message-type-content {
  flex-grow: 1;
}

.message-type-name {
  font-size: 1rem;
  font-weight: 500;
  color: rgb(var(--v-theme-on-surface));
}

.empty-state {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>
