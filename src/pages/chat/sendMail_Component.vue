<template>
  <VDialog 
    v-model="localShowDialog" 
    max-width="800"
    persistent
    scrollable
    transition="dialog-transition"
    class="compose-dialog"
  >
    <VCard
      elevation="0"
      class="compose-card"
      flat
    >
      <!-- Header ultra compacto -->
      <VCard
        flat
        class="header-section"
      >
        <div class="d-flex align-center justify-space-between pa-3">
          <div class="d-flex align-center gap-2">
            <VIcon 
              :icon="isDraft ? 'ri-draft-line' : 'ri-mail-line'" 
              size="20" 
              :color="isDraft ? 'orange-darken-2' : 'primary'"
            />
            <h3 class="text-subtitle-1 font-weight-medium mb-0">
              {{ editingEmail ? 'Editar borrador' : 'Nuevo mensaje' }}
            </h3>
          </div>
          
          <div class="d-flex align-center">
            <VFadeTransition>
              <VChip 
                v-if="autoSaving" 
                size="x-small" 
                variant="text" 
                color="primary"
                class="mr-2"
              >
                <VIcon
                  icon="ri-refresh-line"
                  size="12"
                  class="rotating"
                />
                <span class="ml-1 text-caption">Guardando</span>
              </VChip>
            </VFadeTransition>
            
            <VBtn 
              icon="ri-subtract-line" 
              variant="text" 
              size="x-small" 
              density="compact"
              @click="minimizeCompose"
            />
            <VBtn 
              icon="ri-close-line" 
              variant="text" 
              size="x-small" 
              density="compact"
              @click="closeComposeDialog"
            />
          </div>
        </div>
      </VCard>

      <VCardText class="pa-0">
        <VForm
          ref="composeForm"
          @submit.prevent="sendEmail"
        >
          <div class="form-container">
            <!-- Recipients compacto -->
            <div class="recipient-row">
              <VTextField
                v-model="emailToInput"
                label="Para"
                variant="plain"
                density="compact"
                placeholder="correo@ejemplo.com"
                :rules="[rules.emailFormat]"
                hide-details
                class="recipient-field"
                @keydown.enter="addEmailRecipient"
              >
                <template #prepend>
                  <span class="field-label">Para</span>
                </template>
                <template #append-inner>
                  <VBtn
                    v-if="emailToInput"
                    icon="ri-add-line"
                    variant="text"
                    size="x-small"
                    :disabled="!isValidEmail(emailToInput)"
                    density="compact"
                    @click="addEmailRecipient"
                  />
                </template>
              </VTextField>

              <!-- Chips minimalistas inline -->
              <div
                v-if="newEmail.to.length > 0"
                class="recipient-chips-inline"
              >
                <VChip
                  v-for="(email, index) in newEmail.to"
                  :key="index"
                  closable
                  size="x-small"
                  variant="tonal"
                  class="recipient-chip-mini"
                  @click:close="removeRecipient(index)"
                >
                  {{ email }}
                </VChip>
              </div>

              <!-- CC/BCC Toggle minimalista -->
              <VBtn 
                v-if="!showCcBcc"
                variant="text" 
                size="x-small" 
                class="cc-toggle"
                density="compact"
                @click="showCcBcc = true"
              >
                CC/CCO
              </VBtn>
            </div>

            <!-- CC/BCC ultra compacto -->
            <VExpandTransition>
              <div
                v-if="showCcBcc"
                class="cc-bcc-row"
              >
                <VTextField
                  v-model="emailCcInput"
                  variant="plain"
                  density="compact"
                  placeholder="CC"
                  hide-details
                  class="cc-field"
                  @keydown.enter="addCcRecipient"
                >
                  <template #prepend>
                    <span class="field-label">CC</span>
                  </template>
                </VTextField>
                
                <VDivider
                  vertical
                  class="mx-2"
                />
                
                <VTextField
                  v-model="emailBccInput"
                  variant="plain"
                  density="compact"
                  placeholder="CCO"
                  hide-details
                  class="cc-field"
                  @keydown.enter="addBccRecipient"
                >
                  <template #prepend>
                    <span class="field-label">CCO</span>
                  </template>
                </VTextField>
              </div>
            </VExpandTransition>

            <!-- Asunto minimalista -->
            <VTextField
              v-model="newEmail.subject"
              variant="plain"
              density="compact"
              :rules="[rules.required]"
              hide-details="auto"
              placeholder="Asunto"
              class="subject-field"
            >
              <template #prepend>
                <span class="field-label">Asunto</span>
              </template>
            </VTextField>

            <!-- Editor simplificado -->
            <div class="editor-wrapper">
              <!-- Toolbar minimalista -->
              <div class="mini-toolbar">
                <div class="format-buttons">
                  <VBtn 
                    icon="ri-bold" 
                    size="x-small" 
                    variant="text"
                    density="compact"
                    @click="applyFormat('bold')"
                  />
                  <VBtn 
                    icon="ri-italic" 
                    size="x-small" 
                    variant="text"
                    density="compact"
                    @click="applyFormat('italic')"
                  />
                  <VBtn 
                    icon="ri-underline" 
                    size="x-small" 
                    variant="text"
                    density="compact"
                    @click="applyFormat('underline')"
                  />
                  
                  <VDivider
                    vertical
                    class="mx-1"
                  />
                  
                  <VBtn 
                    icon="ri-list-unordered" 
                    size="x-small" 
                    variant="text"
                    density="compact"
                    @click="insertList('ul')"
                  />
                  <VBtn 
                    icon="ri-link" 
                    size="x-small" 
                    variant="text"
                    density="compact"
                    @click="insertLink"
                  />
                </div>
                
                <VSpacer />
                
                <div class="toolbar-actions">
                  <VMenu>
                    <template #activator="{ props }">
                      <VBtn 
                        variant="text" 
                        size="x-small" 
                        v-bind="props"
                        density="compact"
                        style="padding:4px 8px;border-radius:999px;min-width:40px;display:inline-flex;align-items:center;gap:8px;background:rgba(var(--v-theme-on-surface),0.04);border:1px solid rgba(var(--v-border-color),0.06);box-shadow: none;"
                      >
                        <VIcon
                          icon="ri-file-text-line"
                          size="14"
                        />
                        <span class="ml-1 text-caption">Plantillas</span>
                      </VBtn>
                    </template>
                    <VList
                      density="compact"
                      class="minimal-menu"
                    >
                      <VListItem 
                        v-for="template in emailTemplates" 
                        :key="template.id"
                        :title="template.name"
                        density="compact"
                        @click="applyTemplate(template)"
                      />
                    </VList>
                  </VMenu>
                  
                  <VBtn 
                    variant="text" 
                    size="x-small"
                    density="compact"
                    class="signature-btn-mini"
                    style="padding:4px 8px;border-radius:999px;min-width:40px;display:inline-flex;align-items:center;gap:8px;background:rgba(var(--v-theme-on-surface),0.04);border:1px solid rgba(var(--v-border-color),0.06);box-shadow: none;"
                    aria-label="Insertar firma"
                    @click="insertSignature"
                  >
                    <VIcon
                      icon="ri-quill-pen-line"
                      size="14"
                    />
                    <span
                      class="ml-1 text-caption"
                      style="line-height:1;"
                    >Firma</span>
                  </VBtn>

                  <VBtn 
                    variant="tonal" 
                    size="x-small"
                    color="primary"
                    density="compact"
                    style="padding:4px 8px;border-radius:999px;min-width:40px;display:inline-flex;align-items:center;gap:8px;background:rgba(var(--v-theme-on-surface),0.04);border:1px solid rgba(var(--v-border-color),0.06);box-shadow: none;"
                    class="ai-btn-mini"
                    @click="openAIChat"
                  >
                    <VIcon
                      icon="ri-sparkling-line"
                      size="14"
                    />
                    <span class="ml-1 text-caption">Asistente IA</span>
                  </VBtn>
                </div>
              </div>
              
              <!-- Textarea compacto -->
              <VTextarea
                ref="contentTextarea"
                v-model="newEmail.content"
                placeholder="Redacta tu mensaje aquí... (Ctrl+Enter para enviar)"
                variant="plain"
                rows="8"
                hide-details
                :rules="[rules.required]"
                class="content-textarea-mini"
                auto-grow
                max-rows="12"
                @keydown.ctrl.enter="sendEmail"
              />
              
              <!-- Barra de estado minimalista -->
              <div class="mini-status-bar">
                <span class="text-caption text-medium-emphasis">
                  {{ wordCount }} palabras • {{ characterCount }} caracteres
                </span>
                <span class="text-caption text-medium-emphasis">
                  Ctrl+Enter para enviar
                </span>
              </div>
            </div>

            <!-- Attachments compacto (si hay) -->
            <VExpandTransition>
              <div
                v-if="newEmail.attachments.length"
                class="attachments-mini"
              >
                <div class="attachments-header-mini">
                  <VIcon
                    icon="ri-attachment-2"
                    size="14"
                    class="mr-1"
                  />
                  <span class="text-caption">{{ newEmail.attachments.length }} archivo(s) • {{ totalAttachmentSize }}</span>
                </div>
                <div class="attachment-chips">
                  <VChip
                    v-for="(file, index) in newEmail.attachments"
                    :key="index"
                    closable
                    size="x-small"
                    variant="outlined"
                    class="attachment-chip"
                    @click:close="removeAttachment(index)"
                  >
                    <VIcon
                      :icon="getFileIcon(file.name)"
                      size="12"
                      start
                    />
                    {{ file.name }}
                  </VChip>
                </div>
              </div>
            </VExpandTransition>
          </div>
        </VForm>
      </VCardText>

      <!-- Footer de acciones ultra compacto -->
      <VCard
        flat
        class="actions-footer"
      >
        <VCardText class="pa-3">
          <div class="d-flex align-center justify-space-between">
            <div class="d-flex gap-2">
              <VBtn 
                color="primary" 
                variant="flat"
                :loading="sending"
                :disabled="!canSend"
                size="small"
                class="send-btn-mini"
                @click="sendEmail"
              >
                <VIcon
                  icon="ri-send-plane-line"
                  size="14"
                  start
                />
                Enviar
              </VBtn>
              
              <VBtn
                variant="outlined"
                :loading="savingDraft"
                size="small"
                @click="saveDraft"
              >
                <VIcon
                  icon="ri-save-line"
                  size="14"
                  start
                />
                Guardar Borrador
              </VBtn>
            </div>

            <div class="d-flex gap-2">
              <!-- Menú de adjuntar: desde biblioteca / desde este equipo -->
              <VMenu location="top">
                <template #activator="{ props }">
                  <VBtn
                    variant="outlined"
                    size="small"
                    v-bind="props"
                    class="attach-btn"
                  >
                    <VIcon
                      icon="ri-attachment-line"
                      size="14"
                      start
                    />
                    Adjuntar
                  </VBtn>
                </template>
                <VList
                  density="compact"
                  class="minimal-menu"
                >
                  <VListItem
                    density="compact"
                    @click="openLibraryPicker"
                  >
                    <template #prepend>
                      <VIcon
                        icon="ri-folder-line"
                        size="14"
                      />
                    </template>
                    <VListItemTitle class="text-caption">
                      Desde biblioteca
                    </VListItemTitle>
                  </VListItem>
                  <VListItem
                    density="compact"
                    @click="attachFile"
                  >
                    <template #prepend>
                      <VIcon
                        icon="ri-computer-line"
                        size="14"
                      />
                    </template>
                    <VListItemTitle class="text-caption">
                      Desde este equipo
                    </VListItemTitle>
                  </VListItem>
                </VList>
              </VMenu>
              
              <VBtn
                variant="outlined"
                size="small"
                @click="scheduleEmail"
              >
                <VIcon
                  icon="ri-time-line"
                  size="14"
                  start
                />
                Programar
              </VBtn>
              
              <VMenu location="top">
                <template #activator="{ props }">
                  <VBtn 
                    variant="outlined"
                    size="small"
                    v-bind="props"
                  >
                    <VIcon
                      icon="ri-more-line"
                      size="14"
                      start
                    />
                    Opciones
                  </VBtn>
                </template>
                <VList
                  density="compact"
                  class="minimal-menu"
                >
                  <VListItem
                    density="compact"
                    @click="setEmailPriority('high')"
                  >
                    <template #prepend>
                      <VIcon
                        icon="ri-flag-line"
                        size="14"
                      />
                    </template>
                    <VListItemTitle class="text-caption">
                      Alta prioridad
                    </VListItemTitle>
                  </VListItem>
                  <VListItem
                    density="compact"
                    @click="requestReadReceipt"
                  >
                    <template #prepend>
                      <VIcon
                        icon="ri-eye-line"
                        size="14"
                      />
                    </template>
                    <VListItemTitle class="text-caption">
                      Confirmación de lectura
                    </VListItemTitle>
                  </VListItem>
                  <!-- "Desde biblioteca" removido intencionalmente -->
                </VList>
              </VMenu>
            </div>
          </div>
        </VCardText>
      </VCard>
    </VCard>
  </VDialog>

  <!-- Sistema de alertas flotantes -->
  <VSnackbar
    v-for="alert in alerts"
    :key="alert.id"
    v-model="alert.show"
    :color="getAlertColor(alert.type)"
    :timeout="3000"
    location="top right"
    variant="flat"
    class="alert-snackbar"
  >
    <VIcon
      :icon="getAlertIcon(alert.type)"
      size="16"
      class="mr-2"
    />
    {{ alert.message }}
  </VSnackbar>

  <!-- Sistema de alertas minimalista -->
  <div
    v-if="alerts.length > 0"
    class="alerts-container-mini"
  >
    <VSnackbar
      v-for="alert in alerts"
      :key="alert.id"
      v-model="alert.show"
      :color="getAlertColor(alert.type)"
      timeout="3000"
      location="top right"
      variant="flat"
      class="alert-snackbar"
    >
      {{ alert.message }}
    </VSnackbar>
  </div>

  <!-- Input de archivo oculto -->
  <input
    ref="fileInput"
    type="file"
    multiple
    style="display: none"
    @change="handleFileSelect"
  >

  <!-- Selector de biblioteca simplificado -->
  <VDialog
    v-model="showLibraryDialog"
    max-width="400"
  >
    <VCard>
      <VCardTitle class="text-subtitle-1 pa-3">
        Seleccionar desde biblioteca
      </VCardTitle>
      <VDivider />
      <VCardText class="pa-2">
        <VList density="compact">
          <VListItem 
            v-for="file in libraryFiles" 
            :key="file.id" 
            density="compact"
            @click="selectLibraryFile(file)"
          >
            <template #prepend>
              <VIcon
                icon="ri-file-line"
                size="14"
              />
            </template>
            <VListItemTitle class="text-caption">
              {{ file.name }}
            </VListItemTitle>
            <VListItemSubtitle class="text-caption">
              {{ formatFileSize(file.size) }}
            </VListItemSubtitle>
          </VListItem>
        </VList>
      </VCardText>
      <VCardActions class="pa-2">
        <VSpacer />
        <VBtn
          variant="text"
          size="small"
          @click="showLibraryDialog = false"
        >
          Cerrar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>

  <!-- Modal IA -->
  <VDialog
    v-model="showIADialog"
    max-width="900"
    scrollable
  >
    <IAComponent @close="showIADialog = false" />
  </VDialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import IAComponent from './IAComponent.vue'

