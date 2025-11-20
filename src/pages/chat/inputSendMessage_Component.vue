<template>
  <!-- Input area -->
  <div class="input-area">
    <!-- Emoji Picker -->
    <div
      v-if="showEmojiPicker"
      class="emoji-picker-container"
    >
      <EmojiPicker 
        :native="true"
        theme="light"
        @select="onSelectEmoji"
      />
    </div>

    <!-- Commands Menu -->
    <div
      v-if="showCommandsMenu"
      class="commands-menu"
    >
      <div class="commands-header">
        <VIcon
          icon="ri-at-line"
          size="16"
          class="mr-2"
        />
        <span class="text-caption font-weight-medium">Comandos IA disponibles</span>
      </div>
      <VDivider class="my-2" />
      <div 
        ref="commandsListRef"
        class="commands-list"
      >
        <div 
          v-for="command in availableCommands" 
          :key="command.value"
          class="command-item"
          :class="{ 'command-active': selectedCommandIndex === command.index }"
          @click="selectCommand(command)"
          @mouseenter="selectedCommandIndex = command.index"
        >
          <VIcon
            :icon="command.icon"
            size="18"
            class="mr-3"
            :color="command.color"
          />
          <div class="command-content">
            <div class="command-title">
              {{ command.title }}
            </div>
            <div class="command-description">
              {{ command.description }}
            </div>
          </div>
          <VChip 
            size="x-small" 
            variant="tonal" 
            :color="command.color"
            class="ml-auto"
          >
            {{ command.value }}
          </VChip>
        </div>
      </div>
      <VDivider class="my-2" />
      <div class="commands-footer">
        <span class="text-caption text-medium-emphasis">
          Usa ↑↓ para navegar, Enter para seleccionar, Esc para cerrar
        </span>
      </div>
    </div>

    <!-- Language Menu -->
    <div
      v-if="showLanguageMenu"
      class="language-menu"
    >
      <div class="language-header">
        <VIcon
          icon="ri-translate-2"
          size="16"
          class="mr-2"
        />
        <span class="text-caption font-weight-medium">Selecciona un idioma</span>
      </div>
      <VDivider class="my-2" />
      <div
        ref="languageListRef"
        class="language-list"
      >
        <div 
          v-for="language in availableLanguages" 
          :key="language.code"
          class="language-item"
          :class="{ 'language-active': selectedLanguageIndex === language.index }"
          @click="selectLanguage(language)"
          @mouseenter="selectedLanguageIndex = language.index"
        >
          <span class="language-flag">{{ language.flag }}</span>
          <div class="language-content">
            <div class="language-name">
              {{ language.name }}
            </div>
            <div class="language-native">
              {{ language.nativeName }}
            </div>
          </div>
          <VChip 
            size="x-small" 
            variant="tonal" 
            :color="language.color"
            class="ml-auto"
          >
            {{ language.code.toUpperCase() }}
          </VChip>
        </div>
      </div>
      <VDivider class="my-2" />
      <div class="language-footer">
        <span class="text-caption text-medium-emphasis">
          Usa ↑↓ para navegar, Enter para seleccionar, Esc para cerrar
        </span>
      </div>
    </div>
    
    <VBtn
      icon
      variant="text"
      size="small"
      class="input-action"
      @click="showEmojiPicker = !showEmojiPicker"
    >
      <VIcon
        icon="ri-emotion-line"
        size="20"
      />
    </VBtn>

    <div class="file-options-container">
      <VBtn
        icon
        variant="text"
        size="small"
        class="input-action"
        @click="showFileOptions = !showFileOptions"
      >
        <VIcon
          icon="ri-attachment-line"
          size="20"
        />
      </VBtn>
      
      <!-- File Options Dropdown -->
      <div
        v-if="showFileOptions"
        class="file-options-dropdown"
      >
        <div
          class="option-item"
          @click="handleFileOption('equipo')"
        >
          <VIcon
            icon="ri-folder-line"
            size="16"
          />
          <span>Desde este equipo</span>
        </div>
        <div
          class="option-item"
          @click="handleFileOption('biblioteca')"
        >
          <VIcon
            icon="ri-database-2-line"
            size="16"
          />
          <span>Desde biblioteca</span>
        </div>
      </div>
    </div>
    
    <!-- Input file oculto para abrir el explorador -->
    <input
      ref="fileInput"
      type="file"
      style="display: none"
      multiple
      @change="handleFileSelection"
    >

    <VForm
      class="message-form"
      @submit.prevent="sendMessage"
    >
      <!-- Drop Zone (se muestra cuando se arrastra un archivo) -->
      <div
        v-if="isDragActive"
        class="drop-zone-input"
      >
        <div class="drop-zone-content">
          <VIcon
            icon="ri-file-upload-line"
            size="32"
            color="primary"
          />
          <span class="drop-zone-text">Suelta tu archivo aquí para enviarlo</span>
        </div>
      </div>
      
      <!-- Input normal (se muestra cuando no se arrastra) -->
      <VTextField
        v-else
        ref="messageInput"
        v-model="messageText"
        placeholder="Escribe un mensaje aquí"
        variant="outlined"
        density="compact"
        rounded="xl"
        hide-details
        class="message-input"
        @input="handleMessageInput"
        @keydown="handleInputKeydown"
        @paste="handlePaste"
      />
      
      <VBtn
        v-show="!isDragActive"
        type="submit"
        icon
        variant="flat"
        size="small"
        class="send-button"
        :disabled="!messageText.trim()"
      >
        <VIcon
          icon="ri-send-plane-line"
          size="18"
        />
      </VBtn>
    </VForm>

    <!-- Modal de Biblioteca de Archivos -->
    <VDialog
      v-model="showLibraryModal"
      max-width="1000"
      persistent
      transition="dialog-bottom-transition"
    >
      <VCard class="file-library-card">
        <!-- Header -->
        <VCardTitle class="library-header">
          <div class="header-content">
            <div class="header-icon">
              <VIcon icon="ri-folder-3-fill" size="24" />
            </div>
            <div class="header-text">
              <h3 class="header-title">Biblioteca de Archivos</h3>
              <span class="header-subtitle">{{ libraryFiles.length }} archivos disponibles</span>
            </div>
          </div>
          <VBtn
            icon
            variant="text"
            density="comfortable"
            @click="closeLibraryModal"
          >
            <VIcon icon="ri-close-line" size="20" />
          </VBtn>
        </VCardTitle>

        <!-- Search and Filter Bar -->
        <div class="search-filter-bar">
          <VTextField
            v-model="searchQuery"
            placeholder="Buscar archivos..."
            density="compact"
            variant="outlined"
            hide-details
            clearable
            class="search-input"
          >
            <template #prepend-inner>
              <VIcon icon="ri-search-line" size="20" />
            </template>
          </VTextField>

          <div class="filter-chips">
            <VChip
              v-for="type in fileTypes"
              :key="type.value"
              :color="selectedType === type.value ? 'primary' : 'default'"
              variant="tonal"
              size="small"
              @click="selectedType = selectedType === type.value ? 'all' : type.value"
            >
              <VIcon :icon="type.icon" start size="16" />
              {{ type.label }}
            </VChip>
          </div>

          <div class="view-toggle">
            <VBtnToggle
              v-model="viewMode"
              mandatory
              density="compact"
              variant="outlined"
              divided
            >
              <VBtn value="grid" icon="ri-grid-fill" size="small" />
              <VBtn value="list" icon="ri-list-unordered" size="small" />
            </VBtnToggle>
          </div>
        </div>

        <VDivider />

        <!-- Content -->
        <VCardText class="library-content">
          <!-- Empty State -->
          <div v-if="filteredFiles.length === 0" class="empty-state">
            <div class="empty-icon">
              <VIcon icon="ri-folder-open-line" size="64" />
            </div>
            <h4 class="empty-title">No hay archivos disponibles</h4>
            <p class="empty-subtitle">
              {{ searchQuery ? 'No se encontraron resultados para tu búsqueda' : 'Sube tu primer archivo para comenzar' }}
            </p>
            <VBtn
              v-if="!searchQuery"
              color="primary"
              variant="tonal"
              prepend-icon="ri-upload-cloud-line"
              class="mt-4"
            >
              Subir archivo
            </VBtn>
          </div>

          <!-- Grid View -->
          <div v-else-if="viewMode === 'grid'" class="files-grid-view">
            <div
              v-for="file in filteredFiles"
              :key="file.id"
              class="file-card"
              :class="{ 'selected': selectedFile?.id === file.id }"
              @click="selectFile(file)"
            >
              <!-- File Preview -->
              <div
                class="file-preview"
                :class="{ 'has-media': isVisualMedia(file.type) }"
              >
                <div v-if="file.type.startsWith('image/')" class="image-container">
                  <img
                    :src="`https://webhookapi.ngrok.app/storage/${file.path}`"
                    :alt="file.original_name"
                    class="file-image"
                  />
                  <div class="image-overlay">
                    <VIcon icon="ri-eye-line" color="white" />
                  </div>
                </div>
                <div v-else-if="file.type.startsWith('video/')" class="image-container">
                  <video
                    :src="`https://webhookapi.ngrok.app/storage/${file.path}`"
                    class="file-image"
                    muted
                    preload="metadata"
                  />
                  <div class="image-overlay">
                    <VIcon icon="ri-play-circle-line" color="white" size="32" />
                  </div>
                </div>
                <div v-else class="icon-container">
                  <VIcon
                    :icon="getFileIcon(file.type)"
                    size="48"
                    :color="getFileColor(file.type)"
                  />
                </div>
              </div>

              <!-- File Info -->
              <div class="file-info">
                <div class="file-name" :title="file.original_name">
                  {{ file.original_name }}
                </div>
                <div class="file-metadata">
                  <span class="file-size">{{ formatFileSize(parseInt(file.size)) }}</span>
                  <span class="separator">•</span>
                  <span class="file-date">{{ formatDate(file.created_at) }}</span>
                </div>
              </div>

              <!-- File Actions -->
              <div class="file-card-actions">
                <VBtn
                  icon
                  variant="text"
                  size="x-small"
                  @click.stop="downloadFile(file)"
                >
                  <VIcon icon="ri-download-line" size="18" />
                </VBtn>
                <VBtn
                  icon
                  variant="text"
                  size="x-small"
                  @click.stop="showFileInfo(file)"
                >
                  <VIcon icon="ri-information-line" size="18" />
                </VBtn>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div v-else class="files-list-view">
            <VTable hover>
              <thead>
                <tr>
                  <th class="text-left">Nombre</th>
                  <th class="text-left">Tipo</th>
                  <th class="text-left">Tamaño</th>
                  <th class="text-left">Fecha</th>
                  <th class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="file in filteredFiles"
                  :key="file.id"
                  class="file-row"
                  :class="{ 'selected': selectedFile?.id === file.id }"
                  @click="selectFile(file)"
                >
                  <td>
                    <div class="file-name-cell">
                      <VIcon
                        :icon="getFileIcon(file.type)"
                        :color="getFileColor(file.type)"
                        size="20"
                        class="mr-3"
                      />
                      <span class="file-name-text">{{ file.original_name }}</span>
                    </div>
                  </td>
                  <td>
                    <VChip size="x-small" variant="tonal" :color="getFileColor(file.type)">
                      {{ getFileExtension(file.original_name) }}
                    </VChip>
                  </td>
                  <td class="text-medium-emphasis">{{ formatFileSize(parseInt(file.size)) }}</td>
                  <td class="text-medium-emphasis">{{ formatDate(file.created_at) }}</td>
                  <td>
                    <div class="d-flex justify-center gap-1">
                      <VBtn
                        icon
                        variant="text"
                        size="x-small"
                        @click.stop="downloadFile(file)"
                      >
                        <VIcon icon="ri-download-line" size="18" />
                      </VBtn>
                      <VBtn
                        icon
                        variant="text"
                        size="x-small"
                        @click.stop="showFileInfo(file)"
                      >
                        <VIcon icon="ri-information-line" size="18" />
                      </VBtn>
                    </div>
                  </td>
                </tr>
              </tbody>
            </VTable>
          </div>
        </VCardText>

        <!-- Footer -->
        <VDivider />
        <VCardActions class="library-footer">
          <div class="selection-info" v-if="selectedFile">
            <VIcon icon="ri-checkbox-circle-fill" color="primary" size="16" class="mr-2" />
            <span>{{ selectedFile.original_name }} seleccionado</span>
          </div>
          <VSpacer />
          <VBtn
            variant="text"
            color="secondary"
            @click="closeLibraryModal"
          >
            Cancelar
          </VBtn>
          <VBtn
            variant="flat"
            color="primary"
            :disabled="!selectedFile"
            @click="confirmSelection"
          >
            <VIcon start icon="ri-check-line" />
            Seleccionar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Ask IA Dialog -->
    <AskIAComponent v-model="showAskIADialog" />

    <!-- Generate IA Dialog -->
    <GenerateAIComponent
      v-model="showGenerateIADialog"
      @message-generated="handleGeneratedMessage"
    />

    <!-- Narrated Voice Dialog -->
    <NarratedVoiceComponent
      v-model="showNarratedVoiceDialog"
      @text-transcribed="handleTextTranscribed"
    />
  </div>
