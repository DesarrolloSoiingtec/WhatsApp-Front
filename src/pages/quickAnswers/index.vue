<template>
  <div>
    <VCard title="Respuestas Rápidas">
      <VCardText class="d-flex flex-wrap gap-4">
        <div
          class="d-flex align-center justify-space-between"
          style="width: 100%"
        >
          <div>
            <!-- 👉 Search  -->
            <VTextField 
              v-model="searchQuery" 
              placeholder="Buscar respuesta rápida" 
              style="inline-size: 300px;"
              density="compact" 
              clearable
              prepend-inner-icon="ri-search-line"
              @update:model-value="filterData"
            />
          </div>
          <div>
            <VBtn
              color="primary"
              prepend-icon="ri-add-line"
              @click="isAddDialogVisible = true"
            >
              Crear Respuesta
            </VBtn>
          </div>
        </div>
        <!-- Counter pill -->
        <div class="d-flex align-center">
          <span class="text-sm me-2">Total de registros:</span>
          <VChip
            color="primary"
            size="small"
          >
            {{ filteredData.length }}
          </VChip>
        </div>
      </VCardText>
      <VCardText>
        <VDataTable
          :headers="headers"
          :items="filteredData"
          :items-per-page="5"
          class="text-no-wrap"
        >
          <template #item.title="{ item }">
            <div class="d-flex align-center">
              <VIcon 
                v-if="item.emoji" 
                :icon="item.emoji" 
                size="16" 
                class="me-2"
              />
              <span>{{ item.quick_reply?.name || item.title }}</span>
            </div>
          </template>
          <template #item.content="{ item }">
            <div>
              {{ truncateText(item.quick_reply?.content || item.content, 50) }}
            </div>
          </template>
          <template #item.category="{ item }">
            <VChip
              size="small"
              variant="tonal"
              :style="getCategoryStyle(item)"
            >
              {{ item.category?.name || item.category }}
            </VChip>
          </template>
          <template #item.visibility="{ item }">
            <VChip
              :color="getVisibilityColor(item)"
              size="small"
              variant="tonal"
            >
              {{ getVisibilityText(item) }}
            </VChip>
          </template>
          <template #item.actions="{ item }">
            <div class="d-flex gap-2">
              <VBtn
                size="small"
                color="primary"
                icon
                variant="text"
                title="Editar"
                @click="editResponse(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-edit-line"
                />
              </VBtn>
              <VBtn
                v-if="item.quick_reply?.is_active !== false"
                size="small"
                color="error"
                icon
                variant="text"
                title="Eliminar"
                @click="openDeleteDialog(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-delete-bin-6-line"
                />
              </VBtn>
              <VBtn
                v-else
                size="small"
                color="success"
                icon
                variant="text"
                title="Reactivar"
                @click="openReactivateDialog(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-checkbox-circle-line"
                />
              </VBtn>
            </div>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>

    <!-- Dialogo para crear respuesta rápida -->
    <VDialog
      v-model="isAddDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Crear Respuesta Rápida</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="isAddDialogVisible = false"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText class="pa-4 pt-0">
          <VForm @submit.prevent="addResponse">
            <VAlert
              v-if="addResponseError"
              color="error"
              icon="ri-error-warning-line"
              variant="tonal"
              class="mb-3"
            >
              {{ addResponseError }}
            </VAlert>
            <VTextField
              v-model="newResponse.name"
              label="Título"
              placeholder="Ej: Saludo de buenos días"
              required
              class="mb-3"
            />
            <VTextarea
              v-model="newResponse.content"
              label="Contenido"
              placeholder="Ej: Buenos días, ¿cómo estás?"
              required
              rows="3"
              class="mb-3"
            />
            <VSelect
              v-model="newResponse.category"
              :items="categoryOptions"
              label="Categoría"
              required
              class="mb-3"
            >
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
            <VSelect
              v-model="newResponse.visibility"
              :items="visibilityOptions"
              label="Visibilidad"
              required
              class="mb-3"
            />
          </VForm>
        </VCardText>
        <VCardActions class="pa-4 pt-0">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            class="me-3"
            @click="isAddDialogVisible = false"
          >
            <VIcon
              start
              icon="ri-close-line"
            />
            Cancelar
          </VBtn>
          <VBtn
            color="primary"
            @click="addResponse"
          >
            <VIcon
              start
              icon="ri-save-line"
            />
            Guardar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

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
                label="Color"
                readonly
                :value="newCategoryData.color"
                class="mb-3 v-color-textfield"
                append-inner-icon="ri-palette-line"
                :style="{ backgroundColor: newCategoryData.color || '#fff' }"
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

    <!-- Dialogo para editar respuesta rápida -->
    <VDialog
      v-model="isEditDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Editar Respuesta Rápida</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="isEditDialogVisible = false"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText class="pa-4 pt-0">
          <VForm @submit.prevent="updateResponse">
            <VTextField
              v-model="editingResponse.title"
              label="Título"
              required
              class="mb-3"
            />
            <VTextarea
              v-model="editingResponse.content"
              label="Contenido"
              required
              rows="3"
              class="mb-3"
            />
            <VSelect
              v-model="editingResponse.category"
              :items="categoryOptions"
              label="Categoría"
              required
              class="mb-3"
            />
            <VTextField
              v-model="editingResponse.emoji"
              label="Emoji (opcional)"
              class="mb-3"
            />
            <VSelect
              v-model="editingResponse.is_active"
              :items="[{ title: 'Activo', value: true }, { title: 'Inactivo', value: false }]"
              label="Estado"
              required
              class="mb-3"
            />
            <VSelect
              v-model="editingResponse.is_private"
              :items="[{ title: 'Pública', value: false }, { title: 'Privada', value: true }]"
              label="Visibilidad"
              required
              class="mb-3"
            />
          </VForm>
        </VCardText>
        <VCardActions class="pa-4 pt-0">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            class="me-3"
            @click="isEditDialogVisible = false"
          >
            <VIcon
              start
              icon="ri-close-line"
            />
            Cancelar
          </VBtn>
          <VBtn
            color="primary"
            @click="updateResponse"
          >
            <VIcon
              start
              icon="ri-save-line"
            />
            Guardar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo de confirmación para desactivar -->
    <VDialog
      v-model="isDeactivateDialogVisible"
      max-width="400"
      persistent
    >
      <VCard
        class="text-center pa-6"
        style="border-radius: 16px;"
      >
        <VCardTitle
          class="justify-center text-h5 font-weight-bold"
          style="margin-bottom: 12px;"
        >
          Confirmación
        </VCardTitle>
        <VCardText
          class="mb-2"
          style="margin-bottom: 18px;"
        >
          <div style="margin-bottom: 8px;">
            ¿Está seguro que desea desactivar la respuesta rápida <strong>{{ responseToDeactivate?.title }}</strong>?
          </div>
          <div
            class="text-caption"
            style="color: #b0b0b0;"
          >
            Esta acción puede revertirse pero dejará de estar disponible para usar.
          </div>
        </VCardText>
        <VCardActions
          class="justify-center"
          style="gap: 24px; margin-top: 10px;"
        >
          <VBtn
            variant="text"
            color="error"
            @click="isDeactivateDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="success"
            :loading="isLoading"
            @click="deactivateResponse"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo de confirmación para reactivar -->
    <VDialog
      v-model="isReactivateDialogVisible"
      max-width="400"
      persistent
    >
      <VCard
        class="text-center pa-2"
        style="border-radius: 16px;"
      >
        <VCardTitle class="justify-center text-h5 font-weight-bold mb-1">
          Confirmación
        </VCardTitle>
        <VCardText class="mb-1">
          <div class="mb-1">
            ¿Está seguro que desea reactivar la respuesta rápida <strong>{{ responseToReactivate?.title }}</strong>?
          </div>
        </VCardText>
        <VCardActions
          class="justify-center"
          style="gap: 20px;"
        >
          <VBtn
            variant="text"
            color="error"
            @click="isReactivateDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="success"
            :loading="isLoading"
            @click="reactivateResponse"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo de confirmación para eliminar definitivamente -->
    <VDialog
      v-model="isDeleteDialogVisible"
      max-width="450"
      persistent
    >
      <VCard
        class="text-center pa-6"
        style="border-radius: 16px;"
      >
        <div class="mb-4">
          <VIcon
            icon="ri-delete-bin-6-line"
            size="64"
            color="error"
          />
        </div>
        <VCardTitle class="justify-center text-h5 font-weight-bold mb-3">
          Eliminar Definitivamente
        </VCardTitle>
        <VCardText class="mb-4">
          <div class="mb-3">
            ¿Está seguro que desea eliminar definitivamente la respuesta rápida 
            <strong>{{ responseToDelete?.quick_reply?.name || responseToDelete?.title }}</strong>?
          </div>
          <VAlert 
            color="error" 
            variant="tonal" 
            density="compact"
            class="text-start"
          >
            <strong>¡Atención!</strong> Esta acción no se puede deshacer.
          </VAlert>
        </VCardText>
        <VCardActions
          class="justify-center"
          style="gap: 16px;"
        >
          <VBtn 
            variant="outlined" 
            color="secondary" 
            :disabled="isLoading"
            @click="isDeleteDialogVisible = false"
          >
            <VIcon
              start
              icon="ri-close-line"
            />
            Cancelar
          </VBtn>
          <VBtn 
            color="error" 
            :loading="isLoading" 
            @click="deleteResponse"
          >
            <VIcon
              start
              icon="ri-delete-bin-6-line"
            />
            Eliminar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

