<template>
  <div>
    <VCard title="Etiquetas">
      <VCardText class="d-flex flex-wrap gap-4">
        <div
          class="d-flex align-center justify-space-between"
          style="width: 100%"
        >
          <div>
            <!-- 👉 Search  -->
            <VTextField 
              v-model="searchQuery" 
              placeholder="Buscar etiqueta" 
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
              Crear Etiqueta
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
          <template #item.color="{ item }">
            <VBtn
              icon
              variant="text"
              :color="item.color"
              title="Copiar color"
              @click="copyColor(item.color)"
            >
              <VIcon icon="ri-pantone-fill" />
            </VBtn>
          </template>
          <template #item.is_active="{ item }">
            <VChip
              :color="item.is_active ? 'success' : 'error'"
              size="small"
              label
            >
              {{ item.is_active ? 'Activo' : 'Inactivo' }}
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
                @click="editLabel(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-edit-line"
                />
              </VBtn>
              <VBtn
                v-if="item.is_active"
                size="small"
                color="error"
                icon
                variant="text"
                title="Desactivar"
                @click="openDeactivateDialog(item)"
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

    <!-- Dialogo para crear etiqueta -->
    <VDialog
      v-model="isAddDialogVisible"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Crear Etiqueta</span>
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
          <VForm @submit.prevent="addLabel">
            <VAlert
              v-if="addLabelError"
              color="error"
              icon="ri-whatsapp-line"
              variant="tonal"
              class="mb-3"
            >
              {{ addLabelError }}
            </VAlert>
            <VTextField
              v-model="newLabel.name"
              label="Nombre"
              placeholder="Ej: Urgente"
              required
              class="mb-3"
            />
            <VTextField
              v-model="newLabel.description"
              label="Descripción"
              placeholder="Ej: Tareas urgentes"
              required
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
                  :value="newLabel.color"
                  class="mb-3 v-color-textfield"
                  append-inner-icon="ri-palette-line"
                  :style="{ backgroundColor: newLabel.color || '#fff' }"
                />
              </template>
              <VColorPicker
                v-model="newLabel.color"
                show-swatches
                mode="hexa"
                hide-inputs
                width="300"
              />
            </VMenu>
            <VSelect
              v-model="newLabel.is_active"
              :items="[{ title: 'Activo', value: true }, { title: 'Inactivo', value: false }]"
              label="Estado"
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
            @click="addLabel"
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

    <!-- Dialogo para editar etiqueta -->
    <VDialog
      v-model="isEditDialogVisible"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Editar Etiqueta</span>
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
          <VForm @submit.prevent="updateLabel">
            <VTextField
              v-model="editingLabel.name"
              label="Nombre"
              required
              class="mb-3"
            />
            <VTextField
              v-model="editingLabel.description"
              label="Descripción"
              required
              class="mb-3"
            />
            <VMenu
              v-model="editColorMenu"
              :close-on-content-click="false"
              max-width="300"
              offset-y
            >
              <template #activator="{ props }">
                <VTextField
                  v-bind="props"
                  label="Color"
                  readonly
                  :value="editingLabel.color"
                  class="mb-3 v-color-textfield"
                  append-inner-icon="ri-palette-line"
                  :style="{ backgroundColor: editingLabel.color || '#fff' }"
                />
              </template>
              <VColorPicker
                v-model="editingLabel.color"
                show-swatches
                mode="hexa"
                hide-inputs
                width="300"
              />
            </VMenu>
            <VSelect
              v-model="editingLabel.is_active"
              :items="[{ title: 'Activo', value: true }, { title: 'Inactivo', value: false }]"
              label="Estado"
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
            @click="updateLabel"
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

    <!-- Dialogo de advertencia para desactivar etiqueta -->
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
            ¿Está seguro que desea desactivar la etiqueta <strong>{{ labelToDeactivate?.name }}</strong>?
          </div>
          <div
            class="text-caption"
            style="color: #b0b0b0;"
          >
            Esta acción puede revertirse pero dejará de ser visible para todos los usuarios.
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
            @click="deactivateLabel"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo de advertencia para reactivar etiqueta -->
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
            ¿Está seguro que desea reactivar la etiqueta <strong>{{ labelToReactivate?.name }}</strong>?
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
            @click="reactivateLabel"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

// Estado para mostrar error en el formulario de creación
const addLabelError = ref('')

// Referencias para la funcionalidad
const labels = ref([])
const searchQuery = ref('')
const isAddDialogVisible = ref(false)

const newLabel = ref({
  name: '',
  description: '',
  color: '',
  is_active: true,
})

const colorMenu = ref(false)

const isEditDialogVisible = ref(false)

const editingLabel = ref({
  id: null,
  name: '',
  description: '',
  color: '',
  is_active: true,
})

const editColorMenu = ref(false)

const isDeactivateDialogVisible = ref(false)
const labelToDeactivate = ref(null)
const isLoading = ref(false)

const isReactivateDialogVisible = ref(false)
const labelToReactivate = ref(null)

// Limpiar formulario cada vez que se cierra el modal
watch(isAddDialogVisible, val => {
  if (!val) {
    newLabel.value = { name: '', description: '', color: '', is_active: true }
  }
})

// Limpiar formulario de edición al cerrar el modal
watch(isEditDialogVisible, val => {
  if (!val) {
    editingLabel.value = { id: null, name: '', description: '', color: '', is_active: true }
  }
})

// Definición de los encabezados de la tabla
const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Nombre', key: 'name' },
  { title: 'Descripción', key: 'description' },
  { title: 'Color', key: 'color' },
  { title: 'Estado', key: 'is_active' },
  { title: 'Acción', key: 'actions', sortable: false },
]