// Props y Emits
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  initialData: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:modelValue', 'email-sent', 'draft-saved', 'notification'])

// Estado del diálogo
const localShowDialog = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

// Estados
const sending = ref(false)
const savingDraft = ref(false)
const autoSaving = ref(false)
const editingEmail = ref(null)
const showCcBcc = ref(false)
const textFormat = ref([])
const fileInput = ref(null)
const composeForm = ref(null)
const contentTextarea = ref(null)
const showFormattedPreview = ref(false)
const isEditing = ref(false)
const blurTimeout = ref(null)

// Sistema de alertas
const alerts = ref([])

// Estado del diálogo IA
const showIADialog = ref(false)

// Inputs separados para los campos de email
const emailToInput = ref('')
const emailCcInput = ref('')
const emailBccInput = ref('')

const openAIChat = () => {
  showIADialog.value = true
}

const handleGeneratedContent = content => {
  newEmail.value.content = content
  showAlert('Contenido generado por IA aplicado', 'success')
}

// Funciones del sistema de alertas
const showAlert = (message, type = 'info', duration = 5000) => {
  const id = Date.now() + Math.random()

  alerts.value.push({ id, message, type, show: true })
  
  if (duration > 0) {
    setTimeout(() => {
      hideAlert(id)
    }, duration)
  }
}

