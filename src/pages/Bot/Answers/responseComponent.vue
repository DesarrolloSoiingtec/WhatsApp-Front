<template>
  <VCard>
    <VCardTitle class="d-flex align-center pa-6 pb-4">
      <VIcon
        icon="ri-reply-line"
        class="me-3"
        color="primary"
      />
      <span>Añadir respuesta</span>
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
      <!-- Sección de parámetros -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-filter-3-line"
            color="primary"
            class="me-2"
          />
          Ingrese los parámetros que activan esta respuesta:
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Define las palabras o números que activarán esta respuesta
        </p>
        
        <!-- Lista de parámetros existentes -->
        <div
          v-for="(param, index) in parameters"
          :key="index"
          class="mb-3"
        >
          <div class="d-flex align-center gap-3">
            <VTextField
              v-model="param.text"
              :label="`Parámetro ${index + 1}`"
              placeholder="Ej: 1, Hola, Sí, etc."
              variant="outlined"
              density="compact"
              class="flex-grow-1"
              :rules="[v => !!v || 'El parámetro es requerido']"
            />
            <VBtn
              icon="ri-delete-bin-line"
              color="error"
              variant="tonal"
              size="small"
              title="Eliminar parámetro"
              :disabled="parameters.length === 1"
              @click="removeParameter(index)"
            />
          </div>
        </div>

        <!-- Botón para añadir más parámetros -->
        <div class="mt-3">
          <VBtn
            color="primary"
            variant="outlined"
            prepend-icon="ri-add-line"
            size="small"
            @click="addParameter"
          >
            Añadir parámetro
          </VBtn>
        </div>
      </div>

      <VDivider class="mb-6" />

      <!-- Sección "Si se cumple" -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-4">
          <VIcon
            icon="ri-check-line"
            color="success"
            class="me-2"
          />
          Si se cumple alguno de los parámetros:
        </h4>
        
        <div class="config-section pa-4">
          <!-- Select Status -->
          <div class="mb-4">
            <VSelect
              v-model="ifMatch.statusId"
              label="Selec. Status"
              placeholder="Seleccionar status"
              variant="outlined"
              density="compact"
              :items="statusOptions"
              item-title="displayName"
              item-value="id"
              prepend-inner-icon="ri-flag-line"
              :loading="loadingStatus"
            >
              <template #no-data>
                <div class="pa-3 d-flex align-center justify-space-between">
                  <span class="text-body-2">No hay estados disponibles</span>
                  <VBtn
                    color="primary"
                    variant="flat"
                    size="small"
                    prepend-icon="ri-add-line"
                    @click="openAddStatusModal"
                  >
                    Crear estado
                  </VBtn>
                </div>
              </template>
            </VSelect>
          </div>

          <!-- Select Tipo de Mensaje -->
          <div class="mb-4">
            <VBtn
              v-if="!ifMatch.messageType"
              color="primary"
              variant="outlined"
              block
              @click="openAddTypeMessageModal('ifMatch')"
            >
              <VIcon
                icon="ri-message-2-line"
                start
              />
              Selec. tipo de msg
            </VBtn>
            <div
              v-if="ifMatch.messageType"
              class="mt-2"
            >
              <VChip
                color="success"
                size="small"
                closable
                @click:close="clearMessageType('ifMatch')"
              >
                {{ ifMatch.messageType.name }}
              </VChip>
            </div>
          </div>

          <!-- Checkbox añadir acción -->
          <div class="mb-3">
            <VCheckbox
              v-model="ifMatch.addAction"
              label="Añadir una acción a este status"
              color="primary"
              density="compact"
            />
          </div>

          <!-- Select de acciones (solo visible si el checkbox está marcado) -->
          <div
            v-if="ifMatch.addAction"
            class="ml-6 mb-3"
          >
            <VSelect
              v-model="ifMatch.actionId"
              placeholder="Seleccionar..."
              variant="outlined"
              density="compact"
              :items="availableActions"
              item-title="name"
              item-value="id"
              prepend-inner-icon="ri-play-circle-line"
            />
          </div>

          <!-- Checkbox mensaje encadenado -->
          <div>
            <VCheckbox
              v-model="ifMatch.addChainMessage"
              label="Añadir mensaje encadenado"
              color="primary"
              density="compact"
            />
          </div>
          
          <!-- Vista previa del mensaje si existe -->
          <div
            v-if="ifMatch.messageType && ifMatch.messageContent"
            class="mt-4"
          >
            <VDivider class="mb-3" />
            <h5 class="text-subtitle-2 mb-2">
              <VIcon
                icon="ri-eye-line"
                size="16"
                color="primary"
                class="me-1"
              />
              Vista previa del mensaje:
            </h5>
            <VCard
              variant="tonal"
              color="primary"
              class="pa-3"
            >
              <div class="message-preview-content">
                <!-- Texto principal -->
                <div class="text-body-2 mb-2">
                  {{ ifMatch.messageContent.messageText }}
                </div>
                
                <!-- Pie de página -->
                <div
                  v-if="ifMatch.messageContent.footerText"
                  class="footer-preview-small"
                >
                  <p class="text-caption text-medium-emphasis font-style-italic mb-0">
                    {{ ifMatch.messageContent.footerText }}
                  </p>
                </div>

                <!-- Botones -->
                <div
                  v-if="ifMatch.messageContent.buttons && ifMatch.messageContent.buttons.length > 0"
                  class="buttons-preview-small"
                >
                  <VDivider class="mb-2 mt-2" />
                  <div class="d-flex flex-wrap gap-1">
                    <VChip
                      v-for="(button, index) in ifMatch.messageContent.buttons"
                      :key="index"
                      color="primary"
                      variant="outlined"
                      size="x-small"
                    >
                      {{ button.text }}
                    </VChip>
                  </div>
                </div>
              </div>
            </VCard>
          </div>
        </div>
      </div>

      <VDivider class="mb-6" />

      <!-- Sección "En caso de ingresar parámetro diferente" -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-4">
          <VIcon
            icon="ri-close-circle-line"
            color="error"
            class="me-2"
          />
          En caso de ingresar un parámetro diferente:
        </h4>
        
        <div class="config-section pa-4">
          <!-- Select Tipo de Mensaje para else -->
          <div class="mb-4">
            <VBtn
              v-if="!ifNotMatch.messageType"
              color="primary"
              variant="outlined"
              block
              @click="openAddTypeMessageModal('ifNotMatch')"
            >
              <VIcon
                icon="ri-message-2-line"
                start
              />
              Selec. tipo de msg
            </VBtn>
            <div
              v-if="ifNotMatch.messageType"
              class="mt-2"
            >
              <VChip
                color="success"
                size="small"
                closable
                @click:close="clearMessageType('ifNotMatch')"
              >
                {{ ifNotMatch.messageType.name }}
              </VChip>
            </div>
          </div>

          <!-- Checkbox añadir acción para else -->
          <div class="mb-3">
            <VCheckbox
              v-model="ifNotMatch.addAction"
              label="Añadir una acción a este status"
              color="primary"
              density="compact"
            />
          </div>

          <!-- Select de acciones para else -->
          <div
            v-if="ifNotMatch.addAction"
            class="ml-6"
          >
            <VSelect
              v-model="ifNotMatch.actionId"
              placeholder="Seleccionar..."
              variant="outlined"
              density="compact"
              :items="availableActions"
              item-title="name"
              item-value="id"
              prepend-inner-icon="ri-play-circle-line"
            />
          </div>
          
          <!-- Vista previa del mensaje si existe -->
          <div
            v-if="ifNotMatch.messageType && ifNotMatch.messageContent"
            class="mt-4"
          >
            <VDivider class="mb-3" />
            <h5 class="text-subtitle-2 mb-2">
              <VIcon
                icon="ri-eye-line"
                size="16"
                color="primary"
                class="me-1"
              />
              Vista previa del mensaje:
            </h5>
            <VCard
              variant="tonal"
              color="error"
              class="pa-3"
            >
              <div class="message-preview-content">
                <!-- Texto principal -->
                <div class="text-body-2 mb-2">
                  {{ ifNotMatch.messageContent.messageText }}
                </div>
                
                <!-- Pie de página -->
                <div
                  v-if="ifNotMatch.messageContent.footerText"
                  class="footer-preview-small"
                >
                  <p class="text-caption text-medium-emphasis font-style-italic mb-0">
                    {{ ifNotMatch.messageContent.footerText }}
                  </p>
                </div>

                <!-- Botones -->
                <div
                  v-if="ifNotMatch.messageContent.buttons && ifNotMatch.messageContent.buttons.length > 0"
                  class="buttons-preview-small"
                >
                  <VDivider class="mb-2 mt-2" />
                  <div class="d-flex flex-wrap gap-1">
                    <VChip
                      v-for="(button, index) in ifNotMatch.messageContent.buttons"
                      :key="index"
                      color="error"
                      variant="outlined"
                      size="x-small"
                    >
                      {{ button.text }}
                    </VChip>
                  </div>
                </div>
              </div>
            </VCard>
          </div>
        </div>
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
        :disabled="!isFormValid"
        :loading="saving"
        @click="handleSaveClick"
      >
        Guardar respuesta
      </VBtn>


      <!-- Alert de error -->
      <div
        v-if="showErrorAlert"
        class="mb-4"
      >
        <VAlert
          type="error"
          variant="tonal"
          density="compact"
          closable
          @click:close="showErrorAlert = false"
        >
          <template #prepend>
            <VIcon icon="ri-error-warning-line" />
          </template>
          {{ errorMessage }}
        </VAlert>
      </div>
    </VCardActions>
  </VCard>

  <!-- Modal para tipos de mensaje -->
  <VDialog
    v-model="isAddTypeMessageModalVisible"
    max-width="800"
    persistent
  >
    <AddTypeMessageComponent
      @type-created="onTypeMessageCreated"
      @close="closeAddTypeMessageModal"
    />
  </VDialog>

  <!-- Modal para añadir status -->
  <VDialog
    v-model="isAddStatusModalVisible"
    max-width="600"
    persistent
  >
    <AddStatusComponent
      @status-created="onStatusCreated"
      @close="closeAddStatusModal"
    />
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AddTypeMessageComponent from './addTypeMessageComponent.vue'
import AddStatusComponent from './addStatusComponent.vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['response-created', 'close'])

