<template>
  <div>
    <VCard title="Sucursales">
      <VCardText class="d-flex flex-wrap gap-4">
        <div
          class="d-flex align-center justify-space-between"
          style="width: 100%"
        >
          <div>
            <!-- 👉 Search  -->
            <VTextField 
              v-model="searchQuery" 
              placeholder="Buscar sucursal" 
              style="inline-size: 300px;"
              density="compact" 
              clearable
              prepend-inner-icon="ri-search-line"
              @update:model-value="filterData"
            />
          </div>
  
          <div>
            <VBtn
              v-if="canCreateBranch"
              color="primary"
              prepend-icon="ri-add-line"
              @click="isAddBranchDialogVisible = true"
            >
              Añadir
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
          <template #item.id="{ item }">
            <span class="text-h6">{{ item.id }}</span>
          </template>
            
          <template #item.location="{ item }">
            <div>
              <div>{{ item.address }}</div>
              <div class="text-caption">
                {{ item.city }}, {{ item.state }}, {{ item.country }}
              </div>
            </div>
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
                v-if="canEditBranch"
                size="small"
                color="primary"
                icon
                variant="text"
                title="Editar"
                @click="openEditDialog(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-edit-line"
                />
              </VBtn>
              <VBtn
                v-if="canEditBranch && item.is_active"
                size="small"
                color="error"
                icon
                variant="text"
                title="Deshabilitar"
                @click="disableBranch(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-delete-bin-6-line"
                />
              </VBtn>
              <VBtn
                v-if="canEditBranch && !item.is_active"
                size="small"
                color="success"
                icon
                variant="text"
                title="Activar"
                @click="enableBranch(item)"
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
  
    <!-- Add Branch Dialog -->
    <VDialog
      v-model="isAddBranchDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Añadir Nueva Sucursal</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="isAddBranchDialogVisible = false"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText class="pa-4 pt-0">
          <VForm @submit.prevent="addBranch">
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="newBranch.name"
                  label="Nombre de la sucursal"
                  placeholder="Ej: Sucursal Central"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-building-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="newBranch.manager_name"
                  label="Nombre del gerente"
                  placeholder="Ej: Juan Pérez"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-user-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="newBranch.phone"
                  label="Número de teléfono"
                  placeholder="Ej: 555-123-4567"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-phone-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="newBranch.email"
                  label="Correo electrónico"
                  placeholder="Ej: sucursal@ejemplo.com"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-mail-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model="newBranch.address"
                  label="Dirección"
                  placeholder="Ej: Av. Principal #123"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-map-pin-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="newBranch.city"
                  label="Ciudad"
                  placeholder="Ej: Bucaramanga"
                  variant="outlined"
                  density="comfortable"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="newBranch.state"
                  label="Estado/Provincia"
                  placeholder="Ej: Santander"
                  variant="outlined"
                  density="comfortable"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="newBranch.country"
                  label="País"
                  placeholder="Ej: Colombia"
                  variant="outlined"
                  density="comfortable"
                  class="mb-3"
                  required
                />
              </VCol>
            </VRow>
          </VForm>
        </VCardText>
        <VCardActions class="pa-4 pt-0">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            class="me-3"
            @click="isAddBranchDialogVisible = false"
          >
            <VIcon
              start
              icon="ri-close-line"
            />
            Cancelar
          </VBtn>
          <VBtn
            color="primary"
            :loading="isLoading"
            @click="addBranch"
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
  
    <!-- Delete Confirmation Dialog -->
    <VDialog
      v-model="isDeleteDialogVisible"
      max-width="500"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center">
          <span>Confirmar eliminación</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="isDeleteDialogVisible = false"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText>
          <p>¿Está seguro que desea eliminar la sucursal <strong>{{ branchToDelete?.name }}</strong>?</p>
          <p class="text-caption text-red">
            Esta acción no se puede deshacer.
          </p>
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            class="me-3"
            @click="isDeleteDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="error"
            :loading="isLoading"
            @click="deleteBranch"
          >
            Eliminar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  
    <!-- Edit Branch Dialog -->
    <VDialog
      v-model="isEditDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Editar Sucursal</span>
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
          <VForm @submit.prevent="updateBranch">
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="editingBranch.name"
                  label="Nombre de la sucursal"
                  placeholder="Ej: Sucursal Central"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-building-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="editingBranch.manager_name"
                  label="Nombre del gerente"
                  placeholder="Ej: Juan Pérez"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-user-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="editingBranch.phone"
                  label="Número de teléfono"
                  placeholder="Ej: 555-123-4567"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-phone-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="editingBranch.email"
                  label="Correo electrónico"
                  placeholder="Ej: sucursal@ejemplo.com"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-mail-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol cols="12">
                <VTextField
                  v-model="editingBranch.address"
                  label="Dirección"
                  placeholder="Ej: Av. Principal #123"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-map-pin-line"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="editingBranch.city"
                  label="Ciudad"
                  placeholder="Ej: Bucaramanga"
                  variant="outlined"
                  density="comfortable"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="editingBranch.state"
                  label="Estado/Provincia"
                  placeholder="Ej: Santander"
                  variant="outlined"
                  density="comfortable"
                  class="mb-3"
                  required
                />
              </VCol>
              <VCol
                cols="12"
                md="4"
              >
                <VTextField
                  v-model="editingBranch.country"
                  label="País"
                  placeholder="Ej: Colombia"
                  variant="outlined"
                  density="comfortable"
                  class="mb-3"
                  required
                />
              </VCol>
            </VRow>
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
            :loading="isLoading"
            @click="updateBranch"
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
  </div>
