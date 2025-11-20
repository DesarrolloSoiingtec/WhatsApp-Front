<template>
  <VDialog
    v-model="isVisible"
    max-width="700"
    class="new-contact-dialog"
  >
    <VCard>
      <VCardTitle class="d-flex align-center justify-space-between pa-6 pb-4">
        <div class="d-flex align-center gap-3">
          <VIcon
            icon="ri-user-add-line"
            size="24"
            color="primary"
          />
          <span class="text-h5 font-weight-medium">Nuevo Contacto</span>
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
          ref="contactForm"
          @submit.prevent="createContact"
        >
          <!-- Información Personal -->
          <div class="mb-6">
            <h3 class="text-h6 font-weight-medium mb-4 d-flex align-center">
              <VIcon
                icon="ri-user-line"
                size="20"
                class="mr-2"
                color="primary"
              />
              Información Personal
            </h3>
            
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="contact.name"
                  label="Nombre completo *"
                  placeholder="Ej: Juan Carlos Pérez"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-user-line"
                  :error-messages="errors.name"
                  class="mb-2"
                />
              </VCol>
              
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="contact.email"
                  label="Correo electrónico"
                  placeholder="Ej: juan@correo.com"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-mail-line"
                  :error-messages="errors.email"
                  type="email"
                  class="mb-2"
                />
              </VCol>
            </VRow>
            
            <VRow>
              <VCol
                cols="12"
                md="4"
              >
                <VSelect
                  v-model="contact.documentType"
                  :items="documentTypes"
                  label="Tipo de documento"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-file-text-line"
                  class="mb-2"
                />
              </VCol>
              
              <VCol
                cols="12"
                md="8"
              >
                <VTextField
                  v-model="contact.documentNumber"
                  label="Número de documento"
                  placeholder="Ej: 12345678"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-hashtag"
                  :error-messages="errors.documentNumber"
                  class="mb-2"
                />
              </VCol>
            </VRow>
          </div>

          <!-- Información de Contacto -->
          <div class="mb-6">
            <h3 class="text-h6 font-weight-medium mb-4 d-flex align-center">
              <VIcon
                icon="ri-phone-line"
                size="20"
                class="mr-2"
                color="primary"
              />
              Información de Contacto
            </h3>
            
            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="contact.phone"
                  label="Teléfono principal *"
                  placeholder="Ej: +57 300 123 4567"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-phone-line"
                  :error-messages="errors.phone"
                  disabled
                  class="mb-2"
                />
              </VCol>
              
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="contact.alternativePhone"
                  label="Teléfono alternativo"
                  placeholder="Ej: +57 300 987 6543"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-smartphone-line"
                  class="mb-2"
                />
              </VCol>
            </VRow>
            
            <VRow>
              <VCol cols="12">
                <VTextField
                  v-model="contact.alternativeEmail"
                  label="Correo electrónico alternativo"
                  placeholder="Ej: juan.trabajo@empresa.com"
                  variant="outlined"
                  density="comfortable"
                  prepend-inner-icon="ri-mail-add-line"
                  :error-messages="errors.alternativeEmail"
                  type="email"
                  class="mb-2"
                />
              </VCol>
            </VRow>
          </div>

          <!-- Información Adicional -->
          <div class="mb-4">
            <h3 class="text-h6 font-weight-medium mb-4 d-flex align-center">
              <VIcon
                icon="ri-file-text-line"
                size="20"
                class="mr-2"
                color="primary"
              />
              Información Adicional
            </h3>
            
            <VTextarea
              v-model="contact.notes"
              label="Observaciones adicionales"
              placeholder="Información adicional sobre el contacto, cargo, empresa, etc."
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="ri-sticky-note-line"
              rows="3"
              class="mb-2"
            />
          </div>
        </VForm>
        
        <VAlert
          type="info"
          variant="tonal"
          class="mb-0"
          density="compact"
        >
          <template #prepend>
            <VIcon icon="ri-information-line" />
          </template>
          Los campos marcados con (*) son obligatorios.
        </VAlert>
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
          :disabled="!contact.name.trim() || !contact.phone.trim()"
          @click="createContact"
        >
          <VIcon
            icon="ri-save-line"
            class="mr-1"
            size="18"
          />
          Guardar Contacto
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
  currentPhone: {
    type: String,
    default: '',
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'contact-created'])

// Estado local
const isVisible = ref(props.modelValue)
const isCreating = ref(false)
const contactForm = ref(null)

const contact = ref({
  name: '',
  phone: '',
  email: '',
  alternativePhone: '',
  alternativeEmail: '',
  documentType: '',
  documentNumber: '',
  notes: '',
})

const errors = ref({
  name: '',
  phone: '',
  email: '',
  alternativeEmail: '',
  documentNumber: '',
})

const documentTypes = ref([])

// Watchers
watch(() => props.modelValue, newValue => {
  isVisible.value = newValue
  if (newValue) {
    resetForm()
    fetchDocumentTypes()
  }
})