// Estado para mostrar error en el formulario de creación
const addResponseError = ref('')

// Referencias para la funcionalidad
const quickResponses = ref([])
const searchQuery = ref('')
const isAddDialogVisible = ref(false)

const newResponse = ref({
  name: '',
  content: '',
  category: null,
  visibility: 'public',
})

const isEditDialogVisible = ref(false)

const editingResponse = ref({
  id: null,
  title: '',
  content: '',
  category: '',
  emoji: '',
  is_active: true,
})

const isDeactivateDialogVisible = ref(false)
const responseToDeactivate = ref(null)
const isReactivateDialogVisible = ref(false)
const responseToReactivate = ref(null)
const isDeleteDialogVisible = ref(false)
const responseToDelete = ref(null)
const isLoading = ref(false)

const isAddCategoryDialogVisible = ref(false)

const newCategoryData = ref({
  name: '',
  description: '',
  color: '',
})

const addCategoryError = ref('')
const colorMenu = ref(false)
const isCreatingCategory = ref(false)

// Opciones de categorías - ahora será dinámico
const categoryOptions = ref([])

// Opciones de visibilidad
const visibilityOptions = [
  { title: 'Público', value: 'public' },
  { title: 'Privado', value: 'private' },
]

// Limpiar formulario cada vez que se cierra el modal
watch(isAddDialogVisible, val => {
  if (!val) {
    newResponse.value = { name: '', content: '', category: null, visibility: 'public' }
    addResponseError.value = ''
  }
})

