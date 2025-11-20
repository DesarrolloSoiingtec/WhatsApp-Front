<template>
  <VCard
    class="versions-container"
    elevation="0"
  >
    <div class="versions-layout">
      <!-- Sidebar -->
      <div class="versions-sidebar">
        <div class="sidebar-header">
          <div class="header-content">
            <h2 class="sidebar-title">
              Ayuda & Recursos
            </h2>
            <ThemeSwitcher :themes="themes" />
          </div>
        </div>

        <div class="sidebar-menu">
          <!-- Documentación -->
          <div class="menu-section">
            <div
              class="menu-item"
              :class="{ active: activeMenu === 'documentacion' }"
              @click="toggleMenu('documentacion')"
            >
              <div class="menu-item-content">
                <VIcon
                  icon="ri-book-line"
                  size="20"
                />
                <span class="menu-label">Documentación</span>
              </div>
              <VIcon
                :icon="activeMenu === 'documentacion' ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                size="20"
              />
            </div>
            <transition name="submenu">
              <div
                v-if="activeMenu === 'documentacion'"
                class="submenu"
              >
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'guia-inicio' }"
                  @click="selectSubmenu('guia-inicio')"
                >
                  <VIcon
                    icon="ri-play-circle-line"
                    size="16"
                  />
                  <span>Guía de Inicio</span>
                </div>
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'api' }"
                  @click="selectSubmenu('api')"
                >
                  <VIcon
                    icon="ri-code-line"
                    size="16"
                  />
                  <span>API Reference</span>
                </div>
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'tutoriales' }"
                  @click="selectSubmenu('tutoriales')"
                >
                  <VIcon
                    icon="ri-video-line"
                    size="16"
                  />
                  <span>Tutoriales</span>
                </div>
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'faq' }"
                  @click="selectSubmenu('faq')"
                >
                  <VIcon
                    icon="ri-question-line"
                    size="16"
                  />
                  <span>Preguntas Frecuentes</span>
                </div>
              </div>
            </transition>
          </div>

          <!-- Integraciones -->
          <div class="menu-section">
            <div
              class="menu-item"
              :class="{ active: activeMenu === 'integraciones' }"
              @click="toggleMenu('integraciones')"
            >
              <div class="menu-item-content">
                <VIcon
                  icon="ri-plug-line"
                  size="20"
                />
                <span class="menu-label">Integraciones</span>
              </div>
              <VIcon
                :icon="activeMenu === 'integraciones' ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                size="20"
              />
            </div>
            <transition name="submenu">
              <div
                v-if="activeMenu === 'integraciones'"
                class="submenu"
              >
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'whatsapp' }"
                  @click="selectSubmenu('whatsapp')"
                >
                  <VIcon
                    icon="ri-whatsapp-line"
                    size="16"
                  />
                  <span>WhatsApp Business</span>
                </div>
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'webhooks' }"
                  @click="selectSubmenu('webhooks')"
                >
                  <VIcon
                    icon="ri-webhook-line"
                    size="16"
                  />
                  <span>Webhooks</span>
                </div>
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'crm' }"
                  @click="selectSubmenu('crm')"
                >
                  <VIcon
                    icon="ri-customer-service-line"
                    size="16"
                  />
                  <span>CRM</span>
                </div>
                <div
                  class="submenu-item"
                  :class="{ active: activeSubmenu === 'terceros' }"
                  @click="selectSubmenu('terceros')"
                >
                  <VIcon
                    icon="ri-apps-line"
                    size="16"
                  />
                  <span>Apps de Terceros</span>
                </div>
              </div>
            </transition>
          </div>

          <!-- Versiones -->
          <div class="menu-section">
            <div
              class="menu-item"
              :class="{ active: activeMenu === 'versiones' }"
              @click="toggleMenu('versiones')"
            >
              <div class="menu-item-content">
                <VIcon
                  icon="ri-git-branch-line"
                  size="20"
                />
                <span class="menu-label">Versiones</span>
              </div>
              <VIcon
                :icon="activeMenu === 'versiones' ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'"
                size="20"
              />
            </div>
            <transition name="submenu">
              <div
                v-if="activeMenu === 'versiones'"
                class="submenu"
              >
                <div
                  v-if="loading"
                  class="submenu-loading"
                >
                  <VProgressCircular
                    indeterminate
                    size="20"
                    width="2"
                    color="primary"
                  />
                  <span>Cargando versiones...</span>
                </div>
                <template v-else>
                  <div
                    v-for="version in versions"
                    :key="version.id"
                    class="submenu-item"
                    :class="{ active: selectedVersion?.id === version.id }"
                    @click="selectVersion(version)"
                  >
                    <VIcon
                      icon="ri-bookmark-line"
                      size="16"
                    />
                    <span>{{ version.version }}</span>
                  </div>
                  <div
                    v-if="versions.length === 0"
                    class="submenu-empty"
                  >
                    <span>No hay versiones disponibles</span>
                  </div>
                </template>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- Contenido Principal -->
      <div class="versions-content">
        <div class="content-header">
          <h1 class="content-title">
            {{ contentTitle }}
          </h1>
          <p class="content-subtitle">
            {{ contentSubtitle }}
          </p>
        </div>

        <div class="content-body">
          <div v-if="selectedVersion">
            <!-- Contenido de la versión seleccionada -->
            <div class="version-details">
              <div class="version-info-card">
                <div class="version-meta">
                  <VChip
                    color="primary"
                    variant="tonal"
                    size="small"
                  >
                    <VIcon
                      icon="ri-price-tag-3-line"
                      start
                      size="16"
                    />
                    {{ selectedVersion.version }}
                  </VChip>
                  <span class="version-date">
                    <VIcon
                      icon="ri-calendar-line"
                      size="16"
                    />
                    {{ formatDate(selectedVersion.created_at) }}
                  </span>
                </div>

                <!-- Imagen principal de la versión si existe -->
                <div
                  v-if="selectedVersion.path"
                  class="version-main-image"
                >
                  <VImg
                    :src="`https://webhookapi.ngrok.app/storage/${selectedVersion.path}`"
                    :alt="`Imagen de versión ${selectedVersion.version}`"
                    cover
                    class="rounded-lg"
                  />
                </div>

                <!-- Headlines -->
                <div
                  v-if="selectedVersion.headlines && selectedVersion.headlines.length > 0"
                  class="headlines-section"
                >
                  <h3 class="headlines-title">
                    <VIcon
                      icon="ri-file-list-3-line"
                      size="20"
                    />
                    Novedades y Cambios
                  </h3>

                  <!-- Version text description -->
                  <div
                    v-if="selectedVersion.version_text"
                    class="version-description markdown-content"
                    v-html="renderMarkdown(selectedVersion.version_text)"
                  />

                  <div class="headlines-list">
                    <div
                      v-for="headline in sortedHeadlines"
                      :key="headline.id"
                      class="headline-item"
                    >
                      <!-- Si el headline tiene contenido de texto -->
                      <div
                        v-if="headline.content"
                        class="headline-text"
                      >
                        <VIcon
                          icon="ri-checkbox-circle-line"
                          size="18"
                          color="primary"
                        />
                        <div
                          class="markdown-content"
                          v-html="renderMarkdown(headline.content)"
                        />
                      </div>

                      <!-- Si el headline tiene imagen -->
                      <div
                        v-if="headline.path"
                        class="headline-image"
                      >
                        <VImg
                          :src="`https://webhookapi.ngrok.app/storage/${headline.path}`"
                          :alt="`Imagen de novedad ${headline.id}`"
                          cover
                          class="rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Si no hay headlines -->
                <div
                  v-else
                  class="no-headlines"
                >
                  <VIcon
                    icon="ri-information-line"
                    size="48"
                    color="grey"
                  />
                  <p>No hay información adicional para esta versión</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Contenido por defecto -->
          <div
            v-else
            class="default-content"
          >
            <div class="welcome-message">
              <VIcon
                icon="ri-information-line"
                size="64"
                color="primary"
              />
              <h3>Selecciona una opción del menú</h3>
              <p>Elige una versión o sección para ver su contenido</p>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="content-footer">
          <div class="footer-content">
            <span class="footer-text">© 2024 WhatsApp Business</span>
            <span class="footer-separator">•</span>
            <span class="footer-text">Soporte: soporte@empresa.com</span>
            <span class="footer-separator">•</span>
            <span class="footer-text">Tel: +1 (555) 123-4567</span>
            <span class="footer-separator">•</span>
            <a href="#" class="footer-link">Términos de Servicio</a>
            <span class="footer-separator">•</span>
            <a href="#" class="footer-link">Política de Privacidad</a>
          </div>
        </div>
      </div>
    </div>
  </VCard>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { marked } from 'marked'

