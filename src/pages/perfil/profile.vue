<script setup>
// Primero necesitamos importar axios al inicio del script
import { ref, onMounted } from 'vue'
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'
import avatar1 from '@images/avatars/avatar-1.png'
import { $api } from '@/utils/api'

const user = ref(null)
const isPasswordVisible = ref(false)
const FILE_AVATAR = ref(null)
const IMAGEN_PREVIZUALIZA = ref(null)
const loading = ref(false)
const success = ref(null)
const error = ref(null)

const form = ref({
  name: '',
  second_name: '',
  lastname: '',
  second_lastname: '',
  email: '',
  phone: '',
  type_document: '',
  document_number: '',
  legal_document_type_id: '',
  birthday: '',
  gender: '',
  current_password: '',
  new_password: '',
  confirm_password: '',
})

onMounted(async () => {
  const userData = localStorage.getItem('user')

  if (userData) {
    user.value = JSON.parse(userData)

    const localUser = user.value

    // Cargar datos iniciales desde localStorage como respaldo
    form.value = {
      ...form.value,
      name: localUser.name || '',
      lastname: localUser.lastname || '',
      email: localUser.email || '',
      phone: localUser.phone || '',
      type_document: localUser.type_document || '',
      document_number: localUser.document_number || '',
      birthday: localUser.birthday || '',
      gender: localUser.gender || '',
    }
    
    // Procesar avatar del localStorage
    if (localUser.avatar_url) {
      // Quitar /storage/ del inicio y añadir la URL base del entorno
      const avatarPath = localUser.avatar_url.replace('/storage/', '')

      IMAGEN_PREVIZUALIZA.value = `${import.meta.env.VITE_API_DOCS_URL}/${avatarPath}`
    } else {
      IMAGEN_PREVIZUALIZA.value = avatar1
    }

    const userId = localUser.id

    if (userId) {
      try {
        // Realizar la solicitud GET a la API
        const response = await $api(`f06ac5c5-6c45-480d-9f0b-fbc7cb8c8d93/get/profile`, {
          params: { id: userId },
        })

        console.log('Datos del perfil recibidos:', response)

        // Si la solicitud es exitosa, actualizar el formulario con los datos
        if (response && response.person) {
          const { person, user: userData } = response

          form.value.name = person.name || form.value.name
          form.value.second_name = person.second_name || ''
          form.value.lastname = person.lastname || form.value.lastname
          form.value.second_lastname = person.second_lastname || ''
          form.value.email = userData?.email || form.value.email
          form.value.phone = person.phone || form.value.phone
          form.value.type_document = person.document_type_name || form.value.type_document
          form.value.legal_document_type_id = person.legal_document_type_id || ''
          form.value.document_number = person.document_number || form.value.document_number
          form.value.birthday = person.birthday || form.value.birthday
          form.value.gender = person.gender || form.value.gender

          // Actualizar avatar si existe
          if (userData?.avatar) {
            IMAGEN_PREVIZUALIZA.value = `${import.meta.env.VITE_API_DOCS_URL}/${userData.avatar}`
          }
        }
      } catch (err) {
        console.error('Error al obtener el perfil:', err)
        error.value = 'Error al cargar los datos del perfil. Se muestran los datos locales.'
      }
    }
  }
})

const genderOptions = [
  { title: 'Masculino', value: 'M' },
  { title: 'Femenino', value: 'F' },
]

