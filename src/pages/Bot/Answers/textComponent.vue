<template>
  <VCard>
    <VCardTitle class="d-flex align-center pa-6 pb-4">
      <VIcon
        icon="ri-message-2-line"
        class="me-3"
        color="primary"
      />
      <span>Construir Mensaje de Texto</span>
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
      <!-- Sección principal - Mensaje de texto -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-text"
            color="primary"
            class="me-2"
          />
          Contenido del mensaje
        </h4>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Escribe el texto principal que se enviará a los usuarios
        </p>
        
        <VTextarea
          v-model="messageText"
          label="Mensaje de texto"
          placeholder="Escribe aquí el contenido de tu mensaje..."
          variant="outlined"
          density="compact"
          rows="4"
          :counter="950"
          :rules="[v => !v || v.length <= 950 || 'El mensaje no puede superar los 950 caracteres']"
          class="mb-2"
        />
        <div class="text-caption text-medium-emphasis">
          {{ messageText ? messageText.length : 0 }}/950 caracteres
        </div>
      </div>

      <VDivider class="mb-6" />

      <!-- Opciones adicionales -->
      <div class="mb-6">
        <h4 class="text-subtitle-1 mb-4">
          <VIcon
            icon="ri-settings-3-line"
            color="secondary"
            class="me-2"
          />
          Opciones adicionales
        </h4>

        <!-- Opción para guardar como guía -->
        <div class="mb-4">
          <VCheckbox
            v-model="saveAsGuide"
            label="Almacenar este texto como una guía reutilizable"
            color="primary"
            density="compact"
            class="mb-2"
            @update:model-value="handleSaveAsGuideChange"
          />
          <p class="text-caption text-medium-emphasis ml-8">
            Si marcas esta opción, podrás reutilizar este mensaje en el futuro
          </p>
          
          <!-- Mensaje de error cuando no hay texto -->
          <div
            v-if="showGuideError"
            class="ml-8 mt-2"
          >
            <VAlert
              type="warning"
              variant="tonal"
              density="compact"
              closable
              @click:close="showGuideError = false"
            >
              <template #prepend>
                <VIcon icon="ri-alert-line" />
              </template>
              Debe ingresar un mensaje antes de poder guardarlo como guía
            </VAlert>
          </div>
        </div>

        <!-- Opción para pie de página -->
        <div class="mb-4">
          <VCheckbox
            v-model="addFooter"
            label="Añadir pie de página al mensaje"
            color="primary"
            density="compact"
            class="mb-3"
          />
          
          <!-- Input para pie de página (solo visible si está marcado) -->
          <div
            v-if="addFooter"
            class="ml-8"
          >
            <VTextField
              v-model="footerText"
              label="Pie de página"
              placeholder="Ej: ¡Gracias por contactarnos!"
              variant="outlined"
              density="compact"
              :counter="50"
              :rules="[v => !v || v.length <= 50 || 'El pie de página no puede superar los 50 caracteres']"
              class="mb-2"
            />
            <div class="text-caption text-medium-emphasis">
              {{ footerText ? footerText.length : 0 }}/50 caracteres
            </div>
          </div>
        </div>

        <!-- Opción para botones -->
        <div class="mb-4">
          <VCheckbox
            v-model="addButtons"
            label="Añadir botones interactivos al mensaje"
            color="primary"
            density="compact"
            class="mb-3"
          />
          
          <!-- Sección de botones (solo visible si está marcado) -->
          <div
            v-if="addButtons"
            class="ml-8"
          >
            <p class="text-body-2 text-medium-emphasis mb-3">
              Puedes añadir hasta 3 botones interactivos
            </p>
            
            <!-- Lista de botones existentes -->
            <div
              v-for="(button, index) in buttons"
              :key="index"
              class="mb-3"
            >
              <div class="d-flex align-center gap-3">
                <VTextField
                  v-model="button.text"
                  :label="`Botón ${index + 1}`"
                  placeholder="Nombre del botón"
                  variant="outlined"
                  density="compact"
                  class="flex-grow-1"
                  :rules="[v => !!v || 'El nombre del botón es requerido']"
                />
                <VBtn
                  icon="ri-delete-bin-line"
                  color="error"
                  variant="tonal"
                  size="small"
                  title="Eliminar botón"
                  @click="removeButton(index)"
                />
              </div>
            </div>

            <!-- Botón para añadir más botones -->
            <div
              v-if="buttons.length < 3"
              class="mt-3"
            >
              <VBtn
                color="primary"
                variant="outlined"
                prepend-icon="ri-add-line"
                size="small"
                :disabled="buttons.length >= 3"
                @click="addButton"
              >
                Añadir botón ({{ buttons.length }}/3)
              </VBtn>
            </div>

            <!-- Mensaje cuando se alcanzan 3 botones -->
            <div
              v-else
              class="mt-3"
            >
              <VAlert
                type="info"
                variant="tonal"
                density="compact"
                class="text-caption"
              >
                Has alcanzado el límite máximo de 3 botones
              </VAlert>
            </div>
          </div>
        </div>
      </div>

      <!-- Vista previa del mensaje -->
      <div
        v-if="messageText"
        class="mt-6"
      >
        <VDivider class="mb-4" />
        <h4 class="text-subtitle-1 mb-3">
          <VIcon
            icon="ri-eye-line"
            color="success"
            class="me-2"
          />
          Vista previa del mensaje
        </h4>
        
        <VCard
          variant="outlined"
          class="pa-4"
        >
          <div class="message-preview">
            <!-- Texto principal -->
            <div class="text-body-1 mb-3 message-content">
              {{ messageText }}
            </div>
            
            <!-- Pie de página -->
            <div
              v-if="addFooter && footerText"
              class="footer-preview"
            >
              <p class="text-caption text-medium-emphasis font-style-italic mb-0">
                {{ footerText }}
              </p>
            </div>

            <!-- Botones -->
            <div
              v-if="addButtons && buttons.length > 0"
              class="buttons-preview"
            >
              <VDivider class="mb-3" />
              <div class="d-flex flex-wrap gap-2">
                <VChip
                  v-for="(button, index) in buttons.filter(b => b.text.trim())"
                  :key="index"
                  color="primary"
                  variant="outlined"
                  size="small"
                >
                  <VIcon
                    icon="ri-cursor-line"
                    start
                    size="14"
                  />
                  {{ button.text }}
                </VChip>
              </div>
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
        :disabled="!isFormValid"
        @click="handleSubmit"
      >
        {{ saveAsGuide ? 'Continuar con guía' : 'Guardar mensaje' }}
      </VBtn>
    </VCardActions>
  </VCard>

  <!-- Modal para el componente de guía -->
  <VDialog
    v-model="isAddGuideComponentVisible"
    max-width="600"
    persistent
  >
    <AddGuideComponent
      :message-text="messageText"
      @guide-created="onGuideCreated"
      @close="closeAddGuideComponent"
    />
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import AddGuideComponent from './addGuideComponent.vue'

