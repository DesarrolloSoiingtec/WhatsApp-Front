<template>
  <!-- Panel de Notas del Contacto -->
  <div
    v-if="modelValue"
    class="profile-panel"
  >
    <div class="profile-panel-content">
      <!-- Header del panel -->
      <div class="profile-panel-header">
        <VBtn
          icon
          variant="text"
          size="small"
          class="back-btn"
          @click="closeModal"
        >
          <VIcon
            icon="ri-arrow-left-line"
            size="20"
          />
        </VBtn>
        <span class="profile-panel-title">Notas del contacto</span>
      </div>

      <VDivider />

      <!-- Contenido del panel -->
      <div class="profile-panel-scroll">
        <!-- Información del contacto -->
        <div class="contact-info-header">
          <VAvatar
            size="50"
            color="primary"
            class="contact-avatar"
          >
            <span class="avatar-text">
              {{ contact ? getInitials(contact.number, contact) : 'U' }}
            </span>
          </VAvatar>
          <div class="contact-details">
            <div class="contact-name">{{ contact?.contact_name || 'Sin nombre' }}</div>
            <div class="contact-phone">+{{ contact?.number }}</div>
          </div>
        </div>

        <VDivider class="my-4" />

        <!-- Formulario para agregar nueva nota -->
        <div class="add-note-section">
          <VTextarea
            v-model="newNote"
            variant="outlined"
            label="Contenido de la nota *"
            placeholder="Escribe una nota sobre este contacto..."
            rows="4"
            hide-details="auto"
            :disabled="savingNote"
            class="mb-4 note-textarea"
            :class="{ 'loading-field': savingNote }"
          />

          <VSelect
            v-model="selectedCategoryId"
            :items="categories"
            item-title="name"
            item-value="id"
            label="Categoría *"
            placeholder="Selecciona una categoría"
            variant="outlined"
            :disabled="savingNote"
            class="mb-4 category-select"
            :class="{ 'loading-field': savingNote }"
          >
            <template #item="{ props, item }">
              <VListItem v-bind="props">
                <template #prepend>
                  <VIcon
                    :icon="item.raw.icon"
                    :style="{ color: item.raw.hexColor || item.raw.color }"
                    size="20"
                  />
                </template>
              </VListItem>
            </template>

            <template #no-data>
              <VListItem>
                <VListItemTitle class="text-medium-emphasis text-center py-2">
                  Categorías no disponibles
                </VListItemTitle>
              </VListItem>
            </template>

            <template #append-item>
              <VDivider class="my-2" />
              <VListItem
                class="add-category-item"
                @click="openAddCategoryDialog"
              >
                <template #prepend>
                  <VIcon
                    icon="ri-add-line"
                    size="18"
                    color="primary"
                  />
                </template>
                <VListItemTitle class="text-primary">
                  Añadir categoría
                </VListItemTitle>
              </VListItem>
            </template>
          </VSelect>

          <div class="add-note-actions">
            <VBtn
              color="primary"
              variant="flat"
              size="default"
              :loading="savingNote"
              :disabled="!newNote.trim() || !selectedCategoryId || savingNote"
              @click="addNote"
              class="save-note-btn"
            >
              <template #prepend>
                <VIcon
                  :icon="savingNote ? 'ri-loader-4-line' : 'ri-save-line'"
                  :class="{ 'spinning': savingNote }"
                  size="16"
                />
              </template>
              {{ savingNote ? 'Guardando...' : 'Guardar nota' }}
            </VBtn>
          </div>
        </div>

        <VDivider class="my-4" />

        <!-- Lista de notas -->
        <div class="notes-section">
          <div class="section-header">
            <div class="section-title">
              <VIcon
                icon="ri-sticky-note-line"
                size="18"
                class="mr-2"
              />
              Historial de notas
            </div>
            <VChip
              size="small"
              variant="tonal"
              color="primary"
              class="notes-count-chip"
            >
              {{ notes.length }}
            </VChip>
          </div>

          <div
            v-if="loadingNotes"
            class="loading-container"
          >
            <VProgressCircular
              indeterminate
              color="primary"
              size="32"
            />
            <span class="loading-text">Cargando notas...</span>
          </div>

          <div
            v-else-if="notes.length === 0"
            class="empty-notes"
          >
            <VIcon
              icon="ri-sticky-note-line"
              size="48"
              class="empty-icon"
            />
            <div class="empty-title">No hay notas</div>
            <div class="empty-description">
              Aún no se han agregado notas para este contacto
            </div>
          </div>

          <div
            v-else
            class="notes-list"
          >
            <VCard
              v-for="note in notes"
              :key="note.id"
              class="note-card"
              variant="outlined"
            >
              <!-- Header de la nota con categoría -->
              <div class="note-card-header">
                <VChip
                  size="x-small"
                  :style="{ 
                    backgroundColor: getCategoryById(note.categoryId)?.hexColor + '20',
                    color: getCategoryById(note.categoryId)?.hexColor
                  }"
                  class="category-badge"
                >
                  <VIcon
                    :icon="getCategoryById(note.categoryId)?.icon || 'ri-tag-line'"
                    size="14"
                    start
                  />
                  {{ getCategoryById(note.categoryId)?.name || 'Sin categoría' }}
                </VChip>
                
                <div class="note-time">
                  <VIcon
                    icon="ri-time-line"
                    size="14"
                    class="mr-1"
                  />
                  {{ formatDate(note.created_at) }}
                </div>
              </div>

              <!-- Contenido de la nota -->
              <div class="note-card-content">
                {{ note.content }}
              </div>

              <!-- Footer con autor -->
              <div class="note-card-footer">
                <div class="author-info">
                  <VAvatar
                    size="24"
                    color="primary"
                    variant="tonal"
                    class="author-avatar"
                  >
                    <span class="author-initials">
                      {{ getAuthorInitials(note.author) }}
                    </span>
                  </VAvatar>
                  <span class="author-name">{{ note.author }}</span>
                </div>
              </div>
            </VCard>
          </div>
        </div>
      </div>
    </div>

    <!-- Dialogo para añadir nueva categoría -->
    <VDialog
      v-model="isAddCategoryDialogVisible"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h6">Añadir Categoría</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="closeAddCategoryDialog"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText class="pa-4 pt-0">
          <VAlert
            v-if="addCategoryError"
            color="error"
            icon="ri-error-warning-line"
            variant="tonal"
            class="mb-3"
          >
            {{ addCategoryError }}
          </VAlert>

          <VTextField
            v-model="newCategoryData.name"
            label="Nombre de la categoría *"
            placeholder="Ej: Recordatorios"
            required
            class="mb-3"
            @keydown.enter="addCategory"
          />

          <VTextarea
            v-model="newCategoryData.description"
            label="Descripción (opcional)"
            placeholder="Descripción de la categoría"
            rows="3"
            class="mb-3"
          />

          <VMenu
            v-model="colorMenu"
            :close-on-content-click="false"
            max-width="300"
            offset-y
          >
            <template #activator="{ props }">
              <VTextField
                v-bind="props"
                label="Color *"
                readonly
                :value="newCategoryData.color || 'Seleccionar color'"
                class="mb-3 v-color-textfield"
                append-inner-icon="ri-palette-line"
                :style="newCategoryData.color ? { backgroundColor: newCategoryData.color, color: getContrastColor(newCategoryData.color) } : {}"
              />
            </template>
            <VColorPicker
              v-model="newCategoryData.color"
              show-swatches
              mode="hexa"
              hide-inputs
              width="300"
            />
          </VMenu>
        </VCardText>
        <VCardActions class="pa-4 pt-0">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            class="me-3"
            @click="closeAddCategoryDialog"
          >
            <VIcon
              start
              icon="ri-close-line"
            />
            Cancelar
          </VBtn>
          <VBtn
            color="primary"
            :disabled="!newCategoryData.name.trim() || !newCategoryData.color"
            :loading="isCreatingCategory"
            @click="addCategory"
          >
            <VIcon
              start
              icon="ri-add-line"
            />
            Añadir
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, defineProps, defineEmits, onMounted, watch } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  contact: {
    type: Object,
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:modelValue'])

// Estados reactivos
const notes = ref([])
const newNote = ref('')
const savingNote = ref(false)
const loadingNotes = ref(false)
const categories = ref([])
const selectedCategoryId = ref(null)

// Variables para crear nueva categoría
const isAddCategoryDialogVisible = ref(false)
const newCategoryData = ref({
  name: '',
  description: '',
  color: ''
})
const addCategoryError = ref('')
const colorMenu = ref(false)
const isCreatingCategory = ref(false)

// Función para cerrar el modal
function closeModal() {
  emit('update:modelValue', false)
}

// Función para obtener las iniciales del contacto
function getInitials(numero, contact) {
  const displayName = getDisplayName(numero, contact)

  if (displayName && /[a-zA-Z]/.test(displayName)) {
    const words = displayName.split(' ')
    if (words.length >= 2) {
      return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
    }
    return displayName.substring(0, 2).toUpperCase()
  }

  return displayName.substring(0, 2).toUpperCase()
}

// Función para obtener el nombre a mostrar
function getDisplayName(numero, contact) {
  if (contact && contact.contact_name) {
    return contact.contact_name
  }
  return numero?.replace('@s.whatsapp.net', '').replace(':', '') || 'Usuario'
}

// Función para obtener iniciales del autor
function getAuthorInitials(authorName) {
  if (!authorName) return 'U'

  const words = authorName.split(' ')
  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
  }
  return authorName.substring(0, 2).toUpperCase()
}

