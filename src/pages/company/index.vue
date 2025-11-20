<template>
  <div class="pa-4">
    <v-card class="mb-6" elevation="2">
      <v-card-item>
        <div class="d-flex align-center">
          <v-avatar
            size="40"
            color="primary"
            variant="tonal"
            class="mr-3"
          >
            <v-icon>ri-home-smile-2-line</v-icon>
          </v-avatar>
          <div class="flex-grow-1">
            <v-card-title class="text-h5 pa-0">Empresa</v-card-title>
            <v-card-subtitle class="pa-0">
              Administra la información de tu empresa
            </v-card-subtitle>
          </div>
          <div class="d-flex align-center ga-3">
            <!-- Mostrar logo existente y botón editar -->
            <div v-if="companyLogoPath" class="d-flex align-center ga-3">
              <div class="logo-container">
                <img
                  :src="getFullLogoUrl(companyLogoPath)"
                  alt="Logo de la empresa"
                  class="company-logo"
                />
              </div>
              <VBtn
                icon="ri-edit-line"
                variant="outlined"
                color="primary"
                size="small"
                @click="openLogoUploader"
              />
            </div>

            <!-- Mostrar botón cargar cuando no hay logo -->
            <VBtn
              v-else
              variant="outlined"
              color="primary"
              prepend-icon="ri-upload-cloud-2-line"
              size="small"
              :disabled="!hasCompanyData"
              @click="openLogoUploader"
            >
              Cargar Logo
            </VBtn>
          </div>
        </div>
      </v-card-item>
    </v-card>

    <VCard>
      <VCardText>
        <!-- Barra de progreso -->
        <v-progress-linear
          v-if="isLoading"
          indeterminate
          color="primary"
          class="mb-4"
        />

        <div class="d-flex align-center justify-space-between mb-4 px-2">
          <VForm ref="companyForm" class="w-100">
            <VRow>
              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.nombre"
                  label="Nombre de empresa"
                  outlined
                  required
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.razonSocial"
                  label="Razón social"
                  outlined
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.url"
                  label="URL de la empresa"
                  type="url"
                  placeholder="ejemplo.com"
                  outlined
                />
              </VCol>

              <VCol cols="12" md="3">
                <VTextField
                  v-model="form.nit"
                  label="NIT / RUT"
                  outlined
                  required
                />
              </VCol>

              <VCol cols="12" md="1">
                <VTextField
                  v-model="form.dv"
                  label="DV"
                  outlined
                  required
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.direccion"
                  label="Dirección"
                  outlined
                />
              </VCol>

              <VCol cols="12" md="4">
                <VTextField
                  v-model="form.telefono"
                  label="Teléfono"
                  type="tel"
                  outlined
                />
              </VCol>

              <VCol cols="12">
                <VTextarea
                  v-model="form.resumen"
                  label="Resumen de la actividad ejercida por la empresa"
                  rows="4"
                  outlined
                />
              </VCol>

              <VCol cols="12" class="d-flex justify-end gap-3">
                <VBtn variant="outlined" color="secondary" @click="resetForm" :disabled="isLoading">
                  Cancelar
                </VBtn>
                <VBtn color="primary" @click="submitForm" :loading="isLoading" :disabled="isLoading">
                  {{ hasCompanyData ? 'Editar' : 'Guardar' }}
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </div>
      </VCardText>
    </VCard>

    <!-- Modal de carga de logo usando v-model -->
    <upLogo_Component
      v-model="showLogoUploader"
      :company-id="companyId"
      @logo-uploaded="handleLogoUploaded"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { $api } from '@/utils/api'
import upLogo_Component from './upLogo_Component.vue'

const companyForm = ref(null)
const showLogoUploader = ref(false)
const hasCompanyData = ref(false)
const isLoading = ref(false)
const companyId = ref(null)
const companyLogoPath = ref(null)

const form = reactive({
  nombre: '',
  nit: '',
  dv: '',
  razonSocial: '',
  direccion: '',
  telefono: '',
  url: '',
  resumen: ''
})