const hideAlert = id => {
  const index = alerts.value.findIndex(alert => alert.id === id)
  if (index > -1) {
    alerts.value.splice(index, 1)
  }
}

const getAlertColor = type => {
  const colorMap = {
    'success': 'success',
    'error': 'error',
    'warning': 'warning',
    'info': 'info',
  }
  
  return colorMap[type] || 'info'
}

const getAlertIcon = type => {
  const iconMap = {
    'success': 'ri-check-line',
    'error': 'ri-close-line',
    'warning': 'ri-alert-line',
    'info': 'ri-information-line',
  }
  
  return iconMap[type] || 'ri-information-line'
}

// Library picker state
const showLibraryDialog = ref(false)

const libraryFiles = ref([
  { id: 'lib-1', name: 'Plantilla - Contrato.pdf', size: 124000 },
  { id: 'lib-2', name: 'Imagen - Logo.png', size: 54000 },
  { id: 'lib-3', name: 'Documento - Política.docx', size: 220000 },
])

const openLibraryPicker = () => {
  showLibraryDialog.value = true
}

const selectLibraryFile = file => {
  // Simular la adición del archivo desde librería; marcamos como fromLibrary
  newEmail.value.attachments.push({ name: file.name, size: file.size, fromLibrary: true, libraryId: file.id })
  showAlert(`Archivo "${file.name}" agregado desde librería`, 'success')
  showLibraryDialog.value = false
}

