<template>
  <div>
    <VCard
      title="Horarios de Bot"
      class="mb-4"
    >
      <VCardText class="d-flex flex-wrap gap-4">
        <div
          class="d-flex align-center justify-space-between"
          style="width: 100%"
        >
          <div>
            <!-- 👉 Search  -->
            <VTextField 
              v-model="searchQuery" 
              placeholder="Buscar etiqueta" 
              style="inline-size: 300px;"
              density="compact" 
              clearable
              prepend-inner-icon="ri-search-line"
              @update:model-value="filterData"
            />
          </div>
          <div>
            <VBtn
              color="primary"
              prepend-icon="ri-add-line"
              @click="isAddDialogVisible = true"
            >
              Añadir horario
            </VBtn> 
          </div>
        </div>
        
        <!-- Contador de registros filtrados -->
        <div class="d-flex align-center mb-2">
          <span class="text-sm me-2">Total de registros:</span>
          <VChip
            color="primary"
            size="small"
          >
            {{ data.length }}
          </VChip>
        </div>
        <VDataTable
          :headers="headers"
          :items="data"
          :items-per-page="5"
          class="text-no-wrap"
          expand-on-click
        >
          <template #item.siempre_activo="{ item }">
            <VChip
              :color="item.siempre_activo ? 'primary' : 'secondary'"
              size="small"
              label
            >
              {{ item.siempre_activo ? 'Activo' : 'Programado' }}
            </VChip>
          </template>
          <template #item.estado="{ item }">
            <VChip
              :color="item.estado ? 'success' : 'error'"
              size="small"
              label
            >
              {{ item.estado ? 'Activo' : 'Inactivo' }}
            </VChip>
          </template>
          <template #item.actions="{ item }">
            <div class="d-flex gap-2">
              <VBtn
                size="small"
                color="primary"
                icon
                variant="text"
                title="Editar"
                @click="editLabel(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-edit-line"
                />
              </VBtn>
              <VBtn
                v-if="item.estado"
                size="small"
                color="error"
                icon
                variant="text"
                title="Eliminar"
                @click="openDeactivateDialog(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-delete-bin-6-line"
                />
              </VBtn>
              <VBtn
                v-else
                size="small"
                color="success"
                icon
                variant="text"
                title="Activar"
                @click="openReactivateDialog(item)"
              >
                <VIcon
                  size="20"
                  icon="ri-checkbox-circle-line"
                />
              </VBtn>
            </div>
          </template>
          <template #expanded-row="slotProps">
            <tr class="v-data-table__tr">
              <td :colspan="headers.length">
                <div class="pa-4">
                  <VRow>
                    <VCol cols="6">
                      <div class="mb-3">
                        <h6 class="text-h6 mb-2 d-flex align-center">
                          <VIcon
                            icon="ri-calendar-line"
                            class="me-2"
                            size="16"
                          />
                          Días de la semana
                        </h6>
                        <div class="d-flex flex-wrap gap-1">
                          <VChip 
                            v-for="dia in slotProps.item.dias_semana" 
                            :key="dia"
                            size="small" 
                            color="primary" 
                            variant="outlined"
                          >
                            {{ getDayName(dia) }}
                          </VChip>
                        </div>
                      </div>
                      
                      <div class="mb-3">
                        <h6 class="text-h6 mb-2 d-flex align-center">
                          <VIcon
                            icon="ri-time-line"
                            class="me-2"
                            size="16"
                          />
                          Horario
                        </h6>
                        <div class="d-flex align-center gap-2">
                          <VChip
                            size="small"
                            color="success"
                            prepend-icon="ri-play-circle-line"
                          >
                            {{ slotProps.item.hora_inicio }}
                          </VChip>
                          <VIcon
                            icon="ri-arrow-right-line"
                            size="16"
                          />
                          <VChip
                            size="small"
                            color="error"
                            prepend-icon="ri-stop-circle-line"
                          >
                            {{ slotProps.item.hora_fin }}
                          </VChip>
                        </div>
                      </div>
                    </VCol>
                    
                    <VCol cols="6">
                      <div class="mb-3">
                        <h6 class="text-h6 mb-2 d-flex align-center">
                          <VIcon
                            icon="ri-settings-line"
                            class="me-2"
                            size="16"
                          />
                          Configuración
                        </h6>
                        <div class="d-flex flex-column gap-2">
                          <div class="d-flex align-center gap-2">
                            <VIcon 
                              :icon="slotProps.item.funciona_festivos ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'" 
                              :color="slotProps.item.funciona_festivos ? 'success' : 'error'" 
                              size="16" 
                            />
                            <span class="text-sm">{{ slotProps.item.funciona_festivos ? 'Funciona en días festivos' : 'No funciona en días festivos' }}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div class="mb-3">
                        <h6 class="text-h6 mb-2 d-flex align-center">
                          <VIcon
                            icon="ri-information-line"
                            class="me-2"
                            size="16"
                          />
                          Información adicional
                        </h6>
                        <div class="d-flex flex-column gap-1">
                          <div class="text-sm">
                            <strong>Creado:</strong> {{ new Date(slotProps.item.created_at).toLocaleDateString() }}
                          </div>
                          <div class="text-sm">
                            <strong>Modificado:</strong> {{ new Date(slotProps.item.updated_at).toLocaleDateString() }}
                          </div>
                        </div>
                      </div>
                    </VCol>
                  </VRow>
                </div>
              </td>
            </tr>
          </template>
        </VDataTable>
      </VCardText>
    </VCard>
    <!-- Dialogo para añadir horario -->
    <VDialog
      v-model="isAddDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-time-line"
            class="me-3"
            color="primary"
          />
          <span>Añadir nuevo horario</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="isAddDialogVisible = false"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <VForm>
            <!-- Información básica -->
            <div class="mb-6">
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-information-line"
                  class="me-2"
                  size="20"
                />
                Información básica
              </h6>
              
              <VTextField 
                v-model="form.nombre" 
                label="Nombre del horario" 
                required 
                prepend-inner-icon="ri-bookmark-line"
                density="comfortable"
                variant="outlined"
                class="mb-4"
              />
              
              <VSelect
                v-model="form.dias"
                :items="diasSemana"
                label="Días de la semana"
                multiple
                chips
                closable-chips
                item-title="label"
                item-value="value"
                prepend-inner-icon="ri-calendar-line"
                density="comfortable"
                variant="outlined"
              />
            </div>

            <!-- Configuración de horarios -->
            <div class="mb-6">
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-time-line"
                  class="me-2"
                  size="20"
                />
                Horarios
              </h6>
              
              <VRow>
                <VCol cols="6">
                  <VTextField 
                    v-model="form.horaInicio" 
                    label="Hora inicial" 
                    type="time" 
                    required 
                    density="comfortable"
                    variant="outlined"
                  >
                    <template #prepend-inner>
                      <VIcon
                        icon="ri-play-circle-line"
                        color="success"
                      />
                    </template>
                  </VTextField>
                </VCol>
                <VCol cols="6">
                  <VTextField 
                    v-model="form.horaFin" 
                    label="Hora final" 
                    type="time" 
                    required 
                    density="comfortable"
                    variant="outlined"
                  >
                    <template #prepend-inner>
                      <VIcon
                        icon="ri-stop-circle-line"
                        color="error"
                      />
                    </template>
                  </VTextField>
                </VCol>
              </VRow>
            </div>

            <!-- Configuración adicional -->
            <div class="mb-6">
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-settings-line"
                  class="me-2"
                  size="20"
                />
                Configuración adicional
              </h6>
              
              <div class="d-flex flex-column gap-3">
                <VCheckbox 
                  v-model="form.festivos" 
                  label="Funciona en días festivos"
                  color="primary"
                  hide-details
                />
                
                <VCheckbox 
                  v-model="form.siempreActivo" 
                  label="Permanecer activo"
                  color="primary"
                  hide-details
                />
              </div>
            </div>

            <!-- Fechas de vigencia (condicional) -->
            <VExpandTransition>
              <div
                v-if="!form.siempreActivo"
                class="mb-4"
              >
                <h6 class="text-h6 mb-4 d-flex align-center">
                  <VIcon
                    icon="ri-calendar-event-line"
                    class="me-2"
                    size="20"
                  />
                  Vigencia del horario
                </h6>
                
                <VRow>
                  <VCol cols="6">
                    <VTextField 
                      v-model="form.fechaInicio" 
                      label="Fecha inicial" 
                      type="date" 
                      required 
                      prepend-inner-icon="ri-calendar-check-line"
                      density="comfortable"
                      variant="outlined"
                    />
                  </VCol>
                  <VCol cols="6">
                    <VTextField 
                      v-model="form.fechaFin" 
                      label="Fecha final" 
                      type="date" 
                      required 
                      prepend-inner-icon="ri-calendar-close-line"
                      density="comfortable"
                      variant="outlined"
                    />
                  </VCol>
                </VRow>
              </div>
            </VExpandTransition>
          </VForm>
        </VCardText>
        
        <VDivider />
        
        <VCardActions class="pa-6">
          <VSpacer />
          <VBtn 
            variant="outlined" 
            prepend-icon="ri-close-line"
            @click="isAddDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn 
            color="primary" 
            prepend-icon="ri-save-line"
            @click="guardarHorario"
          >
            Guardar horario
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo para editar horario -->
    <VDialog
      v-model="isEditDialogVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-edit-line"
            class="me-3"
            color="primary"
          />
          <span>Editar horario</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="isEditDialogVisible = false"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <VForm>
            <!-- Información básica -->
            <div class="mb-6">
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-information-line"
                  class="me-2"
                  size="20"
                />
                Información básica
              </h6>
              
              <VTextField 
                v-model="editForm.nombre" 
                label="Nombre del horario" 
                required 
                prepend-inner-icon="ri-bookmark-line"
                density="comfortable"
                variant="outlined"
                class="mb-4"
              />
              
              <VSelect
                v-model="editForm.dias"
                :items="diasSemana"
                label="Días de la semana"
                multiple
                chips
                closable-chips
                item-title="label"
                item-value="value"
                prepend-inner-icon="ri-calendar-line"
                density="comfortable"
                variant="outlined"
              />
            </div>

            <!-- Configuración de horarios -->
            <div class="mb-6">
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-time-line"
                  class="me-2"
                  size="20"
                />
                Horarios
              </h6>
              
              <VRow>
                <VCol cols="6">
                  <VTextField 
                    v-model="editForm.horaInicio" 
                    label="Hora inicial" 
                    type="time" 
                    required 
                    density="comfortable"
                    variant="outlined"
                  >
                    <template #prepend-inner>
                      <VIcon
                        icon="ri-play-circle-line"
                        color="success"
                      />
                    </template>
                  </VTextField>
                </VCol>
                <VCol cols="6">
                  <VTextField 
                    v-model="editForm.horaFin" 
                    label="Hora final" 
                    type="time" 
                    required 
                    density="comfortable"
                    variant="outlined"
                  >
                    <template #prepend-inner>
                      <VIcon
                        icon="ri-stop-circle-line"
                        color="error"
                      />
                    </template>
                  </VTextField>
                </VCol>
              </VRow>
            </div>

            <!-- Configuración adicional -->
            <div class="mb-6">
              <h6 class="text-h6 mb-4 d-flex align-center">
                <VIcon
                  icon="ri-settings-line"
                  class="me-2"
                  size="20"
                />
                Configuración adicional
              </h6>
              
              <div class="d-flex flex-column gap-3">
                <VCheckbox 
                  v-model="editForm.festivos" 
                  label="Funciona en días festivos"
                  color="primary"
                  hide-details
                />
                
                <VCheckbox 
                  v-model="editForm.siempreActivo" 
                  label="Permanecer activo"
                  color="primary"
                  hide-details
                />
              </div>
            </div>

            <!-- Fechas de vigencia (condicional) -->
            <VExpandTransition>
              <div
                v-if="!editForm.siempreActivo"
                class="mb-4"
              >
                <h6 class="text-h6 mb-4 d-flex align-center">
                  <VIcon
                    icon="ri-calendar-event-line"
                    class="me-2"
                    size="20"
                  />
                  Vigencia del horario
                </h6>
                
                <VRow>
                  <VCol cols="6">
                    <VTextField 
                      v-model="editForm.fechaInicio" 
                      label="Fecha inicial" 
                      type="date" 
                      required 
                      prepend-inner-icon="ri-calendar-check-line"
                      density="comfortable"
                      variant="outlined"
                    />
                  </VCol>
                  <VCol cols="6">
                    <VTextField 
                      v-model="editForm.fechaFin" 
                      label="Fecha final" 
                      type="date" 
                      required 
                      prepend-inner-icon="ri-calendar-close-line"
                      density="comfortable"
                      variant="outlined"
                    />
                  </VCol>
                </VRow>
              </div>
            </VExpandTransition>
          </VForm>
        </VCardText>
        
        <VDivider />
        
        <VCardActions class="pa-6">
          <VSpacer />
          <VBtn 
            variant="outlined" 
            prepend-icon="ri-close-line"
            @click="isEditDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn 
            color="primary" 
            prepend-icon="ri-save-line"
            @click="actualizarHorario"
          >
            Actualizar horario
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo de confirmación para desactivar -->
    <VDialog
      v-model="isDeactivateDialogVisible"
      max-width="400"
      persistent
    >
      <VCard
        class="text-center pa-6"
        style="border-radius: 16px;"
      >
        <VCardTitle
          class="justify-center text-h5 font-weight-bold"
          style="margin-bottom: 12px;"
        >
          Confirmación
        </VCardTitle>
        <VCardText
          class="mb-2"
          style="margin-bottom: 18px;"
        >
          <div style="margin-bottom: 8px;">
            ¿Está seguro que desea desactivar el horario <strong>{{ scheduleToDeactivate?.nombre }}</strong>?
          </div>
          <div
            class="text-caption"
            style="color: #b0b0b0;"
          >
            Esta acción puede revertirse pero dejará de ser visible para todos los usuarios.
          </div>
        </VCardText>
        <VCardActions
          class="justify-center"
          style="gap: 24px; margin-top: 10px;"
        >
          <VBtn
            variant="text"
            color="error"
            @click="isDeactivateDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="success"
            :loading="isLoading"
            @click="deactivateSchedule"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <!-- Dialogo de confirmación para reactivar -->
    <VDialog
      v-model="isReactivateDialogVisible"
      max-width="400"
      persistent
    >
      <VCard
        class="text-center pa-6"
        style="border-radius: 16px;"
      >
        <VCardTitle
          class="justify-center text-h5 font-weight-bold"
          style="margin-bottom: 12px;"
        >
          Confirmación
        </VCardTitle>
        <VCardText
          class="mb-2"
          style="margin-bottom: 18px;"
        >
          <div style="margin-bottom: 8px;">
            ¿Está seguro que desea reactivar el horario <strong>{{ scheduleToReactivate?.nombre }}</strong>?
          </div>
          <div
            class="text-caption"
            style="color: #b0b0b0;"
          >
            Esta acción hará que el horario vuelva a estar disponible para todos los usuarios.
          </div>
        </VCardText>
        <VCardActions
          class="justify-center"
          style="gap: 24px; margin-top: 10px;"
        >
          <VBtn
            variant="text"
            color="error"
            @click="isReactivateDialogVisible = false"
          >
            Cancelar
          </VBtn>
          <VBtn
            color="success"
            :loading="isLoading"
            @click="reactivateSchedule"
          >
            Continuar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const diasSemana = [
  { label: 'Lunes', value: 'lunes' },
  { label: 'Martes', value: 'martes' },
  { label: 'Miércoles', value: 'miercoles' },
  { label: 'Jueves', value: 'jueves' },
  { label: 'Viernes', value: 'viernes' },
  { label: 'Sábado', value: 'sabado' },
  { label: 'Domingo', value: 'domingo' },
]