</template>

<script setup>
import { ref, nextTick, computed, watch } from 'vue'
import EmojiPicker from 'vue3-emoji-picker'
import 'vue3-emoji-picker/css'
import { $api } from '@/utils/api.js'
import AskIAComponent from './askIA_Component.vue'
import GenerateAIComponent from './generateAI_Componente.vue'
import NarratedVoiceComponent from './narratedVoice_Component.vue'

// Props
const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  isDragActive: {
    type: Boolean,
    default: false,
  },
  currentChat: {
    type: String,
    default: null,
  },
  userId: {
    type: String,
    default: null,
  },
})

// Emits
const emit = defineEmits([
  'update:modelValue',
  'send-message',
  'message-input',
  'file-selection',
  'file-option',
  'response-selected',
  'email-sent',
  'draft-saved',
  'open-request-dialog',
  'open-email-dialog',
  'open-note-component',
])

// Local refs
const fileInput = ref(null)
const messageInput = ref(null)
const languageListRef = ref(null)
const commandsListRef = ref(null)

// Local reactive data
const showEmojiPicker = ref(false)
const showCommandsMenu = ref(false)
const selectedCommandIndex = ref(0)
const showLanguageMenu = ref(false)
const selectedLanguageIndex = ref(0)
const showFileOptions = ref(false)
const showLibraryModal = ref(false)
const libraryFiles = ref([])
const showAskIADialog = ref(false)
const showGenerateIADialog = ref(false)
const showNarratedVoiceDialog = ref(false)