// Datos del email
const newEmail = ref({
  to: [],
  cc: [],
  bcc: [],
  subject: '',
  content: '',
  priority: 'normal',
  attachments: [],
  readReceipt: false,
})

// Plantillas
const emailTemplates = ref([
  {
    id: 1,
    name: 'Reunión',
    description: 'Solicitar reunión',
    subject: 'Solicitud de reunión',
    content: 'Estimado/a,\n\nMe gustaría programar una reunión para discutir...\n\nSaludos cordiales,',
  },
  {
    id: 2,
    name: 'Seguimiento',
    description: 'Hacer seguimiento',
    subject: 'Seguimiento',
    content: 'Estimado/a,\n\nLe escribo para hacer seguimiento sobre...\n\nSaludos,',
  },
])

// Computed
const wordCount = computed(() => {
  return newEmail.value.content.trim().split(/\s+/).filter(word => word.length > 0).length
})

const characterCount = computed(() => {
  return newEmail.value.content.length
})

const canSend = computed(() => {
  return newEmail.value.to.length > 0 && 
         newEmail.value.subject.trim() !== '' && 
         newEmail.value.content.trim() !== ''
})

const isDraft = computed(() => {
  return editingEmail.value?.folder === 'drafts'
})

const totalAttachmentSize = computed(() => {
  const totalBytes = newEmail.value.attachments.reduce((sum, file) => sum + file.size, 0)
  
  return formatFileSize(totalBytes)
})

const hasFormattedContent = computed(() => {
  const content = newEmail.value.content
  
  return content.includes('**') || content.includes('*') || content.includes('<u>') || content.includes('</u>')
})

// Validaciones
const rules = {
  required: value => {
    if (Array.isArray(value)) return value.length > 0 || 'Campo obligatorio'
    
    return !!value?.trim() || 'Campo obligatorio'
  },
  emailFormat: value => {
    if (!value) return true
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    return pattern.test(value) || 'Email inválido'
  },
}

// Métodos de utilidad
const isValidEmail = email => {
  if (!email) return false
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  return pattern.test(email.trim())
}

const addEmailRecipient = () => {
  if (emailToInput.value && isValidEmail(emailToInput.value)) {
    const email = emailToInput.value.trim().toLowerCase()
    if (!newEmail.value.to.includes(email)) {
      newEmail.value.to.push(email)
      emailToInput.value = ''
    }
  }
}

const removeRecipient = index => {
  newEmail.value.to.splice(index, 1)
}

const addCcRecipient = () => {
  if (emailCcInput.value && isValidEmail(emailCcInput.value)) {
    const email = emailCcInput.value.trim().toLowerCase()
    if (!newEmail.value.cc.includes(email)) {
      newEmail.value.cc.push(email)
      emailCcInput.value = ''
    }
  }
}

const addBccRecipient = () => {
  if (emailBccInput.value && isValidEmail(emailBccInput.value)) {
    const email = emailBccInput.value.trim().toLowerCase()
    if (!newEmail.value.bcc.includes(email)) {
      newEmail.value.bcc.push(email)
      emailBccInput.value = ''
    }
  }
}

const getFileIcon = filename => {
  const ext = filename.split('.').pop().toLowerCase()

  const iconMap = {
    pdf: 'ri-file-pdf-line',
    doc: 'ri-file-word-line',
    docx: 'ri-file-word-line',
    xls: 'ri-file-excel-line',
    xlsx: 'ri-file-excel-line',
    jpg: 'ri-image-line',
    jpeg: 'ri-image-line',
    png: 'ri-image-line',
    zip: 'ri-folder-zip-line',
    txt: 'ri-file-text-line',
  }
  
  return iconMap[ext] || 'ri-file-line'
}

const getFileColor = filename => {
  const ext = filename.split('.').pop().toLowerCase()

  const colorMap = {
    pdf: 'error',
    doc: 'info',
    docx: 'info',
    xls: 'success',
    xlsx: 'success',
    jpg: 'purple',
    jpeg: 'purple',
    png: 'purple',
  }
  
  return colorMap[ext] || 'grey'
}

const formatFileSize = bytes => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Métodos de formato
const formatTextForDisplay = text => {
  if (!text) return ''
  
  let formattedText = text
  
  // Convertir markdown y HTML a formato visual
  // Negrita: **texto** -> <strong>texto</strong>
  formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  
  // Cursiva: *texto* -> <em>texto</em> (pero evitar conflicto con **)
  formattedText = formattedText.replace(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g, '<em>$1</em>')
  
  // Subrayado: <u>texto</u> -> mantener como está
  // Ya está en formato HTML correcto
  
  // Convertir saltos de línea a <br>
  formattedText = formattedText.replace(/\n/g, '<br>')
  
  return formattedText
}