</template>
  
<script setup>
import { ref, computed, onMounted } from 'vue'
  
// Sección para validar si el usuario tiene permiso de acceder a esta vista
const user = JSON.parse(localStorage.getItem("user") || "{}")
const userPermissions = user.permissions || []
  
// Permisos específicos para sucursales
const canViewBranch = userPermissions.includes("view_branch")
const canCreateBranch = userPermissions.includes("create_branch")
const canEditBranch = userPermissions.includes("edit_branch")
  
// Referencias para la funcionalidad
const branches = ref([])
const searchQuery = ref('')
const isAddBranchDialogVisible = ref(false)
const isEditDialogVisible = ref(false)
const isDeleteDialogVisible = ref(false)
const branchToDelete = ref(null)
const isLoading = ref(false)

const newBranch = ref({
  name: '',
  address: '',
  phone: '',
  email: '',
  is_active: true,
  manager_name: '',
  city: '',
  state: '',
  country: '',
})
  
const editingBranch = ref({
  id: null,
  name: '',
  address: '',
  phone: '',
  email: '',
  is_active: true,
  manager_name: '',
  city: '',
  state: '',
  country: '',
})
  
// Filtrado de datos
const filteredData = computed(() => {
  if (!searchQuery.value) return branches.value
    
  const query = searchQuery.value.toLowerCase()
  
  return branches.value.filter(item => 
    item.name?.toLowerCase().includes(query) || 
      item.address?.toLowerCase().includes(query) ||
      item.city?.toLowerCase().includes(query) ||
      item.state?.toLowerCase().includes(query) ||
      item.country?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query) ||
      item.manager_name?.toLowerCase().includes(query) ||
      item.id?.toString().includes(query),
  )
})
  
// Función para filtrar datos (opcional, ya que usamos computed)
const filterData = () => {
  // Esta función puede quedarse vacía ya que usamos computed,
  // o puedes agregar lógica adicional aquí si es necesario
}
  
// Definición de los encabezados de la tabla
const headers = [
  {
    title: 'ID',
    key: 'id',
  },
  {
    title: 'NOMBRE',
    key: 'name',
  },
  {
    title: 'GERENTE',
    key: 'manager_name',
  },
  {
    title: 'UBICACIÓN',
    key: 'location',
  },
  {
    title: 'NÚMERO',
    key: 'phone',
  },
  {
    title: 'EMAIL',
    key: 'email',
  },
  {
    title: 'ESTADO',
    key: 'is_active',
  },
  {
    title: 'ACCIONES',
    key: 'actions',
    sortable: false,
  },
]
  
// Función para obtener las sucursales
const fetchBranches = async () => {
  try {
    // Intenta obtener datos de la API
    const response = await $api('/u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/table/branch', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching branches:', response)

        // Si hay error, usar datos de prueba
        useMockData()
      },
    })
      
    console.log('Branches response:', response)
      
    // Verificar si la respuesta tiene el formato {message, branches}
    if (response && response.branches && Array.isArray(response.branches)) {
      branches.value = response.branches
    } 

    // Verificar si la respuesta es directamente un array de sucursales
    else if (response && response.data && Array.isArray(response.data)) {
      branches.value = response.data
    } 

    // Verificar si la respuesta es directamente un array
    else if (response && Array.isArray(response)) {
      branches.value = response
    } 
    else {
      console.warn('Formato de respuesta inesperado para sucursales:', response)
      useMockData()
    }
  } catch (error) {
    console.error('Error al obtener sucursales:', error)

    // Si hay error, usar datos de prueba
    useMockData()
  }
}
  