// Función para formatear fecha
function formatDate(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now - date)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return `Hoy ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`
  } else if (diffDays === 1) {
    return `Ayer ${date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`
  } else if (diffDays < 7) {
    return `${diffDays} días atrás`
  } else {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}

// Función para construir el nombre completo del usuario
function buildFullUserName(user) {
  if (!user) return 'Usuario'

  const parts = [
    user.name,
    user.second_name,
    user.lastname,
    user.second_lastname
  ].filter(part => part && part.trim() !== '')

  return parts.length > 0 ? parts.join(' ') : 'Usuario'
}

// Función para asignar iconos basados en el nombre de la categoría
function getIconForCategory(categoryName) {
  // Siempre usar el icono ri-pantone-fill para todas las categorías
  return 'ri-pantone-fill'
}

// Función para convertir color hex a color de Vuetify o usar directamente
function getVuetifyColor(hexColor) {
  if (!hexColor) return 'primary'

  // Si es un color hexadecimal, convertir a colores de Vuetify aproximados
  const hex = hexColor.toLowerCase()

  if (hex.includes('#f44336') || hex.includes('#e53935')) return 'error'      // Rojo
  if (hex.includes('#4caf50') || hex.includes('#43a047')) return 'success'    // Verde
  if (hex.includes('#ff9800') || hex.includes('#fb8c00')) return 'warning'    // Naranja
  if (hex.includes('#2196f3') || hex.includes('#1e88e5')) return 'primary'    // Azul
  if (hex.includes('#9c27b0') || hex.includes('#8e24aa')) return 'secondary'  // Morado
  if (hex.includes('#00bcd4') || hex.includes('#00acc1')) return 'info'       // Cyan

  // Si no coincide con ningún color estándar, usar 'primary' por defecto
  return 'primary'
}