// Props
const props = defineProps({
  content: {
    type: [String, Object],
    default: null,
  },
  guideData: {
    type: Object,
    default: null,
  },
  mode: {
    type: String,
    default: 'create', // 'create' o 'edit'
  },
})

// Emits
const emit = defineEmits(['text-created', 'close'])

// Variables reactivas principales
const messageText = ref('')
const saveAsGuide = ref(false)
const addFooter = ref(false)
const footerText = ref('')
const addButtons = ref(false)
const buttons = ref([])

// Variables para el modal de guía
const isAddGuideComponentVisible = ref(false)

// Variable para mostrar error de guía
const showGuideError = ref(false)

// Computed para validación del formulario
const isFormValid = computed(() => {
  // El mensaje de texto es obligatorio
  if (!messageText.value || messageText.value.trim() === '') return false
  
  // Si se añade pie de página, debe tener contenido
  if (addFooter.value && (!footerText.value || footerText.value.trim() === '')) return false
  
  // Si se añaden botones, al menos uno debe tener texto
  if (addButtons.value && buttons.value.length > 0) {
    const validButtons = buttons.value.filter(b => b.text && b.text.trim() !== '')
    if (validButtons.length === 0) return false
  }
  
  return true
})

// Funciones para manejo de botones
function addButton() {
  if (buttons.value.length < 3) {
    buttons.value.push({ text: '' })
  }
}

function removeButton(index) {
  buttons.value.splice(index, 1)
}

