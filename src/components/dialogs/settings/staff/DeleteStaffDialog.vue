<script setup>
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
  userSelected: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['update:isDialogVisible', 'addRole'])

definePage({
  meta: {
    permisssion: 'delete_user',
  },
})

const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val)
}

const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)
const error_details = ref(null) // Add this to store detailed error information
const user_selected = ref(null)

const deleted = async() => {
  warning.value = null
  error_exists.value = null
  error_details.value = null
  
  try {
    const resp = await $api('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/staffs/'+user_selected.value.id, {
      method: 'DELETE',
      onResponseError({ response }) {
        console.log(response)
          
        // Check for foreign key violation error
        if (response && response._data && 
              typeof response._data === 'string' && 
              response._data.includes('Foreign key violation')) {
          error_exists.value = "No se puede eliminar este usuario porque tiene registros relacionados"
          error_details.value = "Este usuario tiene registros de inicio de sesión en el sistema. " +
                                 "Debe eliminar estos registros primero o contactar al administrador del sistema."
        } else {
          error_exists.value = "Error en el servidor al procesar la solicitud"
            
          // Extract detailed error information
          if (response && response._data) {
            if (typeof response._data === 'object') {
              error_details.value = JSON.stringify(response._data, null, 2)
            } else if (typeof response._data === 'string') {
              // Try to extract error message from HTML response
              const errorMatch = response._data.match(/<div class="exception">([^<]+)<\/div>/)
              if (errorMatch && errorMatch[1]) {
                error_details.value = errorMatch[1].trim()
              } else {
                // Store a portion of the raw HTML for inspection
                error_details.value = response._data.substring(0, 500) + '...'
              }
            }
          }
        }
      },
    })
    
    console.log(resp)
    success.value = "El usuario se ha actualizado correctamente"
    emit('deleteUser', user_selected.value)
    emit('update:isDialogVisible', false)
  } catch (error) {
    console.log(error)
    error_exists.value = "Error al procesar la solicitud"
    
    // Extract detailed error information from the caught error
    if (error.response && error.response._data) {
      error_details.value = typeof error.response._data === 'object' 
        ? JSON.stringify(error.response._data, null, 2)
        : error.response._data
    } else {
      error_details.value = error.message || "Error desconocido"
    }
  }
}

onMounted(() => {
  user_selected.value = props.userSelected

  // Properly log the is_active property
  console.log("Usuario seleccionado:", user_selected.value, "Estado activo:", user_selected.value?.is_active)
})
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="400"
    @update:model-value="dialogVisibleUpdate"
  >
    <VCard class="dialog-card">
      <!-- Botón de cierre -->
      <DialogCloseBtn
        variant="text"
        size="default"
        @click="emit('update:isDialogVisible', false)"
      />

      <VCardText class="dialog-content">
        <h4
          v-if="user_selected"
          class="dialog-title"
        >
          {{ user_selected.is_active ? 'deshabilitar' : 'habilitar' }} Usuario: {{ user_selected.id }}
        </h4>
        <p
          v-if="user_selected"
          class="dialog-message"
        >
          ¿Estás seguro de {{ user_selected.is_active ? 'deshabilitar' : 'habilitar' }} el USUARIO "{{ user_selected.full_name }}"?
        </p>
        <VAlert
          v-if="error_exists"
          type="error"
          class="mt-3"
        >
          <strong>{{ error_exists }}</strong>
          <VExpansionPanels
            v-if="error_details"
            variant="accordion"
            class="mt-2"
          >
            <VExpansionPanel title="Ver detalles del error">
              <VExpansionPanelText>
                <pre class="error-details">{{ error_details }}</pre>
              </VExpansionPanelText>
            </VExpansionPanel>
          </VExpansionPanels>
        </VAlert>
        <VAlert
          v-if="success"
          type="success"
          class="mt-3"
        >
          <strong>{{ success }}</strong>
        </VAlert>
      </VCardText>

      <VCardActions class="dialog-actions">
        <VBtn 
          v-if="user_selected" 
          :color="user_selected.is_active ? 'error' : 'success'" 
          @click="deleted"
        >
          {{ user_selected.is_active ? 'Deshabilitar' : 'Habilitar' }}
        </VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped lang="scss">
.dialog-card {
  padding: 1rem;
}

.dialog-content {
  text-align: center;
  padding: 1rem 0;
}

.dialog-title {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.dialog-message {
  font-size: 1rem;
}

.dialog-actions {
  justify-content: center;
  padding-top: 0.5rem;
}

.error-details {
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 300px;
  overflow-y: auto;
  background-color: rgba(0, 0, 0, 0.05);
  padding: 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 12px;
}
</style>
