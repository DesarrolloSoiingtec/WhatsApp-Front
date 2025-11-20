<template>
  <div v-if="hasAllPermission">
    <VCard class="bg-transparent">
      <VCardTitle class="text-center text-h4 font-weight-bold pt-6 pb-2">
        Consola SQL
      </VCardTitle>
      <VCardSubtitle class="text-center text-subtitle-1 text-medium-emphasis mb-8">
        Ejecutar consultas SQL
      </VCardSubtitle>
  
      <VCardText>
        <!-- Formulario SQL -->
        <VCard
          class="mb-4"
          variant="outlined"
        >
          <VCardText>
            <div class="d-flex align-center mb-4">
              <VAutocomplete
                v-model="selectedTemplate"
                :items="sqlTemplates"
                label="Plantillas SQL comunes"
                item-title="name"
                item-value="id"
                return-object
                clearable
                class="mr-2"
                :custom-filter="filterTemplates"
                @update:model-value="onTemplateSelect"
              >
                <template #item="{ props, item }">
                  <VListItem v-bind="props">
                    <VListItemTitle>{{ item.raw.name }}</VListItemTitle>
                    <VListItemSubtitle>{{ item.raw.description }}</VListItemSubtitle>
                  </VListItem>
                </template>
              </VAutocomplete>
            </div>

            <VTextarea
              v-model="sqlQuery"
              label="Consulta SQL"
              placeholder="Ingrese su consulta SQL aquí (SELECT o UPDATE)"
              rows="3"
              class="mb-4 monospace-font"
              :rules="[v => !!v || 'La consulta es requerida']"
              @input="handleQueryInput"
              @change="validateSQLSyntax"
            />
              
            <!-- Sugerencias de autocompletado -->
            <VCard
              v-if="showSuggestions && suggestions.length > 0" 
              class="suggestions-card" 
              elevation="2"
              :style="suggestionPosition"
            >
              <VList
                density="compact"
                class="suggestion-list"
              >
                <VListItem
                  v-for="(suggestion, index) in suggestions"
                  :key="index"
                  :value="suggestion"
                  class="suggestion-item"
                  @click="applySuggestion(suggestion)"
                >
                  <VListItemTitle class="suggestion-keyword">
                    {{ suggestion.keyword }}
                  </VListItemTitle>
                  <VListItemSubtitle class="suggestion-description">
                    {{ suggestion.description }}
                  </VListItemSubtitle>
                </VListItem>
              </VList>
            </VCard>

            <!-- Indicador de validación -->
            <div
              v-if="validationResult"
              class="validation-status mb-2"
            >
              <VChip
                :color="validationResult.isValid ? 'success' : 'warning'"
                size="small"
                class="mr-2"
              >
                {{ validationResult.isValid ? 'Sintaxis válida' : 'Sintaxis inválida' }}
              </VChip>
              <div
                v-if="!validationResult.isValid"
                class="validation-errors mt-1"
              >
                <div
                  v-for="(error, index) in validationResult.errors" 
                  :key="index" 
                  class="error-message"
                >
                  • {{ error }}
                </div>
              </div>
            </div>

            <div class="d-flex align-center">
              <VBtn
                color="primary"
                :loading="sqlLoading"
                :disabled="!sqlQuery"
                @click="executeSqlQuery"
              >
                Ejecutar Consulta
              </VBtn>
              <VSpacer />
              <VChip
                v-if="lastQueryStatus"
                :color="lastQueryStatus === 'success' ? 'success' : 'error'"
                class="ml-4"
              >
                {{ lastQueryStatus === 'success' ? 'Consulta exitosa' : 'Error en la consulta' }}
              </VChip>
            </div>

            <!-- Resultados de la consulta -->
            <VExpandTransition>
              <div
                v-if="sqlResults"
                class="mt-4"
              >
                <VDivider class="mb-4" />
                <div class="text-subtitle-1 mb-2">
                  Resultados:
                </div>
                <VCard
                  variant="outlined"
                  class="sql-results"
                >
                  <div
                    v-if="lastQueryStatus === 'error'"
                    class="error-analysis pa-4"
                  >
                    <div class="error-title text-error mb-2">
                      {{ sqlResults.error }}
                    </div>
                    <template v-if="sqlResults.analysis">
                      <div class="error-suggestion mb-2">
                        {{ sqlResults.analysis.suggestion }}
                      </div>
                      <div
                        v-if="sqlResults.analysis.details"
                        class="error-details"
                      >
                        <div
                          v-for="(detail, index) in sqlResults.analysis.details" 
                          :key="index" 
                          class="error-detail-item"
                        >
                          • {{ detail }}
                        </div>
                      </div>
                    </template>
                  </div>
                  <div
                    v-else
                    class="pa-4"
                  >
                    <div
                      v-if="sqlResults.tipo === 'SELECT' && sqlResults.resultados"
                      class="table-container"
                    >
                      <VTable>
                        <thead>
                          <tr>
                            <th
                              v-for="(value, key) in sqlResults.resultados[0]" 
                              :key="key" 
                              class="text-left"
                            >
                              {{ key }}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(row, index) in sqlResults.resultados"
                            :key="index"
                          >
                            <td
                              v-for="(value, key) in row"
                              :key="key"
                            >
                              {{ value }}
                            </td>
                          </tr>
                        </tbody>
                      </VTable>
                      <div class="text-caption mt-2">
                        Total de registros: {{ sqlResults.resultados.length }}
                      </div>
                    </div>
                    <pre v-else>{{ JSON.stringify(sqlResults, null, 2) }}</pre>
                  </div>
                </VCard>
              </div>
            </VExpandTransition>
          </VCardText>
        </VCard>
      </VCardText>
    </VCard>

    <!-- Modal de validación de contraseña -->
    <VDialog
      v-model="showPasswordModal"
      persistent
      max-width="400"
    >
      <VCard>
        <VCardTitle class="text-h6">
          Validación Requerida
        </VCardTitle>
        <VCardText>
          <p class="mb-4">
            Esta operación requiere validación de administrador.
          </p>
          <VTextField
            v-model="adminPassword"
            label="Contraseña de administrador"
            type="password"
            :error-messages="passwordError"
            @keyup.enter="validateAdminPassword"
          />
        </VCardText>
        <VCardActions>
          <VSpacer />
          <VBtn
            color="error"
            variant="text"
            @click="cancelPasswordValidation"
          >
            Cancelar
          </VBtn>
          <VBtn 
            color="primary" 
            :loading="validatingPassword"
            @click="validateAdminPassword"
          >
            Validar
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>
  </div>
  <div v-else>
    <VCard>
      <VCardText class="text-center">
        <VIcon
          icon="ri-shield-cross-line"
          size="48"
          color="error"
          class="mb-4"
        />
        <h3 class="text-h5 mb-2">
          Acceso Restringido
        </h3>
        <p class="text-body-1 text-medium-emphasis">
          No tienes permisos para acceder a esta sección.
        </p>
      </VCardText>
    </VCard>
  </div>