// Nuevas propiedades para el modal mejorado de biblioteca
const searchQuery = ref('')
const selectedType = ref('all')
const viewMode = ref('grid')
const selectedFile = ref(null)
const fileTypes = ref([
  { value: 'all', label: 'Todos', icon: 'ri-folder-line' },
  { value: 'image', label: 'Imágenes', icon: 'ri-image-line' },
  { value: 'application', label: 'Documentos', icon: 'ri-file-text-line' },
  { value: 'video', label: 'Videos', icon: 'ri-video-line' },
  { value: 'audio', label: 'Audio', icon: 'ri-music-line' },
])

// Computed for messageText with v-model support
const messageText = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

// Computed para filtrar archivos de la biblioteca
const filteredFiles = computed(() => {
  let files = libraryFiles.value

  // Filtrar por búsqueda
  if (searchQuery.value) {
    files = files.filter(file =>
      file.original_name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }

  // Filtrar por tipo
  if (selectedType.value !== 'all') {
    files = files.filter(file => {
      const fileType = file.type.split('/')[0]
      return fileType === selectedType.value
    })
  }

  return files
})

// Watcher para detectar cambios en el texto inmediatamente
watch(messageText, (newText) => {
  // Solo verificar comandos @ si el texto empieza con @
  if (newText.startsWith('@')) {
    checkForCommands()
  }
  // Solo verificar respuestas rápidas / si el texto empieza con /
  else if (newText.startsWith('/')) {
    checkForQuickResponses()
  }
  // Verificar comando de narración de voz # si el texto empieza con #
  else if (newText.startsWith('#')) {
    checkForVoiceCommand()
  }
  // Si no empieza con ningún comando, cerrar menús
  else {
    showCommandsMenu.value = false
  }
}, { immediate: true })

// Available commands data
const availableCommands = [
  {
    index: 0,
    value: '@preguntar',
    title: 'Preguntar IA',
    description: 'Hacer una consulta o pregunta',
    icon: 'ri-question-line',
    color: 'primary',
  },
  {
    index: 1,
    value: '@generar IA',
    title: 'Generar IA',
    description: 'Ayuda para generar un mensaje',
    icon: 'ri-edit-line',
    color: 'success',
  },
  {
    index: 2,
    value: '@traducir',
    title: 'Traducir',
    description: 'Traducir texto a otro idioma',
    icon: 'ri-translate-2',
    color: 'warning',
  },
  {
    index: 3,
    value: '@redactar Email',
    title: 'Redactar Email',
    description: 'Ayuda para redactar un email',
    icon: 'ri-mail-line',
    color: 'info',
  },
  {
    index: 4,
    value: '@añadir Nota',
    title: 'Añadir Nota',
    description: 'Agregar una nota al chat',
    icon: 'ri-sticky-note-line',
    color: 'secondary',
  },
]

// Available languages data
const availableLanguages = [
  {
    index: 0,
    code: 'en',
    name: 'Inglés',
    nativeName: 'English',
    flag: '🇺🇸',
    color: 'primary',
  },
  {
    index: 1,
    code: 'es',
    name: 'Español',
    nativeName: 'Español',
    flag: '🇪🇸',
    color: 'warning',
  },
  {
    index: 2,
    code: 'fr',
    name: 'Francés',
    nativeName: 'Français',
    flag: '🇫🇷',
    color: 'info',
  },
  {
    index: 3,
    code: 'de',
    name: 'Alemán',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    color: 'secondary',
  },
  {
    index: 4,
    code: 'it',
    name: 'Italiano',
    nativeName: 'Italiano',
    flag: '🇮🇹',
    color: 'success',
  },
  {
    index: 5,
    code: 'pt',
    name: 'Portugués',
    nativeName: 'Português',
    flag: '🇧🇷',
    color: 'primary',
  },
  {
    index: 6,
    code: 'zh',
    name: 'Chino',
    nativeName: '中文',
    flag: '🇨🇳',
    color: 'error',
  },
  {
    index: 7,
    code: 'ja',
    name: 'Japonés',
    nativeName: '日本語',
    flag: '🇯🇵',
    color: 'warning',
  },
  {
    index: 8,
    code: 'ko',
    name: 'Coreano',
    nativeName: '한국어',
    flag: '🇰🇷',
    color: 'info',
  },
  {
    index: 9,
    code: 'ar',
    name: 'Árabe',
    nativeName: 'العربية',
    flag: '🇸🇦',
    color: 'secondary',
  },
]

// Methods
function sendMessage() {
  emit('send-message')

  // Enfocar automáticamente el input después de enviar
  // Usar setTimeout para asegurar que se ejecuta después de que el padre limpie el messageText
  setTimeout(() => {
    if (messageInput.value && messageInput.value.$el) {
      const input = messageInput.value.$el.querySelector('input')
      if (input) {
        input.focus()
        console.log('✅ Input enfocado automáticamente después de enviar')
      }
    }
  }, 100) // Pequeño delay para que el padre procese primero
}

function handleMessageInput(event) {
  emit('message-input', event)
  // La lógica de detección de comandos ahora está en el watcher
}

function openFileExplorer() {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

function handleInputKeydown(event) {
  if (showCommandsMenu.value) {
    switch (event.key) {
    case 'ArrowUp':
      event.preventDefault()
      selectedCommandIndex.value = Math.max(0, selectedCommandIndex.value - 1)
      nextTick(() => {
        scrollToSelectedCommand()
      })
      break
        
    case 'ArrowDown':
      event.preventDefault()
      selectedCommandIndex.value = Math.min(availableCommands.length - 1, selectedCommandIndex.value + 1)
      nextTick(() => {
        scrollToSelectedCommand()
      })
      break
        
    case 'Enter':
      event.preventDefault()

      const selectedCommand = availableCommands.find(cmd => cmd.index === selectedCommandIndex.value)
      if (selectedCommand) {
        selectCommand(selectedCommand)
      }
      break
        
    case 'Escape':
      event.preventDefault()
      showCommandsMenu.value = false
      break
        
    case 'Tab':
      event.preventDefault()

      const activeCommand = availableCommands.find(cmd => cmd.index === selectedCommandIndex.value)
      if (activeCommand) {
        selectCommand(activeCommand)
      }
      break
    }
  } else if (showLanguageMenu.value) {
    switch (event.key) {
    case 'ArrowUp':
      event.preventDefault()
      selectedLanguageIndex.value = Math.max(0, selectedLanguageIndex.value - 1)
      nextTick(() => {
        scrollToSelectedLanguage()
      })
      break
        
    case 'ArrowDown':
      event.preventDefault()
      selectedLanguageIndex.value = Math.min(availableLanguages.length - 1, selectedLanguageIndex.value + 1)
      nextTick(() => {
        scrollToSelectedLanguage()
      })
      break
        
    case 'Enter':
      event.preventDefault()

      const selectedLanguage = availableLanguages.find(lang => lang.index === selectedLanguageIndex.value)
      if (selectedLanguage) {
        selectLanguage(selectedLanguage)
      }
      break
        
    case 'Escape':
      event.preventDefault()
      showLanguageMenu.value = false
      break
        
    case 'Tab':
      event.preventDefault()

      const activeLanguage = availableLanguages.find(lang => lang.index === selectedLanguageIndex.value)
      if (activeLanguage) {
        selectLanguage(activeLanguage)
      }
      break
    }
  }
}

async function handlePaste(event) {
  // Verificar si hay elementos en el portapapeles
  const clipboardData = event.clipboardData || window.clipboardData

  if (!clipboardData) return

  const items = clipboardData.items

  // Buscar si hay alguna imagen en el portapapeles
  for (let i = 0; i < items.length; i++) {
    const item = items[i]

    // Verificar si el elemento es una imagen
    if (item.type.indexOf('image') !== -1) {
      // Prevenir el comportamiento por defecto (pegar texto)
      event.preventDefault()

      console.log('📋 Imagen detectada en el portapapeles')

      // Obtener el archivo de imagen del portapapeles
      const blob = item.getAsFile()

      if (blob) {
        // Crear un objeto File a partir del Blob
        const file = new File([blob], `pasted-image-${Date.now()}.png`, {
          type: blob.type,
          lastModified: Date.now()
        })

        console.log('📸 Imagen convertida a archivo:', file)

        // Emitir el evento de selección de archivo igual que si se hubiera seleccionado desde el explorador
        const fakeEvent = {
          target: {
            files: [file]
          }
        }

        emit('file-selection', fakeEvent)
      }

      // Solo procesar la primera imagen encontrada
      break
    }
  }
}

function checkForCommands() {
  const text = messageText.value

  // Verificar si es un comando completo (tiene espacio después del comando)
  const completeCommandPattern = /^@\w+\s+/
  if (completeCommandPattern.test(text)) {
    // Es un comando completo, no mostrar menú
    showCommandsMenu.value = false
    return
  }

  // Permitir @ seguido de letras, sin requerir que termine ahí
  const atPattern = /^@([a-zA-Z]*)$/
  const match = text.match(atPattern)

  if (match) {
    const command = match[1].toLowerCase()

    if (command === '') {
      showCommandsMenu.value = true
      selectedCommandIndex.value = 0
    } else {
      const filteredCommands = availableCommands.filter(cmd =>
        cmd.value.toLowerCase().includes(`@${command}`),
      )

      if (filteredCommands.length > 0) {
        showCommandsMenu.value = true
        selectedCommandIndex.value = 0
      } else {
        showCommandsMenu.value = false
      }
    }
  } else {
    showCommandsMenu.value = false
  }
}

function checkForQuickResponses() {
  // Esta función se llama solo cuando sabemos que el texto empieza con '/'
  emit('open-request-dialog')
  nextTick(() => {
    messageText.value = ''
  })
}

function checkForVoiceCommand() {
  // Esta función se llama solo cuando sabemos que el texto empieza con '#'
  showNarratedVoiceDialog.value = true
  nextTick(() => {
    messageText.value = ''
  })
}

function selectCommand(command) {
  showCommandsMenu.value = false

  if (command.value === '@preguntar') {
    showAskIADialog.value = true
  }
  else if (command.value === '@generar IA') {
    showGenerateIADialog.value = true
  }
  else if (command.value === '@traducir') {
    showLanguageMenu.value = true
    selectedLanguageIndex.value = 0
  }
  else if (command.value === '@redactar Email') {
    emit('open-email-dialog')
  }
  else if (command.value === '@añadir Nota') {
    emit('open-note-component')
  }
  else {
    messageText.value = command.value + ' '

    // Enfocar y colocar cursor al final
    setTimeout(() => {
      if (messageInput.value && messageInput.value.$el) {
        const input = messageInput.value.$el.querySelector('input')
        if (input) {
          input.focus()
          input.setSelectionRange(messageText.value.length, messageText.value.length)
          console.log('✅ Input enfocado después de seleccionar comando')
        }
      }
    }, 100)
  }

  console.log(`Comando seleccionado: ${command.value}`)
}

function selectLanguage(language) {
  messageText.value = `@traducir ${language.name.toLowerCase()} `
  showLanguageMenu.value = false

  // Enfocar y colocar cursor al final
  setTimeout(() => {
    if (messageInput.value && messageInput.value.$el) {
      const input = messageInput.value.$el.querySelector('input')
      if (input) {
        input.focus()
        input.setSelectionRange(messageText.value.length, messageText.value.length)
        console.log('✅ Input enfocado después de seleccionar idioma')
      }
    }
  }, 100)

  console.log(`Idioma seleccionado: ${language.name} (${language.code})`)
}

function scrollToSelectedLanguage() {
  if (!languageListRef.value) return
  
  const selectedItem = languageListRef.value.querySelector('.language-active')
  if (!selectedItem) return
  
  const container = languageListRef.value
  const containerRect = container.getBoundingClientRect()
  const itemRect = selectedItem.getBoundingClientRect()
  
  const isAbove = itemRect.top < containerRect.top
  const isBelow = itemRect.bottom > containerRect.bottom
  
  if (isAbove || isBelow) {
    selectedItem.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    })
  }
}