// Limpiar formulario de edición al cerrar el modal
watch(isEditDialogVisible, val => {
  if (!val) {
    editingResponse.value = { id: null, title: '', content: '', category: '', emoji: '', is_active: true }
  }
})

// Filtrado de datos - actualizado para la nueva estructura
const filteredData = computed(() => {
  if (!searchQuery.value) return quickResponses.value
  const query = searchQuery.value.toLowerCase()
  
  return quickResponses.value.filter(item => 
    item.quick_reply?.name?.toLowerCase().includes(query) ||
    item.quick_reply?.content?.toLowerCase().includes(query) ||
    item.category?.name?.toLowerCase().includes(query) ||
    item.id?.toString().includes(query),
  )
})

// Función para filtrar datos (opcional, ya que usamos computed)
const filterData = () => {}

// Función para truncar texto
const truncateText = (text, maxLength) => {
  if (!text) return ''
  
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

// Nueva función para obtener el color de visibilidad
const getVisibilityColor = item => {
  // is_private false = Pública (warning)
  // is_private true = Privada (secondary)
  return item.is_private ? 'secondary' : 'warning'
}

// Nueva función para obtener el texto de visibilidad
const getVisibilityText = item => {
  return item.is_private ? 'Privada' : 'Pública'
}

// Función para obtener las respuestas rápidas - actualizada
const fetchQuickResponses = async () => {
  try {
    const response = await $api('/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching quick responses:', response)
        useMockData()
      },
    })
    
    console.log('fetchQuickResponses response:', response)
    
    if (response && Array.isArray(response)) {
      quickResponses.value = response
    } else if (response && response.data && Array.isArray(response.data)) {
      quickResponses.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para respuestas rápidas:', response)
      useMockData()
    }
  } catch (error) {
    console.error('Error al obtener respuestas rápidas:', error)
    useMockData()
  }
}