// Variables reactivas principales
const parameters = ref([{ text: '' }])

const ifMatch = ref({
  statusId: null,
  messageType: null,
  messageContent: null, // Añadir para almacenar el contenido del mensaje
  addAction: false,
  actionId: null,
  addChainMessage: false,
})

const ifNotMatch = ref({
  messageType: null,
  messageContent: null, // Añadir para almacenar el contenido del mensaje
  addAction: false,
  actionId: null,
})

// Variables para modales
const isAddTypeMessageModalVisible = ref(false)
const isAddStatusModalVisible = ref(false)
const currentMessageTarget = ref(null) // 'ifMatch' o 'ifNotMatch'

// Variables de estado
const saving = ref(false)
const loadingStatus = ref(false)
const showErrorAlert = ref(false)
const errorMessage = ref('')

// Opciones
const statusOptions = ref([])

const availableActions = ref([
  { id: 2, name: 'Enviar a Agente' },
  { id: 3, name: 'Cerrar Conversación' },

  // Nota: No incluimos "Iniciar Conversación" porque ya existe
])

function handleSaveClick() {
  // Llamar directamente a saveResponse() que ya tiene el debug integrado
  saveResponse()
}

// 2. VALIDACIÓN CORREGIDA (reemplazar el computed isFormValid existente)
const isFormValid = computed(() => {
  try {
    // Debe haber al menos un parámetro válido
    const hasValidParameters = parameters.value.some(p => p.text && p.text.trim() !== '')
    
    // Debe tener configuración para "si cumple"
    const hasIfMatchConfig = ifMatch.value.statusId && ifMatch.value.messageType
    
    // Debe tener configuración para "si no cumple"
    const hasIfNotMatchConfig = ifNotMatch.value.messageType
    
    return hasValidParameters && hasIfMatchConfig && hasIfNotMatchConfig
    
  } catch (error) {
    console.error('Error en validación:', error)
    
    return false
  }
})