</template>
  
<script setup>
import { ref, computed } from 'vue'
  
// Refs para el formulario SQL
const sqlQuery = ref('')
const sqlLoading = ref(false)
const sqlResults = ref(null)
const lastQueryStatus = ref(null)
const showSuggestions = ref(false)
const selectedTemplate = ref(null)
  
// Ref para el resultado de la validación
const validationResult = ref(null)
  
// Lista de palabras clave SQL para autocompletado con descripciones
const sqlKeywords = [
  // Comandos básicos PostgreSQL
  { keyword: 'SELECT', description: 'Selecciona registros de una tabla' },
  { keyword: 'FROM', description: 'Especifica la tabla de origen' },
  { keyword: 'WHERE', description: 'Filtra registros que cumplen una condición' },
  { keyword: 'UPDATE', description: 'Actualiza registros en una tabla' },
  { keyword: 'DELETE FROM', description: 'Elimina registros de una tabla' },
  { keyword: 'INSERT INTO', description: 'Inserta nuevos registros en una tabla' },
    
  // Funciones de agregación PostgreSQL
  { keyword: 'array_agg', description: 'Reúne valores en un array' },
  { keyword: 'string_agg', description: 'Concatena valores de texto' },
  { keyword: 'avg', description: 'Calcula el promedio' },
  { keyword: 'count', description: 'Cuenta registros' },
  { keyword: 'max', description: 'Encuentra el valor máximo' },
  { keyword: 'min', description: 'Encuentra el valor mínimo' },
  { keyword: 'sum', description: 'Suma valores' },
    
  // Funciones de fecha PostgreSQL
  { keyword: 'now()', description: 'Obtiene la fecha y hora actual' },
  { keyword: 'current_timestamp', description: 'Timestamp actual con zona horaria' },
  { keyword: 'current_date', description: 'Fecha actual' },
  { keyword: 'current_time', description: 'Hora actual' },
  { keyword: 'date_trunc', description: 'Trunca un timestamp a la precisión especificada' },
  { keyword: 'extract', description: 'Extrae parte de una fecha (año, mes, etc)' },
  { keyword: 'to_char', description: 'Convierte fecha/número a texto formateado' },
    
  // Funciones de texto PostgreSQL
  { keyword: 'lower', description: 'Convierte texto a minúsculas' },
  { keyword: 'upper', description: 'Convierte texto a mayúsculas' },
  { keyword: 'initcap', description: 'Convierte primera letra de cada palabra a mayúscula' },
  { keyword: 'concat', description: 'Concatena strings' },
  { keyword: 'substring', description: 'Extrae parte de un string' },
  { keyword: 'trim', description: 'Elimina espacios o caracteres específicos' },
  { keyword: 'regexp_replace', description: 'Reemplaza texto usando expresiones regulares' },
    
  // Funciones matemáticas PostgreSQL
  { keyword: 'round', description: 'Redondea un número' },
  { keyword: 'ceil', description: 'Redondea hacia arriba' },
  { keyword: 'floor', description: 'Redondea hacia abajo' },
  { keyword: 'random()', description: 'Genera un número aleatorio' },
  { keyword: 'abs', description: 'Valor absoluto' },
    
  // Joins y subconsultas
  { keyword: 'INNER JOIN', description: 'Une registros que coinciden en ambas tablas' },
  { keyword: 'LEFT JOIN', description: 'Mantiene todos los registros de la tabla izquierda' },
  { keyword: 'RIGHT JOIN', description: 'Mantiene todos los registros de la tabla derecha' },
  { keyword: 'FULL OUTER JOIN', description: 'Mantiene todos los registros de ambas tablas' },
  { keyword: 'CROSS JOIN', description: 'Producto cartesiano entre tablas' },
    
  // Cláusulas de agrupación y ordenamiento
  { keyword: 'GROUP BY', description: 'Agrupa registros por columnas específicas' },
  { keyword: 'HAVING', description: 'Filtra grupos que cumplen una condición' },
  { keyword: 'ORDER BY', description: 'Ordena resultados' },
  { keyword: 'LIMIT', description: 'Limita número de registros' },
  { keyword: 'OFFSET', description: 'Salta un número de registros' },
    
  // Operadores PostgreSQL
  { keyword: 'ILIKE', description: 'Comparación de texto case-insensitive' },
  { keyword: '~~*', description: 'Operador LIKE case-insensitive' },
  { keyword: '@>', description: 'Contiene' },
  { keyword: '<@', description: 'Está contenido en' },
  { keyword: '&&', description: 'Superposición (arrays/rangos)' },
  { keyword: 'IS DISTINCT FROM', description: 'Comparación que trata NULL como valor normal' },
    
  // Window Functions
  { keyword: 'OVER', description: 'Define una ventana para funciones de ventana' },
  { keyword: 'PARTITION BY', description: 'Divide los resultados en particiones' },
  { keyword: 'ROW_NUMBER()', description: 'Número de fila dentro de la partición' },
  { keyword: 'RANK()', description: 'Rango con huecos' },
  { keyword: 'DENSE_RANK()', description: 'Rango sin huecos' },
  { keyword: 'LAG', description: 'Accede a fila anterior en la partición' },
  { keyword: 'LEAD', description: 'Accede a fila siguiente en la partición' },
    
  // Tipos de datos PostgreSQL
  { keyword: 'jsonb', description: 'Datos JSON binarios' },
  { keyword: 'array', description: 'Array de cualquier tipo' },
  { keyword: 'timestamp', description: 'Fecha y hora' },
  { keyword: 'interval', description: 'Intervalo de tiempo' },
  { keyword: 'numeric', description: 'Número exacto con decimales' },
    
  // Common Table Expressions (CTE)
  { keyword: 'WITH', description: 'Inicia una Common Table Expression (CTE)' },
  { keyword: 'RECURSIVE', description: 'Define una CTE recursiva' },
    
  // Otros operadores útiles
  { keyword: 'BETWEEN', description: 'Valor entre dos límites' },
  { keyword: 'IN', description: 'Valor en una lista de valores' },
  { keyword: 'EXISTS', description: 'Verifica si una subconsulta devuelve resultados' },
  { keyword: 'ANY', description: 'Compara con cualquier valor de una subconsulta' },
  { keyword: 'ALL', description: 'Compara con todos los valores de una subconsulta' },
]
  
