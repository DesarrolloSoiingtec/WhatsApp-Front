<template>
  <VCardText>
    <div class="d-flex justify-space-between align-center mb-4">
      <VTextField
        v-model="searchQuery"
        placeholder="Buscar estado..."
        style="max-width: 300px;"
        density="compact"
        clearable
        prepend-inner-icon="ri-search-line"
        @input="filterData"
      />
      <VBtn
        color="primary"
        prepend-icon="ri-add-line"
        @click="crearEstado"
      >
        Crear nuevo Estado
      </VBtn>
    </div>

    <div class="d-flex align-center mb-4">
      <span class="text-sm me-2">Total de registros:</span>
      <VChip
        color="primary"
        size="small"
      >
        {{ filteredData.length }}
      </VChip>
    </div>

    <VDataTable
      :headers="headers"
      :items="filteredData"
      :items-per-page="5"
      :loading="loading"
      class="text-no-wrap"
    >
      <template #item.id="{ item }">
        <span class="text-h6">{{ item.id }}</span>
      </template>
      <template #item.actions="{ item }">
        <div class="d-flex gap-2">
          <VBtn
            size="small"
            color="primary"
            icon
            variant="text"
            title="Editar"
            @click="editarEstado(item)"
          >
            <VIcon
              size="20"
              icon="ri-edit-line"
            />
          </VBtn>
          <VBtn
            size="small"
            color="error"
            icon
            variant="text"
            title="Eliminar"
            @click="eliminarEstado(item)"
          >
            <VIcon
              size="20"
              icon="ri-delete-bin-6-line"
            />
          </VBtn>
        </div>
      </template>
    </VDataTable>
  </VCardText>

  <!-- Dialogo para crear estado -->
  <VDialog
    v-model="isAddDialogVisible"
    max-width="500"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center pa-4">
        <span class="text-h5">Crear Estado</span>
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
        <VForm @submit.prevent="addStatus">
          <VAlert
            v-if="addStatusError"
            color="error"
            icon="ri-alert-line"
            variant="tonal"
            class="mb-3"
          >
            {{ addStatusError }}
          </VAlert>
          <VTextField
            v-model="newStatus.name"
            label="Nombre"
            placeholder="Ej: Verificado"
            required
            class="mb-3"
          />
          <VTextField
            v-model="newStatus.description"
            label="Descripción"
            placeholder="Ej: Usuario verificado en el sistema"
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
          :loading="isCreating"
          @click="addStatus"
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

  <!-- Dialogo para editar estado -->
  <VDialog
    v-model="isEditDialogVisible"
    max-width="500"
    persistent
  >
    <VCard>
      <VCardTitle class="d-flex justify-space-between align-center pa-4">
        <span class="text-h5">Editar Estado</span>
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
        <VForm @submit.prevent="updateStatus">
          <VAlert
            v-if="editStatusError"
            color="error"
            icon="ri-alert-line"
            variant="tonal"
            class="mb-3"
          >
            {{ editStatusError }}
          </VAlert>
          <VTextField
            v-model="editingStatus.name"
            label="Nombre"
            required
            class="mb-3"
          />
          <VTextField
            v-model="editingStatus.description"
            label="Descripción"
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
          :loading="isUpdating"
          @click="updateStatus"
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

  <!-- Dialogo de confirmación para eliminar estado -->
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
          ¿Está seguro que desea eliminar el estado <strong>{{ statusToDeactivate?.name }}</strong>?
        </div>
        <div
          class="text-caption"
          style="color: #b0b0b0;"
        >
          Esta acción no puede revertirse.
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
          :loading="isDeleting"
          @click="deleteStatus"
        >
          Continuar
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const searchQuery = ref('')
const loading = ref(false)
const estados = ref([])

// Variables para el diálogo de crear estado
const isAddDialogVisible = ref(false)
const isCreating = ref(false)
const addStatusError = ref('')

const newStatus = ref({
  name: '',
  description: '',
})

// Variables para el diálogo de editar estado
const isEditDialogVisible = ref(false)
const isUpdating = ref(false)
const editStatusError = ref('')

const editingStatus = ref({
  id: null,
  name: '',
  description: '',
})

// Variables para el diálogo de eliminación
const isDeactivateDialogVisible = ref(false)
const isDeleting = ref(false)
const statusToDeactivate = ref(null)

// Limpiar formulario cada vez que se cierra el modal
watch(isAddDialogVisible, val => {
  if (!val) {
    newStatus.value = { name: '', description: '' }
    addStatusError.value = ''
  }
})

// Limpiar formulario de edición al cerrar el modal
watch(isEditDialogVisible, val => {
  if (!val) {
    editingStatus.value = { id: null, name: '', description: '' }
    editStatusError.value = ''
  }
})

