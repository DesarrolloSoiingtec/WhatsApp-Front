<template>
  <VDialog
    v-model="isVisible"
    max-width="700"
    class="new-community-dialog"
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between pa-6 pb-4">
        <div class="d-flex align-center gap-3">
          <VIcon
            icon="ri-group-line"
            size="24"
            color="primary"
          />
          <span class="text-h5 font-weight-medium">Nueva Comunidad</span>
        </div>
        <VBtn
          icon
          variant="text"
          size="small"
          class="ml-2"
          @click="closeModal"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VDivider />

      <VCardText class="pa-6">
        <VForm
          ref="communityForm"
          @submit.prevent="createCommunity"
        >
          <!-- Información de la Comunidad -->
          <div class="mb-6">
            <h3 class="text-h6 font-weight-medium mb-4 d-flex align-center">
              <VIcon
                icon="ri-information-line"
                size="20"
                class="mr-2"
                color="primary"
              />
              Información de la Comunidad
            </h3>

            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="community.name"
                  label="Nombre de la comunidad *"
                  placeholder="Ej: Comunicados Gerencia"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-group-line"
                  :error-messages="errors.name"
                  class="mb-2"
                />
              </VCol>
            </VRow>

            <VRow>
              <VCol cols="12">
                <VTextarea
                  v-model="community.description"
                  label="Descripción"
                  placeholder="Describe el propósito de esta comunidad"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-file-text-line"
                  rows="3"
                  :error-messages="errors.description"
                  class="mb-2"
                />
              </VCol>
            </VRow>
          </div>

          <!-- Configuración -->
          <div class="mb-4">
            <h3 class="text-h6 font-weight-medium mb-4 d-flex align-center">
              <VIcon
                icon="ri-settings-line"
                size="20"
                class="mr-2"
                color="primary"
              />
              Configuración
            </h3>

            <VRow>
              <VCol cols="12">
                <VSwitch
                  v-model="community.onlyAdminsCanWrite"
                  label="Solo administradores pueden escribir"
                  color="primary"
                  density="comfortable"
                  hide-details
                  class="mb-1"
                />
                <p class="text-caption text-medium-emphasis ml-10">
                  Cuando está activo, solo los administradores pueden enviar mensajes
                </p>

                <VSwitch
                  v-model="community.isPublic"
                  label="Comunidad pública"
                  color="primary"
                  density="comfortable"
                  hide-details
                  class="mb-1"
                />
                <p class="text-caption text-medium-emphasis ml-10">
                  Cuando está activo, se enviará una invitación a todos los usuarios
                </p>
              </VCol>
            </VRow>

            <!-- Selector de usuarios (solo visible cuando NO es pública) -->
            <VRow v-if="!community.isPublic">
              <VCol cols="12">
                <VAutocomplete
                  v-model="community.selectedUsers"
                  :items="availableUsers"
                  item-title="name"
                  item-value="id"
                  label="Seleccionar usuarios *"
                  placeholder="Buscar y seleccionar usuarios..."
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-user-search-line"
                  chips
                  closable-chips
                  multiple
                  :error-messages="errors.selectedUsers"
                  class="mt-1"
                >
                  <template #chip="{ props, item }">
                    <VChip
                      v-bind="props"
                      :prepend-avatar="item.raw.avatar"
                      :text="item.raw.name"
                    />
                  </template>

                  <template #item="{ props, item }">
                    <VListItem
                      v-bind="props"
                      :prepend-avatar="item.raw.avatar"
                      :title="item.raw.name"
                      :subtitle="item.raw.email"
                    />
                  </template>
                </VAutocomplete>
                <p class="text-caption text-medium-emphasis mt-2">
                  Selecciona uno o más usuarios que tendrán acceso a esta comunidad privada
                </p>
              </VCol>
            </VRow>
          </div>
        </VForm>
      </VCardText>

      <VDivider />

      <VCardActions class="pa-6 pt-4">
        <VSpacer />
        <VBtn
          variant="outlined"
          color="grey"
          class="mr-3"
          @click="closeModal"
        >
          <VIcon
            icon="ri-close-line"
            class="mr-1"
            size="18"
          />
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          variant="flat"
          :loading="isCreating"
          :disabled="!community.name.trim()"
          @click="createCommunity"
        >
          <VIcon
            icon="ri-save-line"
            class="mr-1"
            size="18"
          />
          Crear Comunidad
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, watch } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'community-created'])

