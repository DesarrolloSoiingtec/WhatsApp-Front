<template>
  <div>
    <VCard class="mb-4">
      <template #title>
        <span>Estados del Sistema</span>
      </template>
      
      <VTabs
        v-model="activeTab"
        color="primary"
      >
        <VTab value="todos">
          Todos los estados
        </VTab>
        <VTab value="en-uso">
          Estados en uso
        </VTab>
      </VTabs>
      
      <div v-show="activeTab === 'todos'">
        <AllStatusComponent />
      </div>
      
      <div v-show="activeTab === 'en-uso'">
        <InUseStatusComponent />
      </div>
    </VCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AllStatusComponent from './allStatusComponent.vue'
import InUseStatusComponent from './inUseStatusComponent.vue'

const activeTab = ref('todos')
</script>

<style scoped>
</style>
