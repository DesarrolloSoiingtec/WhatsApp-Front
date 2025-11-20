<template>
  <div>
    <VCard title="Versiones">
      <VCardText class="d-flex flex-wrap gap-4">
        <div
          class="d-flex align-center justify-space-between"
          style="width: 100%"
        >
          <div>
            <!-- 👉 Search  -->
            <VTextField
              v-model="searchQuery"
              placeholder="Buscar versión"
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
              Crear Versión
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
          <template #item.path="{ item }">
            <VBtn
              v-if="item.path"
              icon
              variant="text"
              color="primary"
              title="Ver imagen"
              @click="viewImage(item.path)"
            >
              <VIcon icon="ri-image-line" />
            </VBtn>
            <span v-else class="text-caption text-grey">Sin imagen</span>
          </template>
          <template #item.created_at="{ item }">
            {{ formatDate(item.created_at) }}
          </template>
          <template #item.actions="{ item }">
            <div class="d-flex gap-2">
              <VBtn
                size="small"
                color="primary"
                icon
                variant="text"
                title="Editar"
                @click="editVersion(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-edit-line"
                />
              </VBtn>
              <VBtn
                size="small"
                color="success"
                icon
                variant="text"
                title="Añadir Encabezados"
                @click="addHeadlines(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-add-circle-line"
                />
              </VBtn>
            </div>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>

    <!-- Dialogo para crear versión -->
    <VDialog
      v-model="isAddDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Crear Versión</span>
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
          <VForm @submit.prevent="addVersion">
            <VAlert
              v-if="addVersionError"
              color="error"
              icon="ri-alert-line"
              variant="tonal"
              class="mb-3"
            >
              {{ addVersionError }}
            </VAlert>
            <VTextField
              v-model="newVersion.version"
              label="Versión"
              placeholder="Ej: 1.0.0"
              required
              class="mb-3"
            />
            <VTextField
              v-model="newVersion.title"
              label="Título"
              placeholder="Ej: Nueva actualización importante"
              required
              class="mb-3"
            />
            <VTextarea
              v-model="newVersion.content"
              label="Contenido"
              placeholder="Describe los cambios y mejoras de esta versión"
              required
              rows="4"
              class="mb-3"
            />
            <VFileInput
              v-model="newVersion.headerFile"
              label="Archivo Encabezado"
              accept="image/*,video/*,.gif"
              prepend-icon="ri-image-add-line"
              class="mb-3"
              clearable
              @update:model-value="handleFileChange"
            />
            <div
              v-if="previewUrl"
              class="mb-3"
            >
              <span class="text-caption text-grey d-block mb-2">Vista previa:</span>
              <div
                v-if="previewFileType === 'image'"
                class="preview-container"
              >
                <VImg
                  :src="previewUrl"
                  max-height="250"
                  class="rounded"
                />
              </div>
              <div
                v-else-if="previewFileType === 'video'"
                class="preview-container"
              >
                <video
                  :src="previewUrl"
                  controls
                  class="rounded"
                  style="max-height: 250px; width: 100%;"
                />
              </div>
            </div>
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
            :loading="isLoading"
            @click="addVersion"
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

    <!-- Dialogo para editar versión -->
    <VDialog
      v-model="isEditDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Editar Versión</span>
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
          <VForm @submit.prevent="updateVersion">
            <VTextField
              v-model="editingVersion.version"
              label="Versión"
              required
              class="mb-3"
            />
            <VTextField
              v-model="editingVersion.version_title"
              label="Título de la Versión"
              required
              class="mb-3"
            />
            <VFileInput
              v-model="editingVersion.image"
              label="Cambiar Imagen (opcional)"
              accept="image/*"
              prepend-icon="ri-image-add-line"
              class="mb-3"
              clearable
            />
            <div
              v-if="editingVersion.path"
              class="mb-3"
            >
              <span class="text-caption text-grey">Imagen actual:</span>
              <VImg
                :src="`https://webhookapi.ngrok.app/storage/${editingVersion.path}`"
                max-height="200"
                class="rounded mt-2"
              />
            </div>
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
            @click="updateVersion"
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

    <!-- Dialogo para añadir encabezados -->
    <VDialog
      v-model="isHeadlinesDialogVisible"
      max-width="800"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Añadir Encabezados - {{ selectedVersion?.version }}</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="isHeadlinesDialogVisible = false"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText class="pa-4">
          <!-- Lista de encabezados -->
          <div class="headlines-list">
            <div
              v-for="(headline, index) in headlines"
              :key="index"
              class="headline-item mb-3"
            >
              <div
                class="pa-3"
                style="border: 1px solid #e0e0e0; border-radius: 8px;"
              >
                <div class="d-flex justify-space-between align-center mb-2">
                  <VChip
                    :color="headline.type === 'text' ? 'primary' : 'success'"
                    size="small"
                  >
                    {{ headline.type === 'text' ? 'Texto' : 'Imagen' }}
                  </VChip>
                  <VBtn
                    icon
                    size="small"
                    color="error"
                    variant="text"
                    @click="removeHeadline(index)"
                  >
                    <VIcon icon="ri-close-line" />
                  </VBtn>
                </div>

                <!-- Campo de texto -->
                <VTextarea
                  v-if="headline.type === 'text'"
                  v-model="headline.content"
                  label="Contenido del texto"
                  rows="3"
                  variant="outlined"
                />

                <!-- Campo de imagen -->
                <VFileInput
                  v-else
                  v-model="headline.file"
                  label="Seleccionar imagen"
                  accept="image/*"
                  prepend-icon="ri-image-add-line"
                  variant="outlined"
                  @update:model-value="(file) => handleHeadlineImageChange(file, index)"
                />

                <!-- Vista previa de imagen -->
                <div
                  v-if="headline.type === 'image' && headline.preview"
                  class="mt-2"
                >
                  <VImg
                    :src="headline.preview"
                    max-height="200"
                    class="rounded"
                  />
                </div>
              </div>

              <!-- Botones para añadir después de este elemento -->
              <div class="d-flex gap-2 mt-2 ms-4">
                <VBtn
                  size="small"
                  variant="outlined"
                  color="primary"
                  prepend-icon="ri-text"
                  @click="addHeadlineFieldAfter(index, 'text')"
                >
                  Texto
                </VBtn>
                <VBtn
                  size="small"
                  variant="outlined"
                  color="success"
                  prepend-icon="ri-image-line"
                  @click="addHeadlineFieldAfter(index, 'image')"
                >
                  Imagen
                </VBtn>
              </div>
            </div>
          </div>

          <!-- Mensaje inicial cuando no hay encabezados -->
          <div
            v-if="headlines.length === 0"
            class="text-center py-8"
          >
            <p class="text-grey mb-4">
              No hay encabezados todavía
            </p>
            <div class="d-flex gap-3 justify-center">
              <VBtn
                color="primary"
                prepend-icon="ri-text"
                @click="addHeadlineField('text')"
              >
                Añadir Texto
              </VBtn>
              <VBtn
                color="success"
                prepend-icon="ri-image-line"
                @click="addHeadlineField('image')"
              >
                Añadir Imagen
              </VBtn>
            </div>
          </div>
        </VCardText>
        <VCardActions class="pa-4 pt-0">
          <VSpacer />
          <VBtn
            variant="outlined"
            color="secondary"
            @click="isHeadlinesDialogVisible = false"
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
            :disabled="headlines.length === 0"
            @click="saveHeadlines"
          >
            <VIcon
              start
              icon="ri-save-line"
            />
            Guardar Encabezados
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo para ver imagen -->
    <VDialog
      v-model="isImageDialogVisible"
      max-width="800"
    >
      <VCard>
        <VCardTitle class="d-flex justify-space-between align-center pa-4">
          <span class="text-h5">Vista Previa de Imagen</span>
          <VBtn
            icon
            variant="text"
            color="secondary"
            @click="isImageDialogVisible = false"
          >
            <VIcon icon="ri-close-line" />
          </VBtn>
        </VCardTitle>
        <VCardText class="pa-4">
          <VImg
            :src="currentImageUrl"
            class="rounded"
          />
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

