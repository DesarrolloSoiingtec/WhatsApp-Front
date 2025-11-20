<template>
    <div>
        <VCard title="Administrar archivos en linea">
            <VCardText class="d-flex align-center gap-4">
                <!-- Sección izquierda: Buscador y filtros (40%) -->
                <div class="search-filters d-flex gap-3" style="width: 40%;">
                    <!-- Buscador -->
                    <VTextField
                        v-model="searchQuery"
                        variant="outlined"
                        label="Buscar archivos"
                        placeholder="Nombre de archivo, tipo o descripción..."
                        prepend-inner-icon="ri-search-line"
                        clearable
                        density="comfortable"
                        class="flex-grow-1"
                    />
                    <!-- Filtro por usuario -->
                    <VSelect
                        v-model="selectedUser"
                        :items="users"
                        item-title="name"
                        item-value="id"
                        variant="outlined"
                        label="Filtrar por usuario"
                        placeholder="Todos los usuarios"
                        prepend-inner-icon="ri-user-line"
                        clearable
                        density="comfortable"
                        style="min-width: 200px;"
                    >
                        <template #item="{ props, item }">
                            <VListItem v-bind="props">
                                <template #prepend>
                                    <VAvatar
                                        size="24"
                                        color="primary"
                                        class="mr-2"
                                    >
                                        <span class="text-caption">
                                            {{ getInitials(item.raw.name) }}
                                        </span>
                                    </VAvatar>
                                </template>
                            </VListItem>
                        </template>

                        <template #selection="{ item }">
                            <div class="d-flex align-center">
                                <VAvatar
                                    size="20"
                                    color="primary"
                                    class="mr-2"
                                >
                                    <span class="text-caption">
                                        {{ getInitials(item.raw.name) }}
                                    </span>
                                </VAvatar>
                                {{ item.raw.name }}
                            </div>
                        </template>
                    </VSelect>
                </div>

                <!-- Spacer para empujar el botón a la derecha -->
                <VSpacer />

                <!-- Sección derecha: Botón añadir archivo -->
                <div class="add-file-section">
                    <VBtn
                        color="primary"
                        prepend-icon="ri-add-line"
                        size="default"
                        @click="openAddFileDialog"
                    >
                        Nuevo archivo
                    </VBtn>
                </div>
            </VCardText>
        </VCard>

        <!-- Sección de archivos cargados -->
        <VCard class="mt-6">
            <VCardTitle class="pa-4 d-flex justify-space-between align-center">
                <span>Archivos en la biblioteca</span>
                <VChip
                    :color="files.length > 0 ? 'primary' : 'default'"
                    variant="outlined"
                    size="small"
                >
                    {{ files.length }} archivo{{ files.length !== 1 ? 's' : '' }}
                </VChip>
            </VCardTitle>

            <VDivider />

            <VCardText class="pa-4">
                <!-- Estado de carga -->
                <div v-if="loading" class="text-center py-8">
                    <VProgressCircular
                        indeterminate
                        color="primary"
                        size="48"
                        class="mb-4"
                    />
                    <p class="text-body-1 text-medium-emphasis">
                        Cargando archivos...
                    </p>
                </div>

                <!-- Estado vacío -->
                <div v-else-if="filteredFiles.length === 0" class="text-center py-8">
                    <VIcon
                        icon="ri-folder-open-line"
                        size="64"
                        color="grey-lighten-1"
                        class="mb-4"
                    />
                    <h3 class="text-h6 text-medium-emphasis mb-2">
                        {{ files.length === 0 ? 'No hay archivos' : 'No se encontraron archivos' }}
                    </h3>
                    <p class="text-body-2 text-medium-emphasis">
                        {{ files.length === 0
                            ? 'Arrastra archivos para comenzar a llenar tu biblioteca'
                            : 'Intenta ajustar los filtros de búsqueda'
                        }}
                    </p>
                </div>

                <!-- Grid de archivos estilo Google Drive -->
                <div v-else class="drive-files-grid">
                    <VCard
                        v-for="file in filteredFiles"
                        :key="file.id"
                        class="drive-file-card"
                        variant="outlined"
                        hover
                        @click="previewLibraryFile(file)"
                    >
                        <!-- Vista previa del archivo -->
                        <div class="drive-file-preview">
                            <!-- Vista previa para imágenes -->
                            <div
                                v-if="isImageFile(getFileExtensionFromName(file.original_name))"
                                class="drive-preview-image"
                            >
                                <img
                                    :src="getFilePreviewUrl(file)"
                                    :alt="file.original_name"
                                    class="preview-img"
                                    @error="handleImageError"
                                />
                            </div>

                            <!-- Vista previa para videos -->
                            <div
                                v-else-if="isVideoFile(getFileExtensionFromName(file.original_name))"
                                class="drive-preview-video"
                            >
                                <video
                                    :src="getFilePreviewUrl(file)"
                                    class="preview-video"
                                    preload="metadata"
                                    muted
                                >
                                </video>
                                <div class="video-overlay">
                                    <VIcon
                                        icon="ri-play-circle-fill"
                                        size="32"
                                        color="white"
                                        class="play-icon"
                                    />
                                </div>
                            </div>

                            <!-- Vista previa para GIFs -->
                            <div
                                v-else-if="isGifFile(getFileExtensionFromName(file.original_name))"
                                class="drive-preview-gif"
                            >
                                <img
                                    :src="getFilePreviewUrl(file)"
                                    :alt="file.original_name"
                                    class="preview-gif"
                                />
                                <div class="gif-badge">
                                    <VChip size="x-small" color="info">GIF</VChip>
                                </div>
                            </div>

                            <!-- Vista previa para PDFs -->
                            <div
                                v-else-if="getFileExtensionFromName(file.original_name) === 'pdf'"
                                class="drive-preview-pdf"
                            >
                                <div class="pdf-preview-container">
                                    <VIcon
                                        icon="ri-file-pdf-2-fill"
                                        size="48"
                                        color="error"
                                        class="pdf-icon"
                                    />
                                    <p class="pdf-label">PDF</p>
                                </div>
                            </div>

                            <!-- Vista previa para otros archivos -->
                            <div v-else class="drive-preview-generic">
                                <div class="generic-preview-container">
                                    <VIcon
                                        :icon="getFileIcon(getFileExtensionFromName(file.original_name))"
                                        :color="getFileColor(getFileExtensionFromName(file.original_name))"
                                        size="48"
                                        class="generic-icon"
                                    />
                                    <p class="generic-label">
                                        {{ getFileExtensionFromName(file.original_name).toUpperCase() }}
                                    </p>
                                </div>
                            </div>

                            <!-- Menú de acciones (aparece en hover) -->
                            <div class="drive-file-actions">
                                <VMenu>
                                    <template #activator="{ props }">
                                        <VBtn
                                            v-bind="props"
                                            icon
                                            variant="text"
                                            size="small"
                                            color="grey-darken-1"
                                            class="actions-btn"
                                            @click.stop
                                        >
                                            <VIcon icon="ri-more-2-line" />
                                        </VBtn>
                                    </template>
                                    <VList density="compact">
                                        <VListItem
                                            @click="previewLibraryFile(file)"
                                            prepend-icon="ri-eye-line"
                                        >
                                            Ver
                                        </VListItem>
                                        <VListItem
                                            @click="downloadFile(file)"
                                            prepend-icon="ri-download-line"
                                        >
                                            Descargar
                                        </VListItem>
                                        <VListItem
                                            @click="copyFileUrl(file)"
                                            prepend-icon="ri-link-line"
                                        >
                                            Copiar enlace
                                        </VListItem>
                                        <VDivider />
                                        <VListItem
                                            @click="deleteFile(file)"
                                            prepend-icon="ri-delete-bin-line"
                                            class="text-error"
                                        >
                                            Eliminar
                                        </VListItem>
                                    </VList>
                                </VMenu>
                            </div>
                        </div>

                        <!-- Información del archivo -->
                        <VCardText class="drive-file-info pa-3">
                            <!-- Nombre del archivo con tooltip -->
                            <VTooltip location="bottom">
                                <template #activator="{ props }">
                                    <h4
                                        v-bind="props"
                                        class="drive-file-name text-body-1 font-weight-medium mb-1"
                                    >
                                        {{ truncateFileName(file.original_name, 25) }}
                                    </h4>
                                </template>
                                <span>{{ file.original_name }}</span>
                            </VTooltip>

                            <!-- Usuario y fecha -->
                            <div class="drive-file-meta d-flex align-center text-caption text-medium-emphasis">
                                <VIcon
                                    icon="ri-user-line"
                                    size="12"
                                    class="mr-1"
                                />
                                <span class="mr-2">{{ getUserName(file) }}</span>
                                <span>{{ formatDate(file.created_at) }}</span>
                            </div>
                        </VCardText>
                    </VCard>
                </div>
            </VCardText>
        </VCard>

        <!-- Modal de Drag & Drop con Vista Previa -->
        <VDialog
            v-model="dragDropDialog"
            :max-width="previewFiles.length > 0 ? '900' : '500'"
            persistent
            :scrim="false"
            class="drag-drop-dialog"
        >
            <VCard class="drag-drop-card">
                <!-- Header del modal -->
                <VCardTitle class="pa-4 d-flex justify-space-between align-center">
                    <div class="d-flex align-center">
                        <VIcon
                            icon="ri-upload-cloud-2-line"
                            size="24"
                            color="primary"
                            class="mr-2"
                        />
                        <span>
                            {{ previewFiles.length > 0
                                ? (previewFiles.length === 1 ? 'Vista previa del archivo' : `${previewFiles.length} archivos detectados`)
                                : 'Arrastra archivos aquí'
                            }}
                        </span>
                    </div>
                    <VBtn
                        icon
                        variant="text"
                        @click="closeDragDropDialog"
                        :disabled="uploadingFiles"
                    >
                        <VIcon icon="ri-close-line" />
                    </VBtn>
                </VCardTitle>

                <!-- Barra de progreso durante subida -->
                <VProgressLinear
                    v-if="uploadingFiles"
                    indeterminate
                    color="primary"
                    height="3"
                />

                <VDivider v-if="!uploadingFiles" />

                <VCardText
                    class="pa-4 drop-area"
                    :class="{ 'drop-area-active': isDragOver }"
                    @drop.prevent="handleDrop"
                    @dragover.prevent="handleDragOver"
                    @dragleave.prevent="handleDragLeave"
                >
                    <!-- Overlay de drop cuando hay archivos en vista previa -->
                    <div v-if="previewFiles.length > 0 && isDragOver" class="drop-overlay-preview">
                        <div class="drop-overlay-content">
                            <VIcon
                                icon="ri-add-circle-line"
                                size="48"
                                color="success"
                                class="mb-2"
                            />
                            <p class="text-h6 text-success">
                                ¡Agregar más archivos!
                            </p>
                        </div>
                    </div>

                    <!-- Vista previa de archivos -->
                    <div v-if="previewFiles.length > 0" class="preview-section">
                        <!-- Un solo archivo -->
                        <div v-if="previewFiles.length === 1" class="single-file-preview">
                            <div class="preview-container">
                                <!-- Vista previa de imagen -->
                                <div v-if="isImageFile(previewFiles[0].type)" class="image-preview">
                                    <img
                                        :src="previewFiles[0].dataUrl"
                                        :alt="previewFiles[0].name"
                                        class="preview-image"
                                    />
                                </div>

                                <!-- Vista previa de video -->
                                <div v-else-if="isVideoFile(previewFiles[0].type)" class="video-preview">
                                    <video
                                        :src="previewFiles[0].dataUrl"
                                        class="preview-video"
                                        controls
                                        preload="metadata"
                                    >
                                        Tu navegador no soporta el elemento video.
                                    </video>
                                </div>

                                <!-- Vista previa de GIF -->
                                <div v-else-if="isGifFile(previewFiles[0].type)" class="gif-preview">
                                    <img
                                        :src="previewFiles[0].dataUrl"
                                        :alt="previewFiles[0].name"
                                        class="preview-gif"
                                    />
                                </div>

                                <!-- Vista previa de audio -->
                                <div v-else-if="isAudioFile(previewFiles[0].type)" class="audio-preview">
                                    <div class="audio-container">
                                        <VIcon
                                            icon="ri-music-2-line"
                                            size="80"
                                            color="purple"
                                            class="mb-4"
                                        />
                                        <h3 class="text-h6 mb-4">{{ previewFiles[0].name }}</h3>
                                        <audio
                                            :src="previewFiles[0].dataUrl"
                                            class="preview-audio"
                                            controls
                                            preload="metadata"
                                        >
                                            Tu navegador no soporta el elemento audio.
                                        </audio>
                                    </div>
                                </div>

                                <!-- Vista previa de documento/PDF -->
                                <div v-else-if="isDocumentFile(previewFiles[0].type)" class="document-preview">
                                    <div v-if="previewFiles[0].type === 'pdf'" class="pdf-preview">
                                        <embed
                                            :src="previewFiles[0].dataUrl"
                                            type="application/pdf"
                                            class="preview-pdf"
                                        />
                                    </div>
                                    <div v-else class="document-info">
                                        <VIcon
                                            :icon="getFileIcon(previewFiles[0].type)"
                                            :color="getFileColor(previewFiles[0].type)"
                                            size="80"
                                            class="mb-4"
                                        />
                                        <h3 class="text-h6 mb-2">{{ previewFiles[0].name }}</h3>
                                        <p class="text-body-2 text-medium-emphasis">
                                            Tipo: {{ previewFiles[0].type?.toUpperCase() }}
                                        </p>
                                        <p class="text-body-2 text-medium-emphasis">
                                            Tamaño: {{ formatFileSize(previewFiles[0].size) }}
                                        </p>
                                    </div>
                                </div>

                                <!-- Archivo no soportado -->
                                <div v-else class="unsupported-preview">
                                    <VIcon
                                        :icon="getFileIcon(previewFiles[0].type)"
                                        :color="getFileColor(previewFiles[0].type)"
                                        size="80"
                                        class="mb-4"
                                    />
                                    <h3 class="text-h6 mb-2">{{ previewFiles[0].name }}</h3>
                                    <p class="text-body-2 text-medium-emphasis">
                                        Tipo: {{ previewFiles[0].type?.toUpperCase() }}
                                    </p>
                                    <p class="text-body-2 text-medium-emphasis">
                                        Tamaño: {{ formatFileSize(previewFiles[0].size) }}
                                    </p>
                                </div>
                            </div>

                            <!-- Info del archivo -->
                            <div class="file-info mt-4">
                                <VCard variant="outlined" class="pa-3">
                                    <div class="d-flex align-center">
                                        <VIcon
                                            :icon="getFileIcon(previewFiles[0].type)"
                                            :color="getFileColor(previewFiles[0].type)"
                                            size="24"
                                            class="mr-3"
                                        />
                                        <div class="flex-grow-1">
                                            <p class="text-body-1 font-weight-medium mb-1">
                                                {{ previewFiles[0].name }}
                                            </p>
                                            <p class="text-body-2 text-medium-emphasis">
                                                {{ formatFileSize(previewFiles[0].size) }} • {{ previewFiles[0].type?.toUpperCase() }}
                                            </p>
                                        </div>
                                    </div>
                                </VCard>
                            </div>
                        </div>

                        <!-- Múltiples archivos -->
                        <div v-else class="multiple-files-preview">
                            <div class="files-grid">
                                <VCard
                                    v-for="(file, index) in previewFiles.slice(0, 6)"
                                    :key="index"
                                    variant="outlined"
                                    class="file-card pa-3"
                                >
                                    <div class="d-flex align-center">
                                        <!-- Mini preview para imágenes -->
                                        <div class="file-thumbnail mr-3">
                                            <div v-if="isImageFile(file.type) && file.dataUrl" class="thumbnail-image">
                                                <img :src="file.dataUrl" :alt="file.name" />
                                            </div>
                                            <VIcon
                                                v-else
                                                :icon="getFileIcon(file.type)"
                                                :color="getFileColor(file.type)"
                                                size="32"
                                            />
                                        </div>
                                        <div class="flex-grow-1">
                                            <p class="text-body-2 font-weight-medium mb-1 text-truncate">
                                                {{ file.name }}
                                            </p>
                                            <p class="text-caption text-medium-emphasis">
                                                {{ formatFileSize(file.size) }}
                                            </p>
                                        </div>
                                    </div>
                                </VCard>
                            </div>

                            <!-- Indicador de archivos adicionales -->
                            <div v-if="previewFiles.length > 6" class="additional-files mt-3">
                                <VAlert
                                    type="info"
                                    variant="tonal"
                                    density="compact"
                                    class="text-center"
                                >
                                    +{{ previewFiles.length - 6 }} archivos más
                                </VAlert>
                            </div>
                        </div>
                    </div>

                    <!-- Estado inicial: esperando archivos -->
                    <div v-else class="drop-zone-initial">
                        <div class="text-center">
                            <!-- Icono animado -->
                            <div class="drop-icon mb-4">
                                <VIcon
                                    icon="ri-upload-cloud-2-line"
                                    size="80"
                                    color="primary"
                                    class="upload-icon"
                                />
                            </div>

                            <h3 class="text-h5 mb-2">
                                Arrastra archivos aquí
                            </h3>

                            <p class="text-body-1 text-medium-emphasis mb-4">
                                {{ draggedFiles.length === 1
                                    ? 'Se detectó 1 archivo'
                                    : draggedFiles.length > 1
                                    ? `Se detectaron ${draggedFiles.length} archivos`
                                    : 'Soporta imágenes, videos, documentos y más'
                                }}
                            </p>

                            <!-- Área de drop -->
                            <div
                                class="drop-zone"
                                :class="{ 'drop-zone-active': isDragOver }"
                                @drop.prevent="handleDrop"
                                @dragover.prevent="handleDragOver"
                                @dragleave.prevent="handleDragLeave"
                            >
                                <VIcon
                                    icon="ri-download-cloud-line"
                                    size="48"
                                    :color="isDragOver ? 'success' : 'primary'"
                                    class="mb-2"
                                />
                                <p class="text-body-2">
                                    {{ isDragOver ? '¡Suelta ahora!' : 'Suelta aquí para ver vista previa' }}
                                </p>
                            </div>
                        </div>
                    </div>
                </VCardText>

                <!-- Acciones del modal -->
                <VDivider v-if="previewFiles.length > 0" />

                <VCardActions v-if="previewFiles.length > 0" class="pa-4">
                    <VSpacer />
                    <VBtn
                        variant="outlined"
                        @click="closeDragDropDialog"
                        :disabled="uploadingFiles"
                    >
                        Cancelar
                    </VBtn>
                    <VBtn
                        color="primary"
                        @click="confirmUpload"
                        :loading="uploadingFiles"
                        :disabled="uploadingFiles"
                    >
                        <template #prepend v-if="!uploadingFiles">
                            <VIcon icon="ri-upload-2-line" />
                        </template>
                        {{ uploadingFiles
                            ? 'Subiendo archivos...'
                            : previewFiles.length === 1
                            ? 'Subir archivo'
                            : `Subir ${previewFiles.length} archivos`
                        }}
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>

        <!-- Modal de Vista Previa Multimedia -->
        <VDialog
            v-model="mediaPreviewDialog"
            max-width="90vw"
            max-height="90vh"
            :fullscreen="$vuetify.display.mobile"
            class="media-preview-dialog"
        >
            <VCard v-if="currentPreviewFile" class="media-preview-card">
                <!-- Header -->
                <VCardTitle class="pa-4 d-flex justify-space-between align-center">
                    <div class="d-flex align-center">
                        <VIcon
                            :icon="getFileIcon(getFileExtensionFromName(currentPreviewFile.original_name))"
                            :color="getFileColor(getFileExtensionFromName(currentPreviewFile.original_name))"
                            size="24"
                            class="mr-2"
                        />
                        <div>
                            <h3 class="text-h6 mb-0">{{ currentPreviewFile.original_name }}</h3>
                            <p class="text-caption text-medium-emphasis mb-0">
                                {{ formatFileSize(parseInt(currentPreviewFile.size)) }} •
                                Subido {{ formatDate(currentPreviewFile.created_at) }}
                            </p>
                        </div>
                    </div>
                    <VBtn
                        icon
                        variant="text"
                        @click="closeMediaPreview"
                    >
                        <VIcon icon="ri-close-line" />
                    </VBtn>
                </VCardTitle>

                <VDivider />

                <!-- Contenido del archivo -->
                <VCardText class="pa-0 media-preview-content">
                    <!-- Vista previa de imagen -->
                    <div v-if="isImageFile(getFileExtensionFromName(currentPreviewFile.original_name))" class="image-preview-large">
                        <img
                            :src="getFilePreviewUrl(currentPreviewFile)"
                            :alt="currentPreviewFile.original_name"
                            class="preview-image-large"
                            @error="handleImageError"
                        />
                    </div>

                    <!-- Vista previa de video -->
                    <div v-else-if="isVideoFile(getFileExtensionFromName(currentPreviewFile.original_name))" class="video-preview-large">
                        <video
                            :src="getFilePreviewUrl(currentPreviewFile)"
                            class="preview-video-large"
                            controls
                            preload="metadata"
                        >
                            Tu navegador no soporta el elemento video.
                        </video>
                    </div>

                    <!-- Vista previa de GIF -->
                    <div v-else-if="isGifFile(getFileExtensionFromName(currentPreviewFile.original_name))" class="gif-preview-large">
                        <img
                            :src="getFilePreviewUrl(currentPreviewFile)"
                            :alt="currentPreviewFile.original_name"
                            class="preview-gif-large"
                        />
                    </div>

                    <!-- Vista previa de audio -->
                    <div v-else-if="isAudioFile(getFileExtensionFromName(currentPreviewFile.original_name))" class="audio-preview-large">
                        <div class="audio-container-large">
                            <VIcon
                                icon="ri-music-2-line"
                                size="120"
                                color="purple"
                                class="mb-6"
                            />
                            <h2 class="text-h5 mb-4 text-center">{{ currentPreviewFile.original_name }}</h2>
                            <audio
                                :src="getFilePreviewUrl(currentPreviewFile)"
                                class="preview-audio-large"
                                controls
                                preload="metadata"
                            >
                                Tu navegador no soporta el elemento audio.
                            </audio>
                        </div>
                    </div>
                </VCardText>

                <!-- Acciones -->
                <VDivider />

                <VCardActions class="pa-4">
                    <VBtn
                        variant="outlined"
                        prepend-icon="ri-download-line"
                        @click="downloadFile(currentPreviewFile)"
                    >
                        Descargar
                    </VBtn>
                    <VBtn
                        variant="outlined"
                        prepend-icon="ri-link-line"
                        @click="copyFileUrl(currentPreviewFile)"
                    >
                        Copiar enlace
                    </VBtn>
                    <VSpacer />
                    <VBtn
                        color="error"
                        variant="outlined"
                        prepend-icon="ri-delete-bin-line"
                        @click="deleteFile(currentPreviewFile)"
                    >
                        Eliminar
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>

        <!-- Modal de Vista Previa -->
        <VDialog
            v-model="previewDialog"
            max-width="800"
            persistent
        >
            <VCard>
                <VCardTitle class="pa-4 d-flex justify-space-between align-center">
                    <div class="d-flex align-center">
                        <VIcon
                            :icon="getFileIcon(previewFile?.type)"
                            :color="getFileColor(previewFile?.type)"
                            size="24"
                            class="mr-2"
                        />
                        <span>{{ previewFile?.name }}</span>
                    </div>
                    <VBtn
                        icon
                        variant="text"
                        @click="closePreview"
                    >
                        <VIcon icon="ri-close-line" />
                    </VBtn>
                </VCardTitle>

                <VDivider />

                <VCardText class="pa-4">
                    <div class="preview-container">
                        <!-- Vista previa de imagen -->
                        <div v-if="isImageFile(previewFile?.type)" class="image-preview">
                            <img
                                :src="previewFile?.dataUrl"
                                :alt="previewFile?.name"
                                class="preview-image"
                            />
                        </div>

                        <!-- Vista previa de video -->
                        <div v-else-if="isVideoFile(previewFile?.type)" class="video-preview">
                            <video
                                :src="previewFile?.dataUrl"
                                class="preview-video"
                                controls
                                preload="metadata"
                            >
                                Tu navegador no soporta el elemento video.
                            </video>
                        </div>

                        <!-- Vista previa de GIF -->
                        <div v-else-if="isGifFile(previewFile?.type)" class="gif-preview">
                            <img
                                :src="previewFile?.dataUrl"
                                :alt="previewFile?.name"
                                class="preview-gif"
                            />
                        </div>

                        <!-- Vista previa de documento/PDF -->
                        <div v-else-if="isDocumentFile(previewFile?.type)" class="document-preview">
                            <div v-if="previewFile?.type === 'pdf'" class="pdf-preview">
                                <embed
                                    :src="previewFile?.dataUrl"
                                    type="application/pdf"
                                    class="preview-pdf"
                                />
                            </div>
                            <div v-else class="document-info">
                                <VIcon
                                    :icon="getFileIcon(previewFile?.type)"
                                    :color="getFileColor(previewFile?.type)"
                                    size="80"
                                    class="mb-4"
                                />
                                <h3 class="text-h6 mb-2">{{ previewFile?.name }}</h3>
                                <p class="text-body-2 text-medium-emphasis">
                                    Tipo: {{ previewFile?.type?.toUpperCase() }}
                                </p>
                                <p class="text-body-2 text-medium-emphasis">
                                    Tamaño: {{ formatFileSize(previewFile?.size) }}
                                </p>
                            </div>
                        </div>

                        <!-- Archivo no soportado -->
                        <div v-else class="unsupported-preview">
                            <VIcon
                                icon="ri-file-line"
                                size="80"
                                color="grey"
                                class="mb-4"
                            />
                            <h3 class="text-h6 mb-2">Vista previa no disponible</h3>
                            <p class="text-body-2 text-medium-emphasis">
                                {{ previewFile?.name }}
                            </p>
                            <p class="text-body-2 text-medium-emphasis">
                                Tamaño: {{ formatFileSize(previewFile?.size) }}
                            </p>
                        </div>
                    </div>
                </VCardText>

                <VDivider />

                <VCardActions class="pa-4">
                    <VSpacer />
                    <VBtn
                        variant="outlined"
                        @click="closePreview"
                    >
                        Cancelar
                    </VBtn>
                    <VBtn
                        color="primary"
                        @click="confirmUpload"
                        :loading="uploadingPreview"
                    >
                        Subir archivo
                    </VBtn>
                </VCardActions>
            </VCard>
        </VDialog>
    </div>

    <!-- Overlay invisible para detectar drag global (solo cuando modal cerrado) -->
    <div
        v-if="isDragDetected && !dragDropDialog"
        class="drag-overlay"
        @dragover.prevent
        @drop.prevent="handleGlobalDrop"
        @dragleave="checkDragLeave"
    ></div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { $api } from '@/utils/api.js'

