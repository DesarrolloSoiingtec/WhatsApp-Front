<template>
  <VueApexCharts
    type="area"
    height="400"
    :options="chartConfig"
    :series="series"
  />
</template>

<script setup>
import { ref } from 'vue'
import { useTheme } from 'vuetify'
import VueApexCharts from 'vue3-apexcharts'
import { hexToRgb } from '@layouts/utils'

const vuetifyTheme = useTheme()

// Obtener colores del tema
const currentTheme = vuetifyTheme.current.value
const primary = currentTheme.colors.primary
const warning = currentTheme.colors.warning
const info = currentTheme.colors.info

// Variables reactivas para los datos
const series = ref([
  {
    name: 'Habilitados',
    data: [],
  },
  {
    name: 'En progreso',
    data: [],
  },
  {
    name: 'Completados',
    data: [],
  },
])

// Configuración del gráfico
const chartConfig = ref({
  chart: {
    type: 'area',
    height: 400,
    parentHeightOffset: 0,
    toolbar: {
      show: false,
    },
    sparkline: {
      enabled: false,
    },
  },
  colors: [primary, warning, info],
  dataLabels: {
    enabled: false,
  },
  stroke: {
    width: 3,
    curve: 'smooth',
    lineCap: 'round',
  },
  grid: {
    show: true,
    borderColor: currentTheme.colors['grey-200'],
    strokeDashArray: 7,
    padding: {
      top: -10,
      left: 0,
      right: 0,
      bottom: 0,
    },
  },
  fill: {
    type: 'gradient',
    gradient: {
      shade: 'dark',
      type: 'vertical',
      shadeIntensity: 0.5,
      gradientToColors: undefined,
      inverseColors: true,
      opacityFrom: 0.45,
      opacityTo: 0.05,
      stops: [0, 100],
    },
  },
  markers: {
    size: 6,
    strokeWidth: 3,
    strokeOpacity: 1,
    strokeColors: ['transparent'],
    colors: ['transparent'],
    discrete: [],
    shape: 'circle',
    radius: 2,
    hover: {
      size: 8,
    },
  },
  xaxis: {
    categories: [],
    axisBorder: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
    labels: {
      show: true,
      style: {
        fontSize: '14px',
        colors: currentTheme.colors['grey-500'],
      },
      formatter: function(value) {
        try {
          if (typeof value === 'string' && value.includes('/')) {
            return value
          }
          if (typeof value === 'string' && value.includes('-')) {
            const [year, month, day] = value.split('-')
            
            return `${day}/${month}`
          }
          
          return value
        } catch (error) {
          console.warn('Error al formatear fecha:', error)
          
          return value
        }
      },
    },
  },
  yaxis: {
    min: 0,
    tickAmount: 4,
    labels: {
      style: {
        fontSize: '14px',
        colors: currentTheme.colors['grey-500'],
      },
      formatter: val => Math.round(val),
    },
  },
  tooltip: {
    shared: true,
    intersect: false,
    theme: vuetifyTheme.name.value === 'dark' ? 'dark' : 'light',
    style: {
      fontSize: '14px',
    },
    y: {
      formatter: val => `${val} usuarios`,
    },
  },
  legend: {
    show: true,
    position: 'top',
    horizontalAlign: 'left',
    labels: {
      colors: currentTheme.colors['grey-500'],
    },
    markers: {
      offsetX: -3,
    },
    itemMargin: {
      horizontal: 10,
    },
  },
})

// Método para actualizar los datos
const actualizarDatos = data => {
  console.log('Datos recibidos en el componente:', data)
  
  if (Array.isArray(data)) {
    // Procesar fechas para el eje X
    const fechas = data.map(item => {
      const [year, month, day] = item.fecha.split('-')
      const fecha = new Date(year, month - 1, day)
      
      return `${String(fecha.getDate()).padStart(2, '0')}/${String(fecha.getMonth() + 1).padStart(2, '0')}`
    })

    console.log('Fechas procesadas:', fechas)

    // Actualizar categorías
    chartConfig.value = {
      ...chartConfig.value,
      xaxis: {
        ...chartConfig.value.xaxis,
        categories: fechas,
      },
    }

    // Actualizar series
    series.value = [
      {
        name: 'Habilitados',
        data: data.map(item => Number(item.state_1)),
      },
      {
        name: 'En progreso',
        data: data.map(item => Number(item.state_2)),
      },
      {
        name: 'Completados',
        data: data.map(item => Number(item.state_3)),
      },
    ]

    console.log('Series actualizadas:', series.value)
  }
}

// Exponer el método para que el componente padre pueda usarlo
defineExpose({
  actualizarDatos,
})
</script>

<style lang="scss" scoped>
.apexcharts-canvas {
  .apexcharts-xaxis,
  .apexcharts-yaxis {
    line {
      stroke: v-bind('vuetifyTheme.current.value.colors["grey-200"]');
    }
  }
}
</style> 