// Estado para mostrar error en el formulario de creación
const addVersionError = ref('')

// Referencias para la funcionalidad
const versions = ref([])
const searchQuery = ref('')
const isAddDialogVisible = ref(false)
const isLoading = ref(false)

const newVersion = ref({
  version: '',
  title: '',
  content: '',
  headerFile: null,
})

const isEditDialogVisible = ref(false)

const editingVersion = ref({
  id: null,
  version: '',
  version_title: '',
  path: '',
  image: null,
})

const isImageDialogVisible = ref(false)
const currentImageUrl = ref('')
const previewUrl = ref('')
const previewFileType = ref('')

const isHeadlinesDialogVisible = ref(false)
const selectedVersion = ref(null)
const headlines = ref([])

// Limpiar formulario cada vez que se cierra el modal
watch(isAddDialogVisible, val => {
  if (!val) {
    newVersion.value = { version: '', title: '', content: '', headerFile: null }
    addVersionError.value = ''
    previewUrl.value = ''
    previewFileType.value = ''
  }
})

// Limpiar formulario de edición al cerrar el modal
watch(isEditDialogVisible, val => {
  if (!val) {
    editingVersion.value = { id: null, version: '', version_title: '', path: '', image: null }
  }
})

// Definición de los encabezados de la tabla
const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Versión', key: 'version' },
  { title: 'Título', key: 'version_title' },
  { title: 'Imagen', key: 'path' },
  { title: 'Fecha de Creación', key: 'created_at' },
  { title: 'Acción', key: 'actions', sortable: false },
]

