<script setup>
// import section

// propts section

// data section
const LIST_PERMISSION = PERMISOS
const role = ref(null)
const permissions = ref([])
const warning = ref(null)
const success = ref(null)
const error_exists = ref(null)

// methods section add
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits(['update:isDialogVisible'])

const dialogVisibleUpdate = val => {
  emit('update:isDialogVisible', val)
}

const addPermission = permiso => {
  let INDEX = permissions.value.findIndex(perm => perm === permiso)
  if (INDEX != -1) {
    permissions.value.splice(INDEX, 1)
  } else {
    permissions.value.push(permiso)
  }
}

// requests section
const store = async () => {
  warning.value = null
  if (!role.value) {
    warning.value = "Debe ingresar un nombre para el Rol"
    
    return
  }
  if (permissions.value.length === 0) {
    warning.value = "Debe seleccionar al menos un permiso"
    
    return
  }

  let data = {
    name: role.value,
    permissions: permissions.value,
  }

  try {
    const resp = await $api('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/role', {
      method: 'POST',
      body: data,
      onResponseError({ response }){
        console.log(response)
        error_exists.value = response._data.error
      },
    })
  
    if(resp.message == 403){
      warning.value = resp.message_text
    } else {
      success.value = "Rol creado con éxito"
    }
    setTimeout(() => {
      success.value = null
      warning.value = null
      role.value = null
      permissions.value = [] 
      emit('update:isDialogVisible', false)
    }, 1500)

  } catch (error) {
    console.log(error)
    error_exists.value = response._data.error
  }

}
</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="750"
    @update:model-value="dialogVisibleUpdate"
  >
    <VCard class="refer-and-earn-dialog pa-3 pa-sm-11">
      <!-- Botón para cerrar el diálogo -->
      <DialogCloseBtn
        variant="text"
        size="default"
        @click="emit('update:isDialogVisible', false)"
      />

      <VCardText class="pa-5">
        <!-- Título -->
        <div class="mb-6">
          <h4 class="text-h4 text-center mb-2">
            Añadir Rol
          </h4>
        </div>

        <div
          class="d-flex align-center mb-3"
          style="gap: 1rem;"
        >
          <VTextField
            v-model="role"
            label="Nuevo Rol"
            placeholder="Ejemplo: Administrador"
            dense
            outlined
          />
          <VBtn
            size="large"
            @click="store"
          >
            Añadir
          </VBtn>
        </div>

        <!-- warning api alert -->
        <VAlert
          v-if="warning"
          density="compact"
          color="Warning"
          variant="tonal"
          class="mb-6"
        >
          Error: <strong>{{ warning }}</strong>
        </VAlert>
        <!-- error warning -->
        <VAlert
          v-if="error_exists"
          density="compact"
          color="error"
          variant="tonal"
          class="mb-6"
        >
          Advertencia: <strong>{{ error_exists }}</strong>
        </VAlert>
        <!-- success alert -->
        <VAlert
          v-if="success"
          density="compact"
          color="success"
          variant="tonal"
          class="mb-6"
        >
          Hecho: <strong>{{ success }}</strong>
        </VAlert>

        <!-- Tabla de permisos -->
        <VTable>
          <thead>
            <tr>
              <th class="text-uppercase">
                Módulo
              </th>
              <th class="text-uppercase">
                Permisos
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in LIST_PERMISSION"
              :key="index"
            >
              <td>{{ item.name }}</td>
              <td>
                <ul class="no-bullets">
                  <li
                    v-for="(permiso, index2) in item.permisos"
                    :key="index2"
                  >
                    <VCheckbox
                      :label="permiso.name"
                      :value="permiso.permiso"
                      @click="addPermission(permiso.permiso)"
                    />
                  </li>
                </ul>
              </td>
            </tr>
          </tbody>
        </VTable>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.refer-link-input {
  .v-field--appended {
    padding-inline-end: 0;
  }

  .v-field__append-inner {
    padding-block-start: 0.125rem;
  }
}

.no-bullets {
  list-style: none;
  margin: 0;
  padding: 0;
}
</style>
