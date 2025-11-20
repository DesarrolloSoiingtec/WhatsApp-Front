<template>
  <div
    v-if="isInitialLoading && !hasLoadedInitialData"
    class="initial-loading-container"
  >
    <div class="loading-content">
      <div class="loading-spinner-container">
        <div class="whatsapp-spinner">
          <div class="spinner-dot dot-1" />
          <div class="spinner-dot dot-2" />
          <div class="spinner-dot dot-3" />
        </div>
      </div>
      
      <div class="loading-text">
        <h3 class="loading-title">
          Cargando chats
        </h3>
        <p class="loading-subtitle">
          Obteniendo tus conversaciones...
        </p>
      </div>
      
      <!-- Skeleton loaders para simular chats -->
      <div class="skeleton-chats">
        <div
          v-for="i in 6"
          :key="`skeleton-${i}`"
          class="skeleton-chat-item"
        >
          <div class="skeleton-avatar" />
          <div class="skeleton-info">
            <div class="skeleton-line skeleton-name" />
            <div class="skeleton-line skeleton-preview" />
          </div>
          <div class="skeleton-time" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChatLoader',
  props: {
    isInitialLoading: {
      type: Boolean,
      required: true,
    },
    hasLoadedInitialData: {
      type: Boolean,
      required: true,
    },
  },
}
</script>