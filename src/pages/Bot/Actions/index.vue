<template>
  <div>
    <VCard
      title="Acciones del Bot"
      class="mb-4 justify"
    >
      <VCardText class="d-flex flex-wrap gap-6 justify-center">
        <!-- Card 1: Asignar Status a inicio de conversación -->
        <VCard
          class="pa-4 d-flex flex-column"
          width="350"
          height="280"
          elevation="2"
        >
          <VCardTitle
            class="d-flex align-center flex-wrap"
            style="min-height: 60px;"
          >
            <VIcon
              icon="ri-chat-1-line"
              class="me-2"
              color="primary"
              size="24"
            />
            <span
              class="text-subtitle-1"
              style="line-height: 1.3;"
            >Status de inicio de conversación</span>
          </VCardTitle>
          <VCardText class="py-3 flex-grow-1">
            <span class="text-caption text-medium-emphasis">
              Define el estado inicial cuando se inicia una conversación
            </span>
          </VCardText>
          <VCardActions class="flex-column gap-2 mt-auto pa-0">
            <VBtn 
              color="primary" 
              prepend-icon="ri-add-line"
              block
              variant="flat"
              class="mx-0"
              @click="openInicioAddModal"
            >
              Añadir Status
            </VBtn>
            <VBtn 
              color="secondary" 
              prepend-icon="ri-eye-line"
              block
              variant="outlined"
              class="mx-0"
              @click="openInicioViewModal"
            >
              Ver Asignados
            </VBtn>
          </VCardActions>
        </VCard>

        <!-- Card 2: Asignar Status a agente -->
        <VCard
          class="pa-4 d-flex flex-column"
          width="350"
          height="280"
          elevation="2"
        >
          <VCardTitle
            class="d-flex align-center flex-wrap"
            style="min-height: 60px;"
          >
            <VIcon
              icon="ri-user-2-line"
              class="me-2"
              color="warning"
              size="24"
            />
            <span
              class="text-subtitle-1"
              style="line-height: 1.3;"
            >Status de agente</span>
          </VCardTitle>
          <VCardText class="py-3 flex-grow-1">
            <span class="text-caption text-medium-emphasis">
              Define el estado cuando la conversación es transferida a un agente
            </span>
          </VCardText>
          <VCardActions class="flex-column gap-2 mt-auto pa-0">
            <VBtn 
              color="warning" 
              prepend-icon="ri-add-line"
              block
              variant="flat"
              class="mx-0"
              @click="openAgenteAddModal"
            >
              Añadir Status
            </VBtn>
            <VBtn 
              color="secondary" 
              prepend-icon="ri-eye-line"
              block
              variant="outlined"
              class="mx-0"
              @click="openAgenteViewModal"
            >
              Ver Asignados
            </VBtn>
          </VCardActions>
        </VCard>

        <!-- Card 3: Asignar Status a cierre de conversación -->
        <VCard
          class="pa-4 d-flex flex-column"
          width="350"
          height="280"
          elevation="2"
        >
          <VCardTitle
            class="d-flex align-center flex-wrap"
            style="min-height: 60px;"
          >
            <VIcon
              icon="ri-close-circle-line"
              class="me-2"
              color="error"
              size="24"
            />
            <span
              class="text-subtitle-1"
              style="line-height: 1.3;"
            >Status de cierre de conversación</span>
          </VCardTitle>
          <VCardText class="py-3 flex-grow-1">
            <span class="text-caption text-medium-emphasis">
              Define el estado cuando la conversación se cierra o finaliza
            </span>
          </VCardText>
          <VCardActions class="flex-column gap-2 mt-auto pa-0">
            <VBtn 
              color="error" 
              prepend-icon="ri-add-line"
              block
              variant="flat"
              class="mx-0"
              @click="openCierreAddModal"
            >
              Añadir Status
            </VBtn>
            <VBtn 
              color="secondary" 
              prepend-icon="ri-eye-line"
              block
              variant="outlined"
              class="mx-0"
              @click="openCierreViewModal"
            >
              Ver Asignados
            </VBtn>
          </VCardActions>
        </VCard>
      </VCardText>
    </VCard>

    <!-- Modal para añadir status a inicio de conversación -->
    <VDialog
      v-model="isInicioAddModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-list-check-2"
            class="me-3"
            color="primary"
          />
          <span>Añadir Status para Inicio de Conversación</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeInicioAddModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <!-- Buscador -->
          <VTextField
            v-model="inicioSearchQuery"
            placeholder="Buscar status..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            clearable
            class="mb-4"
          />

          <!-- Loading -->
          <div
            v-if="loadingInicioStatus"
            class="text-center pa-8"
          >
            <VProgressCircular
              indeterminate
              color="primary"
              size="48"
            />
            <div class="mt-4 text-body-2">
              Cargando status disponibles...
            </div>
          </div>

          <!-- Lista de status -->
          <div v-else-if="filteredInicioStatusList.length > 0">
            <VList class="pa-0">
              <VListItem
                v-for="status in filteredInicioStatusList"
                :key="status.id"
                class="cursor-pointer rounded-lg mb-2"
                elevation="1"
                @click="selectInicioStatus(status)"
              >
                <template #prepend>
                  <VAvatar
                    color="primary"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon icon="ri-bookmark-line" />
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ status.id }} - {{ status.name }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ status.description }}
                </VListItemSubtitle>

                <template #append>
                  <VBtn
                    icon="ri-check-line"
                    variant="text"
                    color="primary"
                    size="small"
                  />
                </template>
              </VListItem>
            </VList>
          </div>

          <!-- Sin resultados -->
          <div
            v-else
            class="text-center pa-8"
          >
            <VIcon
              icon="ri-inbox-line"
              size="48"
              color="grey-400"
            />
            <div class="mt-4 text-body-2 text-medium-emphasis">
              No se encontraron status disponibles
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Modal para ver status asignados a inicio de conversación -->
    <VDialog
      v-model="isInicioViewModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-eye-line"
            class="me-3"
            color="secondary"
          />
          <span>Status Asignados en Inicio de Conversación</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeInicioViewModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <!-- Buscador -->
          <VTextField
            v-model="inicioViewSearchQuery"
            placeholder="Buscar status asignados..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            clearable
            class="mb-4"
          />

          <!-- Loading -->
          <div
            v-if="loadingInicioAssignedStatus"
            class="text-center pa-8"
          >
            <VProgressCircular
              indeterminate
              color="secondary"
              size="48"
            />
            <div class="mt-4 text-body-2">
              Cargando status asignados...
            </div>
          </div>

          <!-- Lista de status asignados -->
          <div v-else-if="filteredInicioAssignedStatusList.length > 0">
            <VList class="pa-0">
              <VListItem
                v-for="status in filteredInicioAssignedStatusList"
                :key="status.id"
                class="cursor-pointer rounded-lg mb-2"
                elevation="1"
              >
                <template #prepend>
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon icon="ri-bookmark-line" />
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ status.id }} - {{ status.name }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ status.description }}
                </VListItemSubtitle>

                <template #append>
                  <VBtn
                    icon="ri-delete-bin-line"
                    variant="text"
                    color="error"
                    size="small"
                    title="Remover asignación"
                    @click="removeInicioAssignedStatus(status)"
                  />
                </template>
              </VListItem>
            </VList>
          </div>

          <!-- Sin resultados -->
          <div
            v-else
            class="text-center pa-8"
          >
            <VIcon
              icon="ri-inbox-line"
              size="48"
              color="grey-400"
            />
            <div class="mt-4 text-body-2 text-medium-emphasis">
              No hay status asignados para inicio de conversación
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Modal para añadir status a agente -->
    <VDialog
      v-model="isAgenteAddModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-list-check-2"
            class="me-3"
            color="warning"
          />
          <span>Añadir Status para Agente</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeAgenteAddModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <!-- Buscador -->
          <VTextField
            v-model="agenteSearchQuery"
            placeholder="Buscar status..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            clearable
            class="mb-4"
          />

          <!-- Loading -->
          <div
            v-if="loadingAgenteStatus"
            class="text-center pa-8"
          >
            <VProgressCircular
              indeterminate
              color="warning"
              size="48"
            />
            <div class="mt-4 text-body-2">
              Cargando status disponibles...
            </div>
          </div>

          <!-- Lista de status -->
          <div v-else-if="filteredAgenteStatusList.length > 0">
            <VList class="pa-0">
              <VListItem
                v-for="status in filteredAgenteStatusList"
                :key="status.id"
                class="cursor-pointer rounded-lg mb-2"
                elevation="1"
                @click="selectAgenteStatus(status)"
              >
                <template #prepend>
                  <VAvatar
                    color="warning"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon icon="ri-bookmark-line" />
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ status.id }} - {{ status.name }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ status.description }}
                </VListItemSubtitle>

                <template #append>
                  <VBtn
                    icon="ri-check-line"
                    variant="text"
                    color="warning"
                    size="small"
                  />
                </template>
              </VListItem>
            </VList>
          </div>

          <!-- Sin resultados -->
          <div
            v-else
            class="text-center pa-8"
          >
            <VIcon
              icon="ri-inbox-line"
              size="48"
              color="grey-400"
            />
            <div class="mt-4 text-body-2 text-medium-emphasis">
              No se encontraron status disponibles
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Modal para ver status asignados a agente -->
    <VDialog
      v-model="isAgenteViewModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-eye-line"
            class="me-3"
            color="secondary"
          />
          <span>Status Asignados en Agente</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeAgenteViewModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <!-- Buscador -->
          <VTextField
            v-model="agenteViewSearchQuery"
            placeholder="Buscar status asignados..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            clearable
            class="mb-4"
          />

          <!-- Loading -->
          <div
            v-if="loadingAgenteAssignedStatus"
            class="text-center pa-8"
          >
            <VProgressCircular
              indeterminate
              color="secondary"
              size="48"
            />
            <div class="mt-4 text-body-2">
              Cargando status asignados...
            </div>
          </div>

          <!-- Lista de status asignados -->
          <div v-else-if="filteredAgenteAssignedStatusList.length > 0">
            <VList class="pa-0">
              <VListItem
                v-for="status in filteredAgenteAssignedStatusList"
                :key="status.id"
                class="cursor-pointer rounded-lg mb-2"
                elevation="1"
              >
                <template #prepend>
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon icon="ri-bookmark-line" />
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ status.id }} - {{ status.name }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ status.description }}
                </VListItemSubtitle>

                <template #append>
                  <VBtn
                    icon="ri-delete-bin-line"
                    variant="text"
                    color="error"
                    size="small"
                    title="Remover asignación"
                    @click="removeAgenteAssignedStatus(status)"
                  />
                </template>
              </VListItem>
            </VList>
          </div>

          <!-- Sin resultados -->
          <div
            v-else
            class="text-center pa-8"
          >
            <VIcon
              icon="ri-inbox-line"
              size="48"
              color="grey-400"
            />
            <div class="mt-4 text-body-2 text-medium-emphasis">
              No hay status asignados para agente
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Modal para añadir status a cierre -->
    <VDialog
      v-model="isCierreAddModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-list-check-2"
            class="me-3"
            color="error"
          />
          <span>Añadir Status para Cierre</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeCierreAddModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <!-- Buscador -->
          <VTextField
            v-model="cierreSearchQuery"
            placeholder="Buscar status..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            clearable
            class="mb-4"
          />

          <!-- Loading -->
          <div
            v-if="loadingCierreStatus"
            class="text-center pa-8"
          >
            <VProgressCircular
              indeterminate
              color="error"
              size="48"
            />
            <div class="mt-4 text-body-2">
              Cargando status disponibles...
            </div>
          </div>

          <!-- Lista de status -->
          <div v-else-if="filteredCierreStatusList.length > 0">
            <VList class="pa-0">
              <VListItem
                v-for="status in filteredCierreStatusList"
                :key="status.id"
                class="cursor-pointer rounded-lg mb-2"
                elevation="1"
                @click="selectCierreStatus(status)"
              >
                <template #prepend>
                  <VAvatar
                    color="error"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon icon="ri-bookmark-line" />
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ status.id }} - {{ status.name }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ status.description }}
                </VListItemSubtitle>

                <template #append>
                  <VBtn
                    icon="ri-check-line"
                    variant="text"
                    color="error"
                    size="small"
                  />
                </template>
              </VListItem>
            </VList>
          </div>

          <!-- Sin resultados -->
          <div
            v-else
            class="text-center pa-8"
          >
            <VIcon
              icon="ri-inbox-line"
              size="48"
              color="grey-400"
            />
            <div class="mt-4 text-body-2 text-medium-emphasis">
              No se encontraron status disponibles
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>

    <!-- Modal para ver status asignados a cierre -->
    <VDialog
      v-model="isCierreViewModalVisible"
      max-width="600"
      persistent
    >
      <VCard>
        <VCardTitle class="d-flex align-center pa-6 pb-4">
          <VIcon
            icon="ri-eye-line"
            class="me-3"
            color="secondary"
          />
          <span>Status Asignados en Cierre</span>
          <VSpacer />
          <VBtn
            icon="ri-close-line"
            variant="text"
            size="small"
            @click="closeCierreViewModal"
          />
        </VCardTitle>
        
        <VDivider />
        
        <VCardText class="pa-6">
          <!-- Buscador -->
          <VTextField
            v-model="cierreViewSearchQuery"
            placeholder="Buscar status asignados..."
            prepend-inner-icon="ri-search-line"
            variant="outlined"
            density="compact"
            clearable
            class="mb-4"
          />

          <!-- Loading -->
          <div
            v-if="loadingCierreAssignedStatus"
            class="text-center pa-8"
          >
            <VProgressCircular
              indeterminate
              color="secondary"
              size="48"
            />
            <div class="mt-4 text-body-2">
              Cargando status asignados...
            </div>
          </div>

          <!-- Lista de status asignados -->
          <div v-else-if="filteredCierreAssignedStatusList.length > 0">
            <VList class="pa-0">
              <VListItem
                v-for="status in filteredCierreAssignedStatusList"
                :key="status.id"
                class="cursor-pointer rounded-lg mb-2"
                elevation="1"
              >
                <template #prepend>
                  <VAvatar
                    color="secondary"
                    variant="tonal"
                    size="40"
                  >
                    <VIcon icon="ri-bookmark-line" />
                  </VAvatar>
                </template>
                
                <VListItemTitle class="font-weight-medium">
                  {{ status.id }} - {{ status.name }}
                </VListItemTitle>
                <VListItemSubtitle class="text-medium-emphasis">
                  {{ status.description }}
                </VListItemSubtitle>

                <template #append>
                  <VBtn
                    icon="ri-delete-bin-line"
                    variant="text"
                    color="error"
                    size="small"
                    title="Remover asignación"
                    @click="removeCierreAssignedStatus(status)"
                  />
                </template>
              </VListItem>
            </VList>
          </div>

          <!-- Sin resultados -->
          <div
            v-else
            class="text-center pa-8"
          >
            <VIcon
              icon="ri-inbox-line"
              size="48"
              color="grey-400"
            />
            <div class="mt-4 text-body-2 text-medium-emphasis">
              No hay status asignados para cierre
            </div>
          </div>
        </VCardText>
      </VCard>
    </VDialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

