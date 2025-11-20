<template>
  <!-- Panel de Perfil del Contacto -->
  <div
    v-if="modelValue"
    class="profile-panel"
  >
    <div class="profile-panel-content">
      <!-- Header del panel -->
      <div class="profile-panel-header">
        <VBtn
          icon
          variant="text"
          size="small"
          class="back-btn"
          @click="closeModal"
        >
          <VIcon
            icon="ri-arrow-left-line"
            size="20"
          />
        </VBtn>
        <span class="profile-panel-title">Información del contacto</span>
      </div>
      
      <VDivider />
      
      <!-- Contenido del panel -->
      <div class="profile-panel-scroll">
        <!-- Avatar principal -->
        <div class="profile-avatar-section">
          <VAvatar
            size="200"
            color="primary"
            class="profile-main-avatar"
          >
            <span
              class="avatar-text"
              style="font-size: 4rem;"
            >
              {{ contact ? getInitials(contact.number, contact) : 'U' }}
            </span>
          </VAvatar>
        </div>

        <!-- Informaci�n del contacto -->
        <div class="profile-info-section">
          <!-- Nombre del contacto -->
          <div class="profile-field">
            <div class="field-label">
              <VIcon
                icon="ri-user-line"
                size="16"
                class="field-icon"
              />
              <span>Nombre</span>
            </div>
            <div class="field-content">
              <span class="field-value">{{ contact?.contact_name || 'Sin nombre' }}</span>
            </div>
          </div>

          <!-- Informaci�n adicional -->
          <div
            v-if="contact?.contact_description"
            class="profile-field"
          >
            <div class="field-label">
              <VIcon
                icon="ri-information-line"
                size="16"
                class="field-icon"
              />
              <span>Información</span>
            </div>
            <div class="field-content">
              <span class="field-value">{{ contact.contact_description }}</span>
            </div>
          </div>
          
          <!-- N�mero de tel�fono -->
          <div class="profile-field">
            <div class="field-label">
              <VIcon
                icon="ri-phone-line"
                size="16"
                class="field-icon"
              />
              <span>Teléfono</span>
            </div>
            <div class="field-content">
              <span class="field-value">+{{ contact?.number }}</span>
            </div>
          </div>

          <!-- Tel�fono alternativo -->
          <div class="profile-field">
            <div class="field-label">
              <VIcon
                icon="ri-phone-fill"
                size="16"
                class="field-icon"
              />
              <span>Teléfono alternativo</span>
            </div>
            <div class="field-content">
              <!-- Modo visualizaci�n -->
              <div
                v-if="!editingAltPhone && contact?.contact_alt_phone"
                class="field-value-container"
              >
                <span class="field-value">{{ contact.contact_alt_phone }}</span>
              </div>
              
              <!-- Modo edici�n -->
              <div
                v-else-if="editingAltPhone"
                class="field-edit-container"
              >
                <VTextField
                  v-model="altPhoneValue"
                  variant="outlined"
                  density="compact"
                  hide-details
                  placeholder="Ingrese tel�fono alternativo"
                  class="edit-field"
                  :disabled="savingAltInfo"
                />
                <div class="edit-actions">
                  <VBtn
                    icon
                    variant="text"
                    size="small"
                    color="success"
                    :loading="savingAltInfo"
                    :disabled="!altPhoneValue.trim()"
                    @click="saveAltInfo('phone')"
                  >
                    <VIcon
                      icon="ri-check-line"
                      size="16"
                    />
                  </VBtn>
                  <VBtn
                    icon
                    variant="text"
                    size="small"
                    color="error"
                    :disabled="savingAltInfo"
                    @click="cancelEditAltPhone"
                  >
                    <VIcon
                      icon="ri-close-line"
                      size="16"
                    />
                  </VBtn>
                </div>
              </div>
              
              <!-- Bot�n a�adir -->
              <VBtn
                v-else
                variant="outlined"
                size="small"
                color="primary"
                class="add-info-btn"
                @click="startEditAltPhone"
              >
                <VIcon
                  icon="ri-add-line"
                  size="16"
                  class="mr-1"
                />
                Añadir teléfono
              </VBtn>
            </div>
          </div>

          <!-- Correo electrónico -->
          <div
            v-if="contact?.contact_email"
            class="profile-field"
          >
            <div class="field-label">
              <VIcon
                icon="ri-mail-line"
                size="16"
                class="field-icon"
              />
              <span>Correo electrónico</span>
            </div>
            <div class="field-content">
              <span class="field-value">{{ contact.contact_email }}</span>
            </div>
          </div>

          <!-- Correo alternativo -->
          <div class="profile-field">
            <div class="field-label">
              <VIcon
                icon="ri-mail-fill"
                size="16"
                class="field-icon"
              />
              <span>Correo alternativo</span>
            </div>
            <div class="field-content">
              <!-- Modo visualizaci�n -->
              <div
                v-if="!editingAltEmail && contact?.contact_alt_email"
                class="field-value-container"
              >
                <span class="field-value">{{ contact.contact_alt_email }}</span>
              </div>
              
              <!-- Modo edici�n -->
              <div
                v-else-if="editingAltEmail"
                class="field-edit-container"
              >
                <VTextField
                  v-model="altEmailValue"
                  variant="outlined"
                  density="compact"
                  hide-details
                  placeholder="Ingrese correo alternativo"
                  type="email"
                  class="edit-field"
                  :disabled="savingAltInfo"
                />
                <div class="edit-actions">
                  <VBtn
                    icon
                    variant="text"
                    size="small"
                    color="success"
                    :loading="savingAltInfo"
                    :disabled="!altEmailValue.trim()"
                    @click="saveAltInfo('email')"
                  >
                    <VIcon
                      icon="ri-check-line"
                      size="16"
                    />
                  </VBtn>
                  <VBtn
                    icon
                    variant="text"
                    size="small"
                    color="error"
                    :disabled="savingAltInfo"
                    @click="cancelEditAltEmail"
                  >
                    <VIcon
                      icon="ri-close-line"
                      size="16"
                    />
                  </VBtn>
                </div>
              </div>
              
              <!-- Bot�n a�adir -->
              <VBtn
                v-else
                variant="outlined"
                size="small"
                color="primary"
                class="add-info-btn"
                @click="startEditAltEmail"
              >
                <VIcon
                  icon="ri-add-line"
                  size="16"
                  class="mr-1"
                />
                Añadir correo
              </VBtn>
            </div>
          </div>

          <!-- Acciones del contacto -->
          <div class="profile-settings">
            <div
              class="setting-item"
              @click="handleContactAction('notes')"
            >
              <VIcon
                icon="ri-sticky-note-line"
                size="20"
                class="setting-icon text-primary"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Ver notas
                </div>
                <div class="setting-description">
                  historial de anotaciones sobre este contacto
                </div>
              </div>
              <VIcon
                icon="ri-arrow-right-s-line"
                size="20"
                class="setting-arrow"
              />
            </div>

            <div
              class="setting-item"
              @click="handleContactAction('media')"
            >
              <VIcon
                icon="ri-file-list-3-line"
                size="20"
                class="setting-icon"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Ver multimedia
                </div>
                <div class="setting-description">
                  Fotos, videos y documentos compartidos
                </div>
              </div>
              <VIcon
                icon="ri-arrow-right-s-line"
                size="20"
                class="setting-arrow"
              />
            </div>

            <div
              class="setting-item"
              @click="handleContactAction('block')"
            >
              <VIcon
                icon="ri-user-forbid-line"
                size="20"
                class="setting-icon text-warning"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Bloquear contacto
                </div>
                <div class="setting-description">
                  Ya no podrás recibir mensajes de este contacto
                </div>
              </div>
              <VIcon
                icon="ri-arrow-right-s-line"
                size="20"
                class="setting-arrow"
              />
            </div>
            
            <div
              class="setting-item"
              @click="handleContactAction('finish')"
            >
              <VIcon
                icon="ri-close-circle-line"
                size="20"
                class="setting-icon text-error"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Finalizar Chat
                </div>
                <div class="setting-description">
                  Se finalizará la conversación actual
                </div>
              </div>
              <VIcon
                icon="ri-arrow-right-s-line"
                size="20"
                class="setting-arrow"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  contact: {
    type: Object,
    default: null,
  },
})