// Función para obtener las categorías desde la API
const fetchCategories = async () => {
  try {
    const response = await $api('/3aef4f53-7979-48dc-880f-0ba8b9db9a1c/category', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching categories:', response)
        useFallbackCategories()
      },
    })
    
    console.log('fetchCategories response:', response)
    
    if (response && Array.isArray(response)) {
      // Si la respuesta es un array directo
      categoryOptions.value = response.map(category => ({
        title: category.name || category.title,
        value: category.id,
        color: category.color,
        id: category.id,
      }))
    } else if (response && response.data && Array.isArray(response.data)) {
      // Si la respuesta tiene una propiedad data
      categoryOptions.value = response.data.map(category => ({
        title: category.name || category.title,
        value: category.id,
        color: category.color,
        id: category.id,
      }))
    } else if (response && typeof response === 'object') {
      // Si es un objeto, intentar extraer las categorías
      const categories = response.categories || response.data || []

      categoryOptions.value = categories.map(category => ({
        title: category.name || category.title,
        value: category.id,
        color: category.color,
        id: category.id,
      }))
    } else {
      console.warn('Formato de respuesta inesperado para categorías:', response)
      useFallbackCategories()
    }
  } catch (error) {
    console.error('Error al obtener categorías:', error)
    useFallbackCategories()
  }
}

// Limpiar formulario de edición al cerrar el modal
watch(isEditDialogVisible, val => {
  if (!val) {
    editingResponse.value = { id: null, title: '', content: '', category: '', emoji: '', is_active: true }
  }
})

// Definición de los encabezados de la tabla - actualizada
const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Título', key: 'title' },
  { title: 'Contenido', key: 'content' },
  { title: 'Categoría', key: 'category' },
  { title: 'Visibilidad', key: 'visibility' },
  { title: 'Acción', key: 'actions', sortable: false },
]

// Función fallback para categorías predeterminadas
const useFallbackCategories = () => {
  categoryOptions.value = [
    { title: 'Saludos', value: 1, color: '#4CAF50', id: 1 },
    { title: 'Despedidas', value: 2, color: '#2196F3', id: 2 },
    { title: 'Trabajo', value: 3, color: '#9C27B0', id: 3 },
    { title: 'Personal', value: 4, color: '#FF9800', id: 4 },
    { title: 'Emergencia', value: 5, color: '#F44336', id: 5 },
    { title: 'Información', value: 6, color: '#FFC107', id: 6 },
    { title: 'Agradecimientos', value: 7, color: '#4CAF50', id: 7 },
    { title: 'Disculpas', value: 8, color: '#FF5722', id: 8 },
  ]
}

// Función para agregar una nueva respuesta rápida
const addResponse = async () => {
  // Validación de campos obligatorios
  addResponseError.value = ''
  if (
    !newResponse.value.name.trim() ||
    !newResponse.value.content.trim() ||
    !newResponse.value.category ||
    !newResponse.value.visibility.trim()
  ) {
    addResponseError.value = 'Debe completar todos los campos obligatorios.'
    
    return
  }
  
  try {
    // Transformar visibility a is_private y category a category_id antes de enviar
    const payload = {
      name: newResponse.value.name,
      content: newResponse.value.content,
      category_id: newResponse.value.category,
      is_private: newResponse.value.visibility === 'private',
    }
    
    const response = await $api('/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies', {
      method: 'POST',
      body: payload,
    })
    
    console.log('Respuesta creada exitosamente:', response)
    isAddDialogVisible.value = false
    await fetchQuickResponses()
  } catch (error) {
    addResponseError.value = error.response?.data?.message || 'Error al crear respuesta rápida.'
    console.error('Error al crear respuesta rápida:', error)
  }
}

// Método para abrir el diálogo de edición y cargar los datos
const editResponse = item => {
  editingResponse.value = {
    id: item.id,
    title: item.quick_reply?.name || '',
    content: item.quick_reply?.content || '',
    category: item.category?.name || '',
    emoji: item.emoji || '',
    is_active: item.quick_reply?.is_active !== false,
    is_private: item.is_private || false,
  }
  isEditDialogVisible.value = true
}