// Función para usar datos de prueba
const useMockData = () => {
  branches.value = [
    { id: 1, name: 'Sucursal Central', address: 'Av. Principal #123', phone: '555-123-4567', email: 'central@ejemplo.com', is_active: true },
    { id: 2, name: 'Sucursal Norte', address: 'Calle Norte #456', phone: '555-456-7890', email: 'norte@ejemplo.com', is_active: true },
    { id: 3, name: 'Sucursal Sur', address: 'Blvd. Sur #789', phone: '555-789-0123', email: 'sur@ejemplo.com', is_active: false },
  ]
}

onMounted(() => {
  fetchBranches()
})
  
// Validación de permisos para acceder a la página
definePage({
  meta: {
    permission: 'view_branch',
  },
})
  
// Función para añadir una nueva sucursal
const addBranch = async () => {
  if (!newBranch.value.name.trim()) return
    
  isLoading.value = true
  try {
    // Aseguramos que la sucursal se crea como activa
    newBranch.value.is_active = true
      
    const response = await $api('/u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/create/branch', {
      method: 'POST',
      body: newBranch.value,
      onResponseError({ response }) {
        console.error('Error adding branch:', response)
      },
    })
      
    // Refresh the branches list
    await fetchBranches()
      
    // Reset form and close dialog
    newBranch.value = { 
      name: '', 
      address: '', 
      phone: '', 
      email: '', 
      is_active: true,
      manager_name: '',
      city: '',
      state: '',
      country: '',
    }
    isAddBranchDialogVisible.value = false
  } catch (error) {
    console.error('Failed to add branch:', error)
  } finally {
    isLoading.value = false
  }
}
  
// Función para abrir el diálogo de confirmación de eliminación
const openDeleteDialog = item => {
  branchToDelete.value = item
  isDeleteDialogVisible.value = true
}
  
// Función para eliminar una sucursal
const deleteBranch = async () => {
  if (!branchToDelete.value) return
    
  isLoading.value = true
  try {
    const response = await $api(`/f9G8h7-I6j5K4-L3m2N1-O0p9Q8-R7s6T5/deactivate/branches`, {
      method: 'POST',
      body: { id: branchToDelete.value.id },
      onResponseError({ response }) {
        console.error('Error deleting branch:', response)
      },
    })
      
    // Refresh the branches list
    await fetchBranches()
      
    // Close dialog
    isDeleteDialogVisible.value = false
    branchToDelete.value = null
  } catch (error) {
    console.error('Failed to delete branch:', error)
  } finally {
    isLoading.value = false
  }
}
  
// Función para abrir el diálogo de edición
const openEditDialog = item => {
  editingBranch.value = { ...item }
  isEditDialogVisible.value = true
}
  
// Función para deshabilitar una sucursal
const disableBranch = async item => {
  isLoading.value = true
  try {
    const response = await $api(`/u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/deactivate/branch`, {
      method: 'POST',
      body: { id: item.id },
      onResponseError({ response }) {
        console.error('Error al deshabilitar sucursal:', response)
      },
    })
      
    // Actualizar la lista de sucursales
    await fetchBranches()
      
  } catch (error) {
    console.error('Error al deshabilitar sucursal:', error)
  } finally {
    isLoading.value = false
  }
}
  
// Función para activar una sucursal
const enableBranch = async item => {
  isLoading.value = true
  try {
    const response = await $api(`/u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/activate/branch`, {
      method: 'POST',
      body: { id: item.id },
      onResponseError({ response }) {
        console.error('Error al activar sucursal:', response)
      },
    })
      
    // Actualizar la lista de sucursales
    await fetchBranches()
      
  } catch (error) {
    console.error('Error al activar sucursal:', error)
  } finally {
    isLoading.value = false
  }
}
  
// Función para actualizar una sucursal
const updateBranch = async () => {
  if (!editingBranch.value.name.trim() || !editingBranch.value.id) return
    
  isLoading.value = true
  try {
    const response = await $api(`/u3V4w5-X6y7Z8-A9b0C1-D2e3F4-G5h6I7/siau/update/branch`, {
      method: 'POST',
      body: editingBranch.value,
      onResponseError({ response }) {
        console.error('Error updating branch:', response)
      },
    })
      
    // Refresh the branches list
    await fetchBranches()
      
    // Close dialog
    isEditDialogVisible.value = false
  } catch (error) {
    console.error('Failed to update branch:', error)
  } finally {
    isLoading.value = false
  }
}
</script>
  
  <style scoped>
  </style>
  