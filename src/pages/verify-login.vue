<script setup>
import { useGenerateImageVariant } from '@/@core/composable/useGenerateImageVariant'
import authV1LoginMaskDark from '@images/pages/auth-v1-login-mask-dark.png'
import authV1LoginMaskLight from '@images/pages/auth-v1-login-mask-light.png'
import { VNodeRenderer } from '@layouts/components/VNodeRenderer'
import { themeConfig } from '@themeConfig'

const route = useRoute()
const router = useRouter()

const isVerifying = ref(true)
const error_exists = ref(null)
const success_exists = ref(null)

definePage({
  meta: {
    layout: 'blank',
    unauthenticatedOnly: true,
  },
})

const verifyToken = async () => {
  try {
    const token = route.query.token

    if (!token) {
      error_exists.value = 'Token inválido o faltante'
      isVerifying.value = false
      return
    }

    const resp = await $api('/auth/verify-magic-link', {
      method: 'POST',
      body: {
        token: token,
      },
      onResponseError({ response }){
        console.error(response._data.error)
        error_exists.value = response._data.error
        isVerifying.value = false
      },
    })

    // Guardar token y usuario en localStorage
    localStorage.setItem('token', resp.access_token)
    localStorage.setItem('user', JSON.stringify(resp.User))

    success_exists.value = true
    isVerifying.value = false

    // Esperar un momento para mostrar el mensaje de éxito y luego redirigir
    await nextTick()
    setTimeout(() => {
      document.location.href = '/'
    }, 1000)
  } catch (error) {
    console.error(error)
    isVerifying.value = false
  }
}

// Verificar el token cuando el componente se monta
onMounted(() => {
  verifyToken()
})

const authV1ThemeLoginMask = useGenerateImageVariant(authV1LoginMaskLight, authV1LoginMaskDark)
</script>

<template>
  <div class="auth-wrapper d-flex align-center justify-center pa-4">
    <VCard
      class="auth-card pa-1 pa-sm-10"
      max-width="500"
      elevation="12"
    >
      <VCardItem class="justify-center pb-4">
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

      <VCardText>
        <div class="text-center py-8">
          <!-- Loading state -->
          <div v-if="isVerifying" class="verification-state">
            <div class="icon-wrapper loading-animation">
              <VProgressCircular
                indeterminate
                color="primary"
                size="80"
                width="6"
              />
            </div>
            <h2 class="text-h5 font-weight-bold mt-6 mb-3">
              Verificando tu identidad
            </h2>
            <p class="text-body-1 text-medium-emphasis px-4">
              Estamos validando tu enlace de acceso de forma segura
            </p>
            <div class="mt-6">
              <VProgressLinear
                indeterminate
                color="primary"
                height="3"
                rounded
                class="mx-auto"
                style="max-width: 200px;"
              />
            </div>
          </div>

          <!-- Success state -->
          <div v-else-if="success_exists" class="verification-state">
            <div class="icon-wrapper success-animation">
              <div class="success-circle">
                <VIcon
                  icon="ri-check-line"
                  color="success"
                  size="50"
                />
              </div>
            </div>
            <h2 class="text-h5 font-weight-bold mt-6 mb-3 text-success">
              ¡Bienvenido de nuevo!
            </h2>
            <p class="text-body-1 text-medium-emphasis px-4">
              Inicio de sesión exitoso. Preparando tu espacio de trabajo...
            </p>
            <div class="mt-6">
              <VChip
                color="success"
                variant="tonal"
                size="small"
              >
                <VIcon
                  start
                  icon="ri-shield-check-line"
                  size="18"
                />
                Acceso verificado
              </VChip>
            </div>
          </div>

          <!-- Error state -->
          <div v-else-if="error_exists" class="verification-state">
            <div class="icon-wrapper error-animation">
              <div class="error-circle">
                <VIcon
                  icon="ri-close-line"
                  color="error"
                  size="50"
                />
              </div>
            </div>
            <h2 class="text-h5 font-weight-bold mt-6 mb-3 text-error">
              No pudimos verificar tu enlace
            </h2>

            <VAlert
              color="error"
              variant="tonal"
              class="my-6 text-start"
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
                  <div class="font-weight-bold mb-1">{{ error_exists }}</div>
                  <div class="text-caption">
                    El enlace puede haber expirado (10 minutos) o ya fue utilizado anteriormente
                  </div>
                </div>
              </div>
            </VAlert>

            <div class="d-flex flex-column gap-3 mt-6">
              <VBtn
                color="primary"
                size="large"
                block
                @click="router.push('/login')"
                prepend-icon="ri-arrow-left-line"
              >
                Solicitar nuevo enlace
              </VBtn>

              <VBtn
                variant="text"
                size="small"
                @click="router.push('/')"
              >
                Ir al inicio
              </VBtn>
            </div>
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

.verification-state {
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.icon-wrapper {
  position: relative;
  display: inline-block;
}

// Loading Animation
.loading-animation {
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.8;
  }
}

// Success Animation
.success-animation {
  animation: successBounce 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.success-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(40, 199, 111, 0.1) 0%, rgba(40, 199, 111, 0.2) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 0 rgba(40, 199, 111, 0.4);
  animation: successPulse 2s infinite;
}

@keyframes successBounce {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes successPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(40, 199, 111, 0.4);
  }
  70% {
    box-shadow: 0 0 0 20px rgba(40, 199, 111, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(40, 199, 111, 0);
  }
}

// Error Animation
.error-animation {
  animation: errorShake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97);
}

.error-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(255, 76, 81, 0.1) 0%, rgba(255, 76, 81, 0.2) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

@keyframes errorShake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-10px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(10px);
  }
}
</style>