const loadFile = event => {
  const file = event.target.files[0]
  if (file) {
    FILE_AVATAR.value = file

    const reader = new FileReader()

    reader.onload = e => {
      IMAGEN_PREVIZUALIZA.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const updateProfile = async () => {
  loading.value = true
  error.value = null
  success.value = null

  try {
    const formData = new FormData()

    // Agregar campos del formulario
    Object.keys(form.value).forEach(key => {
      if (form.value[key]) {
        formData.append(key, form.value[key])
      }
    })

    // Agregar el avatar si se ha seleccionado un archivo
    if (FILE_AVATAR.value) {
      formData.append('avatar', FILE_AVATAR.value)
    }

    // Agregar el ID del usuario
    const userId = user.value?.id
    if (userId) {
      formData.append('id', userId)
    }

    // Realizar la llamada POST a la API
    const response = await $api(`f06ac5c5-6c45-480d-9f0b-fbc7cb8c8d93/update/profile`, {
      method: 'POST',
      body: formData,
    })

    console.log('Respuesta de actualización:', response)
    success.value = 'Perfil actualizado exitosamente'

    // Actualizar datos locales si la API devuelve información
    if (response && response.data) {
      localStorage.setItem('user', JSON.stringify(response.data))
      user.value = response.data
    }
  } catch (err) {
    error.value = 'Error al actualizar el perfil'
    console.error('Error al actualizar perfil:', err)
  } finally {
    loading.value = false
  }
}

const updatePassword = async () => {
  loading.value = true
  error.value = null
  success.value = null

  try {
    const userId = user.value?.id

    if (!userId) {
      error.value = 'No se pudo identificar al usuario'
      
      return
    }

    // Llamada a la API para actualizar la contraseña
    const response = await $api(`f06ac5c5-6c45-480d-9f0b-fbc7cb8c8d93/update/profile/credentials`, {
      method: 'POST',
      body: {
        id: userId,
        current_password: form.value.current_password,
        new_password: form.value.new_password,
      },
    })

    console.log('Respuesta de actualización de credenciales:', response)
    success.value = 'Contraseña actualizada exitosamente'

    // Limpiar campos de contraseña
    form.value.current_password = ''
    form.value.new_password = ''
    form.value.confirm_password = ''
  } catch (err) {
    error.value = 'Error al actualizar la contraseña'
    console.error('Error al actualizar contraseña:', err)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const userData = localStorage.getItem('user')

  if (userData) {
    user.value = JSON.parse(userData)

    const localUser = user.value

    // Cargar datos iniciales desde localStorage como respaldo
    form.value = {
      ...form.value,
      name: localUser.name || '',
      lastname: localUser.lastname || '',
      email: localUser.email || '',
      phone: localUser.phone || '',
      type_document: localUser.type_document || '',
      document_number: localUser.document_number || '',
      birthday: localUser.birthday || '',
      gender: localUser.gender || '',
    }
    
    // Procesar avatar del localStorage
    if (localUser.avatar_url) {
      // Quitar /storage/ del inicio y añadir la URL base del entorno
      const avatarPath = localUser.avatar_url.replace('/storage/', '')

      IMAGEN_PREVIZUALIZA.value = `${import.meta.env.VITE_API_DOCS_URL}/${avatarPath}`
    } else {
      IMAGEN_PREVIZUALIZA.value = avatar1
    }

    const userId = localUser.id

    if (userId) {
      try {
        // Realizar la solicitud GET a la API para obtener datos actualizados
        const profileData = await $api(`f06ac5c5-6c45-480d-9f0b-fbc7cb8c8d93/get/profile`, {
          params: { id: userId },
        })

        console.log('Datos del perfil recibidos:', profileData)

        // Si la solicitud es exitosa, actualizar el formulario con los nuevos datos
        if (profileData) {
          form.value.name = profileData.name || form.value.name
          form.value.lastname = profileData.lastname || form.value.lastname
          form.value.email = profileData.email || form.value.email
          form.value.phone = profileData.phone || form.value.phone
          form.value.type_document = profileData.typeDocument || form.value.type_document
          form.value.document_number = profileData.documentNumber || form.value.document_number
          form.value.birthday = profileData.birthday || form.value.birthday
          form.value.gender = profileData.gender || form.value.gender
          IMAGEN_PREVIZUALIZA.value = profileData.avatarUrl || IMAGEN_PREVIZUALIZA.value
        }
      } catch (err) {
        console.error('Error al obtener el perfil:', err)
        error.value = 'Error al cargar los datos del perfil. Se muestran los datos locales.'
      }
    }
  }
})
</script>

<template>
  <VCard title="Administrar usuarios">
    <!-- Encabezado del perfil -->
    

    <VDivider />

    <VCardText>
      <VAlert
        v-if="success"
        type="success"
        variant="tonal"
        closable
        class="mb-4"
      >
        {{ success }}
      </VAlert>

      <VAlert
        v-if="error"
        type="error"
        variant="tonal"
        closable
        class="mb-4"
      >
        {{ error }}
      </VAlert>

      <VRow>
        <!-- Columna de Avatar -->
        <VCol
          cols="12"
          md="4"
          class="text-center"
        >
          <VAvatar
            size="150"
            class="mb-4 border elevation-1"
          >
            <VImg
              :src="IMAGEN_PREVIZUALIZA || avatar1"
              cover
            />
          </VAvatar>

          <VFileInput
            label="Cambiar foto de perfil"
            prepend-icon=""
            prepend-inner-icon="ri-upload-2-line"
            accept="image/*"
            density="comfortable"
            variant="outlined"
            hide-details
            class="mb-4"
            @change="loadFile"
          />
        </VCol>

        <!-- Columna de Información Personal -->
        <VCol
          cols="12"
          md="8"
        >
          <VForm @submit.prevent="updateProfile">
            <!-- Sección: Información Personal -->
            <div class="d-flex align-center mb-4">
              <VIcon
                icon="ri-profile-line"
                class="me-2"
                color="primary"
              />
              <h6 class="text-h6 mb-0">
                Información Personal
              </h6>
            </div>

            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.name"
                  label="Primer Nombre"
                  placeholder="Tu primer nombre"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.second_name"
                  label="Segundo Nombre"
                  placeholder="Tu segundo nombre"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.lastname"
                  label="Primer Apellido"
                  placeholder="Tu primer apellido"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.second_lastname"
                  label="Segundo Apellido"
                  placeholder="Tu segundo apellido"
                  prepend-inner-icon="ri-user-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.email"
                  label="Correo electrónico"
                  type="email"
                  placeholder="tu@email.com"
                  prepend-inner-icon="ri-mail-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.phone"
                  label="Teléfono"
                  placeholder="Tu número de teléfono"
                  prepend-inner-icon="ri-phone-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.birthday"
                  label="Fecha de Nacimiento"
                  type="date"
                  prepend-inner-icon="ri-calendar-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VSelect
                  v-model="form.gender"
                  :items="genderOptions"
                  label="Género"
                  item-title="title"
                  item-value="value"
                  prepend-inner-icon="ri-men-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12">
                <VBtn
                  color="primary"
                  block
                  :loading="loading"
                  type="submit"
                >
                  Actualizar Perfil
                </VBtn>
              </VCol>
            </VRow>
          </VForm>

          <!-- Sección: Cambiar Contraseña -->
          <VDivider class="my-6" />

          <VForm
            class="mt-6"
            @submit.prevent="updatePassword"
          >
            <div class="d-flex align-center mb-4">
              <VIcon
                icon="ri-lock-line"
                class="me-2"
                color="primary"
              />
              <h6 class="text-h6 mb-0">
                Cambiar Contraseña
              </h6>
            </div>

            <VRow>
              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.current_password"
                  label="Contraseña Actual"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  prepend-inner-icon="ri-lock-line"
                  :append-inner-icon="isPasswordVisible ? 'ri-eye-off-line' : 'ri-eye-line'"
                  density="comfortable"
                  variant="outlined"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                />
              </VCol>

              <VCol
                cols="12"
                md="6"
              >
                <VTextField
                  v-model="form.new_password"
                  label="Nueva Contraseña"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  prepend-inner-icon="ri-lock-password-line"
                  density="comfortable"
                  variant="outlined"
                />
              </VCol>

              <VCol cols="12">
                <VBtn
                  color="primary"
                  block
                  :loading="loading"
                  type="submit"
                  class="mb-4"
                >
                  Actualizar Contraseña
                </VBtn>
              </VCol>
            </VRow>
          </VForm>
        </VCol>
      </VRow>
    </VCardText>
  </VCard>
</template>

<style scoped>
.profile-card {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