// Plantillas SQL comunes
const sqlTemplates = [
  {
    id: 1,
    name: 'SELECT - Todos los registros',
    description: 'Selecciona todos los registros de una tabla',
    query: 'SELECT * FROM tabla',
  },
  {
    id: 2,
    name: 'SELECT - Con filtro WHERE',
    description: 'Selecciona registros con una condición WHERE',
    query: 'SELECT columna1, columna2 FROM tabla WHERE condicion = valor',
  },
  {
    id: 3,
    name: 'UPDATE - Modificar registros',
    description: 'Actualiza registros que cumplan una condición',
    query: 'UPDATE tabla SET columna = valor WHERE condicion = valor',
  },
  {
    id: 4,
    name: 'SELECT - Con JOIN',
    description: 'Une dos tablas usando JOIN',
    query: 'SELECT t1.columna1, t2.columna2 FROM tabla1 t1 JOIN tabla2 t2 ON t1.id = t2.id',
  },
  {
    id: 5,
    name: 'SELECT - Con GROUP BY',
    description: 'Agrupa registros y cuenta ocurrencias',
    query: 'SELECT columna, COUNT(*) as total FROM tabla GROUP BY columna',
  },
]
  
// Sugerencias actuales basadas en la entrada
const suggestions = ref([])
  