// Función para mostrar información del estado actual
function getFormValidationStatus() {
  const matchResponses = getMatchResponsesFromLocalStorage()
  const notMatchResponse = getNotMatchResponseFromLocalStorage()
  
  return {
    parameters: parameters.value.filter(p => p.text && p.text.trim() !== '').length,
    matchResponses: matchResponses.length,
    hasNotMatchResponse: !!(notMatchResponse && notMatchResponse.messageText),
    statusSelected: !!ifMatch.value.statusId,
    ifMatchTypeSelected: !!ifMatch.value.messageType,
    ifNotMatchTypeSelected: !!ifNotMatch.value.messageType,
  }
}

// 1. COMPUTED para verificar si la sección "ifMatch" está completa
const isIfMatchSectionComplete = computed(() => {
  return ifMatch.value.statusId && ifMatch.value.messageType
})

// Computed para saber si hay configuración válida para mostrar preview
const hasValidConfiguration = computed(() => {
  const hasParams = parameters.value.some(p => p.text && p.text.trim() !== '')
  const hasIfMatch = ifMatch.value.statusId || ifMatch.value.messageType
  const hasIfNotMatch = ifNotMatch.value.statusId || ifNotMatch.value.messageType
  
  return hasParams && (hasIfMatch || hasIfNotMatch)
})

// Computed para obtener parámetros válidos
const validParameters = computed(() => {
  return parameters.value
    .filter(p => p.text && p.text.trim() !== '')
    .map(p => p.text.trim())
})

// Métodos para parámetros
function addParameter() {
  parameters.value.push({ text: '' })
}

function removeParameter(index) {
  if (parameters.value.length > 1) {
    parameters.value.splice(index, 1)
  }
}

// Métodos para modales
function openAddTypeMessageModal(target) {
  currentMessageTarget.value = target
  
  // Establecer isMatch INMEDIATAMENTE cuando se hace clic en el botón
  if (target === 'ifMatch') {
    localStorage.setItem('isMatch', 'true')
  } else if (target === 'ifNotMatch') {
    localStorage.setItem('isMatch', 'false')
  }
  
  isAddTypeMessageModalVisible.value = true
}

function closeAddTypeMessageModal() {
  isAddTypeMessageModalVisible.value = false
  currentMessageTarget.value = null
}

// 2. MODIFICAR la función onTypeMessageCreated para manejar localStorage
function onTypeMessageCreated(newType) {
  console.log(`🎨 Tipo de mensaje creado: ${newType.name} para target: ${currentMessageTarget.value}`)
  
  // Asignar el tipo de mensaje según el target
  if (currentMessageTarget.value === 'ifMatch') {
    ifMatch.value.messageType = newType
    console.log('✅ Tipo de mensaje asignado a ifMatch')
    
    // Cargar contenido específico para ifMatch (respuestas principales)
    loadMessageContent('ifMatch', newType)
    
  } else if (currentMessageTarget.value === 'ifNotMatch') {
    ifNotMatch.value.messageType = newType
    console.log('✅ Tipo de mensaje asignado a ifNotMatch')
    
    // Cargar contenido específico para ifNotMatch (respuestas de excepción)
    loadMessageContent('ifNotMatch', newType)
  }
  
  closeAddTypeMessageModal()
}