// Método para actualizar la respuesta rápida - actualizado
const updateResponse = async () => {
  try {
    const payload = {
      id: editingResponse.value.id,
      title: editingResponse.value.title,
      content: editingResponse.value.content,
      category: editingResponse.value.category,
      emoji: editingResponse.value.emoji,
      is_active: editingResponse.value.is_active,
      is_private: editingResponse.value.is_private,
    }

    await $api(`/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies/${editingResponse.value.id}`, {
      method: 'PUT',
      body: payload,
      onResponseError({ response }) {
        console.error('Error al actualizar respuesta rápida:', response)
      },
    })
    isEditDialogVisible.value = false
    await fetchQuickResponses()
  } catch (error) {
    console.error('Error al actualizar respuesta rápida:', error)
  }
}

const openDeactivateDialog = item => {
  responseToDeactivate.value = item
  isDeactivateDialogVisible.value = true
}

const openReactivateDialog = item => {
  responseToReactivate.value = item
  isReactivateDialogVisible.value = true
}

const openDeleteDialog = item => {
  responseToDelete.value = item
  isDeleteDialogVisible.value = true
}

const deactivateResponse = async () => {
  if (!responseToDeactivate.value) return
  isLoading.value = true
  try {
    await $api(`/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies/${responseToDeactivate.value.id}`, {
      method: 'DELETE',
      body: {
        id: responseToDeactivate.value.id,
        title: responseToDeactivate.value.title,
        content: responseToDeactivate.value.content,
        category: responseToDeactivate.value.category,
        emoji: responseToDeactivate.value.emoji,
        is_active: false,
      },
      onResponseError({ response }) {
        console.error('Error al desactivar respuesta rápida:', response)
      },
    })
    isDeactivateDialogVisible.value = false
    await fetchQuickResponses()
  } catch (error) {
    console.error('Error al desactivar respuesta rápida:', error)
  } finally {
    isLoading.value = false
    responseToDeactivate.value = null
  }
}

// Función para abrir el diálogo de añadir categoría
const openAddCategoryDialog = () => {
  isAddCategoryDialogVisible.value = true
}

// Función para cerrar el diálogo de categoría y limpiar - actualizada
const closeAddCategoryDialog = () => {
  isAddCategoryDialogVisible.value = false
  newCategoryData.value = {
    name: '',
    description: '',
    color: '#4CAF50',
  }
  addCategoryError.value = ''
  colorMenu.value = false
}

// Función para añadir nueva categoría - actualizada para enviar a la ruta correcta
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
  if (categoryOptions.value.some(cat => cat.title.toLowerCase() === newCategoryData.value.name.trim().toLowerCase())) {
    addCategoryError.value = 'Esta categoría ya existe.'
    
    return
  }
  
  isCreatingCategory.value = true
  
  try {
    // Crear la categoría en el servidor con POST
    const response = await $api('/3aef4f53-7979-48dc-880f-0ba8b9db9a1c/category', {
      method: 'POST',
      body: {
        name: newCategoryData.value.name.trim(),
        description: newCategoryData.value.description.trim() || null,
        color: newCategoryData.value.color,
      },
      onResponseError({ response }) {
        addCategoryError.value = 'Error al crear la categoría.'
        console.error('Error al crear categoría:', response)
      },
    })
    
    console.log('Categoría creada:', response)
    
    // Recargar las categorías después de crear una nueva
    await fetchCategories()
    
    // Seleccionar automáticamente la nueva categoría usando su ID
    if (response && response.id) {
      newResponse.value.category = response.id
    }
    
    // Cerrar el diálogo
    closeAddCategoryDialog()
    
  } catch (error) {
    addCategoryError.value = 'Error al crear la categoría.'
    console.error('Error al crear categoría:', error)
  } finally {
    isCreatingCategory.value = false
  }
}