// Estado local
const isVisible = ref(props.modelValue)
const isCreating = ref(false)
const communityForm = ref(null)

const community = ref({
  name: '',
  description: '',
  onlyAdminsCanWrite: false,
  isPublic: false,
  selectedUsers: [],
})

const errors = ref({
  name: '',
  description: '',
  selectedUsers: '',
})

// Lista de usuarios disponibles (aquí deberías cargar los usuarios de tu API)
const availableUsers = ref([
  // Datos de ejemplo - reemplaza esto con una llamada a tu API
  { id: 1, name: 'Juan Pérez', email: 'juan@example.com', avatar: 'https://i.pravatar.cc/150?img=1' },
  { id: 2, name: 'María García', email: 'maria@example.com', avatar: 'https://i.pravatar.cc/150?img=2' },
  { id: 3, name: 'Carlos López', email: 'carlos@example.com', avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: 4, name: 'Ana Martínez', email: 'ana@example.com', avatar: 'https://i.pravatar.cc/150?img=4' },
  { id: 5, name: 'Luis Rodríguez', email: 'luis@example.com', avatar: 'https://i.pravatar.cc/150?img=5' },
])

// Watchers
watch(() => props.modelValue, newValue => {
  isVisible.value = newValue
  if (newValue) {
    resetForm()
  }
})

watch(isVisible, newValue => {
  emit('update:modelValue', newValue)
})

// Funciones
function resetForm() {
  community.value = {
    name: '',
    description: '',
    onlyAdminsCanWrite: false,
    isPublic: false,
    selectedUsers: [],
  }
  errors.value = {
    name: '',
    description: '',
    selectedUsers: '',
  }
}

function validateCommunity() {
  errors.value = {
    name: '',
    description: '',
    selectedUsers: '',
  }

  let isValid = true

  // Validar nombre
  if (!community.value.name.trim()) {
    errors.value.name = 'El nombre de la comunidad es requerido'
    isValid = false
  } else if (community.value.name.trim().length < 3) {
    errors.value.name = 'El nombre debe tener al menos 3 caracteres'
    isValid = false
  }

  // Validar usuarios seleccionados si la comunidad NO es pública
  if (!community.value.isPublic && (!community.value.selectedUsers || community.value.selectedUsers.length === 0)) {
    errors.value.selectedUsers = 'Debes seleccionar al menos un usuario para una comunidad privada'
    isValid = false
  }

  return isValid
}

async function createCommunity() {
  if (!validateCommunity()) return

  isCreating.value = true

  try {
    const requestBody = {
      name: community.value.name,
      description: community.value.description,
      onlyAdminsCanWrite: community.value.onlyAdminsCanWrite,
      isPublic: community.value.isPublic,
      selectedUsers: community.value.isPublic ? [] : community.value.selectedUsers,
    }

    // Aqu� deber�as hacer la llamada a tu API
    // const response = await $api('ruta-de-tu-api/communities', {
    //   method: 'POST',
    //   body: JSON.stringify(requestBody),
    // })

    console.log('Comunidad creada:', requestBody)

    // Emitir evento con los datos de la comunidad creada
    emit('community-created', {
      name: community.value.name,
      description: community.value.description,
      onlyAdminsCanWrite: community.value.onlyAdminsCanWrite,
      isPublic: community.value.isPublic,
      selectedUsers: requestBody.selectedUsers,
    })

    // Cerrar modal
    closeModal()

  } catch (error) {
    console.error('Error creando comunidad:', error)
  } finally {
    isCreating.value = false
  }
}

function closeModal() {
  isVisible.value = false
}
</script>

<style scoped>
.new-community-dialog {
  z-index: 2000;
}

.new-community-dialog .v-card {
  border-radius: 12px;
}

.new-community-dialog .v-card-title {
  background: rgba(var(--v-theme-surface), 0.8);
  backdrop-filter: blur(10px);
}

.new-community-dialog .v-card-actions {
  background: rgba(var(--v-theme-surface), 0.5);
}

/* Mejorar la apariencia de los campos */
.new-community-dialog :deep(.v-field) {
  border-radius: 8px;
}

.new-community-dialog :deep(.v-field--focused) {
  box-shadow: 0 0 0 2px rgba(var(--v-theme-primary), 0.2);
}

/* Espaciado mejorado */
.new-community-dialog .text-h6 {
  color: rgba(var(--v-theme-on-surface), 0.87);
}

.new-community-dialog .v-alert {
  border-radius: 8px;
}
</style>