const togglePreview = () => {
  // Cancelar cualquier timeout pendiente
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  showFormattedPreview.value = !showFormattedPreview.value
  isEditing.value = !showFormattedPreview.value
  
  if (!showFormattedPreview.value) {
    nextTick(() => {
      const textarea = contentTextarea.value?.$refs?.input || contentTextarea.value?.$el?.querySelector('textarea')
      if (textarea) {
        textarea.focus()
      }
    })
  }
}

const startEditing = () => {
  // Cancelar cualquier timeout pendiente
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  isEditing.value = true
  showFormattedPreview.value = false
  
  nextTick(() => {
    const textarea = contentTextarea.value?.$refs?.input || contentTextarea.value?.$el?.querySelector('textarea')
    if (textarea) {
      textarea.focus()
    }
  })
}

const focusTextarea = () => {
  startEditing()
}

const handleTextareaBlur = event => {
  // Verificar si el blur fue causado por un clic en los botones de formato o toggle
  const relatedTarget = event.relatedTarget
  if (relatedTarget && (
    relatedTarget.closest('.format-buttons') || 
    relatedTarget.closest('.preview-toggle') ||
    relatedTarget.closest('.v-toolbar')
  )) {
    // No cambiar a preview si se hizo clic en botones de formato
    return
  }
  
  // Usar timeout para permitir que otros eventos se procesen primero
  blurTimeout.value = setTimeout(() => {
    if (newEmail.value.content && hasFormattedContent.value && !isEditing.value) {
      showFormattedPreview.value = true
    }
    isEditing.value = false
  }, 200)
}

const applyFormat = format => {
  // Cancelar cualquier timeout pendiente
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  // Asegurarse de que estamos en modo edición
  isEditing.value = true
  showFormattedPreview.value = false
  
  nextTick(() => {
    const textarea = contentTextarea.value?.$refs?.input || contentTextarea.value?.$el?.querySelector('textarea')
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = newEmail.value.content.substring(start, end)
    
    // Si no hay texto seleccionado, no hacer nada
    if (start === end || !selectedText) {
      showAlert('Selecciona texto primero para aplicar formato', 'warning')
      
      return
    }
    
    let formattedText = ''
    
    switch (format) {
    case 'bold':
      formattedText = `**${selectedText}**`
      break
    case 'italic':
      formattedText = `*${selectedText}*`
      break
    case 'underline':
      formattedText = `<u>${selectedText}</u>`
      break
    default:
      formattedText = selectedText
    }
    
    // Reemplazar el texto seleccionado con el texto formateado
    const beforeSelection = newEmail.value.content.substring(0, start)
    const afterSelection = newEmail.value.content.substring(end)

    newEmail.value.content = beforeSelection + formattedText + afterSelection
    
    // Restaurar el foco y la posición del cursor
    nextTick(() => {
      textarea.focus()

      const newCursorPos = start + formattedText.length

      textarea.setSelectionRange(newCursorPos, newCursorPos)
    })
    
    showAlert(`Formato ${format === 'bold' ? 'negrita' : format === 'italic' ? 'cursiva' : 'subrayado'} aplicado`, 'success')
  })
}

const insertList = type => {
  const listItem = type === 'ul' ? '• ' : '1. '

  newEmail.value.content += '\n' + listItem
}

const insertLink = () => {
  const url = prompt('Ingrese la URL:')
  if (url) {
    newEmail.value.content += ` [enlace](${url}) `
  }
}

const applyTemplate = template => {
  newEmail.value.subject = template.subject
  newEmail.value.content = template.content
  showAlert(`Plantilla "${template.name}" aplicada`, 'info')
}

// Métodos principales
const sendEmail = async () => {
  if (!canSend.value) return

  sending.value = true
  try {
    // Determinar si hay File objects reales en attachments
    const hasFileObjects = newEmail.value.attachments.some(att => att instanceof File)

    if (hasFileObjects) {
      // Preparar FormData: files binarios + payload con metadatos/ referencias
      const formData = new FormData()

      // Construir metadata de attachments (sin los binarios) y enviar archivos
      const attachmentsMeta = []
      let fileIndex = 0
      
      newEmail.value.attachments.forEach(att => {
        if (att instanceof File) {
          // Append file binary con un nombre único para cada archivo
          const fieldName = `file_${fileIndex}`

          formData.append(fieldName, att, att.name)
          attachmentsMeta.push({ 
            name: att.name, 
            size: att.size, 
            fromLibrary: false,
            fieldName: fieldName, // Para que el backend sepa qué archivo corresponde
          })
          fileIndex++
        } else if (att.fromLibrary) {
          attachmentsMeta.push({ 
            name: att.name, 
            size: att.size, 
            fromLibrary: true, 
            libraryId: att.libraryId || att.id, 
          })
        } else {
          // Fallback por si hay objetos simples
          attachmentsMeta.push({ 
            name: att.name, 
            size: att.size, 
            fromLibrary: false, 
          })
        }
      })

      const payloadMeta = {
        to: newEmail.value.to,
        cc: newEmail.value.cc,
        bcc: newEmail.value.bcc,
        subject: newEmail.value.subject,
        content: newEmail.value.content,
        attachments: attachmentsMeta,
        priority: newEmail.value.priority,
        readReceipt: newEmail.value.readReceipt,
      }

      formData.append('payload', JSON.stringify(payloadMeta))

      // Enviar FormData (no forzamos Content-Type para que el navegador ponga el boundary)
      const response = await $api('09c87545-e7b9-4358-9110-18865b02e5db/send/mail', {
        method: 'POST',
        body: formData,
        onResponseError({ response }) {
          console.error('Error al enviar el email (respuesta del servidor):', response)
          showAlert('Error al enviar el email (servidor)', 'error')
        },
      })

      // Pequeña espera para mantener la UX similar a la anterior
      await new Promise(resolve => setTimeout(resolve, 1500))

      const sentEmail = {
        id: Date.now(),
        ...payloadMeta,
      }

      emit('email-sent', sentEmail)
      showAlert('Email enviado correctamente', 'success')
      closeComposeDialog()
    } else {
      // Ningún archivo binario: envío JSON como antes (solo metadata)
      const payload = {
        to: newEmail.value.to,
        cc: newEmail.value.cc,
        bcc: newEmail.value.bcc,
        subject: newEmail.value.subject,
        content: newEmail.value.content,
        attachments: newEmail.value.attachments.map(f => ({ name: f.name, size: f.size, fromLibrary: !!f.fromLibrary, libraryId: f.libraryId || null })),
        priority: newEmail.value.priority,
        readReceipt: newEmail.value.readReceipt,
      }

      const response = await $api('09c87545-e7b9-4358-9110-18865b02e5db/send/mail', {
        method: 'POST',
        body: payload,
        onResponseError({ response }) {
          console.error('Error al enviar el email (respuesta del servidor):', response)
          showAlert('Error al enviar el email (servidor)', 'error')
        },
      })

      await new Promise(resolve => setTimeout(resolve, 1500))

      const sentEmail = {
        id: Date.now(),
        ...payload,
      }

      emit('email-sent', sentEmail)
      showAlert('Email enviado correctamente', 'success')
      closeComposeDialog()
    }
  } catch (error) {
    console.error('Error en sendEmail:', error)
    showAlert('Error al enviar el email', 'error')
  } finally {
    sending.value = false
  }
}

