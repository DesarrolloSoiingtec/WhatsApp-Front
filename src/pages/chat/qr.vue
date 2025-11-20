<template>
  <div>
    <VCard>
      <div class="qr-container">
        <h1>🔐 Escanea el código QR</h1>
        
        <!-- Estado de carga -->
        <div
          v-if="loading"
          class="loading"
        >
          <VProgressCircular
            indeterminate
            color="primary"
            class="mb-2"
          />
          <div class="loading-text">
            {{ loadingMessage }}
          </div>
        </div>

        <!-- QR Code -->
        <div
          v-if="qrImage"
          class="qr-wrapper"
        >
          <img
            :src="qrImage"
            width="300"
            alt="WhatsApp QR Code"
          >
          <div class="mt-4">
            <VAlert
              color="info"
              icon="mdi-information"
              variant="tonal"
            >
              Abre WhatsApp en tu teléfono y escanea el código QR
            </VAlert>
          </div>
        </div>

        <!-- Error state -->
        <div
          v-if="error"
          class="error-container"
        >
          <VAlert
            color="error"
            icon="mdi-alert"
            variant="tonal"
          >
            {{ error }}
          </VAlert>
          <VBtn
            color="primary"
            class="mt-4"
            @click="retryConnection"
          >
            Reintentar
          </VBtn>
        </div>
      </div>
    </VCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { $api } from '@/utils/api'

const router = useRouter()
const loading = ref(true)
const loadingMessage = ref('⌛ Esperando código QR...')
const qrImage = ref(null)
const error = ref(null)

const checkQRStatus = async () => {
  try {
    error.value = null
    console.log('Intentando obtener estado de QR...')

    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/status`, {
      method: 'GET',
    })
    
    console.log('Respuesta:', response)

    if (response.authenticated) {
      console.log("✅ Sesión autenticada, redirigiendo al chat...")
      router.push('/chat')
      
      return
    }

    if (response.qr) {
      loading.value = false
      qrImage.value = response.qr
      console.log("🧾 Código QR recibido y renderizado")
    }
  } catch (err) {
    console.error('Error detallado:', err)
    loading.value = false
    error.value = err.message || "No se pudo conectar con el servidor de WhatsApp"
  }
}

const retryConnection = () => {
  loading.value = true
  error.value = null
  qrImage.value = null
  loadingMessage.value = '⌛ Intentando reconectar...'
  checkQRStatus()
}

onMounted(async () => {
  await checkQRStatus()
})
</script>

<style scoped>
.qr-container {
  font-family: sans-serif;
  text-align: center;
  margin-top: 40px;
  padding: 2rem;
}

.qr-wrapper {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qr-wrapper img {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 1rem;
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 1rem;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.loading-text {
  font-size: 18px;
  color: #555;
}

.error-container {
  text-align: center;
  width: 100%;
  margin-top: 1rem;
}
</style>