// Filtrado de datos
const filteredData = computed(() => {
  if (!searchQuery.value) return labels.value
  const query = searchQuery.value.toLowerCase()
  
  return labels.value.filter(item => 
    item.name?.toLowerCase().includes(query) ||
    item.description?.toLowerCase().includes(query) ||
    item.color?.toLowerCase().includes(query) ||
    item.id?.toString().includes(query),
  )
})

// Función para filtrar datos (opcional, ya que usamos computed)
const filterData = () => {}

// Función para obtener las etiquetas
const fetchLabels = async () => {
  try {
    const response = await $api('/8586e553-b98d-458f-84cc-e3ef40ede03d/labels', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching labels:', response)
        useMockData()
      },
    })

    if (response && Array.isArray(response)) {
      labels.value = response
    } else if (response && response.data && Array.isArray(response.data)) {
      labels.value = response.data
    } else {
      console.warn('Formato de respuesta inesperado para etiquetas:', response)
      useMockData()
    }
  } catch (error) {
    console.error('Error al obtener etiquetas:', error)
    useMockData()
  }
}

// Función para usar datos de prueba
const useMockData = () => {
  labels.value = [
    { id: 1, name: 'Urgente', description: 'Tareas urgentes', color: 'red', is_active: true },
    { id: 2, name: 'Normal', description: 'Tareas normales', color: 'blue', is_active: true },
    { id: 3, name: 'Baja', description: 'Tareas de baja prioridad', color: 'grey', is_active: false },
  ]
}

// Función para agregar una nueva etiqueta
const addLabel = async () => {
  // Validación de campos obligatorios
  addLabelError.value = ''
  if (
    !newLabel.value.name.trim() ||
    !newLabel.value.description.trim() ||
    !newLabel.value.color.trim() ||
    newLabel.value.is_active === null || newLabel.value.is_active === undefined
  ) {
    addLabelError.value = 'Debe completar todos los campos.'
    
    return
  }
  try {
    await $api('/8586e553-b98d-458f-84cc-e3ef40ede03d/labels', {
      method: 'POST',
      body: newLabel.value,
      onResponseError({ response }) {
        addLabelError.value = 'Error al crear etiqueta.'
        console.error('Error al crear etiqueta:', response)
      },
    })
    isAddDialogVisible.value = false
    await fetchLabels() // Siempre actualiza la lista después de crear
  } catch (error) {
    addLabelError.value = 'Error al crear etiqueta.'
    console.error('Error al crear etiqueta:', error)
  }
}

// Método para abrir el diálogo de edición y cargar los datos
const editLabel = item => {
  editingLabel.value = { ...item }
  isEditDialogVisible.value = true
}

// Método para actualizar la etiqueta
const updateLabel = async () => {
  try {
    // Prepara el payload con los nombres exactos
    const payload = {
      id: editingLabel.value.id, // si el backend lo requiere, inclúyelo
      name: editingLabel.value.name,
      color: editingLabel.value.color,
      description: editingLabel.value.description,
      is_active: editingLabel.value.is_active,
    }

    await $api(`/8586e553-b98d-458f-84cc-e3ef40ede03d/labels/${editingLabel.value.id}`, {
      method: 'PUT',
      body: payload,
      onResponseError({ response }) {
        console.error('Error al actualizar etiqueta:', response)
      },
    })
    isEditDialogVisible.value = false
    await fetchLabels()
  } catch (error) {
    console.error('Error al actualizar etiqueta:', error)
  }
}

const openDeactivateDialog = item => {
  labelToDeactivate.value = item
  isDeactivateDialogVisible.value = true
}

const deactivateLabel = async () => {
  if (!labelToDeactivate.value) return
  isLoading.value = true
  try {
    await $api(`/8586e553-b98d-458f-84cc-e3ef40ede03d/labels/${labelToDeactivate.value.id}`, {
      method: 'DELETE',
      body: {
        id: labelToDeactivate.value.id,
        name: labelToDeactivate.value.name,
        color: labelToDeactivate.value.color,
        description: labelToDeactivate.value.description,
        is_active: false,
      },
      onResponseError({ response }) {
        console.error('Error al desactivar etiqueta:', response)
      },
    })
    isDeactivateDialogVisible.value = false
    await fetchLabels()
  } catch (error) {
    console.error('Error al desactivar etiqueta:', error)
  } finally {
    isLoading.value = false
    labelToDeactivate.value = null
  }
}

const openReactivateDialog = item => {
  labelToReactivate.value = item
  isReactivateDialogVisible.value = true
}

const reactivateLabel = async () => {
  if (!labelToReactivate.value) return
  isLoading.value = true
  try {
    await $api('/8586e553-b98d-458f-84cc-e3ef40ede03d/labels/reactivate', {
      method: 'POST',
      body: { id: labelToReactivate.value.id },
      onResponseError({ response }) {
        console.error('Error al reactivar etiqueta:', response)
      },
    })
    isReactivateDialogVisible.value = false
    await fetchLabels()
  } catch (error) {
    console.error('Error al reactivar etiqueta:', error)
  } finally {
    isLoading.value = false
    labelToReactivate.value = null
  }
}


// Función para copiar el color al portapapeles
const copyColor = color => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(color)
      .then(() => {
        // Opcional: puedes mostrar un mensaje de éxito
      })
      .catch(() => {
        // Opcional: puedes mostrar un mensaje de error
      })
  }
}

// Funciones para acciones
const deleteLabel = item => {
  // Lógica para eliminar la etiqueta
  console.log('Eliminar', item)
}

onMounted(() => {
  fetchLabels()
})
</script>

<style scoped>
.v-color-textfield {
  border-radius: 8px !important;
  overflow: hidden;
}
</style>