// Variables reactivas para inicio de conversación
const isInicioAddModalVisible = ref(false)
const isInicioViewModalVisible = ref(false)
const loadingInicioStatus = ref(false)
const loadingInicioAssignedStatus = ref(false)
const inicioStatusList = ref([])
const inicioAssignedStatusList = ref([])
const inicioSearchQuery = ref('')
const inicioViewSearchQuery = ref('')

// Variables reactivas para agente
const isAgenteAddModalVisible = ref(false)
const isAgenteViewModalVisible = ref(false)
const loadingAgenteStatus = ref(false)
const loadingAgenteAssignedStatus = ref(false)
const agenteStatusList = ref([])
const agenteAssignedStatusList = ref([])
const agenteSearchQuery = ref('')
const agenteViewSearchQuery = ref('')

// Variables reactivas para cierre
const isCierreAddModalVisible = ref(false)
const isCierreViewModalVisible = ref(false)
const loadingCierreStatus = ref(false)
const loadingCierreAssignedStatus = ref(false)
const cierreStatusList = ref([])
const cierreAssignedStatusList = ref([])
const cierreSearchQuery = ref('')
const cierreViewSearchQuery = ref('')

// Computed para filtrar la lista de status de inicio
const filteredInicioStatusList = computed(() => {
  if (!inicioSearchQuery.value) return inicioStatusList.value
  
  return inicioStatusList.value.filter(status =>
    status.name.toLowerCase().includes(inicioSearchQuery.value.toLowerCase()) ||
    status.description.toLowerCase().includes(inicioSearchQuery.value.toLowerCase()),
  )
})