const form = ref({
  nombre: '',
  dias: [],
  horaInicio: '',
  horaFin: '',
  festivos: false,
  siempreActivo: false,
  fechaInicio: '',
  fechaFin: '',
})

// Variables para el diálogo de edición
const isEditDialogVisible = ref(false)
const editingItem = ref(null)

const editForm = ref({
  id: null,
  nombre: '',
  dias: [],
  horaInicio: '',
  horaFin: '',
  festivos: false,
  siempreActivo: false,
  fechaInicio: '',
  fechaFin: '',
})

// Variables para el diálogo de desactivación
const isDeactivateDialogVisible = ref(false)
const isReactivateDialogVisible = ref(false)
const scheduleToDeactivate = ref(null)
const scheduleToReactivate = ref(null)
const isLoading = ref(false)

async function guardarHorario() {
  try {
    // Mapear días de la semana a números
    const diasNumeros = {
      'lunes': 1,
      'martes': 2,
      'miercoles': 3,
      'jueves': 4,
      'viernes': 5,
      'sabado': 6,
      'domingo': 7,
    }

    // Convertir los días seleccionados a números
    const diasNumericos = form.value.dias.map(dia => diasNumeros[dia])

    // Preparar los datos según el formato requerido por la API
    const payload = {
      name: form.value.nombre,
      days_of_week: JSON.stringify(diasNumericos), // Array de números convertido a JSON string
      start_time: form.value.horaInicio,
      end_time: form.value.horaFin,
      always_active: form.value.siempreActivo ? 1 : 0, // Convertir boolean a entero
      is_holiday: form.value.festivos ? 1 : 0, // Convertir boolean a entero
      start_date: form.value.siempreActivo ? null : form.value.fechaInicio,
      end_date: form.value.siempreActivo ? null : form.value.fechaFin,
    }

    // Realizar la petición POST a la API
    await $api('/2535509f-005a-491e-9480-51240110df90/schedules', {
      method: 'POST',
      body: payload,
      onResponseError({ response }) {
        console.error('Error al guardar horario:', response)

        // Aquí puedes agregar una notificación de error para el usuario
      },
    })

    // Si la petición fue exitosa, cerrar el diálogo y limpiar el formulario
    isAddDialogVisible.value = false
    form.value = {
      nombre: '',
      dias: [],
      horaInicio: '',
      horaFin: '',
      festivos: false,
      siempreActivo: false,
      fechaInicio: '',
      fechaFin: '',
    }

    // Recargar los datos para mostrar el nuevo horario
    await fetchSchedules()

    // Aquí puedes agregar una notificación de éxito para el usuario
    console.log('Horario guardado exitosamente')

  } catch (error) {
    console.error('Error al guardar horario:', error)

    // Aquí puedes agregar manejo de errores específico
  }
}

