<!-- File: @/components/dialogs/settings/staff/UsersStaffComponents/PatientInfo.vue -->
<template>
  <div>
    <!-- Tarjeta de Información del Paciente -->
    <VCard
      flat
      border
      class="mb-5"
    >
      <VCardTitle class="d-flex align-center">
        <VIcon
          icon="ri-user-line"
          class="me-2"
        />
        Información del Paciente
      </VCardTitle>
      <VDivider class="mb-3" />
      <VCardText>
        <VRow>
          <!-- Columna izquierda: Nombre completo y Documento -->
          <VCol
            cols="12"
            md="6"
          >
            <div class="d-flex mb-3">
              <div class="me-3">
                <VIcon
                  size="24"
                  color="primaryW"
                  icon="ri-profile-line"
                />
              </div>
              <div>
                <div class="text-subtitle-2 font-weight-medium">
                  Nombre completo:
                </div>
                <div>{{ fullName }}</div>
              </div>
            </div>
            <div class="d-flex">
              <div class="me-3">
                <VIcon
                  size="24"
                  color="primary"
                  icon="ri-file-list-line"
                />
              </div>
              <div>
                <div class="text-subtitle-2 font-weight-medium">
                  Documento:
                </div>
                <div>{{ documentDisplay }}</div>
              </div>
            </div>
          </VCol>
          <!-- Columna derecha: Teléfono y Fecha de Nacimiento -->
          <VCol
            cols="12"
            md="6"
          >
            <div class="d-flex mb-3">
              <div class="me-3">
                <VIcon
                  size="24"
                  color="primary"
                  icon="ri-phone-line"
                />
              </div>
              <div>
                <div class="text-subtitle-2 font-weight-medium">
                  Teléfono:
                </div>
                <div>{{ formData.phone || 'No registrado' }}</div>
              </div>
            </div>
            <div class="d-flex">
              <div class="me-3">
                <VIcon
                  size="24"
                  color="primary"
                  icon="ri-calendar-line"
                />
              </div>
              <div>
                <div class="text-subtitle-2 font-weight-medium">
                  Fecha de Nacimiento:
                </div>
                <div>{{ formData.birthDate || 'No registrada' }}</div>
              </div>
            </div>
          </VCol>
        </VRow>
        <!-- Segunda fila: Correo y Fecha de Registro -->
        <VRow class="mt-2">
          <VCol
            cols="12"
            md="6"
          >
            <div class="d-flex mb-3">
              <div class="me-3">
                <VIcon
                  size="24"
                  color="primary"
                  icon="ri-mail-line"
                />
              </div>
              <div>
                <div class="text-subtitle-2 font-weight-medium">
                  Correo electrónico:
                </div>
                <div>{{ formData.email || 'No registrado' }}</div>
              </div>
            </div>
          </VCol>
          <VCol
            cols="12"
            md="6"
          >
            <div class="d-flex mb-3">
              <div class="me-3">
                <VIcon
                  size="24"
                  color="primary"
                  icon="ri-time-line"
                />
              </div>
              <div>
                <div class="text-subtitle-2 font-weight-medium">
                  Fecha de registro:
                </div>
                <div>{{ formattedCreatedAt }}</div>
              </div>
            </div>
          </VCol>
        </VRow>
        <VDivider class="my-4" />
        <!-- Campos para contraseña y rol -->
        <VRow>
          <VCol
            cols="12"
            md="6"
          >
            <VTextField
              v-model="formData.password"
              label="Contraseña"
              :type="localShowPassword ? 'text' : 'password'"
              required
              variant="outlined"
              density="comfortable"
              hide-details
              placeholder="Ingrese la contraseña"
              prepend-inner-icon="ri-lock-line"
            >
              <template #append-inner>
                <VIcon
                  :icon="localShowPassword ? 'ri-eye-line' : 'ri-eye-off-line'"
                  color="grey"
                  style="cursor: pointer;"
                  @mousedown="localShowPassword = true"
                  @mouseup="localShowPassword = false"
                  @mouseleave="localShowPassword = false"
                />
              </template>
            </VTextField>
          </VCol>
          <VCol
            cols="12"
            md="6"
          >
            <VSelect
              v-model="formData.role"
              label="Rol del Usuario"
              :items="availableRoles"
              item-title="title"
              item-value="value"
              required
              variant="outlined"
              density="comfortable"
              hide-details
              placeholder="Seleccione un rol"
              prepend-inner-icon="ri-user-settings-line"
            />
          </VCol>
        </VRow>
      </VCardText>
    </VCard>
    <!-- Botón para crear el usuario -->
    <div class="d-flex justify-end gap-3 mt-5">
      <VBtn
        color="primary"
        prepend-icon="ri-user-add-line"
        @click="activatePenalty"
      >
        Crear usuario
      </VBtn>
    </div>
  </div>
</template>
  
<script setup>
import { computed, ref } from 'vue'
  
// Definición de las props necesarias
const props = defineProps({
  formData: {
    type: Object,
    required: true,
  },
  typeDocuments: {
    type: Array,
    required: true,
  },
  availableRoles: {
    type: Array,
    required: true,
  },

  // Función para ejecutar la acción de activar la penalización o crear el usuario
  activatePenalty: {
    type: Function,
    required: true,
  },
})
  
// Estado local para el manejo de la visibilidad de la contraseña
const localShowPassword = ref(false)
  
// Computed para el nombre completo
const fullName = computed(() => {
  const { firstName, secondName, firstLastName, secondLastName } = props.formData
  
  return `${firstName} ${secondName} ${firstLastName} ${secondLastName}`.trim()
})
  
// Función helper para convertir el nombre del tipo de documento en un código (en caso de que no exista ya en el objeto)
const getDocumentCode = documentTypeName => {
  switch (documentTypeName) {
  case 'REGISTRO CIVIL':
  case 'R.C.':
    return 'R.C.'
  case 'TARJETA DE IDENTIDAD':
  case 'T.I.':
    return 'T.I.'
  case 'CÉDULA DE CIUDADANÍA':
  case 'C.C.':
    return 'C.C.'
  case 'CÉDULA DE EXTRANJERÍA':
  case 'C.E.':
    return 'C.E.'
  case 'PASAPORTE':
  case 'P.':
    return 'P.'
  case 'PERMISO POR PROTECCIÓN TEMPORAL':
  case 'P.P.T.':
    return 'P.P.T.'
  default:
    return documentTypeName
  }
}
  
// Computed para mostrar el documento (buscando en el array de tipos)
const documentDisplay = computed(() => {
  const item = props.typeDocuments.find(t => t.id === props.formData.documentType)
  if (item) {
    return `${item.code || getDocumentCode(item.name)} ${props.formData.documentNumber}`
  }
  
  return props.formData.documentNumber || ''
})
  
// Computed para formatear la fecha de registro
const formattedCreatedAt = computed(() => {
  return props.formData.createdAt 
    ? new Date(props.formData.createdAt).toLocaleDateString() 
    : 'No registrada'
})
</script>
  