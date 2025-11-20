<script setup>
// import data from '@/views/js/datatable'
const data = ref([])

// sección para validad si el usuario tiene permiso de crear un nuevo registro
const user = JSON.parse(localStorage.getItem("user") || "{}")
const userPermissions = user.permissions || []

const canCreateRole = userPermissions.includes("create_role") // 🔹 Verifica si el usuario puede crear
const canEditRole = userPermissions.includes("edit_role") // 🔹 Verifica si el usuario puede editar
const canDeleteRole = userPermissions.includes("delete_role") // 🔹 Verifica si el usuario puede eliminar


const headers = [
  {
    title: 'ID',
    key: 'id',
  },
  {
    title: 'Rol',
    key: 'name',
  },
  {
    title: 'Permisos',
    key: 'permissions_pluck',
  },
  {
    title: 'Fecha',
    key: 'created_at',
  },
  {
    title: 'Op',
    key: 'action',
  },
]

const searchQuery = ref(null)
const role_selected = ref(null)
const role_selected_deleted = ref(null)
const isAddRoleDialogVisible = ref(false)
const isEditRoleDialogVisible = ref(false)
const isDeleteRoleDialogVisible = ref(false)

const list = async () => {
  const resp = await $api('/aB3dE-F1Gh2-IjK3L-MnOp4-QrSt5/role?search=' + (searchQuery.value ? searchQuery.value : ''), {
    method: 'GET',
    onResponseError({ response }) {
      console.log(response)
    },
  })

  data.value = resp.roles
}

const editItem = item => {
  isEditRoleDialogVisible.value = true
  role_selected.value = item
}

const deleteItem = item => {
  isDeleteRoleDialogVisible.value = true
  role_selected_deleted.value = item
}

onMounted(() => {
  list()
})

watch(isEditRoleDialogVisible, event => {
  if (event == false) {
    role_selected.value = null
  }
})
watch(isDeleteRoleDialogVisible, event => {
  if (event == false) {
    role_selected_deleted.value = null
  }
})


// watch para listar la información de la tabla cada que se actualiza un registro:

watch(isAddRoleDialogVisible, (newVal, oldVal) => {
  // Si se cerró el modal (cambio de true a false)
  if (oldVal && !newVal) {
    list()
  }
})
watch(isEditRoleDialogVisible, (newVal, oldVal) => {
  if (oldVal && !newVal) {
    // Limpiar datos del rol editado, si fuera necesario
    role_selected.value = null
    list()
  }
})
watch(isDeleteRoleDialogVisible, (newVal, oldVal) => {
  if (oldVal && !newVal) {
    role_selected_deleted.value = null
    list()
  }
})

definePage({
  meta: {
    permission: 'view_role',
  },
})
</script>

<template>
  <div>
    <VCard title="Roles y Permisos">
      <VCardText class="d-flex flex-wrap gap-4">
        <div class="d-flex align-center">
          <!-- 👉 Search  -->
          <VTextField
            v-model="searchQuery"
            placeholder="Search Role"
            style="inline-size: 300px;"
            density="compact"
            class="me-3"
            @keyup.enter="list"
          />
        </div>
        <VSpacer />

        <div class="d-flex gap-x-4 align-center">
          <VBtn
            v-if="canCreateRole"
            color="primary"
            prepend-icon="ri-add-line"
            @click="isAddRoleDialogVisible = !isAddRoleDialogVisible"
          >
            Añadir
          </VBtn>
        </div>
      </VCardText>

      <VDataTable
        :headers="headers"
        :items="data"
        :items-per-page="5"
        class="text-no-wrap"
      >
        <template #item.id="{ item }">
          <span class="text-h6">{{ item.id }}</span>
        </template>
        <template #item.permissions_pluck="{ item }">
          <div class="d-flex flex-wrap gap-2">
            <VChip
              v-for="(permiso, index) in item.permissions_pluck"
              :key="index"
              size="x-small"
            >
              {{ permiso }}
            </VChip>
          </div>
        </template>

        <template #item.created_at="{ item }">
          <span class="custom-date">
            {{ formatDate(item.created_at) }}
          </span>
        </template>

        <template #item.action="{ item }">
          <div class="d-flex gap-1">
            <!-- Botón Editar: Solo visible si tiene "edit_role" -->
            <IconBtn
              v-if="canEditRole"
              color="warning"
              size="small"
              @click="editItem(item)"
            >
              <VIcon icon="ri-pencil-line" />
            </IconBtn>

            <!-- Botón Eliminar: Solo visible si tiene "delete_role" -->
            <IconBtn
              v-if="canDeleteRole"
              color="error"
              size="small"
              @click="deleteItem(item)"
            >
              <VIcon icon="ri-delete-bin-line" />
            </IconBtn>
          </div>
        </template>
      </VDataTable>

      <AddRoleDialog
        v-model:is-dialog-visible="isAddRoleDialogVisible"
        @add-role="list"
      />
      <EditRoleDialog
        v-if="role_selected"
        v-model:is-dialog-visible="isEditRoleDialogVisible"
        :rol-selected="role_selected"
        @add-role="list"
      />
      <DeleteRoleDialog
        v-if="role_selected_deleted"
        v-model:is-dialog-visible="isDeleteRoleDialogVisible"
        :rol-selected="role_selected_deleted"
        @add-role="list"
      />
    </VCard>
  </div>
</template>