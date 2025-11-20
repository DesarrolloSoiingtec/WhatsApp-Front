/**
 * Configuración alternativa del loader inicial para index2.html
 * Gestiona los colores del loader basándose en localStorage
 */

// Obtener colores del localStorage o usar valores por defecto específicos
const loaderColor = localStorage.getItem('materialize-initial-loader-bg') || 'rgba(255, 255, 255, 0.7)'
const primaryColor = localStorage.getItem('materialize-initial-loader-color') || '#1b337e'

// Aplicar colores personalizados al documento
if (loaderColor) {
  document.documentElement.style.setProperty('--initial-loader-bg', loaderColor)
}

if (primaryColor) {
  document.documentElement.style.setProperty('--initial-loader-color', primaryColor)
}