// Computed para filtrar la lista de status asignados de inicio
const filteredInicioAssignedStatusList = computed(() => {
  if (!inicioViewSearchQuery.value) return inicioAssignedStatusList.value
  
  return inicioAssignedStatusList.value.filter(status =>
    status.name.toLowerCase().includes(inicioViewSearchQuery.value.toLowerCase()) ||
    status.description.toLowerCase().includes(inicioViewSearchQuery.value.toLowerCase()),
  )
})

// Computed para filtrar la lista de status de agente
const filteredAgenteStatusList = computed(() => {
  if (!agenteSearchQuery.value) return agenteStatusList.value
  
  return agenteStatusList.value.filter(status =>
    status.name.toLowerCase().includes(agenteSearchQuery.value.toLowerCase()) ||
    status.description.toLowerCase().includes(agenteSearchQuery.value.toLowerCase()),
  )
})

// Computed para filtrar la lista de status asignados de agente
const filteredAgenteAssignedStatusList = computed(() => {
  if (!agenteViewSearchQuery.value) return agenteAssignedStatusList.value
  
  return agenteAssignedStatusList.value.filter(status =>
    status.name.toLowerCase().includes(agenteViewSearchQuery.value.toLowerCase()) ||
    status.description.toLowerCase().includes(agenteViewSearchQuery.value.toLowerCase()),
  )
})

