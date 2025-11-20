<script setup>
import { useGenerateImageVariant } from '@/@core/composable/useGenerateImageVariant'
import authV1LoginMaskDark from '@images/pages/auth-v1-login-mask-dark.png'
import authV1LoginMaskLight from '@images/pages/auth-v1-login-mask-light.png'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'

const form = ref({
  email: '',
})

const error_exists = ref(null)
const success_exists = ref(null)
const linkSent = ref(false)
const isLoading = ref(false)

const route = useRoute()
const router = useRouter()

definePage({
  meta: {
    layout: 'blank',
    unauthenticatedOnly: true,
  },
})

const sendMagicLink = async () => {
  // Prevenir doble submit
  if (isLoading.value || linkSent.value) {
    return
  }

  try {
    isLoading.value = true
    error_exists.value = null
    success_exists.value = null

    const resp = await $api('/auth/send-magic-link', {
      method: 'POST',
      body: {
        email: form.value.email,
      },
      onResponseError({ response }){
        console.error(response._data.error)
        error_exists.value = response._data.error
        isLoading.value = false
      },
    })

    success_exists.value = resp.message
    linkSent.value = true
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const authV1ThemeLoginMask = useGenerateImageVariant(authV1LoginMaskLight, authV1LoginMaskDark)
</script>

<template>
  <div class="auth-wrapper d-flex align-center justify-center pa-4">
    <VCard
      class="auth-card pa-1 pa-sm-10"
      max-width="520"
      elevation="12"
    >
      <VCardItem class="justify-center pb-2">
        <VCardTitle>
          <RouterLink to="/">
            <div class="app-logo">
              <VNodeRenderer :nodes="themeConfig.app.logo" />
              <h1 class="app-logo-title">
                {{ themeConfig.app.title }}
              </h1>
            </div>
          </RouterLink>
        </VCardTitle>
      </VCardItem>

      <VCardText class="text-center pt-4 pb-2">
        <h2 class="text-h5 font-weight-bold mb-2">
          Iniciar Sesión
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          Te enviaremos un enlace mágico a tu correo para acceder de forma segura
        </p>
      </VCardText>

      <VCardText class="pt-6">
        <VForm @submit.prevent="sendMagicLink">
          <VRow>
            <!-- email -->
            <VCol cols="12">
              <label class="text-body-2 font-weight-medium mb-2 d-block">
                Correo Electrónico
              </label>
              <VTextField
                v-model="form.email"
                autofocus
                type="email"
                placeholder="tu-correo@ejemplo.com"
                :disabled="linkSent || isLoading"
                variant="outlined"
                prepend-inner-icon="ri-mail-line"
                hide-details="auto"
                class="email-input"
              />
            </VCol>

            <VCol cols="12" class="pt-6">
              <!-- success alert -->
              <Transition name="slide-fade">
                <VAlert
                  v-if="success_exists"
                  color="success"
                  variant="tonal"
                  class="mb-4"
                  border="start"
                  border-color="success"
                >
                  <div class="d-flex align-start">
                    <VIcon
                      icon="ri-mail-check-line"
                      size="24"
                      class="me-3 mt-1"
                    />
                    <div>
                      <div class="font-weight-bold mb-1">¡Correo enviado exitosamente!</div>
                      <div class="text-body-2">
                        Revisa tu bandeja de entrada y haz clic en el enlace para iniciar sesión.
                      </div>
                      <div class="text-caption mt-2 text-medium-emphasis">
                        El enlace expirará en 10 minutos
                      </div>
                    </div>
                  </div>
                </VAlert>
              </Transition>

              <!-- error alert -->
              <Transition name="slide-fade">
                <VAlert
                  v-if="error_exists"
                  color="error"
                  variant="tonal"
                  class="mb-4"
                  border="start"
                  border-color="error"
                >
                  <div class="d-flex align-center">
                    <VIcon
                      icon="ri-error-warning-line"
                      size="24"
                      class="me-3"
                    />
                    <div>
                      <div class="font-weight-bold">{{ error_exists }}</div>
                    </div>
                  </div>
                </VAlert>
              </Transition>

              <!-- login button -->
              <VBtn
                block
                type="submit"
                size="large"
                :disabled="linkSent || isLoading"
                :loading="isLoading"
                color="primary"
                class="mb-4 text-none font-weight-bold"
                elevation="2"
              >
                <VIcon
                  v-if="!isLoading && !linkSent"
                  start
                  icon="ri-magic-line"
                />
                <VIcon
                  v-if="linkSent"
                  start
                  icon="ri-check-line"
                />
                {{ linkSent ? 'Enlace Enviado' : 'Enviar Enlace Mágico' }}
              </VBtn>

              <!-- resend link -->
              <Transition name="fade">
                <div v-if="linkSent" class="text-center">
                  <VDivider class="mb-4" />
                  <p class="text-body-2 text-medium-emphasis mb-3">
                    ¿No recibiste el correo?
                  </p>
                  <VBtn
                    variant="outlined"
                    color="primary"
                    size="small"
                    @click="linkSent = false; success_exists = null; isLoading = false"
                    prepend-icon="ri-refresh-line"
                  >
                    Enviar de nuevo
                  </VBtn>
                </div>
              </Transition>
            </VCol>
          </VRow>
        </VForm>

        <!-- Info section -->
        <div class="mt-8 pt-6 border-t">
          <div class="d-flex align-center justify-center gap-2 text-body-2 text-medium-emphasis">
            <VIcon
              icon="ri-shield-check-line"
              size="18"
              color="success"
            />
            <span>Inicio de sesión seguro sin contraseñas</span>
          </div>
        </div>
      </VCardText>
    </VCard>
    <VImg
      :src="authV1ThemeLoginMask"
      class="d-none d-md-block auth-footer-mask flip-in-rtl"
    />
  </div>
</template>

<style lang="scss" scoped>
@use "@core/scss/template/pages/page-auth.scss";

// Email input styling
.email-input {
  :deep(.v-field) {
    border-radius: 12px;
    transition: all 0.3s ease;
  }

  :deep(.v-field:hover) {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  :deep(.v-field--focused) {
    box-shadow: 0 4px 16px rgba(var(--v-theme-primary), 0.15);
  }
}

// Slide fade transition for alerts
.slide-fade-enter-active {
  animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-fade-leave-active {
  animation: slideUp 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 200px;
  }
}

@keyframes slideUp {
  from {
    opacity: 1;
    transform: translateY(0);
    max-height: 200px;
  }
  to {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
}

// Simple fade transition
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

// Card enhancement
.auth-card {
  border-radius: 16px !important;
  overflow: hidden;
}

// Button hover effect
:deep(.v-btn) {
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(var(--v-theme-primary), 0.25) !important;
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }
}

// Alert styling
:deep(.v-alert) {
  border-radius: 12px;
}
</style>