// Función para obtener categoría por ID
function getCategoryById(id) {
  return categories.value.find(cat => cat.id === id)
}

// Función para obtener color de texto contrastante
function getContrastColor(hexColor) {
  if (!hexColor) return '#000000'

  // Convertir hex a RGB
  const hex = hexColor.replace('#', '')
  const r = parseInt(hex.substr(0, 2), 16)
  const g = parseInt(hex.substr(2, 2), 16)
  const b = parseInt(hex.substr(4, 2), 16)

  // Calcular luminancia
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255

  // Retornar blanco o negro basado en la luminancia
  return luminance > 0.5 ? '#000000' : '#ffffff'
}

// Funciones para manejar categorías
function openAddCategoryDialog() {
  isAddCategoryDialogVisible.value = true
}

function closeAddCategoryDialog() {
  isAddCategoryDialogVisible.value = false
  newCategoryData.value = {
    name: '',
    description: '',
    color: ''
  }
  addCategoryError.value = ''
  colorMenu.value = false
}

async function addCategory() {
  // Limpiar errores previos
  addCategoryError.value = ''

  // Validaciones
  if (!newCategoryData.value.name.trim()) {
    addCategoryError.value = 'El nombre de la categoría es requerido.'
    return
  }

  if (newCategoryData.value.name.length > 255) {
    addCategoryError.value = 'El nombre no puede exceder 255 caracteres.'
    return
  }

  if (newCategoryData.value.description && newCategoryData.value.description.length > 500) {
    addCategoryError.value = 'La descripción no puede exceder 500 caracteres.'
    return
  }

  if (!newCategoryData.value.color) {
    addCategoryError.value = 'El color es requerido.'
    return
  }

  // Verificar si la categoría ya existe
  if (categories.value.some(cat => cat.name.toLowerCase() === newCategoryData.value.name.trim().toLowerCase())) {
    addCategoryError.value = 'Esta categoría ya existe.'
    return
  }

  isCreatingCategory.value = true

  try {
    console.info('Creando nueva categoría:', newCategoryData.value)

    // Crear la categoría en el servidor con POST
    const response = await $api(`3aef4f53-7979-48dc-880f-0ba8b9db9a1c/category`, {
      method: 'POST',
      body: {
        name: newCategoryData.value.name.trim(),
        description: newCategoryData.value.description.trim() || null,
        color: newCategoryData.value.color
      }
    })

    console.info('Categoría creada exitosamente:', response)

    // Recargar las categorías después de crear una nueva
    await loadCategories()

    // Seleccionar automáticamente la nueva categoría usando su ID
    if (response && response.id) {
      selectedCategoryId.value = response.id
    }

    // Cerrar el diálogo
    closeAddCategoryDialog()

  } catch (error) {
    console.error('Error al crear categoría:', error)
    addCategoryError.value = error.response?.data?.message || 'Error al crear la categoría.'
  } finally {
    isCreatingCategory.value = false
  }
}