function clearMessageContentByType(target) {
  console.log(`🧹 Limpiando contenido de ${target}`)
  
  if (target === 'ifMatch') {
    ifMatch.value.messageContent = null
    console.log('ifMatch.messageContent limpiado')
  } else if (target === 'ifNotMatch') {
    ifNotMatch.value.messageContent = null
    console.log('ifNotMatch.messageContent limpiado')
  }
}



function saveToLocalStorage(messageData, responseType = null) {
  try {
    // Obtener el valor de isMatch desde localStorage
    const isMatchValue = localStorage.getItem('isMatch')
    
    // Determinar el responseType basado en isMatch si no se proporciona
    let finalResponseType = responseType
    if (!finalResponseType) {
      if (isMatchValue === 'true') {
        finalResponseType = 'match'
      } else if (isMatchValue === 'false') {
        finalResponseType = 'not_match'
      } else {
        // Si no hay isMatch, asumir que es match por defecto
        finalResponseType = 'match'
      }
    }
    
    // Preparar datos completos para localStorage
    const dataToSave = {
      messageText: messageData.messageText,
      footerText: messageData.footerText,
      buttons: messageData.buttons,
      timestamp: new Date().toISOString(),
      type: 'text-message',
      responseType: finalResponseType,
      isException: finalResponseType === 'not_match',
    }
    
    // Lógica para las claves según el tipo
    let storageKey
    
    if (finalResponseType === 'not_match') {
      // Para excepciones, usar siempre "Respuesta-wp-exception"
      storageKey = 'Respuesta-wp-exception'
    } else {
      // Para respuestas principales, usar el sistema de conteo actual
      storageKey = 'Respuesta-wp'
      let counter = 1
      
      // Verificar si existe "Respuesta-wp"
      if (localStorage.getItem(storageKey)) {
        // Si existe, buscar el siguiente número disponible
        while (localStorage.getItem(`${storageKey}${counter}`)) {
          counter++
        }
        storageKey = `${storageKey}${counter}`
      }
    }
    
    // Guardar en localStorage con la clave correspondiente
    localStorage.setItem(storageKey, JSON.stringify(dataToSave))
    
    return storageKey
    
  } catch (error) {
    console.error('Error al guardar en localStorage:', error)
    
    return null
  }
}

// Nueva función para cargar el contenido del mensaje desde localStorage
function loadMessageContent(target, messageType) {
  try {
    console.log(`🔍 Cargando contenido para target: ${target}, messageType: ${messageType.name}`)
    
    // Determinar qué tipo de respuesta buscar según el target
    let expectedResponseType
    let storageKeys
    
    if (target === 'ifMatch') {
      // Para ifMatch, buscar respuestas principales (match)
      expectedResponseType = 'match'
      storageKeys = ['Respuesta-wp']
      
      // Añadir claves numeradas para respuestas principales
      for (let i = 1; i <= 20; i++) {
        storageKeys.push(`Respuesta-wp${i}`)
      }
      
    } else if (target === 'ifNotMatch') {
      // Para ifNotMatch, buscar respuestas de excepción (not_match)
      expectedResponseType = 'not_match'
      storageKeys = ['Respuesta-wp-exception']
      
      // También buscar en claves numeradas que puedan tener excepciones
      for (let i = 1; i <= 20; i++) {
        storageKeys.push(`Respuesta-wp${i}`)
      }
    }
    
    console.log(`🎯 Buscando responseType: ${expectedResponseType} en claves:`, storageKeys)
    
    // Buscar el contenido más reciente del tipo específico
    let latestContent = null
    let latestTimestamp = null
    let foundKey = null
    
    for (const key of storageKeys) {
      const stored = localStorage.getItem(key)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)

          console.log(`📄 Verificando ${key}:`, {
            type: parsed.type,
            responseType: parsed.responseType,
            isException: parsed.isException,
            messageText: parsed.messageText?.substring(0, 30) + '...',
          })
          
          // Verificar si coincide con el tipo de respuesta que estamos buscando
          let isMatch = false
          
          if (target === 'ifMatch') {
            // Para ifMatch: buscar respuestas que NO sean excepciones
            isMatch = parsed.type === 'text-message' && 
                     messageType.name === 'Texto' &&
                     (!parsed.responseType || parsed.responseType === 'match') &&
                     (!parsed.isException || parsed.isException === false)
          } else if (target === 'ifNotMatch') {
            // Para ifNotMatch: buscar respuestas que SÍ sean excepciones
            isMatch = parsed.type === 'text-message' && 
                     messageType.name === 'Texto' &&
                     (parsed.responseType === 'not_match' || parsed.isException === true)
          }
          
          if (isMatch) {
            if (!latestTimestamp || new Date(parsed.timestamp) > new Date(latestTimestamp)) {
              latestContent = parsed
              latestTimestamp = parsed.timestamp
              foundKey = key
              console.log(`✅ Nuevo candidato encontrado en ${key}:`, parsed.messageText?.substring(0, 30) + '...')
            }
          } else {
            console.log(`❌ No coincide para ${target}:`, {
              expectedType: expectedResponseType,
              actualType: parsed.responseType,
              isException: parsed.isException,
            })
          }
        } catch (e) {
          console.error('Error parsing localStorage item:', key, e)
        }
      }
    }
    
    // Asignar el contenido encontrado
    if (latestContent) {
      console.log(`🎉 Contenido cargado para ${target} desde ${foundKey}:`, {
        messageText: latestContent.messageText?.substring(0, 50) + '...',
        responseType: latestContent.responseType,
        isException: latestContent.isException,
      })
      
      if (target === 'ifMatch') {
        ifMatch.value.messageContent = latestContent
      } else if (target === 'ifNotMatch') {
        ifNotMatch.value.messageContent = latestContent
      }
    } else {
      console.log(`⚠️ No se encontró contenido válido para ${target} con responseType: ${expectedResponseType}`)
      
      // Limpiar el contenido si no se encuentra nada válido
      if (target === 'ifMatch') {
        ifMatch.value.messageContent = null
      } else if (target === 'ifNotMatch') {
        ifNotMatch.value.messageContent = null
      }
    }
    
  } catch (error) {
    console.error('Error en loadMessageContent:', error)
  }
}