const activeMenu = ref(null)
const activeSubmenu = ref(null)
const versions = ref([])
const loading = ref(false)
const selectedVersion = ref(null)

const themes = [
  {
    name: 'system',
    icon: 'ri-macbook-line',
  },
  {
    name: 'light',
    icon: 'ri-sun-line',
  },
  {
    name: 'dark',
    icon: 'ri-moon-clear-line',
  },
]

const toggleMenu = (menu) => {
  if (activeMenu.value === menu) {
    activeMenu.value = null
  } else {
    activeMenu.value = menu
  }
}

const selectSubmenu = (submenu) => {
  activeSubmenu.value = submenu
  selectedVersion.value = null
}

const selectVersion = (version) => {
  selectedVersion.value = version
  activeSubmenu.value = null
}

// Función para obtener las versiones
const fetchVersions = async () => {
  loading.value = true
  try {
    const response = await $api('a1b2c3d4-e5f6-4a7b-8c9d-0123456789ab/get/info/version', {
      method: 'GET',
      onResponseError({ response }) {
        console.error('Error al obtener versiones:', response)
      },
    })

    if (response) {
      versions.value = response
      console.log('Versiones obtenidas:', versions.value)
    }
  } catch (error) {
    console.error('Error en la petición:', error)
  } finally {
    loading.value = false
  }
}