// Función para cargar categorías desde la API
async function loadCategories() {
  try {
    console.info('Iniciando petición para cargar categorías...')

    const response = await $api(`3aef4f53-7979-48dc-880f-0ba8b9db9a1c/category`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de categorías:', response)

    // Verificar si response es directamente un array o está anidado
    let apiCategories = []

    if (Array.isArray(response)) {
      apiCategories = response
    } else if (response && response.data && Array.isArray(response.data)) {
      apiCategories = response.data
    } else if (response && response.categories && Array.isArray(response.categories)) {
      apiCategories = response.categories
    } else {
      console.warn('No se encontraron datos de categorías en la respuesta')
      return
    }

    if (apiCategories.length > 0) {
      // Mapear las categorías de la API al formato que necesita el componente
      categories.value = apiCategories.map(category => ({
        id: category.id,
        name: category.name,
        icon: getIconForCategory(category.name),
        color: getVuetifyColor(category.color),
        hexColor: category.color,
        description: category.description
      }))

      console.info(`Se cargaron ${apiCategories.length} categorías exitosamente`)
    }

  } catch (error) {
    console.error('Error al cargar categorías:', error)
  }
}

// Función para cargar notas del contacto
async function loadNotes() {
  if (!props.contact || !props.contact.id) return

  loadingNotes.value = true

  try {
    console.info('Iniciando petición para cargar notas de la conversación:', props.contact.id)

    const response = await $api(`b446d9ba-1ee7-4cf5-91b0-2ba0730c8a4d/notes?conversationId=${props.contact.id}`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de notas:', response)

    // Verificar si response es directamente un array o está anidado
    let apiNotes = []

    if (Array.isArray(response)) {
      apiNotes = response
    } else if (response && response.data && Array.isArray(response.data)) {
      apiNotes = response.data
    } else if (response && response.notes && Array.isArray(response.notes)) {
      apiNotes = response.notes
    } else {
      console.warn('No se encontraron datos de notas en la respuesta')
      notes.value = []
      return
    }

    if (apiNotes.length > 0) {
      // Mapear las notas de la API al formato que necesita el componente
      notes.value = apiNotes.map(note => ({
        id: note.id,
        content: note.content || note.text,
        categoryId: note.categoryId || note.category_id,
        created_at: note.createdAt || note.created_at,
        author: buildFullUserName(note.user)
      }))

      console.info(`Se cargaron ${apiNotes.length} notas exitosamente`)
    } else {
      notes.value = []
    }

  } catch (error) {
    console.error('Error al cargar notas:', error)
    notes.value = []
  } finally {
    loadingNotes.value = false
  }
}

// Función para agregar una nueva nota
async function addNote() {
  if (!props.contact || !newNote.value.trim() || !selectedCategoryId.value || savingNote.value) return

  savingNote.value = true

  try {
    const response = await $api(`b446d9ba-1ee7-4cf5-91b0-2ba0730c8a4d/notes`, {
      method: 'POST',
      body: {
        content: newNote.value.trim(),
        categoryId: selectedCategoryId.value,
        conversationId: props.contact.id
      }
    })

    console.log('Nota creada exitosamente:', response)

    // Reset form
    newNote.value = ''
    selectedCategoryId.value = null

    // Recargar las notas para mostrar la nueva nota creada
    await loadNotes()

    console.log('Nota agregada exitosamente')
  } catch (error) {
    console.error('Error agregando nota:', error)
    alert(`Error al agregar la nota: ${error.message || error}`)
  } finally {
    savingNote.value = false
  }
}


// Cargar notas al montar el componente
onMounted(async () => {
  console.log('Componente Notes montado para contacto:', props.contact)

  // Cargar categorías desde la API
  await loadCategories()

  if (props.contact) {
    await loadNotes()
  }
})

// Watchear cambios en el contacto para recargar notas
watch(() => props.contact, async (newContact) => {
  if (newContact) {
    await loadNotes()
  }
})
</script>

<style scoped>
/* Variables de WhatsApp */
:root {
  --whatsapp-border: #e9edef;
  --whatsapp-text-gray: #667781;
  --note-bg: #ffffff;
  --note-border: #e0e0e0;
  --note-shadow: rgba(0, 0, 0, 0.05);
}

/* Theme dark adjustments */
.v-theme--dark {
  --note-bg: #1e1e1e;
  --note-border: #333333;
  --note-shadow: rgba(0, 0, 0, 0.3);
}

.profile-panel {
  position: absolute;
  top: 0;
  right: 0;
  width: 420px;
  height: 100%;
  background: rgb(var(--v-theme-background));
  border-left: 1px solid var(--whatsapp-border);
  z-index: 20;
  box-shadow: -2px 0 12px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  animation: slideInRight 0.3s ease-out;
  overflow: hidden;
}

.profile-panel-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.profile-panel-header {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgb(var(--v-theme-background));
  border-bottom: 1px solid var(--whatsapp-border);
}

.profile-panel-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.profile-panel-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: rgb(var(--v-theme-background));
}

/* Contact Info Section - FIX VISIBILITY */
.contact-info-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px;
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
}