// Métodos para status
function openAddStatusModal() {
  isAddStatusModalVisible.value = true
}

function closeAddStatusModal() {
  isAddStatusModalVisible.value = false
}

function onStatusCreated(newStatus) {
  // Crear el objeto con la estructura correcta
  const statusWithDisplay = {
    id: newStatus.id,
    name: newStatus.name,
    description: newStatus.description,
    displayName: `${newStatus.id} - ${newStatus.name}`,
    created_at: newStatus.created_at,
    updated_at: newStatus.updated_at,
  }
  
  // Agregar el nuevo status a la lista
  statusOptions.value.push(statusWithDisplay)
  
  // Seleccionar automáticamente en el campo activo
  // (podrías mejorar esto para detectar cuál campo estaba activo)
  ifMatch.value.statusId = newStatus.id
  
  closeAddStatusModal()
}

// Función para guardar la respuesta
async function saveResponse() {
  
  const matchResponses = getMatchResponsesFromLocalStorage()
  const notMatchResponse = getNotMatchResponseFromLocalStorage()
  
  matchResponses.forEach((resp, index) => {
    console.log(`  ${index + 1}. ${resp.key}:`, resp.data.messageText.substring(0, 50) + '...')
  })
  
  if (notMatchResponse.messageText) {
  }
  
  // Verificar validación con valores reales
  const hasValidParameters = parameters.value.some(p => p.text && p.text.trim() !== '')
  const hasIfMatchConfig = ifMatch.value.statusId && ifMatch.value.messageType
  const hasIfNotMatchConfig = ifNotMatch.value.messageType
  const isValid = hasValidParameters && hasIfMatchConfig && hasIfNotMatchConfig
  
  if (!isValid) {
    showErrorAlert.value = true
    
    // Mensaje de error más específico
    if (!hasValidParameters) {
      errorMessage.value = 'Debe ingresar al menos un parámetro'
    } else if (!hasIfMatchConfig) {
      errorMessage.value = 'Debe seleccionar un status y tipo de mensaje para "Si se cumple"'
    } else if (!hasIfNotMatchConfig) {
      errorMessage.value = 'Debe seleccionar un tipo de mensaje para "Si NO se cumple"'
    }
    
    return
  }
  
  saving.value = true
  showErrorAlert.value = false
  
  try {
    // Obtener el Flow_id desde localStorage
    const flowId = localStorage.getItem('Flow_id')
    if (!flowId) {
      throw new Error('No se encontró Flow_id en localStorage')
    }

    // Filtrar parámetros válidos
    const validParameters = parameters.value
      .filter(p => p.text && p.text.trim() !== '')
      .map(p => p.text.trim())

    // Verificar que hay al menos una respuesta principal
    if (matchResponses.length === 0) {
      throw new Error('No se encontraron respuestas principales en localStorage. Por favor, configure al menos una respuesta.')
    }

    // Preparar datos para la API
    const responseData = {
      flow_id: parseInt(flowId),
      status_id: ifMatch.value.statusId,
      parameters: validParameters,
      if_match_responses: matchResponses.map(response => ({
        ...response.data,
        action_id: ifMatch.value.addAction ? ifMatch.value.actionId : null,
        add_chain_message: ifMatch.value.addChainMessage,
      })),
    }

    // Solo añadir if_not_match_response si realmente hay una
    if (notMatchResponse && notMatchResponse.messageText) {
      responseData.if_not_match_response = {
        ...notMatchResponse,
        action_id: ifNotMatch.value.addAction ? ifNotMatch.value.actionId : null,
      }
    } else {
    }
        
    // Realizar petición POST
    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flowSteps/response', {
      method: 'POST',
      body: responseData,
    })
 
    
    // La API puede devolver diferentes tipos de respuesta
    // Verificar si es exitosa de diferentes maneras
    if (response === '' || response === null || response === undefined) {
      // Si la respuesta está vacía pero no hay error, podría ser exitosa
      console.log('Respuesta vacía - asumiendo éxito')
      
      // Limpiar localStorage
      clearAllResponsesFromLocalStorage()
      
      // Emitir evento de éxito
      emit('response-created', {
        success: true,
        data: response,
        message: 'Respuesta guardada exitosamente',
        responseData: responseData,
      })
      
      // Cerrar dialog
      closeDialog()
      
    } else if (response && (response.success === true || response.status === 201 || response.status === 200)) {
      // Si tiene propiedades que indican éxito
      console.log('Respuesta exitosa detectada')
      
      clearAllResponsesFromLocalStorage()
      
      emit('response-created', {
        success: true,
        data: response,
        message: 'Respuesta guardada exitosamente',
        responseData: responseData,
      })
      
      closeDialog()
      
    } else {
      // Si llegamos aquí, revisar qué está devolviendo la API
      console.error('Respuesta inesperada de la API:', response)
      throw new Error(`Respuesta inesperada de la API: ${JSON.stringify(response)}`)
    }
    
  } catch (error) {
    console.error('Error completo al guardar respuesta:', error)
    console.error('Stack trace:', error.stack)
    
    // Mostrar error en la UI
    showErrorAlert.value = true
    errorMessage.value = error.message || 'Error al guardar la respuesta. Por favor, intenta nuevamente.'
    
  } finally {
    saving.value = false
  }
}