const headers = [
  { title: '', key: 'data-table-expand' },
  { title: 'ID', key: 'id' },
  { title: 'Nombre', key: 'nombre' },
  { title: 'Fecha Inicio', key: 'fecha_inicio' },
  { title: 'Fecha Fin', key: 'fecha_fin' },
  { title: 'Siempre Activo', key: 'siempre_activo' },
  { title: 'Estado', key: 'estado' },
  { title: 'Acciones', key: 'actions', sortable: false },
]

const searchQuery = ref('')
const isAddDialogVisible = ref(false)
const rawData = ref([])

// Función para obtener los horarios desde la API
async function fetchSchedules() {
  try {
    const response = await $api('/2535509f-005a-491e-9480-51240110df90/schedules', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener horarios:', response)
      },
    })
    
    // Mapear los datos de la API al formato de la tabla
    rawData.value = response.map(schedule => ({
      id: schedule.id,
      nombre: schedule.name,
      fecha_inicio: schedule.start_date || 'No Aplica',
      fecha_fin: schedule.end_date || 'No Aplica',
      siempre_activo: schedule.always_active === 1 || schedule.always_active === true,
      estado: schedule.is_active === 1 || schedule.is_active === true,

      // Datos adicionales para la sección desplegable
      dias_semana: JSON.parse(schedule.days_of_week || '[]'),
      hora_inicio: schedule.start_time,
      hora_fin: schedule.end_time,
      funciona_festivos: schedule.is_holiday === 1 || schedule.is_holiday === true,
      created_at: schedule.created_at,
      updated_at: schedule.updated_at,
    }))
  } catch (error) {
    console.error('Error al cargar horarios:', error)
    rawData.value = []
  }
}

