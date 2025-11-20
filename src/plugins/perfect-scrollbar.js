import PerfectScrollbar from 'vue3-perfect-scrollbar'
import 'vue3-perfect-scrollbar/dist/vue3-perfect-scrollbar.css'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

// Monkey patch para hacer los event listeners pasivos
const originalAddEventListener = EventTarget.prototype.addEventListener

EventTarget.prototype.addEventListener = function(type, listener, options) {
  if (type === 'touchstart' || type === 'wheel') {
    let newOptions = options
    if (typeof options === 'boolean') {
      newOptions = {
        capture: options,
        passive: true,
      }
    } else if (typeof options === 'object') {
      newOptions = {
        ...options,
        passive: true,
      }
    } else {
      newOptions = {
        passive: true,
      }
    }
    
    return originalAddEventListener.call(this, type, listener, newOptions)
  }
  
  return originalAddEventListener.call(this, type, listener, options)
}

export default function configurePerfectScrollbar(app) {
  app.use(PerfectScrollbar, {
    options: {
      handlers: ['click-rail', 'drag-thumb', 'keyboard', 'wheel', 'touch'],
      wheelSpeed: 1,
      wheelPropagation: false,
      suppressScrollX: false,
      suppressScrollY: false,
      swipeEasing: true,
      minScrollbarLength: null,
      maxScrollbarLength: null,
      scrollingThreshold: 1000,
      useBothWheelAxes: false,
    },
  })
}