<template>
  <VSnackbar
    v-model="isVisible"
    :color="snackbarProps.color"
    :timeout="snackbarProps.timeout"
    :location="snackbarProps.location || 'bottom'"
  >
    {{ snackbarProps.text }}
    <template #actions>
      <VBtn
        variant="text"
        icon="ri-close-line"
        @click="isVisible = false"
      />
    </template>
  </VSnackbar>
</template>

<script setup>
import { ref, reactive, provide } from 'vue'

const isVisible = ref(false)

const snackbarProps = reactive({
  text: '',
  color: 'success',
  timeout: 3000,
  location: 'bottom',
})

/**
 * Show a snackbar notification
 * @param {Object} options - Snackbar options
 * @param {string} options.text - Text to display
 * @param {string} options.color - Color of the snackbar (success, error, info, warning)
 * @param {number} options.timeout - Time in ms before auto-hiding
 * @param {string} options.location - Position of the snackbar
 */
const showSnackbar = options => {
  // Update snackbar properties
  Object.assign(snackbarProps, options)

  // Show the snackbar
  isVisible.value = true
}

// Provide the showSnackbar function to be used by components
provide('showSnackbar', showSnackbar)

// Expose the function for direct use
defineExpose({
  showSnackbar,
})
</script>