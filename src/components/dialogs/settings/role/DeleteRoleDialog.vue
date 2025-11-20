<script setup>
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
  rolSelected: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['update:isDialogVisible', 'addRole'])

const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val)
}

const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)
const role_selected = ref(null)

const deleted = async () => {
  try {
    const resp = await $api(
      '/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/role/' + role_selected.value.id,
      {
        method: 'DELETE',
        onResponseError({ response }) {
          console.log(response)
          error_exists.value = response._data.error
        },
      },
    )

    success.value = "El rol se ha eliminado correctamente"
    emit('addRole', true)
    emit('update:isDialogVisible', false)
  } catch (error) {
    error_exists.value = error
  }
}

onMounted(() => {
  role_selected.value = props.rolSelected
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
          v-if="role_selected"
          class="dialog-title"
        >
          Eliminar Rol: {{ role_selected.id }}
        </h4>
        <p
          v-if="role_selected"
          class="dialog-message"
        >
          ¿Estás seguro de eliminar el rol "{{ role_selected.name }}"?
        </p>
        <VAlert
          v-if="error_exists"
          type="error"
          class="mt-3"
          dense
        >
          <strong>Error al eliminar el rol.</strong>
        </VAlert>
        <VAlert
          v-if="success"
          type="warning"
          class="mt-3"
          dense
        >
          <strong>{{ success }}</strong>
        </VAlert>
      </VCardText>

      <VCardActions class="dialog-actions">
        <VBtn
          color="error"
          @click="deleted"
        >
          Eliminar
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
</style>
