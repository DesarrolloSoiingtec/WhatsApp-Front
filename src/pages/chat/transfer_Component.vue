<template>
  <VDialog
    :model-value="modelValue"
    max-width="600"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between">
        <span>Transferir Conversación</span>
        <VBtn
          icon
          variant="text"
          size="small"
          @click="closeDialog"
        >
          <VIcon icon="ri-close-line" />
        </VBtn>
      </VCardTitle>

      <VCardText class="pt-2 pb-4">
        <p class="text-body-2 mb-4">
            Selecciona el agente o Rol al que deseas transferir esta conversación.
          </p>

          <!-- Campo de búsqueda -->
          <VTextField
            v-model="searchQuery"
            label="Buscar agente o Rol"
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="comfortable"
            class="mb-4"
            clearable
            :disabled="isLoadingAgents"
          />

          <!-- Lista de agentes/departamentos -->
          <div class="agents-list">
            <!-- Loading state -->
            <div
              v-if="isLoadingAgents"
              class="text-center py-8"
            >
              <VProgressCircular
                indeterminate
                color="primary"
                class="mb-2"
              />
              <p class="text-body-2 text-disabled">
                Cargando agentes...
              </p>
            </div>

            <!-- Lista de agentes -->
            <VRadioGroup
              v-else-if="filteredAgents.length > 0"
              v-model="selectedAgent"
              class="mt-2"
            >
              <VRadio
                v-for="agent in filteredAgents"
                :key="agent.id"
                :value="agent.id"
                :label="agent.name"
                class="agent-item"
              >
                <template #label>
                  <div class="d-flex align-center">
                    <div>
                      <div class="text-body-1">{{ agent.name }}</div>
                      <div class="text-caption text-disabled">
                        {{ agent.department }}
                      </div>
                    </div>
                  </div>
                </template>
              </VRadio>
            </VRadioGroup>

            <!-- Empty state -->
            <div
              v-else
              class="text-center py-8"
            >
              <VIcon
                icon="ri-user-search-line"
                size="48"
                color="grey"
                class="mb-2"
              />
              <p class="text-body-2 text-disabled">
                No se encontraron agentes
              </p>
            </div>
          </div>

          <!-- Motivo de la transferencia -->
          <VTextarea
            v-model="transferNote"
            label="Motivo de la transferencia *"
            placeholder="Escribe el motivo por el cual se hará la transferencia..."
            variant="outlined"
            rows="3"
            class="mt-4"
            :rules="[v => !!v || 'El motivo es requerido']"
          />

          <!-- Mensaje de error -->
          <VAlert
            v-if="errorMessage"
            type="error"
            variant="tonal"
            class="mt-4"
            closable
            @click:close="errorMessage = ''"
          >
            {{ errorMessage }}
          </VAlert>
      </VCardText>

      <VCardActions class="justify-end">
        <VBtn
          variant="text"
          @click="closeDialog"
        >
          Cancelar
        </VBtn>
        <VBtn
          color="primary"
          :disabled="!selectedAgent || !transferNote.trim() || isTransferring"
          :loading="isTransferring"
          @click="handleTransfer"
        >
          Transferir
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { $api } from '@/utils/api'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  conversationId: {
    type: [String, Number],
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'transfer-completed'])

// Estado
const searchQuery = ref('')
const selectedAgent = ref(null)
const transferNote = ref('')
const isTransferring = ref(false)
const isLoadingAgents = ref(false)
const errorMessage = ref('')

// Lista de agentes
const agents = ref([])

// Obtener el ID del usuario actual desde localStorage
const currentUserId = ref(null)
try {
  const user = JSON.parse(localStorage.getItem('user'))
  if (user && user.id) {
    currentUserId.value = user.id
  }
} catch (error) {
  console.error('Error al obtener usuario del localStorage:', error)
}

