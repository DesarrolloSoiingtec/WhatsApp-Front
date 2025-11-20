<template>
  <div class="h-100 d-flex align-center justify-space-between text-medium-emphasis">
    <!-- 👉 Footer: left content -->
    <div class="d-flex align-center text-base">
      {{ new Date().getFullYear() }},
      Powered by <a
        href="https://laraveltesting.site/"
        target="_blank"
        rel="noopener noreferrer"
        class="text-primary ms-1"
      >Soiingtec</a>
      <span class="ms-2">| <span class="text-caption">version 1.0.1</span></span>
    </div>
    <!-- 👉 Footer: right content -->
    <span class="d-md-flex gap-x-4 d-none">
      <button
        class="report-error-btn"
        @click="reportError"
      >
        Reportar un Error
      </button>
    </span>
  </div>
</template>

<script setup lang="ts">
const reportError = () => {
  window.open('https://laraveltesting.site/', '_blank')
}
</script>

<style scoped>
.report-error-btn {
  background: linear-gradient(45deg, #58d68d, #38895a);
  background-size: 200% 200%;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: gradientShift 3s ease infinite;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.report-error-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