// Ref para la posición de las sugerencias
const suggestionPosition = ref({})
  
// Variable para el timeout de validación
let validationTimeout
  
// Añadir la verificación de permisos
const user = JSON.parse(localStorage.getItem("user") || "{}")
const userPermissions = user.permissions || []
const hasAllPermission = userPermissions.includes("all")

// Validación de permisos para acceder a la página
definePage({
  meta: {
    permission: 'all',
  },
})
  
// Función para manejar la entrada de texto
const handleQueryInput = async event => {
  const cursorPosition = event.target.selectionStart
  const textBeforeCursor = sqlQuery.value.substring(0, cursorPosition)
  const words = textBeforeCursor.split(/\s+/)
  const currentWord = words[words.length - 1].toUpperCase()

  if (currentWord.length < 1) {
    showSuggestions.value = false
    
    return
  }

  // Filtrar sugerencias que contengan la palabra actual
  const matchingSuggestions = sqlKeywords.filter(item =>
    item.keyword.toUpperCase().includes(currentWord),
  )

  suggestions.value = matchingSuggestions
  showSuggestions.value = matchingSuggestions.length > 0

  // Calcular la posición de las sugerencias
  if (showSuggestions.value) {
    const textarea = event.target
    const rect = textarea.getBoundingClientRect()
    const lineHeight = parseInt(window.getComputedStyle(textarea).lineHeight)
      
    // Obtener la posición del cursor
    const text = textarea.value.substring(0, textarea.selectionStart)
    const lines = text.split('\n')
    const currentLineNumber = lines.length
      
    // Calcular la posición vertical
    const verticalOffset = (currentLineNumber * lineHeight) + rect.top
      
    suggestionPosition.value = {
      position: 'fixed',
      top: `${verticalOffset + 5}px`,
      left: `${rect.left + 10}px`,
    }
  }

  // Validar la sintaxis después de un breve retraso
  if (sqlQuery.value.length > 0) {
    clearTimeout(validationTimeout)
    validationTimeout = setTimeout(() => {
      validationResult.value = validateSQLSyntax(sqlQuery.value)
    }, 300)
  } else {
    validationResult.value = null
  }
}
  
// Función para aplicar una sugerencia
const applySuggestion = suggestion => {
  const cursorPosition = document.querySelector('textarea').selectionStart
  const textBeforeCursor = sqlQuery.value.substring(0, cursorPosition)
  const textAfterCursor = sqlQuery.value.substring(cursorPosition)
    
  // Encontrar la última palabra antes del cursor
  const words = textBeforeCursor.split(/\s+/)
  const lastWord = words[words.length - 1]
    
  // Reemplazar la última palabra con la sugerencia
  const newTextBeforeCursor = textBeforeCursor.substring(0, textBeforeCursor.length - lastWord.length)

  sqlQuery.value = newTextBeforeCursor + suggestion.keyword + ' ' + textAfterCursor
    
  // Actualizar la posición del cursor
  setTimeout(() => {
    const newCursorPosition = newTextBeforeCursor.length + suggestion.keyword.length + 1

    document.querySelector('textarea').setSelectionRange(newCursorPosition, newCursorPosition)
  }, 0)
    
  showSuggestions.value = false
}
  