// Función para obtener usuarios disponibles
async function fetchUsers() {
  isLoadingAgents.value = true

  try {
    const response = await $api(`d3f332c9-55ad-40fc-876e-aa5dcf57bb13/users`, {
      method: 'GET',
    })

    console.log('Usuarios obtenidos:', response)

    // Mapear los usuarios al formato esperado y filtrar solo activos
    // Excluir al usuario actual de la lista
    if (response && Array.isArray(response)) {
      agents.value = response
        .filter(user => user.is_active === true && user.id !== currentUserId.value)
        .map(user => {
          const fullName = [
            user.name || '',
            user.second_name || '',
            user.lastname || '',
            user.second_lastname || '',
          ].filter(Boolean).join(' ').trim()

          return {
            id: user.id,
            name: fullName || 'Sin nombre',
            initials: getInitials(user.name || 'U'),
            department: user.role?.name || 'General',
            available: true,
          }
        })
    }
  } catch (error) {
    console.error('Error al obtener usuarios:', error)
    // Mantener lista vacía en caso de error
    agents.value = []
  } finally {
    isLoadingAgents.value = false
  }
}

// Función auxiliar para obtener iniciales
function getInitials(name) {
  if (!name) return 'U'

  const words = name.trim().split(' ')
  if (words.length === 1) {
    return words[0].substring(0, 2).toUpperCase()
  }

  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

// Cargar usuarios al montar el componente
onMounted(() => {
  fetchUsers()
})

// Agentes filtrados por búsqueda
const filteredAgents = computed(() => {
  if (!searchQuery.value) {
    return agents.value
  }

  const query = searchQuery.value.toLowerCase()
  return agents.value.filter(agent =>
    agent.name.toLowerCase().includes(query) ||
    agent.department.toLowerCase().includes(query),
  )
})

// Resetear el formulario al abrir/cerrar
watch(() => props.modelValue, (newValue) => {
  if (!newValue) {
    resetForm()
  }
})

function resetForm() {
  searchQuery.value = ''
  selectedAgent.value = null
  transferNote.value = ''
  errorMessage.value = ''
}

function closeDialog() {
  emit('update:modelValue', false)
}

async function handleTransfer() {
  // Validar que haya usuario seleccionado
  if (!selectedAgent.value) {
    console.error('Debe seleccionar un usuario')
    return
  }

  // Validar que haya motivo
  if (!transferNote.value || !transferNote.value.trim()) {
    console.error('Debe ingresar un motivo de transferencia')
    return
  }

  // Validar que haya conversationId
  if (!props.conversationId) {
    console.error('No hay conversación para transferir')
    return
  }

  isTransferring.value = true
  errorMessage.value = '' // Limpiar mensaje de error previo

  try {
    // Llamada a la API para transferir la conversación
    const response = await $api('e7c4a2d9-3b1f-4e7a-9c2b-6d5f8a1b0c3d/transferTo', {
      method: 'POST',
      body: {
        user_id: selectedAgent.value,
        motivo: transferNote.value.trim(),
        conversation_id: props.conversationId,
      },
    })

    console.log('Respuesta de transferencia:', response)

    const selectedAgentData = agents.value.find(a => a.id === selectedAgent.value)

    console.log('Conversación transferida exitosamente a:', selectedAgentData?.name)
    console.log('Motivo:', transferNote.value)

    emit('transfer-completed', {
      agentId: selectedAgent.value,
      agentName: selectedAgentData?.name,
      note: transferNote.value,
      response: response,
    })

    closeDialog()
  } catch (error) {
    console.error('Error al transferir conversación:', error)
    
    // Extraer el mensaje de error del response
    if (error.data) {
      errorMessage.value = error.data.message || 'Error al transferir la conversación'
    } else if (error.message) {
      errorMessage.value = error.message
    } else {
      errorMessage.value = 'Error al transferir la conversación. Por favor, intente nuevamente.'
    }
  } finally {
    isTransferring.value = false
  }
}
</script>

<style scoped>
.agents-list {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 4px;
  padding: 8px;
}

.agent-item {
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.agent-item:hover {
  background-color: rgba(var(--v-theme-on-surface), 0.04);
}
</style>
