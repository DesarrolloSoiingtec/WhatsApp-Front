<template>
  <!-- Panel de Perfil de Usuario -->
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
        <span class="profile-panel-title">Perfil</span>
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
            <VIcon
              icon="ri-whatsapp-line"
              size="80"
              color="white"
            />
          </VAvatar>
          <VBtn
            icon
            variant="text"
            size="small"
            color="primary"
            class="camera-btn"
          >
            <VIcon
              icon="ri-camera-line"
              size="20"
            />
          </VBtn>
        </div>

        <!-- Información del usuario -->
        <div class="profile-info-section">
          <!-- Nombre -->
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
              <span class="field-value">Usuario WhatsApp</span>
              <VBtn
                icon
                variant="text"
                size="small"
                class="edit-btn"
              >
                <VIcon
                  icon="ri-edit-line"
                  size="16"
                />
              </VBtn>
            </div>
            <div class="field-description">
              Este no es tu nombre de usuario ni tu PIN. Este nombre será visible para tus contactos de WhatsApp.
            </div>
          </div>

          <!-- Información -->
          <div class="profile-field">
            <div class="field-label">
              <VIcon
                icon="ri-information-line"
                size="16"
                class="field-icon"
              />
              <span>Información</span>
            </div>
            <div class="field-content">
              <span class="field-value">Disponible</span>
              <VBtn
                icon
                variant="text"
                size="small"
                class="edit-btn"
              >
                <VIcon
                  icon="ri-edit-line"
                  size="16"
                />
              </VBtn>
            </div>
          </div>

          <!-- Estado -->
          <div class="profile-field">
            <div class="field-label">
              <VIcon
                icon="ri-circle-line"
                size="16"
                class="field-icon"
              />
              <span>Estado</span>
            </div>
            <VRadioGroup
              v-model="userStatus"
              class="status-radio-group"
            >
              <div class="status-option">
                <VRadio
                  value="online"
                  class="status-radio"
                >
                  <template #label>
                    <div class="status-label">
                      <VIcon
                        icon="ri-circle-fill"
                        color="primary"
                        size="12"
                      />
                      <span>En línea</span>
                    </div>
                  </template>
                </VRadio>
              </div>
              
              <div class="status-option">
                <VRadio
                  value="away"
                  class="status-radio"
                >
                  <template #label>
                    <div class="status-label">
                      <VIcon
                        icon="ri-circle-fill"
                        color="warning"
                        size="12"
                      />
                      <span>Ausente</span>
                    </div>
                  </template>
                </VRadio>
              </div>
              
              <div class="status-option">
                <VRadio
                  value="busy"
                  class="status-radio"
                >
                  <template #label>
                    <div class="status-label">
                      <VIcon
                        icon="ri-circle-fill"
                        color="error"
                        size="12"
                      />
                      <span>Ocupado</span>
                    </div>
                  </template>
                </VRadio>
              </div>
            </VRadioGroup>
          </div>

          <!-- Configuraciones -->
          <div class="profile-settings">
            <div class="setting-item">
              <VIcon
                icon="ri-shield-check-line"
                size="20"
                class="setting-icon"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Verificación en dos pasos
                </div>
                <div class="setting-description">
                  Seguridad adicional para tu cuenta
                </div>
              </div>
              <VSwitch
                v-model="twoFactorAuth"
                color="primary"
                hide-details
              />
            </div>
            
            <div class="setting-item">
              <VIcon
                icon="ri-notification-line"
                size="20"
                class="setting-icon"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Notificaciones
                </div>
                <div class="setting-description">
                  Recibir notificaciones de mensajes
                </div>
              </div>
              <VSwitch
                v-model="notifications"
                color="primary"
                hide-details
              />
            </div>
            
            <div
              class="setting-item"
              @click="logout"
            >
              <VIcon
                icon="ri-logout-box-line"
                size="20"
                class="setting-icon text-error"
              />
              <div class="setting-content">
                <div class="setting-title">
                  Cerrar sesión
                </div>
                <div class="setting-description">
                  Desconectar de WhatsApp Web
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
})

// Emits
const emit = defineEmits(['update:modelValue'])

// Variables reactivas del perfil de usuario
const userStatus = ref('online')
const twoFactorAuth = ref(true)
const notifications = ref(true)

// Función para cerrar el modal
function closeModal() {
  emit('update:modelValue', false)
}

// Función para cerrar sesión
async function logout() {
  if (!confirm('¿Seguro que quieres cerrar la sesión de WhatsApp?')) return

  try {
    const response = await fetch('/logout', { method: 'POST' })
    if (response.ok) {
      alert('Sesión cerrada. Volverás al QR.')
      window.location.reload()
    } else {
      alert('Error al cerrar sesión')
    }
  } catch (error) {
    console.error('Error cerrando sesión:', error)
    alert('Error al cerrar sesión: ' + error.message)
  }
}
</script>