function scrollToSelectedCommand() {
  if (!commandsListRef.value) return
  
  const selectedItem = commandsListRef.value.querySelector('.command-active')
  if (!selectedItem) return
  
  const container = commandsListRef.value
  const containerRect = container.getBoundingClientRect()
  const itemRect = selectedItem.getBoundingClientRect()
  
  const isAbove = itemRect.top < containerRect.top
  const isBelow = itemRect.bottom > containerRect.bottom
  
  if (isAbove || isBelow) {
    selectedItem.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    })
  }
}

function onSelectEmoji(emoji) {
  messageText.value += emoji.i
  showEmojiPicker.value = false
}

function handleFileSelection(event) {
  emit('file-selection', event)
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

async function handleFileOption(option) {
  showFileOptions.value = false

  if (option === 'equipo') {
    openFileExplorer()
  } else if (option === 'biblioteca') {
    await loadDocumentsFromLibrary()
  }

  emit('file-option', option)
}

// Función para cargar documentos desde la biblioteca
async function loadDocumentsFromLibrary() {
  try {
    console.log('🔍 Cargando documentos desde la biblioteca...')

    const response = await $api(`7e025288-69e4-4d2d-8e15-8816f0a839f7/library`, {
      method: 'GET',
    })

    console.log('📁 Respuesta de la biblioteca:', response)
    console.log('📊 Datos recibidos:', response?.data || response)

    // Los datos llegan directamente como array
    const files = Array.isArray(response) ? response : (response?.data || [])

    if (files.length > 0) {
      libraryFiles.value = files
      showLibraryModal.value = true
    } else {
      // Mostrar alerta pequeña si no hay archivos
      alert('No se encontraron archivos en el almacenamiento local')
    }

  } catch (error) {
    console.error('❌ Error al cargar documentos de la biblioteca:', error)
    alert('Error al cargar archivos de la biblioteca')
  }
}

function handleResponseSelected(responseText) {
  messageText.value = responseText
  emit('response-selected', responseText)

  // Enfocar y colocar cursor al final
  setTimeout(() => {
    if (messageInput.value && messageInput.value.$el) {
      const input = messageInput.value.$el.querySelector('input')
      if (input) {
        input.focus()
        input.setSelectionRange(messageText.value.length, messageText.value.length)
        console.log('✅ Input enfocado después de seleccionar respuesta')
      }
    }
  }, 100)
}

function handleGeneratedMessage(data) {
  console.log('📨 Mensaje generado recibido:', data)

  // Extraer el mensaje de la respuesta
  const generatedText = data?.response || ''

  if (generatedText) {
    // Limpiar el input primero
    messageText.value = ''

    // Luego colocar el mensaje generado en el input
    nextTick(() => {
      messageText.value = generatedText

      // Enfocar el input y posicionar el cursor al final
      setTimeout(() => {
        if (messageInput.value && messageInput.value.$el) {
          const input = messageInput.value.$el.querySelector('input')
          if (input) {
            input.focus()
            input.setSelectionRange(messageText.value.length, messageText.value.length)
            console.log('✅ Input enfocado después de generar mensaje con IA')
          }
        }
      }, 100)
    })
  }
}

function handleTextTranscribed(transcribedText) {
  console.log('🎤 Texto transcrito recibido:', transcribedText)

  if (transcribedText) {
    // Colocar el texto transcrito en el input
    messageText.value = transcribedText

    // Enviar el mensaje automáticamente
    nextTick(() => {
      sendMessage()
    })
  }
}

function handleEmailSent(emailData) {
  emit('email-sent', emailData)
}

function handleDraftSaved(draftData) {
  emit('draft-saved', draftData)
}

// Funciones para el modal de biblioteca
// (función closeLibraryModal movida al final con las nuevas funcionalidades)

async function selectFileFromLibrary(file) {
  console.log('📎 Archivo seleccionado de la biblioteca:', file)

  try {
    // Crear un objeto File-like compatible con el preview
    const libraryFile = {
      name: file.original_name,
      size: parseInt(file.size),
      type: file.type,
      // Propiedades adicionales para archivos de biblioteca
      libraryId: file.id,
      path: file.path,
      isFromLibrary: true,
      // Simular lastModified para compatibilidad
      lastModified: new Date(file.created_at).getTime(),
      // Agregar método slice para compatibilidad con File API (aunque no se use)
      slice: () => new Blob(),
    }

    // Emitir evento para manejar el archivo seleccionado (igual que archivos normales)
    emit('file-selection', {
      target: {
        files: [libraryFile]
      }
    })

    closeLibraryModal()
  } catch (error) {
    console.error('Error al seleccionar archivo de biblioteca:', error)
    alert('Error al seleccionar el archivo')
  }
}

function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

function getFileIcon(type) {
  if (type.startsWith('image/')) return 'ri-image-2-line'
  if (type.startsWith('video/')) return 'ri-video-line'
  if (type.startsWith('audio/')) return 'ri-music-2-line'
  if (type.includes('pdf')) return 'ri-file-pdf-2-line'
  if (type.includes('word')) return 'ri-file-word-2-line'
  if (type.includes('excel')) return 'ri-file-excel-2-line'
  if (type.includes('powerpoint')) return 'ri-slideshow-3-line'
  return 'ri-file-3-line'
}

function isVisualMedia(type) {
  return type.startsWith('image/') || type.startsWith('video/') || type.includes('gif')
}

function getFileExtension(fileName) {
  const extension = fileName.split('.').pop()
  return extension ? extension.toUpperCase() : 'FILE'
}

// Nuevos métodos para la funcionalidad mejorada de biblioteca
function getFileColor(type) {
  const fileType = type.split('/')[0]
  const colors = {
    'image': 'success',
    'video': 'error',
    'audio': 'warning',
    'application': 'info',
    'text': 'primary'
  }
  return colors[fileType] || 'secondary'
}

function formatDate(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Ayer'
  if (diffDays < 7) return `Hace ${diffDays} días`

  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  })
}