// Cargar versiones al montar el componente
onMounted(() => {
  fetchVersions()
})

const contentTitle = computed(() => {
  if (selectedVersion.value) {
    return `Versión ${selectedVersion.value.version}`
  }

  const titles = {
    'guia-inicio': 'Guía de Inicio',
    'api': 'API Reference',
    'tutoriales': 'Tutoriales',
    'faq': 'Preguntas Frecuentes',
    'whatsapp': 'Integración WhatsApp Business',
    'webhooks': 'Webhooks',
    'crm': 'Integración CRM',
    'terceros': 'Apps de Terceros',
  }

  return titles[activeSubmenu.value] || 'Bienvenido'
})

const contentSubtitle = computed(() => {
  if (selectedVersion.value) {
    return selectedVersion.value.version_title
  }

  const subtitles = {
    'guia-inicio': 'Aprende los conceptos básicos para comenzar',
    'api': 'Documentación completa de nuestra API',
    'tutoriales': 'Videos y guías paso a paso',
    'faq': 'Respuestas a las preguntas más comunes',
    'whatsapp': 'Conecta tu cuenta de WhatsApp Business',
    'webhooks': 'Configura webhooks para recibir eventos en tiempo real',
    'crm': 'Sincroniza con tu CRM favorito',
    'terceros': 'Descubre todas las integraciones disponibles',
  }

  return subtitles[activeSubmenu.value] || 'Selecciona una opción del menú lateral'
})

// Ordenar headlines en orden ascendente por ID
const sortedHeadlines = computed(() => {
  if (!selectedVersion.value?.headlines) return []
  return [...selectedVersion.value.headlines].sort((a, b) => a.id - b.id)
})

// Formatear fecha
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Renderizar markdown
const renderMarkdown = (text) => {
  if (!text) return ''
  return marked(text, { breaks: true })
}
</script>

<style scoped lang="scss">
.versions-container {
  block-size: 100vh;
  border-radius: 0;
  overflow: hidden;
}

.versions-layout {
  display: flex;
  block-size: 100%;
  min-block-size: 100%;
}

.versions-sidebar {
  inline-size: 300px;
  border-inline-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgb(var(--v-theme-surface));
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sidebar-header {
  padding: 20px;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sidebar-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0;
}

.sidebar-menu {
  flex: 1;
  padding: 8px 0;
}

.menu-section {
  margin-block-end: 4px;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  cursor: pointer;
  transition: all 0.2s;
  color: rgb(var(--v-theme-on-surface));

  &:hover {
    background-color: rgba(var(--v-theme-primary), 0.08);
  }

  &.active {
    background-color: rgba(var(--v-theme-primary), 0.12);
    color: rgb(var(--v-theme-primary));
  }
}

.menu-item-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-label {
  font-size: 0.9375rem;
  font-weight: 500;
}

.submenu {
  padding-block: 4px;
  padding-inline-start: 20px;
  background-color: rgba(var(--v-theme-on-surface), 0.02);
}

.submenu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.2s;
  color: rgba(var(--v-theme-on-surface), 0.7);
  font-size: 0.875rem;

  &:hover {
    background-color: rgba(var(--v-theme-primary), 0.08);
    color: rgb(var(--v-theme-on-surface));
  }

  &.active {
    background-color: rgba(var(--v-theme-primary), 0.12);
    color: rgb(var(--v-theme-primary));
    font-weight: 500;
  }
}

.submenu-loading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 20px;
  color: rgba(var(--v-theme-on-surface), 0.5);
  font-size: 0.875rem;
}

.submenu-empty {
  padding: 10px 20px;
  color: rgba(var(--v-theme-on-surface), 0.5);
  font-size: 0.875rem;
  text-align: center;
  font-style: italic;
}

.submenu-enter-active,
.submenu-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.submenu-enter-from,
.submenu-leave-to {
  max-block-size: 0;
  opacity: 0;
}

.submenu-enter-to,
.submenu-leave-from {
  max-block-size: 500px;
  opacity: 1;
}

