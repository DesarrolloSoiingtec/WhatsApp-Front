<template>
  <VCard class="add-note-component">
    <VCardItem class="pa-4">
      <VCardTitle class="d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <VIcon
            icon="ri-sticky-note-line"
            color="primary"
            size="24"
            class="mr-3"
          />
          <span class="text-h6 font-weight-medium">Notas del Usuario</span>
        </div>
        <VBtn
          icon
          variant="text"
          size="small"
          @click="closeNotePanel"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>
    </VCardItem>

    <VDivider />

    <!-- Sección para agregar nueva nota -->
    <VCardText class="pa-4">
      <div class="add-note-section mb-6">
        <h6 class="text-h6 mb-3 d-flex align-center">
          <VIcon icon="ri-add-line" size="18" color="success" class="mr-2" />
          Agregar Nueva Nota
        </h6>

        <VForm @submit.prevent="addNote">
          <VRow>
            <VCol cols="12">
              <VTextarea
                v-model="newNote.text"
                label="Contenido de la nota *"
                placeholder="Escribe aquí el contenido de tu nota..."
                variant="outlined"
                rows="3"
                :rules="[rules.required]"
                required
              />
            </VCol>

            <VCol cols="12" md="8">
              <VSelect
                v-model="newNote.categoryId"
                :items="categories"
                item-title="name"
                item-value="id"
                label="Categoría *"
                placeholder="Selecciona una categoría"
                variant="outlined"
                :rules="[rules.required]"
                required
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
            </VCol>

            <VCol cols="12" md="4" class="d-flex align-center">
              <VBtn
                color="primary"
                :loading="isAdding"
                :disabled="!isFormValid"
                @click="addNote"
                block
              >
                <VIcon icon="ri-save-line" size="16" start />
                Guardar Nota
              </VBtn>
            </VCol>
          </VRow>
        </VForm>
      </div>

      <VDivider class="mb-4" />

      <!-- Lista de notas existentes -->
      <div class="notes-list-section">
        <h6 class="text-h6 mb-3 d-flex align-center justify-space-between">
          <div class="d-flex align-center">
            <VIcon icon="ri-file-list-line" size="18" color="info" class="mr-2" />
            Notas Existentes
          </div>
          <VChip
            size="small"
            variant="tonal"
            color="primary"
          >
            {{ userNotes.length }} notas
          </VChip>
        </h6>

        <!-- Estado de carga -->
        <div v-if="isLoadingNotes" class="loading-state text-center py-8">
          <VProgressCircular
            indeterminate
            color="primary"
            size="48"
            class="mb-3"
          />
          <p class="text-body-1 text-medium-emphasis">
            Cargando notas...
          </p>
        </div>

        <!-- Estado vacío -->
        <div v-else-if="userNotes.length === 0" class="empty-state text-center py-8">
          <VIcon
            icon="ri-sticky-note-line"
            size="48"
            color="disabled"
            class="mb-3"
          />
          <p class="text-body-1 text-medium-emphasis">
            Sin notas
          </p>
          <p class="text-body-2 text-medium-emphasis">
            Agrega la primera nota usando el formulario de arriba
          </p>
        </div>

        <!-- Lista de notas -->
        <div v-else class="notes-list">
          <VCard
            v-for="note in userNotes"
            :key="note.id"
            class="note-item mb-3"
            variant="outlined"
            hover
          >
            <VCardText class="pa-3">
              <div class="mb-2">
                <VChip
                  :color="getCategoryById(note.categoryId)?.color || 'default'"
                  size="small"
                  variant="tonal"
                >
                  <VIcon
                    :icon="getCategoryById(note.categoryId)?.icon || 'ri-tag-line'"
                    :style="{ color: getCategoryById(note.categoryId)?.hexColor }"
                    size="14"
                    start
                  />
                  {{ getCategoryById(note.categoryId)?.name || 'Sin categoría' }}
                </VChip>
              </div>

              <p class="text-body-1 mb-2">{{ note.text }}</p>

              <div class="d-flex justify-space-between align-center">
                <span class="text-caption text-medium-emphasis">
                  {{ formatDate(note.createdAt) }}
                </span>
                <span class="text-caption text-medium-emphasis">
                  Por: {{ note.createdBy || 'Usuario' }}
                </span>
              </div>
            </VCardText>
          </VCard>
        </div>
      </div>
    </VCardText>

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
  </VCard>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// Props