function createDefaultNotMatchResponse() {
  const defaultResponse = {
    messageText: "Lo siento, no entendí tu mensaje. Por favor, intenta con una de las opciones disponibles.",
    footerText: null,
    buttons: [],
    timestamp: new Date().toISOString(),
    type: 'text-message',
    responseType: 'not_match',
    isException: true,
  }
  
  localStorage.setItem('Respuesta-wp-exception', JSON.stringify(defaultResponse))
  console.log('Respuesta de excepción por defecto creada')
  
  return defaultResponse
}

// Función para cerrar dialog
function closeDialog() {
  resetForm()
  emit('close')
}

// 4. FUNCIÓN para limpiar isMatch cuando se resetea el formulario
function resetForm() {
  parameters.value = [{ text: '' }]
  ifMatch.value = {
    statusId: null,
    messageType: null,
    messageContent: null,
    addAction: false,
    actionId: null,
    addChainMessage: false,
  }
  ifNotMatch.value = {
    messageType: null,
    messageContent: null,
    addAction: false,
    actionId: null,
  }
  
  // Limpiar también el isMatch del localStorage
  localStorage.removeItem('isMatch')
  console.log('Formulario reseteado y isMatch eliminado del localStorage')
}

// Función para limpiar el tipo de mensaje
function clearMessageType(target) {
  console.log(`🧹 Limpiando tipo de mensaje: ${target}`)
  
  if (target === 'ifMatch') {
    ifMatch.value.messageType = null
    ifMatch.value.messageContent = null
    
    // Si se limpia ifMatch, limpiar isMatch (ya que fue el que lo estableció)
    localStorage.removeItem('isMatch')
    console.log('✅ Tipo de mensaje ifMatch limpiado - isMatch eliminado del localStorage')
    
  } else if (target === 'ifNotMatch') {
    ifNotMatch.value.messageType = null
    ifNotMatch.value.messageContent = null
    
    // Si se limpia ifNotMatch, restaurar isMatch a true si ifMatch está configurado
    if (ifMatch.value.messageType) {
      localStorage.setItem('isMatch', 'true')
      console.log('✅ Tipo de mensaje ifNotMatch limpiado - isMatch restaurado a true')
    } else {
      localStorage.removeItem('isMatch')
      console.log('✅ Tipo de mensaje ifNotMatch limpiado - isMatch eliminado del localStorage')
    }
  }
}

// Funciones auxiliares para la vista previa
function getStatusDisplay(statusId) {
  if (!statusId) return 'No seleccionado'
  const status = statusOptions.value.find(s => s.id === statusId)
  
  return status ? status.displayName : `Status ${statusId}`
}

function getActionDisplay(actionId) {
  if (!actionId) return 'No seleccionada'
  const action = availableActions.value.find(a => a.id === actionId)
  
  return action ? action.name : `Acción ${actionId}`
}