const saveDraft = async () => {
  savingDraft.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    emit('draft-saved', { ...newEmail.value })
    showAlert('Borrador guardado', 'success')
  } finally {
    savingDraft.value = false
  }
}

const scheduleEmail = () => {
  showAlert('Programar envío - Próximamente', 'info')
}

const setEmailPriority = priority => {
  newEmail.value.priority = priority
  showAlert('Prioridad establecida', 'info')
}

const requestReadReceipt = () => {
  newEmail.value.readReceipt = !newEmail.value.readReceipt

  const msg = newEmail.value.readReceipt ? 'Confirmación activada' : 'Confirmación desactivada'

  showAlert(msg, 'info')
}

const insertSignature = () => {
  const signature = '\n\n---\nSaludos cordiales,\nTu nombre\nCargo\nEmpresa'

  newEmail.value.content += signature
  showAlert('Firma insertada', 'info')
}

const minimizeCompose = () => {
  showAlert('Minimizar - Próximamente', 'info')
}

const closeComposeDialog = () => {
  // Limpiar timeouts
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  if (newEmail.value.content || newEmail.value.subject || newEmail.value.to.length > 0) {
    if (confirm('¿Deseas guardar este borrador?')) {
      saveDraft()
    }
  }
  resetForm()
  localShowDialog.value = false
}

const resetForm = () => {
  // Limpiar timeouts
  if (blurTimeout.value) {
    clearTimeout(blurTimeout.value)
    blurTimeout.value = null
  }
  
  newEmail.value = {
    to: [],
    cc: [],
    bcc: [],
    subject: '',
    content: '',
    priority: 'normal',
    attachments: [],
    readReceipt: false,
  }
  emailToInput.value = ''
  emailCcInput.value = ''
  emailBccInput.value = ''
  showCcBcc.value = false
  editingEmail.value = null
  showFormattedPreview.value = false
  isEditing.value = false
}

const attachFile = () => {
  fileInput.value?.click()
}

const handleFileSelect = event => {
  const files = Array.from(event.target.files)
  const maxSize = 25 * 1024 * 1024
  const currentSize = newEmail.value.attachments.reduce((sum, file) => sum + file.size, 0)
  const newSize = files.reduce((sum, file) => sum + file.size, 0)
  
  if (currentSize + newSize > maxSize) {
    showAlert('Tamaño máximo excedido (25MB)', 'error')
    
    return
  }
  
  newEmail.value.attachments.push(...files)
  showAlert(`${files.length} archivo(s) adjunto(s)`, 'success')
  event.target.value = ''
}

const removeAttachment = index => {
  newEmail.value.attachments.splice(index, 1)
}

// Watchers
watch(() => props.modelValue, newVal => {
  if (newVal && props.initialData) {
    Object.assign(newEmail.value, props.initialData)
  }
})
</script>

<style scoped>
/* Diseño minimalista y compacto */
.compose-dialog {
  transition: all 0.2s ease;
}

.compose-card {
  border-radius: 8px !important;
  overflow: hidden;
  background: rgb(var(--v-theme-surface));
}

/* Header minimalista */
.header-section {
  background: rgb(var(--v-theme-surface));
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
}

/* Container principal compacto */
.form-container {
  padding: 16px;
  gap: 0;
  display: flex;
  flex-direction: column;
}

/* Campos de destinatarios minimalistas */
.recipient-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
  padding: 8px 0;
  gap: 8px;
}

.field-label {
  color: rgba(var(--v-theme-on-surface), 0.6);
  font-size: 0.875rem;
  min-width: 45px;
  font-weight: 500;
}

.recipient-field {
  flex: 1;
}

.recipient-field :deep(.v-field__input) {
  padding: 4px 0 !important;
  min-height: 32px !important;
}

.recipient-chips-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 50%;
}

.recipient-chip-mini {
  height: 20px !important;
  font-size: 0.75rem !important;
}

.cc-toggle {
  color: rgba(var(--v-theme-primary), 0.8);
  font-size: 0.75rem;
  padding: 0 8px;
}

/* CC/BCC row */
.cc-bcc-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
  padding: 8px 0;
  gap: 8px;
}

.cc-field {
  flex: 1;
}

.cc-field :deep(.v-field__input) {
  padding: 4px 0 !important;
  min-height: 32px !important;
}

/* Asunto minimalista */
.subject-field {
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
  padding: 8px 0;
}