const props = defineProps({
  userId: {
    type: String,
    default: null
  },
  currentChat: {
    type: String,
    default: null
  },
  conversationId: {
    type: [String, Number],
    default: null
  }
})

// Emits
const emit = defineEmits(['close', 'note-added', 'note-updated', 'note-deleted'])

// Variables reactivas
const isAdding = ref(false)
const newNote = ref({
  text: '',
  categoryId: null
})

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

// Categorías disponibles
const categories = ref([])

// Notas del usuario
const userNotes = ref([])

// Variable para controlar el estado de carga de notas
const isLoadingNotes = ref(false)

// Reglas de validación
const rules = {
  required: (value) => !!value || 'Este campo es obligatorio'
}

// Computed
const isFormValid = computed(() => {
  return newNote.value.text.trim() && newNote.value.categoryId
})

// Métodos
const getCategoryById = (id) => {
  return categories.value.find(cat => cat.id === id)
}

// Función para asignar iconos basados en el nombre de la categoría
const getIconForCategory = (categoryName) => {
  // Siempre usar el icono ri-pantone-fill para todas las categorías
  return 'ri-pantone-fill'
}

// Función para convertir color hex a color de Vuetify o usar directamente
const getVuetifyColor = (hexColor) => {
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

// Función para obtener color de texto contrastante
const getContrastColor = (hexColor) => {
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

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const addNote = async () => {
  if (!isFormValid.value) return

  isAdding.value = true

  try {
    // Enviar petición POST a la API
    const response = await $api(`b446d9ba-1ee7-4cf5-91b0-2ba0730c8a4d/notes`, {
      method: 'POST',
      body: {
        content: newNote.value.text.trim(),
        categoryId: newNote.value.categoryId,
        conversationId: props.conversationId
      }
    })

    console.log('Nota creada exitosamente:', response)

    // Reset form
    newNote.value = {
      text: '',
      categoryId: null
    }

    // Recargar las notas para mostrar la nueva nota creada
    await loadNotes()

    emit('note-added', response)

  } catch (error) {
    console.error('Error al agregar nota:', error)
  } finally {
    isAdding.value = false
  }
}


const closeNotePanel = () => {
  emit('close')
}

// Funciones para manejar categorías
const openAddCategoryDialog = () => {
  isAddCategoryDialogVisible.value = true
}

const closeAddCategoryDialog = () => {
  isAddCategoryDialogVisible.value = false
  newCategoryData.value = {
    name: '',
    description: '',
    color: ''
  }
  addCategoryError.value = ''
  colorMenu.value = false
}

const addCategory = async () => {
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
      newNote.value.categoryId = response.id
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
const loadCategories = async () => {
  try {
    console.info('Iniciando petición para cargar categorías...')

    const response = await $api(`3aef4f53-7979-48dc-880f-0ba8b9db9a1c/category`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de categorías:', response)
    console.info('Datos de categorías:', response.data || response)

    // Verificar si response es directamente un array o está anidado
    let apiCategories = []

    if (Array.isArray(response)) {
      apiCategories = response
      console.info('Response de categorías es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiCategories = response.data
      console.info('Datos de categorías están en response.data')
    } else if (response && response.categories && Array.isArray(response.categories)) {
      apiCategories = response.categories
      console.info('Datos de categorías están en response.categories')
    } else {
      console.warn('No se encontraron datos de categorías en la respuesta')
      console.info('Estructura de response categorías:', Object.keys(response || {}))
      return
    }

    console.info('Array de categorías:', apiCategories)
    console.info('Número de categorías:', apiCategories.length)

    if (apiCategories.length > 0) {
      // Mapear las categorías de la API al formato que necesita el componente
      categories.value = apiCategories.map(category => ({
        id: category.id,
        name: category.name,
        icon: getIconForCategory(category.name), // Asignar icono basado en el nombre
        color: getVuetifyColor(category.color), // Convertir color hex a color de Vuetify
        hexColor: category.color, // Mantener el color original para uso directo
        description: category.description
      }))

      console.info(`Se cargaron ${apiCategories.length} categorías exitosamente`)
      console.info('Categorías mapeadas:', categories.value)
    } else {
      console.warn('No hay categorías para cargar')
    }

  } catch (error) {
    console.error('Error al cargar categorías:', error)
    console.error('Detalles del error de categorías:', error.response || error.message)
    console.info('Usando categorías por defecto')
  }
}

// Función para construir el nombre completo del usuario
const buildFullUserName = (user) => {
  if (!user) return 'Usuario'

  const parts = [
    user.name,
    user.second_name,
    user.lastname,
    user.second_lastname
  ].filter(part => part && part.trim() !== '')

  return parts.length > 0 ? parts.join(' ') : 'Usuario'
}

// Función para cargar notas desde la API
const loadNotes = async () => {
  if (!props.conversationId) {
    console.warn('No hay conversationId para cargar notas')
    return
  }

  isLoadingNotes.value = true

  try {
    console.info('Iniciando petición para cargar notas de la conversación:', props.conversationId)

    const response = await $api(`b446d9ba-1ee7-4cf5-91b0-2ba0730c8a4d/notes?conversationId=${props.conversationId}`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de notas:', response)

    // Verificar si response es directamente un array o está anidado
    let apiNotes = []

    if (Array.isArray(response)) {
      apiNotes = response
      console.info('Response de notas es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiNotes = response.data
      console.info('Datos de notas están en response.data')
    } else if (response && response.notes && Array.isArray(response.notes)) {
      apiNotes = response.notes
      console.info('Datos de notas están en response.notes')
    } else {
      console.warn('No se encontraron datos de notas en la respuesta')
      console.info('Estructura de response notas:', Object.keys(response || {}))
      userNotes.value = []
      return
    }

    console.info('Array de notas:', apiNotes)
    console.info('Número de notas:', apiNotes.length)

    if (apiNotes.length > 0) {
      // Mapear las notas de la API al formato que necesita el componente
      userNotes.value = apiNotes.map(note => ({
        id: note.id,
        text: note.content || note.text,
        categoryId: note.categoryId || note.category_id,
        createdAt: note.createdAt || note.created_at,
        createdBy: buildFullUserName(note.user)
      }))

      console.info(`Se cargaron ${apiNotes.length} notas exitosamente`)
      console.info('Notas mapeadas:', userNotes.value)
    } else {
      // Limpiar notas si no hay datos
      userNotes.value = []
      console.info('No hay notas para esta conversación')
    }

  } catch (error) {
    console.error('Error al cargar notas:', error)
    console.error('Detalles del error de notas:', error.response || error.message)
    // En caso de error, limpiar las notas
    userNotes.value = []
  } finally {
    isLoadingNotes.value = false
  }
}

// Cargar datos al montar el componente
onMounted(async () => {
  console.log('Componente AddNote montado para usuario:', props.userId)
  console.log('Conversación ID:', props.conversationId)

  // Cargar categorías desde la API
  await loadCategories()

  // Cargar notas existentes desde la API
  await loadNotes()
})
</script>

<style scoped>
.add-note-component {
  max-height: 80vh;
  overflow: hidden;
}

.notes-list {
  max-height: 400px;
  overflow-y: auto;
}

.note-item {
  transition: all 0.2s ease;
}

.note-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-state {
  padding: 2rem;
}

.loading-state {
  padding: 2rem;
}

/* Scrollbar personalizada */
.notes-list::-webkit-scrollbar {
  width: 6px;
}

.notes-list::-webkit-scrollbar-track {
  background: transparent;
}

.notes-list::-webkit-scrollbar-thumb {
  background: rgba(var(--v-theme-on-surface), 0.2);
  border-radius: 3px;
}

.notes-list::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--v-theme-on-surface), 0.3);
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