// Función principal actualizada para guardar respuesta en API
async function saveResponseToAPI() {
  console.log('=== INICIANDO GUARDADO ===')
  
  // Debug antes de validar
  debugFormValidation()
  
  if (!isFormValid.value) {
    console.error('Formulario no válido, abortando guardado')
    
    return
  }
  
  saving.value = true
  showErrorAlert.value = false
  
  try {
    // Obtener el Flow_id desde localStorage
    const flowId = localStorage.getItem('Flow_id')
    if (!flowId) {
      throw new Error('No se encontró Flow_id en localStorage')
    }
    console.log('Flow ID:', flowId)

    // Filtrar parámetros válidos
    const validParameters = parameters.value
      .filter(p => p.text && p.text.trim() !== '')
      .map(p => p.text.trim())

    console.log('Parámetros válidos:', validParameters)

    // Obtener respuestas principales y de excepción por separado
    const matchResponses = getMatchResponsesFromLocalStorage()
    const notMatchResponse = getNotMatchResponseFromLocalStorage()
    
    console.log('Match responses:', matchResponses.length)
    console.log('Not match response:', notMatchResponse)

    // Preparar datos para la API
    const responseData = {
      // ID del flujo desde localStorage
      flow_id: parseInt(flowId),
      
      // ID del status seleccionado (fuera del array de respuesta)
      status_id: ifMatch.value.statusId,
      
      // Parámetros que activan la respuesta
      parameters: validParameters,
      
      // Respuestas si se cumple el parámetro (puede ser múltiples)
      if_match_responses: matchResponses.map(response => ({
        ...response.data,
        action_id: ifMatch.value.addAction ? ifMatch.value.actionId : null,
        add_chain_message: ifMatch.value.addChainMessage,
      })),
      
      // Respuesta si no se cumple el parámetro (siempre una)
      if_not_match_response: {
        ...notMatchResponse,
        action_id: ifNotMatch.value.addAction ? ifNotMatch.value.actionId : null,
      },
    }
    
    console.log('Datos finales para enviar:', responseData)
    
    // Realizar petición POST
    const response = await $api('/caaaa000-ac0b-401a-8543-8acda4adc6b9/flowSteps/response', {
      method: 'POST',
      body: responseData,
      onResponseError({ response }) {
        console.error('Error en la petición:', response)
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      },
    })
    
    console.log('Respuesta de la API:', response)
    
    // Verificar respuesta exitosa
    if (response && (response.status === 201 || response.status === 200 || !response.status)) {
      // Éxito: limpiar localStorage de respuestas
      clearAllResponsesFromLocalStorage()
      
      // Emitir evento de guardado exitoso
      emit('response-created', {
        success: true,
        data: response,
        message: 'Respuesta guardada exitosamente',
        responseData: responseData,
        matchCount: matchResponses.length,
        hasException: !!notMatchResponse,
      })
      
      // Cerrar dialog
      closeDialog()
      
    } else {
      throw new Error('Error inesperado: La respuesta no se pudo guardar correctamente')
    }
    
  } catch (error) {
    console.error('Error al guardar respuesta:', error)
    
    // Mostrar error en la UI
    showErrorAlert.value = true
    errorMessage.value = error.message || 'Error al guardar la respuesta. Por favor, intenta nuevamente.'
    
  } finally {
    saving.value = false
  }
}

// Función para limpiar todas las respuestas del localStorage
function clearAllResponsesFromLocalStorage() {
  try {
    const possibleKeys = ['Respuesta-wp', 'Respuesta-wp-exception']
    
    // Añadir claves numeradas
    for (let i = 1; i <= 20; i++) {
      possibleKeys.push(`Respuesta-wp${i}`)
    }
    
    // Eliminar todas las claves relacionadas con respuestas
    for (const key of possibleKeys) {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key)
        console.log(`localStorage "${key}" eliminado exitosamente`)
      }
    }
    
  } catch (error) {
    console.error('Error al limpiar localStorage:', error)
  }
}

// 3. FUNCIONES CORREGIDAS DE LOCALSTORAGE
function getMatchResponsesFromLocalStorage() {
  try {
    const matchResponses = []
    const possibleKeys = ['Respuesta-wp']
    
    // Añadir claves numeradas
    for (let i = 1; i <= 20; i++) {
      possibleKeys.push(`Respuesta-wp${i}`)
    }
    
    // Buscar todas las respuestas que NO sean excepciones
    for (const key of possibleKeys) {
      const stored = localStorage.getItem(key)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          
          // Si no tiene responseType o es 'match', es una respuesta principal
          if (!parsed.responseType || parsed.responseType === 'match' || !parsed.isException) {
            matchResponses.push({
              key: key,
              data: parsed,
              timestamp: parsed.timestamp || new Date().toISOString(),
            })
          }
        } catch (e) {
          console.error('Error parsing localStorage item:', key, e)
        }
      }
    }
    
    // Ordenar por timestamp (más reciente primero)
    matchResponses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    
    return matchResponses
    
  } catch (error) {
    console.error('Error al obtener respuestas principales desde localStorage:', error)
    
    return []
  }
}