const data = computed(() => {
  if (!searchQuery.value) return rawData.value
  const query = searchQuery.value.toLowerCase()
  
  return rawData.value.filter(item =>
    String(item.id).includes(query) ||
    (item.nombre && item.nombre.toLowerCase().includes(query)) ||
    (item.fecha_inicio && item.fecha_inicio.toLowerCase().includes(query)) ||
    (item.fecha_fin && item.fecha_fin.toLowerCase().includes(query)) ||
    (item.siempre_activo !== undefined && (item.siempre_activo ? 'siempre activo' : 'no activo').includes(query)) ||
    (item.estado !== undefined && (item.estado ? 'activo' : 'inactivo').includes(query)),
  )
})

// Función para mapear números de días a nombres
function getDayName(dayNumber) {
  const days = {
    1: 'Lunes',
    2: 'Martes', 
    3: 'Miércoles',
    4: 'Jueves',
    5: 'Viernes',
    6: 'Sábado',
    7: 'Domingo',
  }
  
  return days[dayNumber] || dayNumber
}

// Cargar datos al montar el componente
onMounted(() => {
  fetchSchedules()
})

function filterData() {
  // La lógica está en el computed, pero se deja la función para compatibilidad con el evento
}

function editLabel(item) {
  // Mapear los números de días a nombres para el formulario
  const diasNombres = {
    1: 'lunes',
    2: 'martes',
    3: 'miercoles',
    4: 'jueves',
    5: 'viernes',
    6: 'sabado',
    7: 'domingo',
  }

  // Cargar los datos del item en el formulario de edición
  editForm.value = {
    id: item.id,
    nombre: item.nombre,
    dias: item.dias_semana.map(dia => diasNombres[dia] || dia),
    horaInicio: item.hora_inicio,
    horaFin: item.hora_fin,
    festivos: item.funciona_festivos,
    siempreActivo: item.siempre_activo,
    fechaInicio: item.fecha_inicio === 'No Aplica' ? '' : item.fecha_inicio,
    fechaFin: item.fecha_fin === 'No Aplica' ? '' : item.fecha_fin,
  }
  
  editingItem.value = item
  isEditDialogVisible.value = true
}