watch(isVisible, newValue => {
  emit('update:modelValue', newValue)
})

// Funciones
function getCleanPhoneNumber() {
  if (!props.currentPhone) return ''
  
  return props.currentPhone.replace('@s.whatsapp.net', '')
}

async function fetchDocumentTypes() {
  try {
    const response = await $api(`zX7yW-V8uT6-SrQ9P-LmNo3-KjHg1/documents`, {
      method: 'GET',
    })
    
    console.log('Datos de la API:', response)
    
    // Transformar la respuesta al formato esperado por VSelect
    documentTypes.value = response.map(doc => ({
      title: doc.name,
      value: doc.id,
    }))
  } catch (error) {
    console.error('Error fetching document types:', error)

    // Mantener tipos por defecto en caso de error
    documentTypes.value = [
      { title: 'Cédula de Ciudadanía', value: 'CC' },
      { title: 'Cédula de Extranjería', value: 'CE' },
      { title: 'Pasaporte', value: 'PA' },
      { title: 'Tarjeta de Identidad', value: 'TI' },
      { title: 'NIT', value: 'NIT' },
      { title: 'RUT', value: 'RUT' },
    ]
  }
}

function resetForm() {
  contact.value = {
    name: '',
    phone: getCleanPhoneNumber(),
    email: '',
    alternativePhone: '',
    alternativeEmail: '',
    documentType: '',
    documentNumber: '',
    notes: '',
  }
  errors.value = {
    name: '',
    phone: '',
    email: '',
    alternativeEmail: '',
    documentNumber: '',
  }
}

function validateContact() {
  errors.value = {
    name: '',
    phone: '',
    email: '',
    alternativeEmail: '',
    documentNumber: '',
  }
  
  let isValid = true
  
  // Validar nombre
  if (!contact.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
    isValid = false
  } else if (contact.value.name.trim().length < 2) {
    errors.value.name = 'El nombre debe tener al menos 2 caracteres'
    isValid = false
  }
  
  // Validar teléfono principal (sin validación de formato)
  if (!contact.value.phone.trim()) {
    errors.value.phone = 'El número de teléfono es requerido'
    isValid = false
  }
  
  // Validar email principal (opcional pero si se llena debe ser válido)
  if (contact.value.email.trim() && !isValidEmail(contact.value.email)) {
    errors.value.email = 'Formato de correo electrónico inválido'
    isValid = false
  }
  
  // Validar email alternativo (opcional pero si se llena debe ser válido)
  if (contact.value.alternativeEmail.trim() && !isValidEmail(contact.value.alternativeEmail)) {
    errors.value.alternativeEmail = 'Formato de correo electrónico inválido'
    isValid = false
  }
  
  // Validar número de documento (opcional pero si se llena debe ser válido)
  if (contact.value.documentNumber.trim() && contact.value.documentNumber.trim().length < 6) {
    errors.value.documentNumber = 'El número de documento debe tener al menos 6 caracteres'
    isValid = false
  }
  
  return isValid
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  return emailRegex.test(email)
}

async function createContact() {
  if (!validateContact()) return
  
  isCreating.value = true
  
  try {
    const requestBody = {
      name: contact.value.name,
      phone: contact.value.phone,
      email: contact.value.email,
      alternativePhone: contact.value.alternativePhone,
      alternativeEmail: contact.value.alternativeEmail,
      documentType: contact.value.documentType,
      documentNumber: contact.value.documentNumber,
      notes: contact.value.notes,
    }

    const response = await $api(`ff278aac-e5de-40de-b42a-5502bd86e903/contacts`, {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
    
    // Emitir evento con los datos del contacto creado
    emit('contact-created', {
      name: contact.value.name,
      phone: contact.value.phone,
      notes: contact.value.notes,
    })
    
    console.log('Contacto creado exitosamente:', response)
    
    // Cerrar modal
    closeModal()
    
  } catch (error) {
    console.error('Error creando contacto:', error)
  } finally {
    isCreating.value = false
  }
}

function closeModal() {
  isVisible.value = false
}
</script>

<style scoped>
.new-contact-dialog {
  z-index: 2000;
}

.new-contact-dialog .v-card {
  border-radius: 12px;
}

.new-contact-dialog .v-card-title {
  background: rgba(var(--v-theme-surface), 0.8);
  backdrop-filter: blur(10px);
}

.new-contact_dialog .v-card-actions {
  background: rgba(var(--v-theme-surface), 0.5);
}

/* Mejorar la apariencia de los campos */
.new-contact-dialog :deep(.v-field) {
  border-radius: 8px;
}

.new-contact-dialog :deep(.v-field--focused) {
  box-shadow: 0 0 0 2px rgba(var(--v-theme-primary), 0.2);
}

/* Espaciado mejorado */
.new-contact-dialog .text-h6 {
  color: rgba(var(--v-theme-on-surface), 0.87);
}

.new-contact-dialog .v-alert {
  border-radius: 8px;
}
</style>
