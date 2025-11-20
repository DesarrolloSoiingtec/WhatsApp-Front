/**
 * Configuración del loader inicial
 * Gestiona los colores del loader basándose en localStorage
 */

// Obtener colores del localStorage o usar valores por defecto
const loaderColor = localStorage.getItem('materialize-initial-loader-bg') || '#58d68d'
const primaryColor = localStorage.getItem('materialize-initial-loader-color') || '#435b64'

// Aplicar colores personalizados al documento
if (loaderColor) {
  document.documentElement.style.setProperty('--initial-loader-bg', loaderColor)
}

if (primaryColor) {
  document.documentElement.style.setProperty('--initial-loader-color', primaryColor)
}