// Computed para filtrar la lista de status de cierre
const filteredCierreStatusList = computed(() => {
  if (!cierreSearchQuery.value) return cierreStatusList.value
  
  return cierreStatusList.value.filter(status =>
    status.name.toLowerCase().includes(cierreSearchQuery.value.toLowerCase()) ||
    status.description.toLowerCase().includes(cierreSearchQuery.value.toLowerCase()),
  )
})

// Computed para filtrar la lista de status asignados de cierre
const filteredCierreAssignedStatusList = computed(() => {
  if (!cierreViewSearchQuery.value) return cierreAssignedStatusList.value
  
  return cierreAssignedStatusList.value.filter(status =>
    status.name.toLowerCase().includes(cierreViewSearchQuery.value.toLowerCase()) ||
    status.description.toLowerCase().includes(cierreViewSearchQuery.value.toLowerCase()),
  )
})

// =================== FUNCIONES PARA INICIO DE CONVERSACIÓN ===================

function openInicioAddModal() {
  isInicioAddModalVisible.value = true
  inicioSearchQuery.value = ''
  fetchInicioStatusList()
}

function closeInicioAddModal() {
  isInicioAddModalVisible.value = false
  inicioSearchQuery.value = ''
  inicioStatusList.value = []
}

function openInicioViewModal() {
  isInicioViewModalVisible.value = true
  inicioViewSearchQuery.value = ''
  fetchInicioAssignedStatusList()
}