// Variables reactivas
const searchQuery = ref('')
const selectedUser = ref(null)
const files = ref([])
const loading = ref(false)

// Variables para drag & drop
const dragDropDialog = ref(false)
const isDragDetected = ref(false)
const isDragOver = ref(false)
const draggedFiles = ref([])
const dragCounter = ref(0)

// Variables para vista previa
const previewDialog = ref(false)
const previewFile = ref(null)
const uploadingPreview = ref(false)
const previewFiles = ref([])
const uploadingFiles = ref(false)

// Variables para vista previa multimedia
const mediaPreviewDialog = ref(false)
const currentPreviewFile = ref(null)

// Lista de usuarios (datos de ejemplo)
const users = ref([
  { id: 1, name: 'Juan Pérez' },
  { id: 2, name: 'María García' },
  { id: 3, name: 'Carlos López' },
  { id: 4, name: 'Ana Rodríguez' },
  { id: 5, name: 'Luis Martínez' }
])

// Computed property para filtrar archivos
const filteredFiles = computed(() => {
  let filtered = files.value

  // Filtrar por búsqueda
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(file =>
      file.original_name.toLowerCase().includes(query) ||
      file.type.toLowerCase().includes(query)
    )
  }

  // Filtrar por usuario (si se implementa en el futuro)
  if (selectedUser.value) {
    filtered = filtered.filter(file => file.user_id === selectedUser.value)
  }

  return filtered
})