// Filtrado de datos
const filteredData = computed(() => {
  if (!searchQuery.value) return versions.value
  const query = searchQuery.value.toLowerCase()

  return versions.value.filter(item =>
    item.version?.toLowerCase().includes(query) ||
    item.version_title?.toLowerCase().includes(query) ||
    item.id?.toString().includes(query),
  )
})

// Función para filtrar datos (opcional, ya que usamos computed)
const filterData = () => {}

// Función para obtener las versiones
const fetchVersions = async () => {
  try {
    const response = await $api('a1b2c3d4-e5f6-4a7b-8c9d-0123456789ab/get/info/version', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error fetching versions:', response)
      },
    })

    if (response && Array.isArray(response)) {
      versions.value = response
    } else {
      console.warn('Formato de respuesta inesperado para versiones:', response)
    }
  } catch (error) {
    console.error('Error al obtener versiones:', error)
  }
}

// Función para agregar una nueva versión
const addVersion = async () => {
  // Validación de campos obligatorios
  addVersionError.value = ''
  if (
    !newVersion.value.version.trim() ||
    !newVersion.value.title.trim() ||
    !newVersion.value.content.trim()
  ) {
    addVersionError.value = 'Debe completar los campos de versión, título y contenido.'

    return
  }

  isLoading.value = true
  try {
    console.log('newVersion.value.headerFile:', newVersion.value.headerFile)

    // Crear FormData para enviar la imagen
    const formData = new FormData()
    formData.append('version', newVersion.value.version)
    formData.append('title', newVersion.value.title)
    formData.append('content', newVersion.value.content)

    // Verificar y agregar el archivo
    if (newVersion.value.headerFile) {
      formData.append('header_file', newVersion.value.headerFile)
      console.log('✅ Archivo adjunto:', newVersion.value.headerFile.name, newVersion.value.headerFile.type, newVersion.value.headerFile.size)
    } else {
      console.log('❌ No hay archivo para adjuntar')
    }

    // Debug: Ver contenido del FormData
    console.log('📦 Contenido del FormData:')
    for (const pair of formData.entries()) {
      console.log(`  ${pair[0]}:`, pair[1])
    }

    // Usar fetch nativo para enviar FormData correctamente
    const accessToken = localStorage.getItem('token')
    const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

    const response = await fetch(`${baseURL}/4c8a9f2e-7d1b-4e3f-9a5c-2b8e6f4d1a7c/create/version`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Error del servidor:', errorData)
      addVersionError.value = errorData.message || 'Error al crear versión.'
      throw new Error('Error al crear versión')
    }

    isAddDialogVisible.value = false
    await fetchVersions()
  } catch (error) {
    if (!addVersionError.value) {
      addVersionError.value = 'Error al crear versión.'
    }
    console.error('Error al crear versión:', error)
  } finally {
    isLoading.value = false
  }
}

// Método para abrir el diálogo de edición y cargar los datos
const editVersion = item => {
  editingVersion.value = { ...item, image: null }
  isEditDialogVisible.value = true
}