function selectFile(file) {
  selectedFile.value = file
}

function confirmSelection() {
  if (selectedFile.value) {
    selectFileFromLibrary(selectedFile.value)
  }
}

function downloadFile(file) {
  // Crear enlace temporal para descarga
  const link = document.createElement('a')
  link.href = `https://webhookapi.ngrok.app/storage/${file.path}`
  link.download = file.original_name
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  console.log('Descargando:', file.original_name)
}

function showFileInfo(file) {
  // Mostrar información del archivo (podrías implementar un modal aquí)
  alert(`Archivo: ${file.original_name}\nTamaño: ${formatFileSize(parseInt(file.size))}\nTipo: ${file.type}\nFecha: ${formatDate(file.created_at)}`)
  console.log('Información del archivo:', file)
}

// Actualizar closeLibraryModal para limpiar las nuevas propiedades
function closeLibraryModal() {
  showLibraryModal.value = false
  libraryFiles.value = []
  selectedFile.value = null
  searchQuery.value = ''
  selectedType.value = 'all'
}
</script>

<style scoped>
/* Solo estilos necesarios para el scroll automático */
.commands-list {
  max-height: 250px;
  overflow-y: auto;
}

.language-list {
  max-height: 200px;
  overflow-y: auto;
}

/* Scrollbar minimalista */
.commands-list::-webkit-scrollbar {
  width: 6px;
}