// Función para cargar archivos desde la API
async function loadFiles() {
  loading.value = true

  try {
    console.info('Iniciando petición para cargar archivos de la biblioteca...')

    const response = await $api(`7e025288-69e4-4d2d-8e15-8816f0a839f7/library`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de biblioteca:', response)

    // Verificar si response es directamente un array o está anidado
    let apiFiles = []

    if (Array.isArray(response)) {
      apiFiles = response
      console.info('Response de archivos es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiFiles = response.data
      console.info('Datos de archivos están en response.data')
    } else if (response && response.files && Array.isArray(response.files)) {
      apiFiles = response.files
      console.info('Datos de archivos están en response.files')
    } else {
      console.warn('No se encontraron datos de archivos en la respuesta')
      console.info('Estructura de response archivos:', Object.keys(response || {}))
      files.value = []
      return
    }

    console.info('Array de archivos:', apiFiles)
    console.info('Número de archivos:', apiFiles.length)

    if (apiFiles.length > 0) {
      // Mapear los archivos de la API al formato que necesita el componente
      files.value = apiFiles.map(file => {
        console.log('📅 Debug fecha archivo:', {
          nombre: file.original_name,
          created_at: file.created_at,
          updated_at: file.updated_at,
          user: file.user ? `${file.user.name} ${file.user.lastname || ''}`.trim() : 'Sin usuario'
        })

        return {
          id: file.id,
          original_name: file.original_name,
          name: file.name || file.filename || file.original_name,
          type: file.type || file.extension,
          size: file.size,
          path: file.path,
          user_id: file.user_id,
          user: file.user, // Información completa del usuario
          created_at: file.created_at,
          updated_at: file.updated_at,
          uploadedAt: file.uploadedAt || file.created_at,
          uploadedBy: file.uploadedBy || file.user,
          description: file.description,
          url: file.url || file.download_url
        }
      })

      console.info(`Se cargaron ${apiFiles.length} archivos exitosamente`)
      console.info('Archivos mapeados:', files.value)
    } else {
      files.value = []
      console.info('No hay archivos en la biblioteca')
    }

  } catch (error) {
    console.error('Error al cargar archivos:', error)
    console.error('Detalles del error de archivos:', error.response || error.message)
    files.value = []
  } finally {
    loading.value = false
  }
}

// Funciones para drag & drop
function handleGlobalDragEnter(e) {
  e.preventDefault()
  dragCounter.value++

  console.log('🌍 Global drag enter, counter:', dragCounter.value)

  if (dragCounter.value === 1) {
    isDragDetected.value = true
    console.log('🎯 Primera detección de drag')

    // Obtener información de los archivos arrastrados
    if (e.dataTransfer.items) {
      draggedFiles.value = Array.from(e.dataTransfer.items)
        .filter(item => item.kind === 'file')
        .map(item => ({
          name: item.getAsFile()?.name || 'Archivo',
          size: item.getAsFile()?.size || 0,
          type: item.getAsFile()?.type || 'unknown'
        }))

      console.log('📋 Archivos detectados en drag:', draggedFiles.value)
    }

    // Mostrar el modal después de un pequeño delay
    setTimeout(() => {
      if (isDragDetected.value) {
        console.log('📂 Abriendo modal de drag & drop')
        dragDropDialog.value = true
      }
    }, 300)
  }
}

function handleGlobalDragLeave() {
  dragCounter.value--

  if (dragCounter.value === 0) {
    isDragDetected.value = false
  }
}

function handleGlobalDrop(e) {
  e.preventDefault()
  dragCounter.value = 0
  isDragDetected.value = false

  // Si el modal no está abierto, procesar archivos aquí
  if (!dragDropDialog.value) {
    const droppedFiles = Array.from(e.dataTransfer.files)
    if (droppedFiles.length > 0) {
      dragDropDialog.value = true
      setTimeout(async () => {
        await generateFilePreviews(droppedFiles, false)
      }, 100)
    }
  }
}

async function handleDrop(e) {
  e.preventDefault()
  e.stopPropagation()
  isDragOver.value = false

  console.log('🎯 handleDrop ejecutado')
  console.log('Event target:', e.target)
  console.log('DataTransfer:', e.dataTransfer)

  const droppedFiles = Array.from(e.dataTransfer.files)
  console.log('📁 Archivos detectados:', droppedFiles.length, droppedFiles)

  if (droppedFiles.length === 0) {
    console.warn('⚠️ No se detectaron archivos en el drop')
    return
  }

  // Si ya hay archivos en vista previa, agregar los nuevos
  const shouldAddToExisting = previewFiles.value.length > 0
  console.log('🔄 Agregar a existentes:', shouldAddToExisting)

  // Generar vista previa inmediata
  await generateFilePreviews(droppedFiles, shouldAddToExisting)
}

async function generateFilePreviews(filesList, addToExisting = false) {
  console.log('Generando vista previa para:', filesList.length, 'archivos')

  // Validar archivos antes de procesar
  const validFiles = validateFiles(filesList)
  if (validFiles.length === 0) {
    console.warn('No hay archivos válidos para procesar')
    return
  }

  const newPreviews = []

  for (const file of validFiles) {
    // Verificar si el archivo ya existe (por nombre y tamaño)
    const existingFile = previewFiles.value.find(
      p => p.name === file.name && p.size === file.size
    )

    if (existingFile) {
      console.log(`Archivo ${file.name} ya existe, saltando...`)
      continue
    }

    const fileType = getFileExtension(file.name) || (file.type ? file.type.split('/')[1] : 'unknown')

    const previewFile = {
      file: file,
      name: file.name,
      size: file.size,
      type: fileType,
      dataUrl: null,
      error: null
    }

    // Generar data URL para vista previa de archivos soportados
    if (isImageFile(fileType) || isVideoFile(fileType) || isGifFile(fileType) || isAudioFile(fileType) || fileType === 'pdf') {
      try {
        previewFile.dataUrl = await readFileAsDataURL(file)
      } catch (error) {
        console.warn(`No se pudo generar vista previa para ${file.name}:`, error)
        previewFile.error = `Error al cargar vista previa: ${error.message}`
      }
    }

    newPreviews.push(previewFile)
  }

  // Si se debe agregar a los existentes o reemplazar
  if (addToExisting && previewFiles.value.length > 0) {
    previewFiles.value = [...previewFiles.value, ...newPreviews]
    console.log(`Se agregaron ${newPreviews.length} archivos. Total: ${previewFiles.value.length}`)
  } else {
    previewFiles.value = newPreviews
    console.log('Vista previa generada para', newPreviews.length, 'archivos')
  }
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function validateFiles(filesList) {
  const maxFileSize = 100 * 1024 * 1024 // 100MB
  const maxFiles = 10
  const allowedExtensions = [
    // Imágenes
    'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg',
    // Videos
    'mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', 'm4v', '3gp',
    // Audio
    'mp3', 'wav', 'ogg', 'aac', 'm4a', 'flac', 'wma',
    // Documentos
    'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'
  ]

  const validFiles = []
  const errors = []

  // Validar número máximo de archivos
  if (filesList.length > maxFiles) {
    errors.push(`Máximo ${maxFiles} archivos permitidos. Se seleccionaron ${filesList.length}.`)
    console.warn(`Demasiados archivos: ${filesList.length}/${maxFiles}`)
  }

  for (const file of filesList.slice(0, maxFiles)) {
    // Validar tamaño
    if (file.size > maxFileSize) {
      errors.push(`${file.name}: El archivo es demasiado grande (${formatFileSize(file.size)}). Máximo: ${formatFileSize(maxFileSize)}.`)
      continue
    }

    // Validar extensión
    const extension = getFileExtension(file.name)
    if (!allowedExtensions.includes(extension?.toLowerCase())) {
      errors.push(`${file.name}: Tipo de archivo no soportado (.${extension}).`)
      continue
    }

    // Validar que el archivo tenga nombre
    if (!file.name || file.name.trim() === '') {
      errors.push(`Archivo sin nombre detectado.`)
      continue
    }

    validFiles.push(file)
  }

  // Mostrar errores si los hay
  if (errors.length > 0) {
    console.warn('Errores de validación:', errors)
    // Aquí podrías mostrar un snackbar o notificación
    // $notify.warning(errors.join('\n'))
  }

  return validFiles
}

async function confirmUpload() {
  if (previewFiles.value.length === 0) return

  uploadingFiles.value = true

  try {
    console.log('📤 Iniciando subida de archivos:', previewFiles.value.length)

    // Crear FormData para envío de archivos
    const formData = new FormData()

    // Añadir cada archivo al FormData
    previewFiles.value.forEach((previewFile, index) => {
      formData.append('files', previewFile.file)
      console.log(`📁 Archivo ${index + 1}: ${previewFile.name} (${formatFileSize(previewFile.size)})`)
    })

    // Añadir metadatos adicionales si es necesario
    formData.append('metadata', JSON.stringify({
      uploadedAt: new Date().toISOString(),
      totalFiles: previewFiles.value.length,
      source: 'drag-drop'
    }))

    const apiUrl = `7e025288-69e4-4d2d-8e15-8816f0a839f7/library`
    console.log('🚀 Enviando archivos a la API...')
    console.log('🌐 URL destino:', apiUrl)
    console.log('📦 FormData preparado:', {
      archivos: previewFiles.value.length,
      tamaño_total: previewFiles.value.reduce((total, file) => total + file.size, 0)
    })

    // Debug: Verificar contenido del FormData
    console.log('🔍 Contenido del FormData:')
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`)
      } else {
        console.log(`  ${key}:`, value)
      }
    }

    // Enviar archivos a la API
    // IMPORTANTE: No establecer Content-Type manualmente para FormData
    const response = await $api(apiUrl, {
      method: 'POST',
      body: formData,
      headers: {
        // NO establecer Content-Type aquí - el browser lo hace automáticamente para FormData
      }
    })

    console.log('✅ Respuesta de la API:', response)
    console.log('📋 Status de respuesta:', response.status || 'success')

    // Recargar la lista de archivos
    await loadFiles()

    // Cerrar modal
    closeDragDropDialog()

    console.log(`🎉 ${previewFiles.value.length} archivo(s) subido(s) exitosamente`)
    // $notify.success(`${previewFiles.value.length} archivo(s) subido(s) exitosamente`)

  } catch (error) {
    console.error('❌ Error al subir archivos:', error)
    console.error('🔍 Error completo:', {
      message: error.message,
      status: error.status,
      statusText: error.statusText,
      data: error.data,
      response: error.response
    })

    // Debug específico para errores de Laravel
    if (error.status === 422) {
      console.error('❌ Error de validación (422):', error.data)
    } else if (error.status === 413) {
      console.error('❌ Archivo demasiado grande (413)')
    } else if (error.status === 500) {
      console.error('❌ Error interno del servidor (500)')
    }

    // Mostrar error específico si está disponible
    const errorMessage = error.data?.message || error.response?.data?.message || error.message || 'Error desconocido al subir archivos'
    console.error('💥 Mensaje de error:', errorMessage)

    // $notify.error(`Error al subir archivos: ${errorMessage}`)
  } finally {
    uploadingFiles.value = false
  }
}

function closeDragDropDialog() {
  dragDropDialog.value = false
  isDragDetected.value = false
  isDragOver.value = false
  draggedFiles.value = []
  previewFiles.value = []
  uploadingFiles.value = false
  dragCounter.value = 0
}

function handleDragOver(e) {
  e.preventDefault()
  e.dataTransfer.dropEffect = 'copy'
  isDragOver.value = true
  console.log('🔄 Drag over modal')
}

function handleDragLeave(e) {
  // Solo cerrar si realmente salimos del área de drop
  if (!e.currentTarget.contains(e.relatedTarget)) {
    isDragOver.value = false
    console.log('👋 Drag leave modal')
  }
}

function checkDragLeave(e) {
  // Solo cerrar si realmente salimos del área de drop
  if (!e.currentTarget.contains(e.relatedTarget)) {
    isDragOver.value = false
  }
}

// Funciones de utilidad para archivos
function getFileExtension(filename) {
  return filename.split('.').pop().toLowerCase()
}

function isImageFile(type) {
  const imageTypes = ['jpg', 'jpeg', 'png', 'bmp', 'webp', 'svg']
  return imageTypes.includes(type?.toLowerCase())
}

function isVideoFile(type) {
  const videoTypes = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', 'm4v', '3gp']
  return videoTypes.includes(type?.toLowerCase())
}

function isAudioFile(type) {
  const audioTypes = ['mp3', 'wav', 'ogg', 'aac', 'm4a', 'flac', 'wma']
  return audioTypes.includes(type?.toLowerCase())
}

function isGifFile(type) {
  return type?.toLowerCase() === 'gif'
}

function isDocumentFile(type) {
  const documentTypes = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt']
  return documentTypes.includes(type?.toLowerCase())
}

function getFileIcon(type) {
  const iconMap = {
    pdf: 'ri-file-pdf-line',
    doc: 'ri-file-word-line',
    docx: 'ri-file-word-line',
    xls: 'ri-file-excel-line',
    xlsx: 'ri-file-excel-line',
    ppt: 'ri-file-ppt-line',
    pptx: 'ri-file-ppt-line',
    jpg: 'ri-image-line',
    jpeg: 'ri-image-line',
    png: 'ri-image-line',
    gif: 'ri-image-line',
    bmp: 'ri-image-line',
    webp: 'ri-image-line',
    svg: 'ri-image-line',
    mp3: 'ri-music-2-line',
    wav: 'ri-music-2-line',
    ogg: 'ri-music-2-line',
    aac: 'ri-music-2-line',
    m4a: 'ri-music-2-line',
    flac: 'ri-music-2-line',
    wma: 'ri-music-2-line',
    mp4: 'ri-video-line',
    avi: 'ri-video-line',
    mov: 'ri-video-line',
    zip: 'ri-file-zip-line',
    rar: 'ri-file-zip-line',
    txt: 'ri-file-text-line'
  }
  return iconMap[type?.toLowerCase()] || 'ri-file-line'
}

function getFileColor(type) {
  const colorMap = {
    pdf: 'error',
    doc: 'primary',
    docx: 'primary',
    xls: 'success',
    xlsx: 'success',
    ppt: 'warning',
    pptx: 'warning',
    jpg: 'info',
    jpeg: 'info',
    png: 'info',
    gif: 'info',
    bmp: 'info',
    webp: 'info',
    svg: 'info',
    mp3: 'purple',
    wav: 'purple',
    ogg: 'purple',
    aac: 'purple',
    m4a: 'purple',
    flac: 'purple',
    wma: 'purple',
    mp4: 'deep-purple',
    avi: 'deep-purple',
    mov: 'deep-purple',
    zip: 'grey',
    rar: 'grey',
    txt: 'brown'
  }
  return colorMap[type?.toLowerCase()] || 'default'
}

function formatFileSize(bytes) {
  if (!bytes) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Función para obtener iniciales
function getInitials(name) {
  if (!name) return 'U'

  const words = name.split(' ')
  if (words.length >= 2) {
    return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

// Función para obtener extensión de archivo desde nombre
function getFileExtensionFromName(filename) {
  if (!filename) return 'unknown'
  return filename.split('.').pop().toLowerCase()
}

// Función para truncar nombres de archivo
function truncateFileName(filename, maxLength = 25) {
  if (!filename || filename.length <= maxLength) return filename

  const extension = getFileExtensionFromName(filename)
  const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'))

  if (nameWithoutExt.length <= maxLength - extension.length - 4) {
    return filename
  }

  const truncatedName = nameWithoutExt.substring(0, maxLength - extension.length - 4)
  return `${truncatedName}...${extension}`
}

// Función para obtener URL de vista previa del archivo
function getFilePreviewUrl(file) {
  const fullUrl = `https://webhookapi.ngrok.app/storage/${file.path}`

  console.log('🖼️ Debug URL vista previa:', {
    archivo: file.original_name,
    path: file.path,
    fullUrl: fullUrl
  })

  return fullUrl
}

// Función para manejar errores de carga de imagen
function handleImageError(event) {
  console.warn('❌ Error al cargar imagen:', event.target.src)

  // Ocultar la imagen que falló
  event.target.style.display = 'none'

  // Buscar el contenedor padre y añadir un fallback
  const container = event.target.closest('.drive-preview-image, .drive-preview-gif')
  if (container && !container.querySelector('.image-error-fallback')) {
    const fallback = document.createElement('div')
    fallback.className = 'image-error-fallback'
    fallback.style.cssText = `
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #999;
      text-align: center;
      padding: 20px;
    `
    fallback.innerHTML = `
      <i class="ri-image-line" style="font-size: 48px; margin-bottom: 8px;"></i>
      <p style="font-size: 12px; margin: 0;">Vista previa no disponible</p>
    `
    container.appendChild(fallback)
  }
}

// Función para obtener nombre del usuario
function getUserName(file) {
  // Si el archivo tiene información del usuario directamente
  if (file.user && file.user.name) {
    const user = file.user
    const fullName = `${user.name} ${user.lastname || ''}`.trim()
    return fullName || 'Usuario desconocido'
  }

  // Fallback: buscar en la lista local de usuarios
  if (file.user_id) {
    const user = users.value.find(u => u.id === file.user_id)
    return user ? user.name : `Usuario ${file.user_id}`
  }

  return 'Usuario desconocido'
}

// Función para formatear fecha
function formatDate(dateString) {
  if (!dateString) return 'Fecha desconocida'

  try {
    // Laravel devuelve fechas en formato ISO con microsegundos: "2025-09-18T17:42:22.000000Z"
    const date = new Date(dateString)

    // Verificar si la fecha es válida
    if (isNaN(date.getTime())) {
      console.warn('Fecha inválida recibida:', dateString)
      return 'Fecha inválida'
    }

    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60))
    const diffMinutes = Math.floor(diffTime / (1000 * 60))

    // Mostrar diferentes formatos según el tiempo transcurrido
    if (diffMinutes < 1) {
      return 'Hace unos segundos'
    } else if (diffMinutes < 60) {
      return `Hace ${diffMinutes} minuto${diffMinutes > 1 ? 's' : ''}`
    } else if (diffHours < 24) {
      return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`
    } else if (diffDays === 0) {
      return 'Hoy'
    } else if (diffDays === 1) {
      return 'Ayer'
    } else if (diffDays < 7) {
      return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7)
      return `Hace ${weeks} semana${weeks > 1 ? 's' : ''}`
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30)
      return `Hace ${months} mes${months > 1 ? 'es' : ''}`
    } else {
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }
  } catch (error) {
    console.error('Error al formatear fecha:', error, 'Fecha recibida:', dateString)
    return 'Error en fecha'
  }
}

// Funciones para acciones de archivos
function previewLibraryFile(file) {
  console.log('👀 Acción en archivo:', file.original_name)

  const fileExtension = getFileExtensionFromName(file.original_name)

  // Si es una imagen, video, GIF o audio -> Abrir modal de vista previa
  if (isImageFile(fileExtension) || isVideoFile(fileExtension) || isGifFile(fileExtension) || isAudioFile(fileExtension)) {
    console.log('🖼️ Abriendo vista previa multimedia para:', file.original_name)
    currentPreviewFile.value = file
    mediaPreviewDialog.value = true
  }
  // Si es PDF -> Abrir en nueva pestaña
  else if (fileExtension === 'pdf') {
    console.log('📄 Abriendo PDF en nueva pestaña:', file.original_name)
    const pdfUrl = getFilePreviewUrl(file)
    window.open(pdfUrl, '_blank')
  }
  // Para cualquier otro archivo -> Descargar directamente
  else {
    console.log('⬇️ Descargando archivo directamente:', file.original_name)
    downloadFile(file)
  }
}

// Función para cerrar vista previa multimedia
function closeMediaPreview() {
  mediaPreviewDialog.value = false
  currentPreviewFile.value = null
}

function downloadFile(file) {
  console.log('⬇️ Descargando archivo:', file.original_name)
  // Crear URL de descarga
  const downloadUrl = `https://webhookapi.ngrok.app/storage/${file.path}`

  // Crear enlace temporal y hacer clic
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = file.original_name
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function copyFileUrl(file) {
  console.log('🔗 Copiando enlace del archivo:', file.original_name)
  const fileUrl = `https://webhookapi.ngrok.app/storage/${file.path}`

  navigator.clipboard.writeText(fileUrl).then(() => {
    console.log('✅ Enlace copiado al portapapeles')
    // $notify.success('Enlace copiado al portapapeles')
  }).catch(err => {
    console.error('❌ Error al copiar enlace:', err)
    // $notify.error('Error al copiar enlace')
  })
}

async function deleteFile(file) {
  console.log('🗑️ Eliminando archivo:', file.original_name)

  // Confirmar eliminación
  if (!confirm(`¿Estás seguro de que quieres eliminar "${file.original_name}"?`)) {
    return
  }

  try {
    await $api(`7e025288-69e4-4d2d-8e15-8816f0a839f7/library/${file.id}`, {
      method: 'DELETE'
    })

    console.log('✅ Archivo eliminado exitosamente')
    // $notify.success('Archivo eliminado exitosamente')

    // Recargar lista
    await loadFiles()
  } catch (error) {
    console.error('❌ Error al eliminar archivo:', error)
    // $notify.error('Error al eliminar archivo')
  }
}

// Función para abrir el diálogo de añadir archivo
function openAddFileDialog() {
  console.log('Abrir diálogo para añadir nuevo archivo')
  // Aquí se implementará la lógica para abrir el modal de subida
}

// Cargar archivos al montar el componente
onMounted(async () => {
  console.log('Componente Library montado, cargando archivos...')
  await loadFiles()

  // Añadir event listeners globales para drag & drop
  document.addEventListener('dragenter', handleGlobalDragEnter)
  document.addEventListener('dragleave', handleGlobalDragLeave)
  document.addEventListener('dragover', (e) => e.preventDefault())
  document.addEventListener('drop', (e) => e.preventDefault())

  // Cleanup al desmontar el componente
  return () => {
    document.removeEventListener('dragenter', handleGlobalDragEnter)
    document.removeEventListener('dragleave', handleGlobalDragLeave)
    document.removeEventListener('dragover', (e) => e.preventDefault())
    document.removeEventListener('drop', (e) => e.preventDefault())
  }
})
</script>

<style scoped>
/* Overlay para detectar drag global */
.drag-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9998;
  pointer-events: auto;
  background: transparent;
}

/* Modal de drag & drop */
.drag-drop-dialog {
  z-index: 9999;
}

.drag-drop-card {
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  background: rgba(var(--v-theme-surface), 0.95);
}

.drag-drop-content {
  position: relative;
}

/* Icono de upload animado */
.upload-icon {
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

/* Zona de drop */
.drop-zone {
  border: 2px dashed rgba(var(--v-theme-primary), 0.5);
  border-radius: 12px;
  padding: 32px 24px;
  transition: all 0.3s ease;
  cursor: pointer;
  background: rgba(var(--v-theme-primary), 0.03);
}

.drop-zone:hover,
.drop-zone-active {
  border-color: rgba(var(--v-theme-success), 0.8);
  background: rgba(var(--v-theme-success), 0.1);
  transform: scale(1.02);
}

.drop-zone-active {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(var(--v-theme-success), 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(var(--v-theme-success), 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(var(--v-theme-success), 0);
  }
}

/* Efectos hover y focus */
.drag-drop-card:hover {
  transform: translateY(-2px);
}

/* Estilos para vista previa */
.preview-section {
  min-height: 200px;
}

.single-file-preview .preview-container {
  max-height: 400px;
  overflow: hidden;
  border-radius: 12px;
  background: rgba(var(--v-theme-surface-variant), 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image,
.preview-gif {
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
  border-radius: 12px;
}

.preview-video {
  max-width: 100%;
  max-height: 400px;
  border-radius: 12px;
}

.preview-pdf {
  width: 100%;
  height: 400px;
  border-radius: 12px;
}

.audio-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.audio-container {
  text-align: center;
  padding: 40px 20px;
}

.preview-audio {
  width: 100%;
  max-width: 400px;
  margin-top: 16px;
}

.document-info,
.unsupported-preview {
  text-align: center;
  padding: 40px 20px;
}

.file-info {
  background: rgba(var(--v-theme-surface), 0.5);
  border-radius: 12px;
}

/* Grid para múltiples archivos */
.files-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.file-card {
  transition: all 0.2s ease;
  border-radius: 12px;
}

.file-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.file-thumbnail {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(var(--v-theme-surface-variant), 0.3);
}

.thumbnail-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
}

.thumbnail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.additional-files {
  text-align: center;
}

/* Estados de carga */
.upload-icon {
  animation: bounce 2s infinite;
}

/* Grid de archivos estilo Google Drive */
.drive-files-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.drive-file-card {
  transition: all 0.2s ease;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
}

.drive-file-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

/* Área de vista previa */
.drive-file-preview {
  position: relative;
  width: 100%;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--v-theme-surface-variant), 0.1);
  overflow: hidden;
}

/* Vista previa de imágenes */
.drive-preview-image,
.drive-preview-gif {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-img,
.preview-gif {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s ease;
}

.drive-file-card:hover .preview-img,
.drive-file-card:hover .preview-gif {
  transform: scale(1.05);
}

/* Vista previa de videos */
.drive-preview-video {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-icon {
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

/* Badge para GIFs */
.gif-badge {
  position: absolute;
  top: 8px;
  right: 8px;
}

/* Vista previa de PDFs */
.drive-preview-pdf,
.drive-preview-generic {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pdf-preview-container,
.generic-preview-container {
  text-align: center;
  padding: 20px;
}

.pdf-icon,
.generic-icon {
  margin-bottom: 8px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.pdf-label,
.generic-label {
  font-size: 12px;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.7);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Acciones del archivo */
.drive-file-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.drive-file-card:hover .drive-file-actions {
  opacity: 1;
}

.actions-btn {
  background: rgba(255, 255, 255, 0.9) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.actions-btn:hover {
  background: rgba(255, 255, 255, 1) !important;
}

/* Información del archivo */
.drive-file-info {
  background: rgba(var(--v-theme-surface), 1);
}

.drive-file-name {
  line-height: 1.3;
  height: 1.6em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.drive-file-meta {
  line-height: 1.2;
  opacity: 0.8;
}

/* Modal de vista previa multimedia */
.media-preview-dialog {
  z-index: 2000;
}

.media-preview-card {
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.media-preview-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  background: rgba(0, 0, 0, 0.05);
}

/* Vista previa de imágenes grandes */
.image-preview-large,
.gif-preview-large {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.preview-image-large,
.preview-gif-large {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* Vista previa de videos grandes */
.video-preview-large {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.preview-video-large {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* Vista previa de audio grandes */
.audio-preview-large {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.audio-container-large {
  text-align: center;
  max-width: 500px;
}

.preview-audio-large {
  width: 100%;
  max-width: 400px;
}

/* Transiciones suaves */
.preview-section,
.drop-zone-initial {
  transition: all 0.3s ease;
}

/* Área de drop mejorada */
.drop-area {
  position: relative;
  transition: all 0.3s ease;
}

.drop-area-active {
  background: rgba(var(--v-theme-success), 0.05);
  border-radius: 12px;
}

/* Overlay cuando se arrastra sobre vista previa */
.drop-overlay-preview {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(var(--v-theme-success), 0.1);
  border: 2px dashed rgba(var(--v-theme-success), 0.6);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  backdrop-filter: blur(4px);
}

.drop-overlay-content {
  text-align: center;
  background: rgba(var(--v-theme-surface), 0.9);
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Responsive */
@media (max-width: 768px) {
  .drag-drop-card {
    margin: 16px;
  }

  .upload-icon {
    font-size: 60px !important;
  }

  .drop-zone {
    padding: 24px 16px;
  }

  .files-grid {
    grid-template-columns: 1fr;
  }

  .files-display-grid {
    grid-template-columns: 1fr;
  }

  .drive-files-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 12px;
  }

  .drive-file-preview {
    height: 140px;
  }

  .single-file-preview .preview-container {
    max-height: 300px;
  }

  .preview-pdf {
    height: 300px;
  }
}

@media (max-width: 480px) {
  .files-grid {
    gap: 12px;
  }

  .file-card {
    padding: 12px !important;
  }

  .file-thumbnail {
    width: 40px;
    height: 40px;
  }

  .thumbnail-image {
    width: 40px;
    height: 40px;
  }

  .drive-files-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 8px;
  }

  .drive-file-preview {
    height: 120px;
  }

  .drive-file-info {
    padding: 8px !important;
  }

  .drive-file-actions {
    opacity: 1; /* Siempre visible en móvil */
  }

  /* Modal de vista previa en móvil */
  .media-preview-content {
    min-height: 300px;
  }

  .preview-image-large,
  .preview-gif-large,
  .preview-video-large {
    max-height: 50vh;
  }

  .audio-container-large {
    padding: 20px;
  }
}
</style>