.contact-details {
  flex: 1;
}

.contact-name {
  font-weight: 600;
  font-size: 1rem;
  color: rgb(var(--v-theme-on-surface)) !important;
  /* Ensure visibility in both themes */
}

.contact-phone {
  font-size: 0.875rem;
  margin-top: 2px;
  opacity: 0.8;
}

/* Add Note Section */
.add-note-section {
  background: rgb(var(--v-theme-surface));
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.note-textarea :deep(.v-field) {
  background: rgb(var(--v-theme-background));
}

.category-select :deep(.v-field) {
  background: rgb(var(--v-theme-background));
}

.add-note-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

/* Notes Section Header */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  font-weight: 600;
  font-size: 1rem;
  color: rgb(var(--v-theme-on-surface));
}

.notes-count-chip {
  font-weight: 600;
  min-width: 32px;
  height: 24px;
}

/* Loading and Empty States */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 12px;
}

.loading-text {
  font-size: 0.875rem;
  color: rgb(var(--v-theme-secondary));
  opacity: 0.7;
}

.empty-notes {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
}

.empty-icon {
  color: rgb(var(--v-theme-primary));
  opacity: 0.7;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin-bottom: 8px;
}

.empty-description {
  font-size: 0.875rem;
  color: rgb(var(--v-theme-secondary));
  opacity: 0.8;
}