// Función para obtener los datos del mensaje
function getMessageData() {
  const validButtons = buttons.value.filter(b => b.text && b.text.trim() !== '')
  
  return {
    messageText: messageText.value,
    footerText: addFooter.value ? footerText.value : null,
    buttons: addButtons.value ? validButtons : [],
  }
}

// Función para manejar el envío
function handleSubmit() {
  if (!isFormValid.value) return
  
  if (saveAsGuide.value) {
    // Si quiere guardar como guía, abrir el componente de guía
    isAddGuideComponentVisible.value = true
  } else {
    // Si no, guardar en localStorage y emitir directamente los datos
    const messageData = getMessageData()
    
    // Guardar en localStorage
    saveToLocalStorage(messageData)
    
    // Emitir los datos
    emit('text-created', messageData)
    closeDialog()
  }
}

// Función para guardar en localStorage - MEJORADA
function saveToLocalStorage(messageData, responseType = null) {
  try {
    // Obtener el valor de isMatch desde localStorage
    const isMatchValue = localStorage.getItem('isMatch')

    console.log('isMatch obtenido desde localStorage:', isMatchValue)
    
    // Determinar el responseType basado en isMatch si no se proporciona
    let finalResponseType = responseType
    if (!finalResponseType) {
      if (isMatchValue === 'true') {
        finalResponseType = 'match'
      } else if (isMatchValue === 'false') {
        finalResponseType = 'not_match'
      } else {
        finalResponseType = 'match'
        console.warn('No se encontró isMatch en localStorage, usando "match" por defecto')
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
      isMatch: isMatchValue,

      // Añadir un ID único para esta respuesta específica
      responseId: `${finalResponseType}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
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
    
    console.log(`Datos guardados en localStorage con clave "${storageKey}":`, dataToSave)
    console.log(`Tipo determinado por isMatch (${isMatchValue}): ${finalResponseType}`)
    
    return storageKey
    
  } catch (error) {
    console.error('Error al guardar en localStorage:', error)
    
    return null
  }
}

// Función para manejar el resultado del componente de guía
function onGuideCreated(guideData) {
  // Solo cerrar el componente de guía, mantener el textComponent abierto
  closeAddGuideComponent()
  
  // Desmarcar la opción de "guardar como guía" ya que ya se guardó
  saveAsGuide.value = false
  
  console.log('Guía creada exitosamente:', guideData)
}

// Función para cerrar el componente de guía
function closeAddGuideComponent() {
  isAddGuideComponentVisible.value = false
}

// Función para cerrar el dialog principal
function closeDialog() {
  resetForm()
  emit('close')
}

// Función para resetear el formulario - MEJORADA
function resetForm() {
  console.log('🔄 Reseteando formulario textComponent')
  
  // Resetear todos los campos
  messageText.value = ''
  saveAsGuide.value = false
  addFooter.value = false
  footerText.value = ''
  addButtons.value = false
  buttons.value = []
  
  // Limpiar error de guía
  showGuideError.value = false
  
  console.log('✅ Formulario reseteado completamente')
}

// Función para manejar el cambio en el checkbox de guardar como guía
function handleSaveAsGuideChange(newValue) {
  if (newValue && (!messageText.value || messageText.value.trim() === '')) {
    // Si no hay texto ingresado, desmarcar el checkbox y mostrar alerta
    saveAsGuide.value = false
    showGuideError.value = true
    
    // Ocultar la alerta después de 5 segundos
    setTimeout(() => {
      showGuideError.value = false
    }, 5000)
    
    return
  }
  
  // Ocultar error si había uno mostrado
  showGuideError.value = false
  
  if (newValue && messageText.value && messageText.value.trim()) {
    // Si hay texto y se marca la opción, abrir inmediatamente el componente
    isAddGuideComponentVisible.value = true
  }
}

// Función para cargar el content si viene desde guideMessages (modo editar)
function loadContentFromGuide() {
  console.log('Ejecutando loadContentFromGuide con:', { 
    mode: props.mode, 
    content: props.content,
    typeOfContent: typeof props.content, 
  })
  
  if (props.mode === 'edit' && props.content) {
    console.log('Modo editar detectado - Cargando content desde guideMessages:', props.content)
    
    // Limpiar formulario antes de cargar nuevo contenido
    resetFormSilently()
    
    // Si el content es un string, usarlo directamente en el textarea
    if (typeof props.content === 'string') {
      messageText.value = props.content
      console.log('Content cargado como string:', props.content)
    }

    // Si es un objeto, extraer el texto del mensaje y otras propiedades
    else if (typeof props.content === 'object' && props.content !== null) {
      console.log('Analizando objeto content:', props.content)
      
      // Intentar diferentes propiedades que podrían contener el texto principal
      if (props.content.messageText) {
        messageText.value = props.content.messageText
        console.log('Texto cargado desde messageText:', props.content.messageText)
      } else if (props.content.text) {
        messageText.value = props.content.text
        console.log('Texto cargado desde text:', props.content.text)
      } else if (props.content.content) {
        messageText.value = props.content.content
        console.log('Texto cargado desde content:', props.content.content)
      } else if (props.content.message) {
        messageText.value = props.content.message
        console.log('Texto cargado desde message:', props.content.message)
      } else {
        // Si el objeto tiene un valor directo, usar el objeto completo como string
        messageText.value = JSON.stringify(props.content, null, 2)
        console.log('Content convertido a JSON string:', messageText.value)
      }
      
      // También cargar pie de página si existe
      if (props.content.footerText) {
        footerText.value = props.content.footerText
        addFooter.value = true
        console.log('Footer cargado:', props.content.footerText)
      }
      
      // También cargar botones si existen
      if (props.content.buttons && Array.isArray(props.content.buttons) && props.content.buttons.length > 0) {
        buttons.value = [...props.content.buttons]
        addButtons.value = true
        console.log('Botones cargados:', props.content.buttons)
      }
      
      console.log('Estado final después de cargar:', {
        messageText: messageText.value,
        footerText: footerText.value,
        buttons: buttons.value,
        addFooter: addFooter.value,
        addButtons: addButtons.value,
      })
    }
  } else {
    console.log('Modo crear detectado o sin content - textComponent iniciando vacío')

    // IMPORTANTE: Asegurar que en modo create, todo esté limpio
    resetFormSilently()
  }
}

// Función para resetear el formulario sin emitir eventos
function resetFormSilently() {
  console.log('🔧 Reseteo silencioso del formulario textComponent')
  messageText.value = ''
  addFooter.value = false
  footerText.value = ''
  addButtons.value = false
  buttons.value = []
  saveAsGuide.value = false
  showGuideError.value = false
}

// NUEVA función para inicializar el componente limpio
function initializeCleanComponent() {
  console.log('🆕 Inicializando textComponent limpio')
  
  // Forzar reseteo completo
  resetFormSilently()
  
  // Usar nextTick para asegurar que la reactividad se actualice
  nextTick(() => {
    console.log('✨ textComponent inicializado limpio en nextTick')
  })
}

// Cargar datos al montar el componente
onMounted(() => {
  console.log('🚀 textComponent montado con props:', { 
    content: props.content, 
    mode: props.mode, 
  })
  
  // Si no hay content o es modo create, inicializar limpio
  if (!props.content || props.mode === 'create') {
    console.log('🎯 Inicializando componente limpio (modo create o sin content)')
    initializeCleanComponent()
  } else {
    // Si hay content, cargar desde guía
    loadContentFromGuide()
  }
})

// Watcher para detectar cambios en los props
watch(() => props.content, newContent => {
  console.log('👀 Props.content cambió:', newContent)
  
  if (!newContent && props.mode === 'create') {
    // Si el content se vuelve null y estamos en modo create, limpiar
    initializeCleanComponent()
  } else {
    loadContentFromGuide()
  }
}, { immediate: false }) // Cambiar a false para evitar double execution

watch(() => props.mode, newMode => {
  console.log('🔄 Props.mode cambió:', newMode)
  
  if (newMode === 'create') {
    initializeCleanComponent()
  } else {
    loadContentFromGuide()
  }
})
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
}

.footer-preview {
  border-top: 1px solid rgba(var(--v-border-color), 0.12);
  padding-top: 12px;
  margin-top: 12px;
}

.buttons-preview {
  padding-top: 8px;
}

.font-style-italic {
  font-style: italic;
}
</style>