// Función para filtrar plantillas y evitar duplicados
const filterTemplates = (item, query, itemProps) => {
  const text = itemProps.title.toLowerCase()
  const searchText = query.toLowerCase()
  
  return text.indexOf(searchText) > -1
}
  
// Función para seleccionar una plantilla
const onTemplateSelect = template => {
  if (template) {
    sqlQuery.value = template.query
  }
}
  
// Función para analizar y sugerir correcciones para errores SQL comunes
const analyzeSQLError = (query, errorMessage) => {
  const analysis = {
    error: errorMessage,
    suggestion: '',
    correctedQuery: '',
  }

  // Patrones comunes de error y sus correcciones
  const errorPatterns = [
    {
      pattern: /relation "([^"]+)" does not exist/i,
      analyze: match => ({
        error: `La tabla "${match[1]}" no existe`,
        suggestion: 'Verifica el nombre de la tabla. Algunos problemas comunes son:',
        details: [
          'El nombre de la tabla está mal escrito',
          'La tabla existe en otro esquema',
          'Falta especificar el esquema (ej: public.tabla)',
        ],
      }),
    },
    {
      pattern: /column "([^"]+)" does not exist/i,
      analyze: match => ({
        error: `La columna "${match[1]}" no existe`,
        suggestion: 'Verifica el nombre de la columna. Posibles soluciones:',
        details: [
          'El nombre de la columna está mal escrito',
          'La columna pertenece a otra tabla',
          'Falta especificar el alias de la tabla (ej: tabla.columna)',
        ],
      }),
    },
    {
      pattern: /syntax error at or near "([^"]+)"/i,
      analyze: match => {
        const errorToken = match[1]
        let suggestion = 'Error de sintaxis. '
          
        // Análisis específico basado en el token con error
        if (errorToken.toUpperCase() === 'WHERE') {
          suggestion += 'La cláusula WHERE podría estar mal ubicada o faltan condiciones.'
        } else if (errorToken.toUpperCase() === 'FROM') {
          suggestion += 'Verifica el orden de las cláusulas (SELECT -> FROM -> WHERE).'
        } else if (errorToken.toUpperCase() === 'JOIN') {
          suggestion += 'Verifica la sintaxis del JOIN (tabla1 JOIN tabla2 ON condición).'
        } else {
          suggestion += 'Verifica la sintaxis cerca de "' + errorToken + '".'
        }
          
        return {
          error: `Error de sintaxis cerca de "${errorToken}"`,
          suggestion,
          details: ['Revisa la puntuación (comas, paréntesis)', 'Verifica el orden de las cláusulas SQL'],
        }
      },
    },
    {
      pattern: /missing FROM clause/i,
      analyze: () => ({
        error: 'Falta la cláusula FROM',
        suggestion: 'Toda consulta SELECT necesita especificar la fuente de los datos con FROM',
        details: [
          'Ejemplo correcto: SELECT columna FROM tabla',
          'Si no necesitas una tabla, usa: SELECT 1',
        ],
      }),
    },
    {
      pattern: /duplicate key value violates unique constraint/i,
      analyze: () => ({
        error: 'Violación de restricción única',
        suggestion: 'Estás intentando insertar un valor que ya existe en una columna única',
        details: [
          'Verifica que el valor no exista ya en la tabla',
          'Usa ON CONFLICT si necesitas manejar duplicados',
          'Considera usar UPDATE en lugar de INSERT',
        ],
      }),
    },
  ]

  // Buscar coincidencias en los patrones de error
  for (const pattern of errorPatterns) {
    const match = errorMessage.match(pattern.pattern)
    if (match) {
      const result = pattern.analyze(match)

      analysis.error = result.error
      analysis.suggestion = result.suggestion
      analysis.details = result.details
      break
    }
  }

  // Si no se encontró un patrón específico, hacer un análisis general
  if (!analysis.suggestion) {
    analysis.suggestion = analizarErrorGeneral(query, errorMessage)
  }

  return analysis
}

