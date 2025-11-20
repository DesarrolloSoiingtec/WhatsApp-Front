<template>
  <VCard>
    <VCardTitle class="text-h5">
      Service Settings
    </VCardTitle>

    <VCardText>
      <VContainer>
        <VRow>
          <VCol cols="12">
            <VTextField
              v-model="formData.name"
              label="Service Name"
              required
            />
          </VCol>
          <VCol cols="12">
            <VTextarea
              v-model="formData.description"
              label="Description"
              rows="3"
            />
          </VCol>
        </VRow>
      </VContainer>
    </VCardText>

    <VCardActions>
      <VSpacer />
      <VBtn
        color="blue-darken-1"
        variant="text"
        @click="closeDialog"
      >
        Cancel
      </VBtn>
      <VBtn
        color="blue-darken-1"
        variant="text"
        @click="saveChanges"
      >
        Save
      </VBtn>
    </VCardActions>
  </VCard>
</template>

<script setup>
import { ref, reactive, defineEmits } from 'vue'

const emit = defineEmits(['close'])

const formData = reactive({
  name: '',
  description: '',
})

const closeDialog = () => {
  emit('close')
}

const saveChanges = () => {
  // Handle save logic here
  emit('close')
}
</script>

<style scoped>
.v-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.v-card-title {
  background-color: #f5f5f5;
  padding: 16px;
}

.v-card-actions {
  padding: 16px;
}
</style>