const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Nombre', key: 'name' },
  { title: 'Descripción', key: 'description' },
  { title: 'Acciones', key: 'actions', sortable: false },
]

// Función para usar datos de prueba
const useMockData = () => {
  estados.value = [
    { id: 1, name: 'Activo', description: 'Usuario está activo en el sistema', in_use: false },
    { id: 2, name: 'Inactivo', description: 'Usuario está temporalmente inactivo', in_use: false },
    { id: 3, name: 'Suspendido', description: 'Usuario ha sido suspendido por violación de términos', in_use: false },
    { id: 5, name: 'Bloqueado', description: 'Usuario ha sido bloqueado por seguridad', in_use: false },
  ]
}

// Función para obtener los estados
const fetchEstados = async () => {
  loading.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/status', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching status:', response)
        useMockData()
      },
    })
    
    // Filtramos para mostrar solo los que tienen in_use = false
    if (response && Array.isArray(response)) {
      estados.value = response.filter(item => item.in_use === false)
    } else if (response && response.data && Array.isArray(response.data)) {
      estados.value = response.data.filter(item => item.in_use === false)
    } else {
      console.warn('Formato de respuesta inesperado para estados:', response)
      useMockData()
    }
  } catch (error) {
    console.error('Error al obtener estados:', error)
    useMockData()
  } finally {
    loading.value = false
  }
}

const filteredData = computed(() => {
  if (!searchQuery.value) return estados.value
  const query = searchQuery.value.toLowerCase()
  
  return estados.value.filter(item =>
    String(item.id).includes(query) ||
    (item.name && item.name.toLowerCase().includes(query)) ||
    (item.description && item.description.toLowerCase().includes(query)),
  )
})

function filterData() {
  // La lógica está en el computed, pero se deja la función para compatibilidad
}

function crearEstado() {
  isAddDialogVisible.value = true
}

// Función para agregar un nuevo estado
const addStatus = async () => {
  // Validación de campos obligatorios
  addStatusError.value = ''
  if (!newStatus.value.name.trim() || !newStatus.value.description.trim()) {
    addStatusError.value = 'Debe completar todos los campos.'
    
    return
  }

  isCreating.value = true
  try {
    await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/status', {
      method: 'POST',
      body: {
        name: newStatus.value.name,
        description: newStatus.value.description,
      },
      onResponseError({ response }) {
        addStatusError.value = 'Error al crear estado.'
        console.error('Error al crear estado:', response)
      },
    })
    isAddDialogVisible.value = false
    await fetchEstados() // Actualiza la lista después de crear
  } catch (error) {
    addStatusError.value = 'Error al crear estado.'
    console.error('Error al crear estado:', error)
  } finally {
    isCreating.value = false
  }
}

// Método para abrir el diálogo de edición y cargar los datos
const editarEstado = item => {
  editingStatus.value = { ...item }
  isEditDialogVisible.value = true
}

// Método para actualizar el estado
const updateStatus = async () => {
  // Validación de campos obligatorios
  editStatusError.value = ''
  if (!editingStatus.value.name.trim() || !editingStatus.value.description.trim()) {
    editStatusError.value = 'Debe completar todos los campos.'
    
    return
  }

  isUpdating.value = true
  try {
    const payload = {
      id: editingStatus.value.id,
      name: editingStatus.value.name,
      description: editingStatus.value.description,
    }

    await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/status/${editingStatus.value.id}`, {
      method: 'PUT',
      body: payload,
      onResponseError({ response }) {
        editStatusError.value = 'Error al actualizar estado.'
        console.error('Error al actualizar estado:', response)
      },
    })
    isEditDialogVisible.value = false
    await fetchEstados()
  } catch (error) {
    editStatusError.value = 'Error al actualizar estado.'
    console.error('Error al actualizar estado:', error)
  } finally {
    isUpdating.value = false
  }
}

// Abrir diálogo de confirmación para eliminar
const eliminarEstado = item => {
  statusToDeactivate.value = item
  isDeactivateDialogVisible.value = true
}

// Eliminar estado
const deleteStatus = async () => {
  if (!statusToDeactivate.value) return
  
  isDeleting.value = true
  try {
    await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/status/${statusToDeactivate.value.id}`, {
      method: 'DELETE',
      body: {
        id: statusToDeactivate.value.id,
      },
      onResponseError({ response }) {
        console.error('Error al eliminar estado:', response)
      },
    })
    isDeactivateDialogVisible.value = false
    await fetchEstados()
  } catch (error) {
    console.error('Error al eliminar estado:', error)
  } finally {
    isDeleting.value = false
    statusToDeactivate.value = null
  }
}

// Cargar los datos cuando el componente se monta
onMounted(() => {
  fetchEstados()
})
</script>

<style scoped>
</style>