// Computed para determinar si hay datos de empresa
const isEditMode = computed(() => hasCompanyData.value && companyId.value)

function resetForm() {
  // Si el componente de formulario tiene método reset, úsalo
  if (companyForm.value && typeof companyForm.value.reset === 'function') {
    companyForm.value.reset()
  }
  // Asegurar que los campos reactivos quedan vacíos
  Object.keys(form).forEach(key => {
    form[key] = ''
  })
}

function openLogoUploader() {
  showLogoUploader.value = true
}

function getFullLogoUrl(logoPath) {
  return `https://webhookapi.ngrok.app/storage${logoPath}`
}

async function handleLogoUploaded(logoData) {
  try {
    console.log('Logo subido exitosamente desde el componente hijo:', logoData)

    // Actualizar la ruta del logo con la respuesta
    if (logoData.response && logoData.response.logo_path) {
      companyLogoPath.value = logoData.response.logo_path
    }

    // Opcional: mostrar mensaje de éxito
    console.log('Logo path actualizado:', companyLogoPath.value)

  } catch (error) {
    console.error('Error al procesar la respuesta del logo:', error)
  }
}

async function submitForm() {
  // Validación mínima
  if (!form.nombre || !form.nit) {
    console.warn('Nombre y NIT son requeridos')
    return
  }

  isLoading.value = true

  try {
    // Crear FormData con los datos de la empresa
    const formData = new FormData()
    formData.append('nombre', form.nombre)
    formData.append('nit', form.nit)
    formData.append('dv', form.dv)
    formData.append('razonSocial', form.razonSocial)
    formData.append('direccion', form.direccion)
    formData.append('telefono', form.telefono)
    formData.append('url', form.url)
    formData.append('resumen', form.resumen)

    // Si estamos en modo edición, agregar el ID
    if (isEditMode.value) {
      formData.append('id', companyId.value)
    }

    // Usar siempre el mismo endpoint POST
    const response = await $api('b50bebb7-b539-4538-856a-80b58f5aa593/send/info/company', {
      method: 'POST',
      body: formData,
      onResponseError({ response }) {
        console.error(`Error al ${isEditMode.value ? 'actualizar' : 'guardar'} la empresa:`, response)
      }
    })

    console.log(`Empresa ${isEditMode.value ? 'actualizada' : 'guardada'} exitosamente:`, response)

    // Si la operación fue exitosa, recargar datos
    if (response && response.success) {
      if (!isEditMode.value) {
        resetForm()
      }
      await getCompanyInfo()
    }
  } catch (err) {
    console.error(`Error ${isEditMode.value ? 'actualizando' : 'guardando'} empresa:`, err)
  } finally {
    isLoading.value = false
  }
}

async function getCompanyInfo() {
  try {
    const response = await $api('b50bebb7-b539-4538-856a-80b58f5aa593/get/info/company', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener información de la empresa:', response)
      }
    })

    // Si hay datos, llenar el formulario
    if (response && response.company) {
      const company = response.company
      companyId.value = company.id
      form.nombre = company.name || ''
      form.nit = company.nit || ''
      form.dv = company.verification_digit || ''
      form.razonSocial = company.legal_name || ''
      form.direccion = company.address || ''
      form.telefono = company.phone || ''
      form.url = company.domain?.domain || ''
      form.resumen = company.summary || ''

      // Actualizar la ruta del logo
      companyLogoPath.value = company.logo_path || null

      hasCompanyData.value = true
    }

    console.log('Información de empresa obtenida:', response)
  } catch (error) {
    console.error('Error al cargar información de la empresa:', error)
    hasCompanyData.value = false
  }
}

// Cargar información al montar el componente
onMounted(() => {
  getCompanyInfo()
})

definePage({
  meta: {
    permission: 'all'
  }
})
</script>

<style scoped>
.logo-container {
  margin-top: 5px;
  display: inline-block;
  max-width: 100px;
  max-height: 50px;
}

.company-logo {
  max-width: 100px;
  max-height: 50px;
  width: auto;
  height: auto;
  object-fit: contain;
  background-color: white;
}
</style>