async function actualizarHorario() {
  try {
    // Mapear días de la semana a números
    const diasNumeros = {
      'lunes': 1,
      'martes': 2,
      'miercoles': 3,
      'jueves': 4,
      'viernes': 5,
      'sabado': 6,
      'domingo': 7,
    }

    // Convertir los días seleccionados a números
    const diasNumericos = editForm.value.dias.map(dia => diasNumeros[dia])

    // Preparar los datos según el formato requerido por la API
    const payload = {
      name: editForm.value.nombre,
      days_of_week: JSON.stringify(diasNumericos),
      start_time: editForm.value.horaInicio,
      end_time: editForm.value.horaFin,
      always_active: editForm.value.siempreActivo ? 1 : 0,
      is_holiday: editForm.value.festivos ? 1 : 0,
      start_date: editForm.value.siempreActivo ? null : editForm.value.fechaInicio,
      end_date: editForm.value.siempreActivo ? null : editForm.value.fechaFin,
    }

    // Realizar la petición PUT a la API
    await $api(`/2535509f-005a-491e-9480-51240110df90/schedules/${editForm.value.id}`, {
      method: 'PUT',
      body: payload,
      onResponseError({ response }) {
        console.error('Error al actualizar horario:', response)
      },
    })

    // Si la petición fue exitosa, cerrar el diálogo y limpiar el formulario
    isEditDialogVisible.value = false
    editForm.value = {
      id: null,
      nombre: '',
      dias: [],
      horaInicio: '',
      horaFin: '',
      festivos: false,
      siempreActivo: false,
      fechaInicio: '',
      fechaFin: '',
    }
    editingItem.value = null

    // Recargar los datos para mostrar los cambios
    await fetchSchedules()

    console.log('Horario actualizado exitosamente')

  } catch (error) {
    console.error('Error al actualizar horario:', error)
  }
}