// Función para usar datos de prueba - actualizada con la nueva estructura
const useMockData = () => {
  quickResponses.value = [
    { 
      id: 1,
      category_id: 1,
      quick_reply_id: 1,
      is_private: false,
      category: {
        id: 1,
        name: 'Saludos',
        color: '#58d68d',
        description: 'Mensajes de saludo',
      },
      quick_reply: {
        id: 1,
        name: 'Saludo matutino',
        content: 'Buenos días, espero que tengas un excelente día',
        is_active: true,
        usage_count: 0,
        user_id: 1,
      },
    },
    { 
      id: 2,
      category_id: 2,
      quick_reply_id: 2,
      is_private: true,
      category: {
        id: 2,
        name: 'Trabajo',
        color: '#3498db',
        description: 'Mensajes relacionados con trabajo',
      },
      quick_reply: {
        id: 2,
        name: 'Ocupado',
        content: 'Hola, en este momento no puedo atender. Te contacto más tarde.',
        is_active: true,
        usage_count: 5,
        user_id: 1,
      },
    },
    { 
      id: 3,
      category_id: 3,
      quick_reply_id: 3,
      is_private: false,
      category: {
        id: 3,
        name: 'Agradecimientos',
        color: '#f39c12',
        description: 'Mensajes de agradecimiento',
      },
      quick_reply: {
        id: 3,
        name: 'Gracias',
        content: 'Muchas gracias por tu mensaje, lo aprecio mucho',
        is_active: false,
        usage_count: 2,
        user_id: 1,
      },
    },
  ]
}

// Función para reactivar respuesta
const reactivateResponse = async () => {
  if (!responseToReactivate.value) return
  isLoading.value = true
  try {
    await $api('/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies/reactivate', {
      method: 'POST',
      body: { id: responseToReactivate.value.id },
      onResponseError({ response }) {
        console.error('Error al reactivar respuesta rápida:', response)
      },
    })
    isReactivateDialogVisible.value = false
    await fetchQuickResponses()
  } catch (error) {
    console.error('Error al reactivar respuesta rápida:', error)
  } finally {
    isLoading.value = false
    responseToReactivate.value = null
  }
}

// Función para eliminar respuesta definitivamente
const deleteResponse = async () => {
  if (!responseToDelete.value) return
  isLoading.value = true
  try {
    await $api(`/3a43687b-4e36-4ef5-addb-bbc9ab0632d3/quickReplies/${responseToDelete.value.id}`, {
      method: 'DELETE',
      onResponseError({ response }) {
        console.error('Error al eliminar respuesta rápida:', response)
      },
    })
    isDeleteDialogVisible.value = false
    await fetchQuickResponses()
  } catch (error) {
    console.error('Error al eliminar respuesta rápida:', error)
  } finally {
    isLoading.value = false
    responseToDelete.value = null
  }
}

// Función mejorada para obtener el estilo de categoría
const getCategoryStyle = item => {
  if (item.category?.color) {
    const color = item.category.color
    
    return {
      backgroundColor: `${color}20`, // 20% opacity
      color: color,
      borderColor: `${color}40`, // Border con 40% opacity
      border: `1px solid ${color}40`,
    }
  }
  
  // Buscar en las categorías cargadas
  const categoryFromOptions = categoryOptions.value.find(cat => 
    cat.value === (item.category?.name || item.category),
  )
  
  if (categoryFromOptions && categoryFromOptions.color) {
    const color = categoryFromOptions.color
    
    return {
      backgroundColor: `${color}20`,
      color: color,
      borderColor: `${color}40`,
      border: `1px solid ${color}40`,
    }
  }
  
  // Fallback a colores predefinidos
  const categoryName = item.category?.name || item.category

  const colorMap = {
    'Saludos': '#4CAF50',
    'Despedidas': '#2196F3',
    'Trabajo': '#9C27B0',
    'Personal': '#FF9800',
    'Emergencia': '#F44336',
    'Información': '#FFC107',
    'Agradecimientos': '#4CAF50',
    'Disculpas': '#FF5722',
  }
  
  const fallbackColor = colorMap[categoryName] || '#9E9E9E'
  
  return {
    backgroundColor: `${fallbackColor}20`,
    color: fallbackColor,
    borderColor: `${fallbackColor}40`,
    border: `1px solid ${fallbackColor}40`,
  }
}

onMounted(async () => {
  // Cargar categorías primero, luego las respuestas rápidas
  await fetchCategories()
  await fetchQuickResponses()
})
</script>

<style scoped>
.v-color-textfield {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.v-color-textfield:hover {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