/* Notes List */
.notes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Note Card Design */
.note-card {
  background: rgb(var(--v-theme-surface));
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s ease;
  border: 1px solid rgba(var(--v-theme-outline), 0.08);
}

.note-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--note-shadow);
  border-color: rgba(var(--v-theme-primary), 0.2);
}

.note-card-header {
  padding: 12px 16px;
  background: rgba(var(--v-theme-primary), 0.03);
  border-bottom: 1px solid rgba(var(--v-theme-outline), 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.category-badge {
  font-weight: 600;
  letter-spacing: 0.025em;
  border: none;
  padding: 0 10px;
  height: 22px;
}

.category-badge .v-chip__content {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* FIX DATE VISIBILITY */
.note-time {
  display: flex;
  align-items: center;
  font-size: 0.75rem;
  color: rgb(var(--v-theme-on-surface)) !important;
  /* Better visibility */
  opacity: 0.7;
  white-space: nowrap;
  font-weight: 500;
}

.note-card-content {
  padding: 16px;
  font-size: 0.9rem;
  line-height: 1.6;
  color: rgb(var(--v-theme-on-surface));
  white-space: pre-wrap;
  word-wrap: break-word;
  background: rgb(var(--v-theme-surface));
}

.note-card-footer {
  padding: 12px 16px;
  background: rgba(var(--v-theme-primary), 0.02);
  border-top: 1px solid rgba(var(--v-theme-outline), 0.08);
}

.author-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.author-avatar {
  flex-shrink: 0;
  font-weight: 600;
}

.author-initials {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
}

/* FIX AUTHOR NAME VISIBILITY */
.author-name {
  font-weight: 500;
  font-size: 0.85rem;
  color: rgb(var(--v-theme-on-surface)) !important;
  /* Better visibility */
  opacity: 0.8;
}

.avatar-text {
  font-size: 1.25rem;
  font-weight: 600;
}

/* Save Button */
.save-note-btn {
  min-width: 140px;
  height: 40px;
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.save-note-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.save-note-btn .v-btn__content {
  gap: 8px;
}

/* Animations */
.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Scrollbar Styling */
.profile-panel-scroll::-webkit-scrollbar {
  width: 6px;
}

.profile-panel-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.profile-panel-scroll::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.profile-panel-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
}

/* Theme-specific improvements for better contrast */
.v-theme--dark .contact-name,
.v-theme--dark .contact-phone,
.v-theme--dark .note-time,
.v-theme--dark .author-name {
  text-shadow: none;
}

.v-theme--light .contact-name,
.v-theme--light .contact-phone,
.v-theme--light .note-time,
.v-theme--light .author-name {
  text-shadow: none;
}

/* Estilos para el color picker */
.v-color-textfield {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.v-color-textfield:hover {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.add-category-item {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.add-category-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.05);
}
</style>