// Emits
const emit = defineEmits(['update:modelValue', 'contactUpdated', 'openNotes'])

// Estados para campos editables
const editingAltPhone = ref(false)
const editingAltEmail = ref(false)
const altPhoneValue = ref('')
const altEmailValue = ref('')
const savingAltInfo = ref(false)

// Funci�n para cerrar el modal
function closeModal() {
  emit('update:modelValue', false)
}

// Funci�n para obtener las iniciales
function getInitials(numero, contact) {
  const displayName = getDisplayName(numero, contact)
  
  // Si es un nombre de contacto (contiene letras), tomar las primeras dos letras
  if (displayName && /[a-zA-Z]/.test(displayName)) {
    const words = displayName.split(' ')
    if (words.length >= 2) {
      return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
    }
    
    return displayName.substring(0, 2).toUpperCase()
  }
  
  // Si es un n�mero, tomar los primeros dos d�gitos
  return displayName.substring(0, 2).toUpperCase()
}

// Funci�n para obtener el nombre a mostrar
function getDisplayName(numero, contact) {
  if (contact && contact.contact_name) {
    return contact.contact_name
  }
  
  // Si no hay informaci�n de contacto, mostrar el n�mero limpio
  return numero?.replace('@s.whatsapp.net', '').replace(':', '') || 'Usuario'
}