function closeInicioViewModal() {
  isInicioViewModalVisible.value = false
  inicioViewSearchQuery.value = ''
  inicioAssignedStatusList.value = []
}

// Petición GET para obtener los status disponibles para inicio
async function fetchInicioStatusList() {
  loadingInicioStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/statusWithoutAction', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener status:', response)
        inicioStatusList.value = []
      },
    })
    
    console.log('Status obtenidos:', response)
    inicioStatusList.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status:', error)
    inicioStatusList.value = []
  } finally {
    loadingInicioStatus.value = false
  }
}

// Petición GET para obtener los status asignados a inicio (action_id = 1)
async function fetchInicioAssignedStatusList() {
  loadingInicioAssignedStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/statusWithAction', {
      method: 'GET',
      query: { action_id: 1 },
      onResponseError({ response }) {
        console.error('Error al obtener status asignados:', response)
        inicioAssignedStatusList.value = []
      },
    })
    
    console.log('Status asignados obtenidos:', response)
    inicioAssignedStatusList.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status asignados:', error)
    inicioAssignedStatusList.value = []
  } finally {
    loadingInicioAssignedStatus.value = false
  }
}

// Seleccionar un status para inicio de conversación
async function selectInicioStatus(status) {
  try {
    const response = await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/assignAction`, {
      method: 'POST',
      body: {
        status_id: status.id,
        action_id: 1,
      },
    })
    
    console.log('Status asignado correctamente:', response)
    closeInicioAddModal()
  } catch (error) {
    console.error('Error al asignar status:', error)
  }
}

// Remover status asignado de inicio
async function removeInicioAssignedStatus(status) {
  try {
    const response = await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/UnlinkAction`, {
      method: 'POST',
      body: {
        status_id: status.id,
      },
    })
    
    console.log('Status desvinculado correctamente:', response)

    // Recargar la lista de status asignados
    fetchInicioAssignedStatusList()
  } catch (error) {
    console.error('Error al desvincular status:', error)
  }
}