.versions-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.content-header {
  padding: 32px;
  border-block-end: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgb(var(--v-theme-surface));
}

.content-title {
  font-size: 2rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin: 0 0 8px 0;
}

.content-subtitle {
  font-size: 1rem;
  color: rgba(var(--v-theme-on-surface), 0.6);
  margin: 0;
}

.content-body {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
}

.version-details {
  max-inline-size: 900px;
  margin: 0 auto;
}

.version-info-card {
  background-color: rgb(var(--v-theme-surface));
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.version-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-block-end: 24px;
}

.version-date {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(var(--v-theme-on-surface), 0.6);
  font-size: 0.875rem;
}

.version-main-image {
  margin-block-end: 24px;
  border-radius: 8px;
  overflow: hidden;
  max-block-size: 400px;
}

.headlines-section {
  margin-block-start: 24px;
}

.headlines-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.25rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin-block-end: 12px;
}

.version-description {
  color: rgba(var(--v-theme-on-surface), 0.7);
  font-size: 0.9375rem;
  line-height: 1.6;
  margin-block-end: 32px;
  padding: 0;
}

.markdown-content {
  flex: 1;
  min-inline-size: 0;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  max-inline-size: 1000px;

  :deep(p) {
    margin: 0 0 0.5rem 0;

    &:last-child {
      margin-block-end: 0;
    }
  }

  :deep(strong) {
    font-weight: 600;
    color: rgb(var(--v-theme-on-surface));
  }

  :deep(em) {
    font-style: italic;
  }

  :deep(code) {
    background-color: rgba(var(--v-theme-on-surface), 0.08);
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.875rem;
    font-family: 'Courier New', monospace;
  }

  :deep(pre) {
    background-color: rgba(var(--v-theme-on-surface), 0.08);
    padding: 12px;
    border-radius: 6px;
    overflow-x: auto;
    margin: 0.5rem 0;

    code {
      background-color: transparent;
      padding: 0;
    }
  }

  :deep(ul),
  :deep(ol) {
    margin: 0.5rem 0;
    padding-inline-start: 1.5rem;
  }

  :deep(li) {
    margin-block-end: 0.25rem;
  }

  :deep(a) {
    color: rgb(var(--v-theme-primary));
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    font-weight: 600;
    margin-block-start: 1rem;
    margin-block-end: 0.5rem;
    color: rgb(var(--v-theme-on-surface));
  }

  :deep(h1) {
    font-size: 1.75rem;
  }

  :deep(h2) {
    font-size: 1.5rem;
  }

  :deep(h3) {
    font-size: 1.25rem;
  }

  :deep(blockquote) {
    border-inline-start: 4px solid rgb(var(--v-theme-primary));
    padding-inline-start: 1rem;
    margin: 0.5rem 0;
    color: rgba(var(--v-theme-on-surface), 0.7);
  }
}

.headlines-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.headline-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.headline-text {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: rgba(var(--v-theme-on-surface), 0.02);
  border-radius: 8px;
  position: relative;
  overflow: visible;
  min-inline-size: 0;

  &::before {
    content: '';
    position: absolute;
    inset-inline-start: 0;
    inset-block-start: 0;
    inset-block-end: 0;
    inline-size: 6px;
    background-color: rgb(var(--v-theme-primary));
  }

  .v-icon {
    flex-shrink: 0;
  }

  span {
    flex: 1;
    color: rgb(var(--v-theme-on-surface));
    font-size: 0.9375rem;
    line-height: 1.6;
  }
}

.headline-image {
  border-radius: 8px;
  overflow: hidden;
  max-block-size: 500px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.no-headlines {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.5);

  p {
    margin-block-start: 16px;
    font-size: 0.9375rem;
  }
}

.default-content {
  display: flex;
  align-items: center;
  justify-content: center;
  block-size: 100%;
}

.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
  color: rgba(var(--v-theme-on-surface), 0.6);

  h3 {
    font-size: 1.5rem;
    font-weight: 600;
    color: rgb(var(--v-theme-on-surface));
    margin: 0;
  }

  p {
    font-size: 1rem;
    margin: 0;
  }
}

.content-footer {
  border-block-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  background-color: rgba(var(--v-theme-surface), 0.5);
  padding: 12px 32px;
  margin-block-start: auto;
}

.footer-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.footer-text {
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.5);
}

.footer-separator {
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.3);
}

.footer-link {
  font-size: 0.75rem;
  color: rgba(var(--v-theme-on-surface), 0.6);
  text-decoration: none;
  transition: color 0.2s;

  &:hover {
    color: rgb(var(--v-theme-primary));
    text-decoration: underline;
  }
}
</style>