.subject-field :deep(.v-field__input) {
  padding: 4px 0 !important;
  min-height: 32px !important;
  font-weight: 500;
}

/* Editor wrapper */
.editor-wrapper {
  margin-top: 12px;
  border: 1px solid rgba(var(--v-border-color), 0.08);
  border-radius: 6px;
  overflow: hidden;
  transition: all 0.2s ease;
}

.editor-wrapper:focus-within {
  border-color: rgba(var(--v-theme-primary), 0.3);
  box-shadow: 0 0 0 1px rgba(var(--v-theme-primary), 0.1);
}

/* Mini toolbar */
.mini-toolbar {
  display: flex;
  align-items: center;
  padding: 6px 8px;
  background: rgba(var(--v-theme-surface-variant), 0.05);
  border-bottom: 1px solid rgba(var(--v-border-color), 0.08);
  gap: 4px;
}

.format-buttons {
  display: flex;
  gap: 2px;
}

.format-buttons .v-btn {
  min-width: 28px !important;
  height: 28px !important;
  opacity: 0.7;
  transition: all 0.15s ease;
}

.format-buttons .v-btn:hover {
  opacity: 1;
  background: rgba(var(--v-theme-primary), 0.08);
}

.toolbar-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.toolbar-actions .v-btn {
  height: 24px !important;
  padding: 0 8px !important;
}

.ai-btn-mini {
  background: rgba(var(--v-theme-primary), 0.1) !important;
}

.ai-btn-mini:hover {
  background: rgba(var(--v-theme-primary), 0.15) !important;
}

/* Textarea minimalista */
.content-textarea-mini {
  font-size: 0.875rem !important;
  line-height: 1.5 !important;
  padding: 12px !important;
}

.content-textarea-mini :deep(.v-field__input) {
  padding: 0 !important;
}

/* Mini status bar */
.mini-status-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px 12px;
  background: rgba(var(--v-theme-surface-variant), 0.03);
  border-top: 1px solid rgba(var(--v-border-color), 0.08);
}

/* Attachments minimalista */
.attachments-mini {
  margin-top: 12px;
  padding: 8px 12px;
  background: rgba(var(--v-theme-surface-variant), 0.05);
  border-radius: 6px;
  border: 1px solid rgba(var(--v-border-color), 0.08);
}

.attachments-header-mini {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.attachment-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.attachment-chip {
  height: 22px !important;
  font-size: 0.75rem !important;
}

/* Footer de acciones */
.actions-footer {
  background: rgba(var(--v-theme-surface-variant), 0.03);
  border-top: 1px solid rgba(var(--v-border-color), 0.08);
}

.send-btn-mini {
  background: rgb(var(--v-theme-primary)) !important;
  color: white !important;
  font-weight: 500;
  text-transform: none;
  letter-spacing: normal;
  padding: 0 16px !important;
}

.send-btn-mini:hover {
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.3);
}

/* Botón de adjuntar más visible */
.attach-btn {
  border-color: rgba(var(--v-theme-primary), 0.5) !important;
  color: rgb(var(--v-theme-primary)) !important;
}

.attach-btn:hover {
  background: rgba(var(--v-theme-primary), 0.08) !important;
  border-color: rgb(var(--v-theme-primary)) !important;
}

/* Menús minimalistas */
.minimal-menu {
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
  border: 1px solid rgba(var(--v-border-color), 0.08) !important;
}

.minimal-menu .v-list-item {
  min-height: 32px !important;
  padding: 4px 12px !important;
}

.minimal-menu .v-list-item-title {
  font-size: 0.813rem !important;
}

/* Snackbar de alertas */
.alert-snackbar {
  margin-top: 8px !important;
}

.alert-snackbar :deep(.v-snackbar__wrapper) {
  min-width: 250px !important;
  max-width: 350px !important;
}

.alert-snackbar :deep(.v-snackbar__content) {
  padding: 12px 16px !important;
  font-size: 0.875rem !important;
  display: flex !important;
  align-items: center !important;
}

/* Animación de rotación */
@keyframes rotating {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.rotating {
  animation: rotating 1.5s linear infinite;
}

/* Eliminamos padding y márgenes innecesarios */
.v-field--variant-plain :deep(.v-field__overlay) {
  display: none;
}

.v-field--variant-plain :deep(.v-field__outline) {
  display: none;
}

.v-input :deep(.v-input__details) {
  display: none !important;
}

/* Responsive para móviles */
@media (max-width: 600px) {
  .compose-dialog {
    margin: 0 !important;
  }
  
  .compose-card {
    border-radius: 0 !important;
    height: 100vh;
    max-height: 100vh;
  }
  
  .form-container {
    padding: 12px;
  }
  
  .recipient-chips-inline {
    max-width: 100%;
    margin-top: 4px;
  }
  
  .mini-toolbar {
    flex-wrap: wrap;
    padding: 8px;
  }
  
  .toolbar-actions {
    width: 100%;
    justify-content: flex-end;
    margin-top: 4px;
  }
  
  .actions-footer .d-flex {
    flex-direction: column;
    gap: 8px;
  }
  
  .actions-footer .d-flex > div {
    width: 100%;
    justify-content: center;
  }
}

/* Optimizaciones adicionales para reducir espacio */
.v-btn--density-compact {
  height: 24px !important;
}

.v-btn--size-x-small {
  height: 24px !important;
  font-size: 0.75rem !important;
}

.v-btn--size-small {
  height: 32px !important;
  font-size: 0.813rem !important;
}

.v-chip--size-x-small {
  height: 20px !important;
  font-size: 0.688rem !important;
}

/* Transiciones suaves */
* {
  transition-property: background-color, border-color, opacity, transform, box-shadow;
  transition-duration: 0.15s;
  transition-timing-function: ease;
}

/* Focus states minimalistas */
.v-field:focus-within {
  color: rgb(var(--v-theme-primary));
}

button:focus-visible {
  outline: 2px solid rgba(var(--v-theme-primary), 0.2);
  outline-offset: 1px;
}

/* Hover states sutiles */
.v-btn--variant-text:hover {
  background: rgba(var(--v-theme-on-surface), 0.04);
}

.v-btn--variant-outlined:hover {
  background: rgba(var(--v-theme-primary), 0.04);
}

/* Scrollbar personalizada y minimalista */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.2);
}