.language-list::-webkit-scrollbar {
  width: 3px;
}

.commands-list::-webkit-scrollbar-track,
.language-list::-webkit-scrollbar-track {
  background: transparent;
}

.commands-list::-webkit-scrollbar-thumb,
.language-list::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.commands-list::-webkit-scrollbar-thumb:hover,
.language-list::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
}

/* Nuevos estilos para el modal de biblioteca mejorado */

/* Card Container */
.file-library-card {
  border-radius: 16px !important;
  overflow: hidden;
}

/* Header Styles */
.library-header {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  padding: 16px 24px 12px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: rgb(var(--v-theme-primary-container));
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(var(--v-theme-on-primary-container));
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
}

/* Search and Filter Bar */
.search-filter-bar {
  padding: 16px 24px;
  background: rgb(var(--v-theme-surface));
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  border-bottom: 1px solid rgb(var(--v-theme-outline-variant));
}

.search-input {
  flex: 1;
  min-width: 200px;
}

.filter-chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-chips :deep(.v-chip) {
  padding: 6px 12px !important;
  height: auto !important;
}

.filter-chips :deep(.v-chip .v-icon) {
  margin-right: 6px !important;
  flex-shrink: 0 !important;
}

.view-toggle {
  margin-left: auto;
}

.view-toggle :deep(.v-btn-group) {
  gap: 4px;
}