function openDeactivateDialog(item) {
  scheduleToDeactivate.value = item
  isDeactivateDialogVisible.value = true
}

function openReactivateDialog(item) {
  scheduleToReactivate.value = item
  isReactivateDialogVisible.value = true
}

async function deactivateSchedule() {
  if (!scheduleToDeactivate.value) return
  
  isLoading.value = true
  try {
    await $api(`/2535509f-005a-491e-9480-51240110df90/schedules/${scheduleToDeactivate.value.id}`, {
      method: 'DELETE',
      onResponseError({ response }) {
        console.error('Error al desactivar horario:', response)
      },
    })

    // Cerrar el diálogo y limpiar
    isDeactivateDialogVisible.value = false
    scheduleToDeactivate.value = null

    // Recargar los datos
    await fetchSchedules()

    console.log('Horario desactivado exitosamente')
  } catch (error) {
    console.error('Error al desactivar horario:', error)
  } finally {
    isLoading.value = false
  }
}

async function reactivateSchedule() {
  if (!scheduleToReactivate.value) return
  
  isLoading.value = true
  try {
    // Enviar una petición POST para reactivar
    await $api('/2535509f-005a-491e-9480-51240110df90/schedules/reactivate', {
      method: 'POST',
      body: { id: scheduleToReactivate.value.id },
      onResponseError({ response }) {
        console.error('Error al reactivar horario:', response)
      },
    })

    // Cerrar el diálogo y limpiar
    isReactivateDialogVisible.value = false
    scheduleToReactivate.value = null

    // Recargar los datos
    await fetchSchedules()

    console.log('Horario reactivado exitosamente')
  } catch (error) {
    console.error('Error al reactivar horario:', error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
</style>