/* Override específico para el placeholder del textarea: usar color secondary */
.content-textarea-mini :deep(.v-field__input input::placeholder),
.content-textarea-mini :deep(.v-field__input textarea::placeholder),
.content-textarea-mini :deep(textarea::placeholder) {
  /* Usar el color secundario del tema; ajustar opacidad si se desea */
  color: rgb(var(--v-theme-secondary)) !important;
  opacity: 0.9 !important; /* ligeramente menos opaco que el texto normal */
  -webkit-text-fill-color: rgb(var(--v-theme-secondary)) !important;
}

/* Eliminar completamente todos los degradados del textarea */
.content-textarea-mini .v-field--variant-plain .v-field__overlay,
.content-textarea-mini .v-field__overlay,
.content-textarea-mini .v-field__field,
.content-textarea-mini .v-input__control,
.content-textarea-mini .v-textarea .v-field,
.content-textarea-mini .v-field--variant-plain,
.v-field--variant-outlined .v-field__overlay,
.v-textarea .v-field__field {
  background: transparent !important;
  background-image: none !important;
  background-color: transparent !important;
}

/* Asegurar que el textarea tenga fondo sólido y texto visible */
.content-textarea-mini textarea,
.content-textarea-mini .v-field__input textarea {
  background: rgb(var(--v-theme-surface)) !important;
  background-image: none !important;
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: 1 !important;
}

/* Eliminar cualquier degradado del contenedor del editor */
.editor-wrapper,
.editor-wrapper .v-input,
.editor-wrapper .v-field {
  background: rgb(var(--v-theme-surface)) !important;
  background-image: none !important;
}

/* Si el degradado viene del contenedor, añade también */
.ai-content,
.ai-tab-content {
  background: transparent !important;
}

/* Estilos mejorados para las píldoras de archivos */
.file-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(var(--v-theme-primary), 0.08);
  border: 1px solid rgba(var(--v-theme-primary), 0.2);
  border-radius: 20px;
  transition: all 0.2s ease;
  margin: 4px;
  max-width: 300px;
}

.file-pill:hover {
  background: rgba(var(--v-theme-primary), 0.12);
  border-color: rgba(var(--v-theme-primary), 0.3);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(var(--v-theme-primary), 0.15);
}

.file-pill .file-icon {
  flex-shrink: 0;
  color: rgb(var(--v-theme-primary));
}

.file-pill .file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  color: rgb(var(--v-theme-on-surface));
}

.file-pill .file-size {
  flex-shrink: 0;
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface-variant));
  opacity: 0.7;
  margin-left: 4px;
}

.file-pill .remove-btn {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(var(--v-theme-error), 0.1);
  color: rgb(var(--v-theme-error));
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 4px;
}

.file-pill .remove-btn:hover {
  background: rgba(var(--v-theme-error), 0.2);
  transform: scale(1.1);
}

/* Para modo oscuro */
.v-theme--dark .file-pill {
  background: rgba(var(--v-theme-primary), 0.15);
  border-color: rgba(var(--v-theme-primary), 0.3);
}

.v-theme--dark .file-pill:hover {
  background: rgba(var(--v-theme-primary), 0.25);
  border-color: rgba(var(--v-theme-primary), 0.4);
}

.content-textarea-mini :deep(.v-field__field),
.content-textarea-mini :deep(.v-input__control),
.content-textarea-mini :deep(.v-textarea .v-field) {
  background: transparent !important;
  background-image: none !important;
  background-color: transparent !important;
  opacity: 1 !important;
}

/* Asegurar que el textarea tenga fondo sólido y texto visible */
.content-textarea-mini textarea,
.content-textarea-mini .v-field__input textarea,
.content-textarea-mini :deep(textarea),
.content-textarea-mini :deep(.v-field__input),
.content-textarea-mini :deep(.v-field__input textarea) {
  background: rgb(var(--v-theme-surface)) !important;
  background-image: none !important;
  background-color: rgb(var(--v-theme-surface)) !important;
  color: rgb(var(--v-theme-on-surface)) !important;
  opacity: 1 !important;
  -webkit-text-fill-color: rgb(var(--v-theme-on-surface)) !important;
}

/* Eliminar cualquier degradado del contenedor del editor */
.editor-wrapper,
.editor-wrapper .v-input,
.editor-wrapper .v-field,
.editor-wrapper :deep(.v-input),
.editor-wrapper :deep(.v-field) {
  background: rgb(var(--v-theme-surface)) !important;
  background-image: none !important;
  background-color: rgb(var(--v-theme-surface)) !important;
}

/* Forzar visibilidad del placeholder */
.content-textarea-mini :deep(.v-field__input input::placeholder),
.content-textarea-mini :deep(.v-field__input textarea::placeholder) {
  color: rgba(var(--v-theme-on-surface), 0.6) !important;
  opacity: 0.6 !important;
  -webkit-text-fill-color: rgba(var(--v-theme-on-surface), 0.6) !important;
}

/* Si el degradado viene del contenedor, añade también */
.ai-content,
.ai-tab-content {
  background: transparent !important;
}

/* Eliminar cualquier filter o mask que pueda estar causando opacidad */
.content-textarea-mini,
.content-textarea-mini *,
.content-textarea-mini :deep(*) {
  filter: none !important;
  mask: none !important;
  -webkit-mask: none !important;
}
</style>
