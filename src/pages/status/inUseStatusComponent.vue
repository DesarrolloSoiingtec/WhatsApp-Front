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
      />
    </div>

    <div class="d-flex align-center mb-4">
      <span class="text-sm me-2">Estados en uso:</span>
      <VChip
        color="primary"
        size="small"
      >
        {{ estadosEnUso.length }}
      </VChip>
    </div>

    <VDataTable
      :headers="headers"
      :items="estadosEnUso"
      :items-per-page="5"
      :loading="loading"
      class="text-no-wrap"
    >
      <template #item.id="{ item }">
        <span class="text-h6">{{ item.id }}</span>
      </template>
      <template #item.status="{ item }">
        <VChip
          color="secundary"
          size="small"
        >
          En uso
        </VChip>
      </template>
      <template #item.actions="{ item }">
        <div class="d-flex gap-2">
          <VBtn
            size="small"
            color="primary"
            icon
            variant="text"
            title="Ver detalles"
            @click="verDetalles(item)"
          >
            <VIcon
              size="20"
              icon="ri-eye-line"
            />
          </VBtn>
        </div>
      </template>
    </VDataTable>
  </VCardText>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const searchQuery = ref('')
const loading = ref(false)
const estados = ref([])

const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Nombre', key: 'name' },
  { title: 'Descripción', key: 'description' },
  { title: 'Estado', key: 'status' },
  { title: 'Acciones', key: 'actions', sortable: false },
]

// Función para usar datos de prueba
const useMockData = () => {
  estados.value = [
    { id: 4, name: 'Pendiente', description: 'Usuario está pendiente de activación', in_use: true },
    { id: 1, name: 'Activo', description: 'Usuario está activo en el sistema', in_use: true },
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
    
    // Filtramos para mostrar solo los que tienen in_use = true
    if (response && Array.isArray(response)) {
      estados.value = response.filter(item => item.in_use === true)
    } else if (response && response.data && Array.isArray(response.data)) {
      estados.value = response.data.filter(item => item.in_use === true)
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

// Datos filtrados: solo mostrar los que tienen in_use = true y aplicar búsqueda
const estadosEnUso = computed(() => {
  let result = estados.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()

    result = result.filter(item =>
      String(item.id).includes(query) ||
      (item.name && item.name.toLowerCase().includes(query)) ||
      (item.description && item.description.toLowerCase().includes(query)),
    )
  }
  
  return result
})

// Función para crear un nuevo estado en uso
function crearEstadoEnUso() {
  alert('Crear nuevo estado en uso')
}

// Función para ver detalles del estado
function verDetalles(item) {
  alert('Ver detalles del estado: ' + item.name)
}

// Cargar los datos cuando el componente se monta
onMounted(() => {
  fetchEstados()
})
</script>

<style scoped>
</style>