// Método para actualizar la versión
const updateVersion = async () => {
  isLoading.value = true
  try {
    const formData = new FormData()
    formData.append('id', editingVersion.value.id)
    formData.append('version', editingVersion.value.version)
    formData.append('version_title', editingVersion.value.version_title)
    if (editingVersion.value.image) {
      formData.append('image', editingVersion.value.image[0])
    }

    const accessToken = localStorage.getItem('token')
    const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

    const response = await fetch(`${baseURL}/4c8a9f2e-7d1b-4e3f-9a5c-2b8e6f4d1a7c/edit/version`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Error del servidor:', errorData)
      throw new Error('Error al actualizar versión')
    }

    isEditDialogVisible.value = false
    await fetchVersions()
  } catch (error) {
    console.error('Error al actualizar versión:', error)
  } finally {
    isLoading.value = false
  }
}

// Función para abrir diálogo de encabezados
const addHeadlines = item => {
  selectedVersion.value = item
  headlines.value = []
  isHeadlinesDialogVisible.value = true
}

// Función para añadir un campo de encabezado
const addHeadlineField = type => {
  headlines.value.push({
    type: type,
    content: type === 'text' ? '' : null,
    file: null,
    preview: null,
  })
}

// Función para añadir un campo después de un índice específico
const addHeadlineFieldAfter = (index, type) => {
  headlines.value.splice(index + 1, 0, {
    type: type,
    content: type === 'text' ? '' : null,
    file: null,
    preview: null,
  })
}

// Función para remover un encabezado
const removeHeadline = index => {
  headlines.value.splice(index, 1)
}

// Función para manejar cambio de imagen en encabezado
const handleHeadlineImageChange = (file, index) => {
  if (file) {
    const selectedFile = Array.isArray(file) ? file[0] : file
    const reader = new FileReader()
    reader.onload = e => {
      headlines.value[index].preview = e.target.result
    }
    reader.readAsDataURL(selectedFile)
  } else {
    headlines.value[index].preview = null
  }
}

// Función para guardar encabezados
const saveHeadlines = async () => {
  isLoading.value = true
  try {
    const formData = new FormData()
    formData.append('version_id', selectedVersion.value.id)

    // Agregar cada encabezado al FormData
    headlines.value.forEach((headline, index) => {
      formData.append(`headlines[${index}][type]`, headline.type)
      if (headline.type === 'text') {
        formData.append(`headlines[${index}][content]`, headline.content)
      } else if (headline.type === 'image' && headline.file) {
        const file = Array.isArray(headline.file) ? headline.file[0] : headline.file
        formData.append(`headlines[${index}][file]`, file)
      }
    })

    const accessToken = localStorage.getItem('token')
    const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'

    const response = await fetch(`${baseURL}/4c8a9f2e-7d1b-4e3f-9a5c-2b8e6f4d1a7c/add/headlines`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('Error del servidor:', errorData)
      throw new Error('Error al guardar encabezados')
    }

    isHeadlinesDialogVisible.value = false
    await fetchVersions()
  } catch (error) {
    console.error('Error al guardar encabezados:', error)
  } finally {
    isLoading.value = false
  }
}

// Función para ver imagen
const viewImage = path => {
  currentImageUrl.value = `https://webhookapi.ngrok.app/storage/${path}`
  isImageDialogVisible.value = true
}

// Función para manejar el cambio de archivo y mostrar vista previa
const handleFileChange = file => {
  if (file) {
    const selectedFile = Array.isArray(file) ? file[0] : file
    const fileType = selectedFile.type

    // Determinar el tipo de archivo
    if (fileType.startsWith('image/')) {
      previewFileType.value = 'image'
    } else if (fileType.startsWith('video/')) {
      previewFileType.value = 'video'
    } else {
      previewFileType.value = 'unknown'
    }

    // Crear URL de vista previa
    const reader = new FileReader()
    reader.onload = e => {
      previewUrl.value = e.target.result
    }
    reader.readAsDataURL(selectedFile)
  } else {
    previewUrl.value = ''
    previewFileType.value = ''
  }
}

// Formatear fecha
const formatDate = dateString => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

onMounted(() => {
  fetchVersions()
})
</script>

<style scoped>
/* Estilos personalizados si son necesarios */
</style>