// Función para obtener la respuesta de excepción desde localStorage
function getNotMatchResponseFromLocalStorage() {
  try {
    // Primero buscar en la clave específica para excepciones
    let exceptionResponse = localStorage.getItem('Respuesta-wp-exception')
    
    if (exceptionResponse) {
      return JSON.parse(exceptionResponse)
    }
    
    // Si no existe, buscar en las claves normales por la más reciente marcada como excepción
    const possibleKeys = ['Respuesta-wp']
    for (let i = 1; i <= 20; i++) {
      possibleKeys.push(`Respuesta-wp${i}`)
    }
    
    let latestException = null
    let latestTimestamp = null
    
    for (const key of possibleKeys) {
      const stored = localStorage.getItem(key)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          
          // Si está marcado como excepción o es 'not_match'
          if (parsed.responseType === 'not_match' || parsed.isException === true) {
            if (!latestTimestamp || new Date(parsed.timestamp) > new Date(latestTimestamp)) {
              latestException = parsed
              latestTimestamp = parsed.timestamp
            }
          }
        } catch (e) {
          console.error('Error parsing localStorage item:', key, e)
        }
      }
    }
    
    return latestException || {}
    
  } catch (error) {
    console.error('Error al obtener respuesta de excepción desde localStorage:', error)
    
    return {}
  }
}

// Función auxiliar para obtener respuesta desde localStorage
function getResponseFromLocalStorage(target) {
  try {
    // Buscar en las posibles claves de localStorage
    const possibleKeys = ['Respuesta-wp']
    
    // Añadir claves numeradas
    for (let i = 1; i <= 20; i++) {
      possibleKeys.push(`Respuesta-wp${i}`)
    }
    
    // Buscar el contenido más reciente para este target
    let latestContent = null
    let latestTimestamp = null
    
    for (const key of possibleKeys) {
      const stored = localStorage.getItem(key)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          
          // Verificar si es más reciente
          if (!latestTimestamp || new Date(parsed.timestamp) > new Date(latestTimestamp)) {
            latestContent = parsed
            latestTimestamp = parsed.timestamp
          }
        } catch (e) {
          console.error('Error parsing localStorage item:', key, e)
        }
      }
    }
    
    return latestContent || {}
    
  } catch (error) {
    console.error(`Error al obtener respuesta ${target} desde localStorage:`, error)
    
    return {}
  }
}

// Función auxiliar para limpiar respuestas del localStorage
function clearResponsesFromLocalStorage() {
  try {
    const possibleKeys = ['Respuesta-wp']
    
    // Añadir claves numeradas
    for (let i = 1; i <= 20; i++) {
      possibleKeys.push(`Respuesta-wp${i}`)
    }
    
    // Eliminar todas las claves relacionadas con respuestas
    for (const key of possibleKeys) {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key)
        console.log(`localStorage "${key}" eliminado exitosamente`)
      }
    }
    
  } catch (error) {
    console.error('Error al limpiar localStorage:', error)
  }
}

// Función para cargar status
async function fetchStatusOptions() {
  loadingStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/freeStates', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener status:', response)
        statusOptions.value = []
      },
    })
    
    console.log('Status obtenidos:', response)
    
    // Mapear la respuesta
    statusOptions.value = Array.isArray(response) 
      ? response.map(status => ({ 
        id: status.id, 
        name: status.name,
        displayName: `${status.id} - ${status.name}`,
      }))
      : (response.data || []).map(status => ({ 
        id: status.id, 
        name: status.name,
        displayName: `${status.id} - ${status.name}`,
      }))
    
  } catch (error) {
    console.error('Error al cargar status:', error)
    statusOptions.value = []
  } finally {
    loadingStatus.value = false
  }
}

// Cargar datos al montar
onMounted(() => {
  fetchStatusOptions()
})
</script>

<style scoped>
.config-section {
  background-color: rgba(var(--v-theme-surface-variant), 0.05);
  border: 1px solid rgba(var(--v-border-color), 0.12);
  border-radius: 8px;
}

/* Estilo para diferenciar las secciones */
.config-section:hover {
  border-color: rgba(var(--v-theme-primary), 0.3);
  transition: border-color 0.3s ease;
}

/* Indicadores visuales para las secciones */
.text-subtitle-1 {
  display: flex;
  align-items: center;
}

/* Mejorar apariencia de los chips */
.v-chip {
  font-weight: 500;
}

/* Estilos para la vista previa */
.preview-container {
  background-color: rgba(var(--v-theme-surface-variant), 0.05);
  border-radius: 8px;
  padding: 16px;
}

.preview-section {
  margin-bottom: 8px;
}

.preview-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.preview-label {
  font-size: 0.875rem;
  color: rgb(var(--v-theme-on-surface-variant));
  min-width: 120px;
}

.preview-section h5 {
  color: rgb(var(--v-theme-on-surface));
  font-weight: 500;
}

/* Estilos para la vista previa del mensaje */
.message-preview-content {
  font-size: 0.875rem;
}

.footer-preview-small {
  border-top: 1px solid rgba(var(--v-border-color), 0.12);
  padding-top: 8px;
  margin-top: 8px;
}

.buttons-preview-small {
  margin-top: 8px;
}

.font-style-italic {
  font-style: italic;
}

.disabled-section {
  opacity: 0.5;
  pointer-events: none;
  filter: grayscale(0.3);
}

.text-disabled {
  opacity: 0.6;
  color: rgb(var(--v-theme-on-surface-variant)) !important;
}

/* Transición suave para habilitar/deshabilitar */
.config-section {
  transition: opacity 0.3s ease, filter 0.3s ease;
}
</style>