// =================== FUNCIONES PARA AGENTE ===================

function openAgenteAddModal() {
  isAgenteAddModalVisible.value = true
  agenteSearchQuery.value = ''
  fetchAgenteStatusList()
}

function closeAgenteAddModal() {
  isAgenteAddModalVisible.value = false
  agenteSearchQuery.value = ''
  agenteStatusList.value = []
}

function openAgenteViewModal() {
  isAgenteViewModalVisible.value = true
  agenteViewSearchQuery.value = ''
  fetchAgenteAssignedStatusList()
}

function closeAgenteViewModal() {
  isAgenteViewModalVisible.value = false
  agenteViewSearchQuery.value = ''
  agenteAssignedStatusList.value = []
}

// Petición GET para obtener los status disponibles para agente
async function fetchAgenteStatusList() {
  loadingAgenteStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/statusWithoutAction', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener status:', response)
        agenteStatusList.value = []
      },
    })
    
    console.log('Status obtenidos:', response)
    agenteStatusList.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status:', error)
    agenteStatusList.value = []
  } finally {
    loadingAgenteStatus.value = false
  }
}

// Petición GET para obtener los status asignados a agente (action_id = 2)
async function fetchAgenteAssignedStatusList() {
  loadingAgenteAssignedStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/statusWithAction', {
      method: 'GET',
      query: { action_id: 2 },
      onResponseError({ response }) {
        console.error('Error al obtener status asignados:', response)
        agenteAssignedStatusList.value = []
      },
    })
    
    console.log('Status asignados obtenidos:', response)
    agenteAssignedStatusList.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status asignados:', error)
    agenteAssignedStatusList.value = []
  } finally {
    loadingAgenteAssignedStatus.value = false
  }
}