// Funciones para manejar la edici�n de informaci�n alternativa
function startEditAltPhone() {
  editingAltPhone.value = true
  altPhoneValue.value = props.contact?.contact_alt_phone || ''
}

function startEditAltEmail() {
  editingAltEmail.value = true
  altEmailValue.value = props.contact?.contact_alt_email || ''
}

function cancelEditAltPhone() {
  editingAltPhone.value = false
  altPhoneValue.value = ''
}

function cancelEditAltEmail() {
  editingAltEmail.value = false
  altEmailValue.value = ''
}

// Funci�n para guardar informaci�n alternativa
async function saveAltInfo(type) {
  if (!props.contact || savingAltInfo.value) return
  
  const value = type === 'phone' ? altPhoneValue.value.trim() : altEmailValue.value.trim()
  
  if (!value) return
  
  // Validaci�n b�sica
  if (type === 'email' && !value.includes('@')) {
    alert('Por favor ingrese un correo electr�nico v�lido')
    
    return
  }
  
  if (type === 'phone' && !/^\+?[\d\s\-\(\)]+$/.test(value)) {
    alert('Por favor ingrese un n�mero de tel�fono v�lido')
    
    return
  }
  
  savingAltInfo.value = true
  
  try {
    const requestBody = {
      contact_document: props.contact.contact_document,
      type: type,
      value: value,
    }
    
    console.log('Enviando datos al backend:', requestBody)
    
    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/add/alternativeInfo`, {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
    
    const data = await (response.json ? response.json() : response)
    
    if (data && data.success) {
      // Crear una copia del contacto para actualizar
      const updatedContact = { ...props.contact }
      
      if (type === 'phone') {
        updatedContact.contact_alt_phone = value
        editingAltPhone.value = false
        altPhoneValue.value = ''
      } else if (type === 'email') {
        updatedContact.contact_alt_email = value
        editingAltEmail.value = false
        altEmailValue.value = ''
      }
      
      // Emitir evento para actualizar el contacto en el componente padre
      emit('contactUpdated', updatedContact)
      
      console.log(`${type === 'phone' ? 'Tel�fono' : 'Correo'} alternativo guardado exitosamente`)
    } else {
      throw new Error(data.message || 'Error al guardar la informaci�n')
    }
    
  } catch (error) {
    console.error('Error guardando informaci�n alternativa:', error)
    alert(`Error al guardar ${type === 'phone' ? 'el tel�fono' : 'el correo'} alternativo: ${error.message}`)
  } finally {
    savingAltInfo.value = false
  }
}

// Funci�n para manejar las acciones del contacto
function handleContactAction(action) {
  if (!props.contact) return

  switch (action) {
  case 'notes':
    console.log('Viendo notas del contacto:', props.contact.contact_name)
    // Emitir evento para abrir el componente de notas y cerrar este
    emit('openNotes', props.contact)
    emit('update:modelValue', false)
    break
  case 'media':
    console.log('Viendo multimedia del contacto:', props.contact.contact_name)

    // Aqu� puedes agregar la l�gica para ver multimedia
    break
  case 'block':
    if (confirm(`�Est�s seguro de que quieres bloquear a ${props.contact.contact_name}?`)) {
      console.log('Bloqueando contacto:', props.contact.contact_name)

      // Aqu� puedes agregar la l�gica para bloquear el contacto
    }
    break
  case 'finish':
    if (confirm(`�Est�s seguro de que quieres finalizar la conversaci�n con ${props.contact.contact_name}?`)) {
      console.log('Finalizando conversaci�n con:', props.contact.contact_name)

      // Aqu� puedes agregar la l�gica para finalizar la conversaci�n
      closeModal()
    }
    break
  default:
    console.log(`Acci�n de contacto ${action} no reconocida`)
  }
}
</script>