.view-toggle :deep(.v-btn) {
  border-radius: 6px !important;
  border: 1px solid rgb(var(--v-theme-outline-variant)) !important;
}

.view-toggle :deep(.v-btn--active) {
  border-color: rgb(var(--v-theme-primary)) !important;
  background-color: rgba(var(--v-theme-primary), 0.1) !important;
}

/* Content Area */
.library-content {
  padding: 24px;
  max-height: 500px;
  overflow-y: auto;
  background: rgb(var(--v-theme-background));
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
}

.empty-icon {
  width: 120px;
  height: 120px;
  background: rgb(var(--v-theme-surface-variant));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  color: rgb(var(--v-theme-on-surface-variant));
}

.empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: rgb(var(--v-theme-on-surface));
}

.empty-subtitle {
  color: rgb(var(--v-theme-on-surface-variant));
  max-width: 400px;
}

/* Grid View */
.files-grid-view {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.file-card {
  background: rgb(var(--v-theme-surface));
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.file-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: rgb(var(--v-theme-primary));
}

.file-card.selected {
  border-color: rgb(var(--v-theme-primary));
  background: rgba(var(--v-theme-primary), 0.05);
}

.file-preview {
  width: 100%;
  height: 120px;
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
  background: rgb(var(--v-theme-surface-variant));
}

.file-preview.has-media {
  background: transparent;
  padding: 0;
}

.image-container {
  position: relative;
  width: 100%;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
}

.file-image {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.file-card:hover .image-overlay {
  opacity: 1;
}

.icon-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-info {
  margin-bottom: 8px;
}

.file-name {
  font-weight: 600;
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 4px;
  color: rgb(var(--v-theme-on-surface));
}

.file-metadata {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
}

.file-metadata .file-date {
  color: rgb(var(--v-theme-secondary));
}

.separator {
  opacity: 0.5;
}

.file-card-actions {
  display: flex;
  gap: 4px;
  justify-content: flex-end;
  opacity: 0;
  transition: opacity 0.3s;
}

.file-card:hover .file-card-actions {
  opacity: 1;
}

/* List View */
.files-list-view {
  background: rgb(var(--v-theme-surface));
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(var(--v-theme-outline-variant), 0.3);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.files-list-view :deep(thead th) {
  background-color: #c2c2c3 !important;
  color: rgb(var(--v-theme-on-surface)) !important;
  font-weight: 600 !important;
  border-bottom: 1px solid rgba(var(--v-theme-on-surface), 0.10) !important;
}

.file-row {
  cursor: pointer;
  transition: background-color 0.2s;
}

.file-row:hover {
  background-color: rgba(var(--v-theme-primary), 0.05);
}

.file-row.selected {
  background-color: rgba(var(--v-theme-primary), 0.1);
}

.file-name-cell {
  display: flex;
  align-items: center;
}

.file-name-text {
  font-weight: 500;
}

/* Footer */
.library-footer {
  padding: 16px 24px;
  background: rgb(var(--v-theme-surface));
  border-top: 1px solid rgb(var(--v-theme-outline-variant));
}

.selection-info {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: rgb(var(--v-theme-primary));
}

/* Scrollbar */
.library-content::-webkit-scrollbar {
  width: 8px;
}

.library-content::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 4px;
}

.library-content::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface-variant), 0.3);
  border-radius: 4px;
}

.library-content::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface-variant), 0.5);
}

/* Responsive */
@media (max-width: 768px) {
  .search-filter-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .filter-chips {
    width: 100%;
    justify-content: center;
  }

  .filter-chips :deep(.v-chip) {
    padding: 8px 14px !important;
    min-width: auto !important;
  }

  .view-toggle {
    margin: 0 auto;
  }

  .files-grid-view {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