// Seleccionar un status para agente
async function selectAgenteStatus(status) {
  try {
    const response = await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/assignAction`, {
      method: 'POST',
      body: {
        status_id: status.id,
        action_id: 2,
      },
    })
    
    console.log('Status asignado correctamente:', response)
    closeAgenteAddModal()
  } catch (error) {
    console.error('Error al asignar status:', error)
  }
}

// Remover status asignado de agente
async function removeAgenteAssignedStatus(status) {
  try {
    const response = await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/UnlinkAction`, {
      method: 'POST',
      body: {
        status_id: status.id,
      },
    })
    
    console.log('Status desvinculado correctamente:', response)

    // Recargar la lista de status asignados
    fetchAgenteAssignedStatusList()
  } catch (error) {
    console.error('Error al desvincular status:', error)
  }
}

// =================== FUNCIONES PARA CIERRE ===================

function openCierreAddModal() {
  isCierreAddModalVisible.value = true
  cierreSearchQuery.value = ''
  fetchCierreStatusList()
}

function closeCierreAddModal() {
  isCierreAddModalVisible.value = false
  cierreSearchQuery.value = ''
  cierreStatusList.value = []
}

function openCierreViewModal() {
  isCierreViewModalVisible.value = true
  cierreViewSearchQuery.value = ''
  fetchCierreAssignedStatusList()
}

function closeCierreViewModal() {
  isCierreViewModalVisible.value = false
  cierreViewSearchQuery.value = ''
  cierreAssignedStatusList.value = []
}

// Petición GET para obtener los status disponibles para cierre
async function fetchCierreStatusList() {
  loadingCierreStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/statusWithoutAction', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener status:', response)
        cierreStatusList.value = []
      },
    })
    
    console.log('Status obtenidos:', response)
    cierreStatusList.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status:', error)
    cierreStatusList.value = []
  } finally {
    loadingCierreStatus.value = false
  }
}

// Petición GET para obtener los status asignados a cierre (action_id = 3)
async function fetchCierreAssignedStatusList() {
  loadingCierreAssignedStatus.value = true
  try {
    const response = await $api('/8745e74e-dfa8-44c1-a5c3-edd8aca48324/statusWithAction', {
      method: 'GET',
      query: { action_id: 3 },
      onResponseError({ response }) {
        console.error('Error al obtener status asignados:', response)
        cierreAssignedStatusList.value = []
      },
    })
    
    console.log('Status asignados obtenidos:', response)
    cierreAssignedStatusList.value = Array.isArray(response) ? response : response.data || []
  } catch (error) {
    console.error('Error al obtener status asignados:', error)
    cierreAssignedStatusList.value = []
  } finally {
    loadingCierreAssignedStatus.value = false
  }
}

// Seleccionar un status para cierre
async function selectCierreStatus(status) {
  try {
    const response = await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/assignAction`, {
      method: 'POST',
      body: {
        status_id: status.id,
        action_id: 3,
      },
    })
    
    console.log('Status asignado correctamente:', response)
    closeCierreAddModal()
  } catch (error) {
    console.error('Error al asignar status:', error)
  }
}

// Remover status asignado de cierre
async function removeCierreAssignedStatus(status) {
  try {
    const response = await $api(`/8745e74e-dfa8-44c1-a5c3-edd8aca48324/UnlinkAction`, {
      method: 'POST',
      body: {
        status_id: status.id,
      },
    })
    
    console.log('Status desvinculado correctamente:', response)

    // Recargar la lista de status asignados
    fetchCierreAssignedStatusList()
  } catch (error) {
    console.error('Error al desvincular status:', error)
  }
}
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}

.cursor-pointer:hover {
  background-color: #8895af17;
}
</style>