// Función para análisis general de la consulta
const analizarErrorGeneral = (query, errorMessage) => {
  const suggestions = []
    
  // Verificar problemas comunes
  if (!query.includes('FROM') && query.toUpperCase().startsWith('SELECT')) {
    suggestions.push('Falta la cláusula FROM en la consulta SELECT')
  }
    
  if (query.includes('WHERE') && !query.includes('=')) {
    suggestions.push('Posible error en la condición WHERE (falta el operador de comparación)')
  }
    
  if ((query.match(/'/g) || []).length % 2 !== 0) {
    suggestions.push('Hay comillas simples sin cerrar en la consulta')
  }
    
  if ((query.match(/\(/g) || []).length !== (query.match(/\)/g) || []).length) {
    suggestions.push('Hay paréntesis sin cerrar en la consulta')
  }
    
  // Verificar palabras clave mal escritas comunes
  const commonMisspellings = {
    'SLECT': 'SELECT',
    'FORM': 'FROM',
    'WHER': 'WHERE',
    'GRUOP': 'GROUP',
    'ORDR': 'ORDER',
    'HAVIGN': 'HAVING',
    'JOIM': 'JOIN',
  }
    
  const words = query.toUpperCase().split(/\s+/)

  words.forEach(word => {
    Object.entries(commonMisspellings).forEach(([wrong, correct]) => {
      if (word === wrong) {
        suggestions.push(`¿Quisiste decir "${correct}" en lugar de "${wrong}"?`)
      }
    })
  })

  return suggestions.join('\n')
}
  
// Función para validar la sintaxis SQL usando el servicio externo
const validateSQLSyntax = query => {
  const result = {
    isValid: true,
    errors: [],
    suggestions: [],
  }

  // Normalizar la consulta
  const normalizedQuery = query.trim().toUpperCase()
    
  // Reglas de validación básicas para PostgreSQL
  const rules = [
    {
      test: q => q.startsWith('SELECT') && !q.includes('FROM') && !q.match(/SELECT\s+(?:COUNT\(\*\)|1|TRUE|FALSE)\s*;?$/i),
      message: 'La consulta SELECT necesita una cláusula FROM (excepto para funciones de agregación)',
      suggestion: 'Añade FROM y la tabla de la que quieres seleccionar datos',
    },
    {
      test: q => q.startsWith('UPDATE') && !q.includes('SET'),
      message: 'La consulta UPDATE necesita una cláusula SET',
      suggestion: 'Añade SET y los campos que quieres actualizar',
    },
    {
      test: q => q.includes('WHERE') && !q.match(/WHERE\s+[\w\d_]+\s*[=<>!]+/),
      message: 'La cláusula WHERE necesita una condición válida',
      suggestion: 'Añade una condición después de WHERE (ejemplo: WHERE id = 1)',
    },
    {
      test: q => (q.match(/'/g) || []).length % 2 !== 0,
      message: 'Hay comillas simples sin cerrar',
      suggestion: 'Asegúrate de cerrar todas las comillas simples',
    },
    {
      test: q => (q.match(/\(/g) || []).length !== (q.match(/\)/g) || []).length,
      message: 'Hay paréntesis sin cerrar',
      suggestion: 'Asegúrate de cerrar todos los paréntesis',
    },
    {
      test: q => q.includes('JOIN') && !q.includes('ON') && !q.includes('USING'),
      message: 'La cláusula JOIN necesita una condición ON o USING',
      suggestion: 'Añade ON o USING para especificar cómo se relacionan las tablas',
    },
    {
      test: q => q.includes('GROUP BY') && q.includes('WHERE') && q.indexOf('GROUP BY') < q.indexOf('WHERE'),
      message: 'La cláusula WHERE debe ir antes que GROUP BY',
      suggestion: 'Coloca WHERE antes de GROUP BY',
    },
    {
      test: q => q.includes('HAVING') && !q.includes('GROUP BY'),
      message: 'HAVING se usa con GROUP BY',
      suggestion: 'Añade una cláusula GROUP BY o usa WHERE en su lugar',
    },
  ]

  // Validar palabras clave mal escritas
  const commonKeywords = {
    'SLECT': 'SELECT',
    'FORM': 'FROM',
    'WHER': 'WHERE',
    'GRUOP': 'GROUP',
    'ORDR': 'ORDER',
    'HAVIGN': 'HAVING',
    'JOIM': 'JOIN',
    'SELCT': 'SELECT',
    'UPDTE': 'UPDATE',
    'DELTE': 'DELETE',
    'INSRT': 'INSERT',
    'INSTER': 'INSERT',
    'SELECTT': 'SELECT',
    'WHERRE': 'WHERE',
    'GROUPP': 'GROUP',
    'ORDERR': 'ORDER',
    'JOINN': 'JOIN',
    'INNNER': 'INNER',
    'LEFTT': 'LEFT',
    'RIGTH': 'RIGHT',
    'FULLL': 'FULL',
    'OUTTER': 'OUTER',
  }

  // Verificar palabras mal escritas
  const words = normalizedQuery.split(/\s+/)

  words.forEach(word => {
    if (commonKeywords[word]) {
      result.errors.push(`Palabra clave mal escrita: "${word}"`)
      result.suggestions.push(`¿Quisiste decir "${commonKeywords[word]}"?`)
      result.isValid = false
    }
  })

  // Validar estructura básica de la consulta
  if (normalizedQuery.length > 0) {
    // Verificar si la consulta comienza con una palabra clave válida
    const validStartKeywords = ['SELECT', 'UPDATE', 'DELETE', 'INSERT', 'WITH']

    const startsWithValidKeyword = validStartKeywords.some(keyword => 
      normalizedQuery.startsWith(keyword),
    )

    if (!startsWithValidKeyword) {
      result.errors.push('La consulta debe comenzar con SELECT, UPDATE, DELETE, INSERT o WITH')
      result.isValid = false
    }

    // Aplicar reglas de validación
    rules.forEach(rule => {
      if (rule.test(normalizedQuery)) {
        result.errors.push(rule.message)
        result.suggestions.push(rule.suggestion)
        result.isValid = false
      }
    })

    // Validar sintaxis específica según el tipo de consulta
    if (normalizedQuery.startsWith('SELECT')) {
      // Validaciones específicas para SELECT
      if (normalizedQuery.includes('ORDER BY')) {
        const orderByIndex = normalizedQuery.indexOf('ORDER BY')
        const whereIndex = normalizedQuery.indexOf('WHERE')
        const groupByIndex = normalizedQuery.indexOf('GROUP BY')
          
        if (whereIndex > orderByIndex || (groupByIndex !== -1 && groupByIndex > orderByIndex)) {
          result.errors.push('ORDER BY debe ir después de WHERE y GROUP BY')
          result.isValid = false
        }
      }
    }
  }

  return result
}
  
// Variables para el modal de contraseña
const showPasswordModal = ref(false)
const adminPassword = ref('')
const passwordError = ref('')
const validatingPassword = ref(false)
const pendingQuery = ref(null)

// Función para validar la contraseña del administrador
const validateAdminPassword = async () => {
  validatingPassword.value = true
  passwordError.value = ''
    
  try {
    const response = await $api(`/g1H2i3-J4k5L6-M7n8O9-P0q1R2-S3t4U5/validate/admin/password`, {
      method: 'GET',
      params: {
        password: adminPassword.value,
        user_id: user.id,
      },
    })

    if (response.success) {
      // Si la validación es exitosa
      showPasswordModal.value = false
      adminPassword.value = ''

      // Ejecutar la consulta pendiente
      if (pendingQuery.value) {
        executeValidatedQuery(pendingQuery.value)
      }
    } else {
      // Si la validación falla
      passwordError.value = response.message || 'Error de validación'
    }
  } catch (error) {
    console.error('Error al validar contraseña:', error)

    // Manejar los diferentes códigos de error
    if (error.response?.status === 404) {
      passwordError.value = 'Usuario no encontrado'
    } else if (error.response?.status === 401) {
      passwordError.value = 'Contraseña incorrecta'
    } else {
      passwordError.value = error.response?.data?.message || 'Error al validar la contraseña'
    }
  } finally {
    validatingPassword.value = false
  }
}

// Función para cancelar la validación
const cancelPasswordValidation = () => {
  showPasswordModal.value = false
  adminPassword.value = ''
  passwordError.value = ''
  pendingQuery.value = null
  sqlLoading.value = false
}

// Función para ejecutar la consulta ya validada
const executeValidatedQuery = async query => {
  try {
    const response = await $api('/g1H2i3-J4k5L6-M7n8O9-P0q1R2-S3t4U5/sql/request', {
      method: 'GET',
      params: {
        query: query,
      },
    })

    sqlResults.value = response
    lastQueryStatus.value = 'success'
  } catch (error) {
    console.error('Error al ejecutar la consulta:', error)

    const errorMessage = error.response?.data?.message || 'Error al ejecutar la consulta'
    const analysis = analyzeSQLError(query, errorMessage)
      
    sqlResults.value = {
      data: null,
      error: errorMessage,
      analysis: analysis,
    }
    lastQueryStatus.value = 'error'
  } finally {
    sqlLoading.value = false
    pendingQuery.value = null
  }
}

// Modificar la función executeSqlQuery existente
const executeSqlQuery = async () => {
  sqlLoading.value = true
    
  try {
    // Primero validamos la sintaxis
    const validation = await validateSQLSyntax(sqlQuery.value)
      
    if (!validation.isValid) {
      sqlResults.value = {
        data: null,
        error: 'Error de sintaxis SQL',
        analysis: {
          error: 'La consulta contiene errores de sintaxis',
          suggestion: 'Por favor, corrija los siguientes errores:',
          details: [
            ...validation.errors,
            ...(validation.suggestions.map(s => `Sugerencia: ${s}`)),
          ],
        },
      }
      lastQueryStatus.value = 'error'
      
      return
    }

    // Verificar si es una consulta UPDATE
    if (sqlQuery.value.trim().toUpperCase().startsWith('UPDATE')) {
      pendingQuery.value = sqlQuery.value
      showPasswordModal.value = true
      
      return
    }

    // Si no es UPDATE, ejecutar normalmente
    await executeValidatedQuery(sqlQuery.value)
  } catch (error) {
    console.error('Error al ejecutar la consulta:', error)

    const errorMessage = error.response?.data?.message || 'Error al ejecutar la consulta'
    const analysis = analyzeSQLError(sqlQuery.value, errorMessage)
      
    sqlResults.value = {
      data: null,
      error: errorMessage,
      analysis: analysis,
    }
    lastQueryStatus.value = 'error'
  } finally {
    if (!showPasswordModal.value) {
      sqlLoading.value = false
    }
  }
}
</script>
  
  <style scoped>
  /* Estilos para los resultados SQL */
  .sql-results {
    background-color: #1e1e1e;
    color: #f0f0f0;
    font-family: 'Consolas', 'Monaco', monospace;
  }
  
  .sql-results pre {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
  }
  
  /* Estilos para el autocompletado */
  .suggestions-card {
    position: fixed;
    z-index: 9999;
    width: auto;
    min-width: 200px;
    max-width: 400px;
    max-height: 150px;
    overflow-y: auto;
    background-color: #1e1e1e;
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
    margin-top: 5px;
  }
  
  .suggestion-list {
    padding: 0;
  }
  
  .suggestion-item {
    cursor: pointer;
    padding: 4px 12px !important;
    min-height: 32px !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  .suggestion-keyword {
    color: #4CAF50;
    font-weight: bold;
    font-size: 0.9em;
    margin-bottom: 0;
  }
  
  .suggestion-description {
    color: #888;
    font-size: 0.75em;
    margin-top: 0;
  }
  
  /* Personalización del scrollbar */
  .suggestions-card::-webkit-scrollbar {
    width: 6px;
  }
  
  .suggestions-card::-webkit-scrollbar-track {
    background: #1e1e1e;
  }
  
  .suggestions-card::-webkit-scrollbar-thumb {
    background: #444;
    border-radius: 3px;
  }
  
  .suggestions-card::-webkit-scrollbar-thumb:hover {
    background: #555;
  }
  
  .monospace-font {
    font-family: 'Consolas', 'Monaco', monospace !important;
  }

  .error-analysis {
    color: #f0f0f0;
  }

  .error-title {
    color: #ff5252;
    font-weight: bold;
  }

  .error-suggestion {
    color: #64B5F6;
    font-size: 0.95em;
  }

  .error-details {
    margin-top: 8px;
    color: #B0BEC5;
    font-size: 0.9em;
  }

  .error-detail-item {
    margin: 4px 0;
    padding-left: 12px;
  }

  .validation-status {
    font-size: 0.9em;
  }

  .validation-errors {
    color: #FFA726;
    margin-top: 4px;
    font-size: 0.85em;
  }

  .error-message {
    margin: 2px 0;
    padding-left: 8px;
  }

  .table-container {
    overflow-x: auto;
  }

  :deep(.v-table) {
    background-color: transparent !important;
    color: #f0f0f0 !important;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  :deep(.v-table th) {
    color: #4CAF50 !important;
    font-weight: bold;
    background-color: rgba(0, 0, 0, 0.2) !important;
    text-transform: uppercase;
  }

  :deep(.v-table td) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
  }

  :deep(.v-table tr:hover) {
    background-color: rgba(255, 255, 255, 0.05) !important;
  }

  :deep(.v-table .text-start) {
    padding: 0.5rem 1rem !important;
  }
  </style>