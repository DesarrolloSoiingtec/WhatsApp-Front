/**
 * Notification Service
 * Centralizes all notifications in the application
 */
import { inject } from 'vue'

export const useNotificationService = () => {
  // Try to get the snackbar from the app instance
  // This assumes your app has a global snackbar setup
  const showSnackbar = inject('showSnackbar', null)

  /**
   * Show success notification
   * @param {string} message - Message to display
   * @param {object} options - Additional options
   */
  const showSuccess = (message, options = {}) => {
    if (showSnackbar) {
      showSnackbar({
        text: message,
        color: 'success',
        timeout: 3000,
        ...options,
      })
    } else {
      // Fallback to console if snackbar is not available
      console.log('✅ Success:', message)
    }
  }

  /**
   * Show error notification
   * @param {string} message - Error message to display
   * @param {Error|null} error - Original error object (will be logged to console)
   * @param {object} options - Additional options
   */
  const showError = (message, error = null, options = {}) => {
    // Always log to console for debugging purposes
    if (error) {
      console.error(message, error)
    } else {
      console.error(message)
    }

    if (showSnackbar) {
      showSnackbar({
        text: message,
        color: 'error',
        timeout: 5000,
        ...options,
      })
    }
  }

  /**
   * Show info notification
   * @param {string} message - Message to display
   * @param {object} options - Additional options
   */
  const showInfo = (message, options = {}) => {
    if (showSnackbar) {
      showSnackbar({
        text: message,
        color: 'info',
        timeout: 3000,
        ...options,
      })
    } else {
      console.info('ℹ️ Info:', message)
    }
  }

  /**
   * Show warning notification
   * @param {string} message - Warning message to display
   * @param {object} options - Additional options
   */
  const showWarning = (message, options = {}) => {
    if (showSnackbar) {
      showSnackbar({
        text: message,
        color: 'warning',
        timeout: 4000,
        ...options,
      })
    } else {
      console.warn('⚠️ Warning:', message)
    }
  }

  return {
    showSuccess,
    showError,
    showInfo,
    showWarning,
  }
}

export default useNotificationService