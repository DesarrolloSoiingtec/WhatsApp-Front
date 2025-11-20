<template>
  <div>
    <!-- Banner de notificaciones -->
    <VAlert
      v-if="showNotificationBanner"
      type="info"
      variant="tonal"
      class="notification-banner"
      closable
      @click:close="dismissNotificationBanner"
    >
      <template #prepend>
        <VIcon icon="ri-notification-line" />
      </template>

      <div class="notification-banner-content">
        <span class="notification-banner-text">
          ¿Quieres recibir notificaciones de nuevos mensajes?
        </span>
        <div class="notification-banner-actions">
          <VBtn
            size="small"
            color="primary"
            variant="flat"
            @click="requestNotificationPermission"
          >
            Activar
          </VBtn>
          <VBtn
            size="small"
            variant="text"
            @click="dismissNotificationBanner"
          >
            Más tarde
          </VBtn>
        </div>
      </div>
    </VAlert>

    <VCard
      class="whatsapp-chat-container mt-2"
      elevation="0"
    >
      <div class="app-container">
        <!-- Sidebar -->
        <div class="sidebar">
          <div class="sidebar-header">
            <div class="profile-section">
              <div class="user-info">
                <div class="user-name">
                  WhatsApp
                </div>
              </div>
            </div>
            <div class="header-actions">
              <VBtn
                icon
                variant="text"
                size="small"
                class="header-btn"
                @click="openNewChatModal"
              >
                <VIcon
                  icon="ri-chat-new-line"
                  size="20"
                />
              </VBtn>
              <div class="sidebar-options-container">
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  class="header-btn"
                  @click="showMenu = !showMenu"
                >
                  <VIcon
                    icon="ri-more-2-line"
                    size="20"
                  />
                </VBtn>
                
                <!-- Sidebar Options Dropdown -->
                <div
                  v-if="showMenu"
                  class="sidebar-options-dropdown"
                >
                  <div
                    class="option-item"
                    @click="handleSidebarOption('perfil')"
                  >
                    <VIcon
                      icon="ri-user-line"
                      size="16"
                    />
                    <span>Perfil</span>
                  </div>
                  <div
                    class="option-item"
                    @click="handleSidebarOption('configuracion')"
                  >
                    <VIcon
                      icon="ri-settings-3-line"
                      size="16"
                    />
                    <span>Configuración</span>
                  </div>
                  <div
                    class="option-item"
                    @click="handleSidebarOption('privacidad')"
                  >
                    <VIcon
                      icon="ri-shield-user-line"
                      size="16"
                    />
                    <span>Privacidad</span>
                  </div>
                  <div
                    class="option-item"
                    @click="handleSidebarOption('bloqueados')"
                  >
                    <VIcon
                      icon="ri-user-forbid-line"
                      size="16"
                    />
                    <span>Bloqueados</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="search-container">
            <VTextField
              v-model="searchText"
              placeholder="Buscar o empezar un chat nuevo"
              prepend-inner-icon="ri-search-line"
              variant="outlined"
              density="compact"
              rounded="lg"
              hide-details
              class="search-input"
            />
          </div>

          <!-- Píldoras de filtro -->
          <div class="filter-pills-container">
            <div class="filter-pills">
              <VChip
                :variant="activeFilter === 'all' ? 'flat' : 'outlined'"
                :color="activeFilter === 'all' ? 'primary' : 'default'"
                size="small"
                class="filter-pill"
                @click="setActiveFilter('all')"
              >
                Todos
              </VChip>
              
              <VChip
                :variant="activeFilter === 'unread' ? 'flat' : 'outlined'"
                :color="activeFilter === 'unread' ? 'primary' : 'default'"
                size="small"
                class="filter-pill"
                @click="setActiveFilter('unread')"
              >
                No leídos
              </VChip>
              
              <VChip
                :variant="activeFilter === 'tagged' ? 'flat' : 'outlined'"
                :color="activeFilter === 'tagged' ? 'primary' : 'default'"
                size="small"
                class="filter-pill"
                @click="setActiveFilter('tagged')"
              >
                Etiquetados
              </VChip>
              
              <VChip
                :variant="activeFilter === 'groups' ? 'flat' : 'outlined'"
                :color="activeFilter === 'groups' ? 'primary' : 'default'"
                size="small"
                class="filter-pill"
                @click="setActiveFilter('groups')"
              >
                Comunidad
              </VChip>
            </div>
          </div>

          <!-- Botón Crear Comunidad -->
          <div
            v-if="showCreateCommunityButton"
            class="create-community-container"
          >
            <VBtn
              variant="outlined"
              color="primary"
              size="small"
              prepend-icon="ri-add-line"
              class="create-community-btn"
              @click="createCommunity"
            >
              Crear comunidad
            </VBtn>
          </div>

          <div class="chats-list">
            <!-- Pantalla de carga inicial -->
            <ChatLoader 
              :is-initial-loading="isInitialLoading"
              :has-loaded-initial-data="hasLoadedInitialData"
            />
            
            <!-- Lista de chats normal -->
            <div
              v-for="conversation in conversationsList"
              v-show="!isInitialLoading || hasLoadedInitialData"
              :key="conversation.id"
              class="chat-item"
              :class="{ active: currentConversationId === conversation.id }"
              @click="openConversation(conversation)"
            >
              <VAvatar
                size="48"
                color="secondary"
                class="chat-avatar"
              >
                <span class="avatar-text">{{ getInitials(conversation.number, conversation) }}</span>
              </VAvatar>
              
              <div class="chat-info">
                <div class="chat-header">
                  <div class="chat-name">
                    {{ getDisplayName(conversation.number, conversation) }}
                  </div>
                  <div class="chat-time">
                    {{ getLastMessageTime(conversation) }}
                  </div>
                </div>
                <div class="chat-preview">
                  <span style="display: flex; align-items: center;">
                    <i v-if="getLastMessagePreview(conversation).icon" :class="getLastMessagePreview(conversation).icon" style="margin-right: 4px; font-size: 14px;"></i>
                    {{ getLastMessagePreview(conversation).text }}
                  </span>
                  <VBadge
                    v-if="getUnreadCount(conversation) > 0"
                    :content="getUnreadCount(conversation)"
                    color="primary"
                    inline
                    class="unread-badge"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Chat Area -->
        <div
          class="main-chat"
          :class="{ 'profile-open': profileModal || contactProfileModal || notesModal }"
        >
          <!-- Chat Overlay when profile is open -->
          <div
            v-if="profileModal"
            class="chat-overlay"
            @click="profileModal = false"
          />
          <div
            v-if="contactProfileModal"
            class="chat-overlay"
            @click="contactProfileModal = false"
          />
          <div
            v-if="notesModal"
            class="chat-overlay"
            @click="notesModal = false"
          />
          
          <!-- No chat selected -->
          <div
            v-if="!currentChat"
            class="no-chat-selected"
          >
            <div class="welcome-content">
              <!-- Imagen personalizada de la aplicación -->
              <div class="welcome-icon-container">
                <img
                  src="/images/svg/icono_verde.png"
                  alt="Logo de la aplicación"
                  class="welcome-image"
                />
              </div>
              <h2 class="welcome-title">
                Hermes Chat
              </h2>
              <p class="welcome-text">
                Envía y recibe mensajes sin mantener tu teléfono conectado.<br>
                Utiliza WhatsApp en hasta 4 dispositivos vinculados y 1 teléfono a la vez.
              </p>
            </div>
          </div>

          <!-- Chat area -->
          <div 
            v-else 
            class="chat-area"
            :class="{ 'drag-active': isDragActive }"
            @dragenter.prevent="handleDragEnter"
            @dragover.prevent="handleDragOver"
            @dragleave.prevent="handleDragLeave"
            @drop.prevent="handleDrop"
            @contextmenu.prevent="showContextMenu"
          >
            <!-- Chat header -->
            <div class="chat-header-main">
              <VAvatar
                size="40"
                color="primary"
                class="cursor-pointer"
                @click="openNewContactModal"
              >
                <span class="avatar-text small">{{ getInitials(currentChat) }}</span>
              </VAvatar>
              
              <div class="chat-contact-info">
                <div class="contact-name">
                  {{ getDisplayName(currentChat) }}
                </div>

                <!-- Etiquetas de la conversación -->
                <div v-if="currentConversationLabels.length > 0" class="conversation-labels">
                  <VChip
                    v-for="label in currentConversationLabels"
                    :key="label.id"
                    :style="{
                      backgroundColor: label.color + '20',
                      color: label.color,
                      border: `1px solid ${label.color}40`
                    }"
                    size="x-small"
                    class="mr-1 mb-1"
                  >
                    <VIcon
                      icon="ri-price-tag-3-fill"
                      :style="{ color: label.color }"
                      size="12"
                      start
                    />
                    {{ label.name }}
                  </VChip>
                </div>
              </div>
              
              <div class="chat-actions">
                <!-- Contador de tiempo -->
                <div class="time-counter-container">
                  <VChip
                    :text="formatTime(timeCounter)"
                    :color="isTimerRunning ? 'secondary' : 'primary'"
                    variant="flat"
                    size="small"
                    class="time-counter"
                    :title="'Tiempo transcurrido desde el inicio de sesión'"
                  />
                </div>

                <VBtn
                  ref="notificationButtonRef"
                  icon
                  variant="text"
                  size="small"
                  class="header-btn"
                  @click="toggleNotifications"
                  @mouseenter="showNotificationTooltipHandler"
                  @mouseleave="hideNotificationTooltip"
                >
                  <VIcon
                    icon="ri-notification-3-line"
                    size="20"
                  />
                </VBtn>
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  class="header-btn"
                  @click="toggleSearch"
                >
                  <VIcon
                    icon="ri-search-line"
                    size="20"
                  />
                </VBtn>
                <div class="chat-options-container">
                  <VBtn
                    icon
                    variant="text"
                    size="small"
                    class="header-btn"
                    @click="showChatOptions = !showChatOptions"
                  >
                    <VIcon
                      icon="ri-more-2-line"
                      size="20"
                    />
                  </VBtn>
                  
                  <!-- Chat Options Dropdown -->
                  <div
                    v-if="showChatOptions"
                    class="chat-options-dropdown"
                  >
                    <div
                      class="option-item"
                      @click="handleChatOption('etiquetar')"
                    >
                      <VIcon
                        icon="ri-price-tag-3-line"
                        size="16"
                      />
                      <span>Etiquetar</span>
                    </div>
                    <div
                      class="option-item"
                      @click="handleChatOption('transferir')"
                    >
                      <VIcon
                        icon="ri-share-forward-line"
                        size="16"
                      />
                      <span>Transferir</span>
                    </div>
                    <div
                      class="option-item"
                      @click="handleChatOption('compartir')"
                    >
                      <VIcon
                        icon="ri-share-line"
                        size="16"
                      />
                      <span>Compartir</span>
                    </div>
                    <div
                      class="option-item"
                      @click="handleChatOption('multimedia')"
                    >
                      <VIcon
                        icon="ri-file-list-3-line"
                        size="16"
                      />
                      <span>Multimedia</span>
                    </div>
                    <div
                      class="option-item option-danger"
                      @click="handleChatOption('finalizar')"
                    >
                      <VIcon
                        icon="ri-close-circle-line"
                        size="16"
                      />
                      <span>Finalizar chat</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Search Bar -->
            <div
              v-if="showSearchBar"
              class="search-bar"
            >
              <div class="search-input-container">
                <VTextField
                  v-model="searchQuery"
                  placeholder="Buscar mensajes..."
                  variant="outlined"
                  density="compact"
                  hide-details
                  class="search-field"
                  autofocus
                  @input="performSearch"
                  @keydown.enter="searchNext"
                  @keydown.esc="closeSearch"
                />
                <div
                  v-if="searchResults.length > 0"
                  class="search-counter"
                >
                  {{ currentSearchIndex + 1 }} de {{ searchResults.length }}
                </div>
              </div>
              
              <div class="search-navigation">
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  :disabled="searchResults.length === 0 || currentSearchIndex === 0"
                  @click="searchPrevious"
                >
                  <VIcon
                    icon="ri-arrow-up-s-line"
                    size="16"
                  />
                </VBtn>
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  :disabled="searchResults.length === 0 || currentSearchIndex === searchResults.length - 1"
                  @click="searchNext"
                >
                  <VIcon
                    icon="ri-arrow-down-s-line"
                    size="16"
                  />
                </VBtn>
                <VBtn
                  icon
                  variant="text"
                  size="small"
                  @click="closeSearch"
                >
                  <VIcon
                    icon="ri-close-line"
                    size="16"
                  />
                </VBtn>
              </div>
            </div>

            <!-- Messages container -->
            <div
              ref="messagesContainer"
              class="messages-container"
            >
              <!-- Loading screen -->
              <div v-if="loadingMessages" class="loading-messages">
                <VProgressCircular
                  indeterminate
                  color="primary"
                  size="64"
                />
                <div class="loading-text">Cargando mensajes...</div>
              </div>

              <template
                v-else
                v-for="(msg, index) in currentChatMessages"
                :key="msg.id"
              >
                <!-- Date separator -->
                <div 
                  v-if="shouldShowDateSeparator(msg, index)" 
                  class="date-separator"
                >
                  <div class="date-separator-line" />
                  <div class="date-separator-text">
                    {{ getDateSeparatorText(msg.timestamp) }}
                  </div>
                  <div class="date-separator-line" />
                </div>
                
                <div
                  :ref="el => setMessageRef(el, msg.id)"
                  class="message"
                  :class="{
                    outgoing: msg.outgoing,
                    incoming: !msg.outgoing,
                    'search-highlight': isSearchHighlighted(msg.id),
                    'search-current': isCurrentSearchResult(msg.id),
                    'media-only': msg.document && isVisualMedia(msg.document.type, msg.type_msg) && (!msg.body || !msg.body.trim()),
                    'document-only': msg.document && !isVisualMedia(msg.document.type, msg.type_msg) && (!msg.body || !msg.body.trim())
                  }"
                >
                  <div
                    class="message-bubble"
                    :class="{
                      'message-outgoing': msg.outgoing,
                      'message-incoming': !msg.outgoing,
                      'bubble-media-only': msg.document && isVisualMedia(msg.document.type, msg.type_msg) && (!msg.body || !msg.body.trim()),
                      'bubble-document-only': msg.document && !isVisualMedia(msg.document.type, msg.type_msg) && (!msg.body || !msg.body.trim())
                    }"
                  >
                    <div class="message-content">
                      <!-- Document Content -->
                      <div
                        v-if="msg.document"
                        class="message-document"
                        :class="{
                          'document-with-overlay': isVisualMedia(msg.document.type, msg.type_msg) && (!msg.body || !msg.body.trim())
                        }"
                      >
                        <!-- Audio Message Component -->
                        <AudioMessageComponent
                          v-if="isAudio(msg.document.type, msg.type_msg)"
                          :key="`audio-${msg.id}`"
                          :message="msg"
                          @play="(messageId) => handleAudioPlay(`audio-${messageId}`)"
                          @pause="(messageId) => handleAudioPause(`audio-${messageId}`)"
                          @ended="(messageId) => handleAudioEnded(`audio-${messageId}`)"
                        />

                        <!-- Image/Video/GIF display -->
                        <div
                          v-else-if="isVisualMedia(msg.document.type, msg.type_msg)"
                          class="media-container"
                          :class="{
                            'media-with-overlay': !msg.body || !msg.body.trim()
                          }"
                        >
                          <img
                            v-if="msg.type_msg === 'image' || msg.type_msg === 'gif'"
                            :src="getDocumentUrl(msg.document.path)"
                            :alt="msg.type_msg === 'gif' ? 'GIF' : 'Imagen'"
                            class="message-image"
                            @click="openImagePreview(getDocumentUrl(msg.document.path))"
                          >
                          <video
                            v-else-if="msg.type_msg === 'video'"
                            :src="getDocumentUrl(msg.document.path)"
                            class="message-video"
                            controls
                            preload="metadata"
                          />
                          
                          <!-- Overlay para imagen/video sin texto -->
                          <div
                            v-if="(!msg.body || !msg.body.trim()) && msg.outgoing"
                            class="media-overlay"
                          >
                            <div class="media-overlay-content">
                              <span class="message-time-overlay">{{ formatMessageTime(msg.timestamp) }}</span>
                              <VIcon
                                :icon="msg.isTemporary ? 'ri-time-line' : 'ri-check-double-line'"
                                size="14"
                                class="message-status-overlay"
                                :color="msg.isTemporary ? 'secondary' : (msg.read ? 'secondary' : 'default')"
                              />
                            </div>
                          </div>
                          
                          <!-- Overlay solo con hora para mensajes incoming sin texto -->
                          <div
                            v-if="(!msg.body || !msg.body.trim()) && !msg.outgoing"
                            class="media-overlay"
                          >
                            <div class="media-overlay-content">
                              <span class="message-time-overlay">{{ formatMessageTime(msg.timestamp) }}</span>
                            </div>
                          </div>
                        </div>
                        
                        <!-- Document download for other file types -->
                        <div
                          v-else
                          class="document-download"
                          :data-type="msg.document.type"
                          :class="{
                            'document-compact': !msg.body || !msg.body.trim(),
                            'document-incoming': !msg.outgoing
                          }"
                          @click="downloadDocument(getDocumentUrl(msg.document.path), getFileName(msg.document.path))"
                        >
                          <div class="document-info-new">
                            <!-- Layout con icono y contenido -->
                            <div class="document-layout">
                              <!-- Icono del documento con hover -->
                              <div class="document-icon-container">
                                <div class="document-icon-new">
                                  <VIcon
                                    :icon="getDocumentIcon(msg.document.type)"
                                    size="20"
                                    class="document-icon-default"
                                  />
                                  <VIcon
                                    icon="ri-download-line"
                                    size="20"
                                    class="document-icon-hover"
                                  />
                                </div>
                              </div>

                              <!-- Contenido del documento -->
                              <div class="document-content-new">
                                <div class="document-name-new">
                                  {{ getFileName(msg.document.path) }}
                                </div>

                                <!-- Footer con píldora y meta info alineados -->
                                <div class="document-bottom-row">
                                  <div class="document-size-new">
                                    {{ formatFileSize(msg.document.size) }}
                                  </div>

                                  <!-- Meta info en documentos sin texto -->
                                  <div
                                    v-if="(!msg.body || !msg.body.trim())"
                                    class="document-meta-inline"
                                  >
                                    <span class="message-time-compact">{{ formatMessageTime(msg.timestamp) }}</span>
                                    <VIcon
                                      v-if="msg.outgoing"
                                      :icon="msg.isTemporary ? 'ri-time-line' : 'ri-check-double-line'"
                                      size="12"
                                      class="message-status-compact"
                                      :color="msg.isTemporary ? 'secondary' : (msg.read ? 'secondary' : 'default')"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <!-- Text content -->
                      <div
                        v-if="msg.body && msg.body.trim()"
                        class="message-text-container"
                      >
                        <p class="message-text">
                          <span v-html="getDisplayText(msg.body, msg.id)" />
                          <span
                            v-if="shouldShowReadMore(msg.body)"
                            class="read-more-btn-inline"
                            @click="toggleMessageExpansion(msg.id)"
                          >
                            {{ getReadMoreButtonText(msg.id) }}
                          </span>
                        </p>

                        <!-- Meta info para mensajes de texto -->
                        <div class="message-meta">
                          <span class="message-time">{{ formatMessageTime(msg.timestamp) }}</span>
                          <VIcon
                            v-if="msg.outgoing"
                            :icon="msg.isTemporary ? 'ri-time-line' : 'ri-check-double-line'"
                            size="14"
                            class="message-status-inline"
                            :color="msg.isTemporary ? 'secondary' : (msg.read ? 'secondary' : 'default')"
                          />
                        </div>
                      </div>
                      
                      <!-- Meta info solo para mensajes de texto sin documentos -->
                      <div
                        v-if="(!msg.document || (msg.body && msg.body.trim())) && (!msg.body || !msg.body.trim()) && msg.outgoing"
                        class="message-status-only"
                      >
                        <VIcon 
                          icon="ri-check-double-line" 
                          size="14" 
                          class="message-status-icon"
                          :color="msg.read ? 'secondary' : 'default'"
                        />
                      </div>
                      
                    </div>

                    <!-- Botón de acción para mensajes enviados -->
                    <div
                      v-if="msg.outgoing"
                      class="message-action-button"
                    >
                      <VBtn
                        icon
                        size="small"
                        variant="text"
                        class="action-btn-exclamation"
                        @click="handleMessageAction(msg, $event)"
                      >
                        <VIcon
                          icon="ri-error-warning-line"
                          size="14"
                          class="action-icon"
                        />
                      </VBtn>
                    </div>
                  </div>
                </div>
              </template>
              
              <!-- Typing indicator -->
              <div
                v-if="isTyping"
                class="typing-indicator"
              >
                <VAvatar
                  size="24"
                  color="primary"
                >
                  <span class="avatar-text small">{{ getInitials(currentChat) }}</span>
                </VAvatar>
                <div class="typing-bubble">
                  <div class="typing-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>

            <!-- Input area -->
            <InputSendMessageComponent 
              v-model="messageText"
              :is-drag-active="isDragActive"
              :current-chat="currentChat"
              :user-id="userId"
              @send-message="sendMessage"
              @message-input="handleMessageInput"
              @file-selection="handleFileSelection"
              @file-option="handleFileOption"
              @response-selected="handleResponseSelected"
              @email-sent="handleEmailSent"
              @draft-saved="handleDraftSaved"
              @open-request-dialog="openRequestDialog"
              @open-email-dialog="openEmailDialog"
              @open-note-component="openNoteComponent"
            />
          </div>

          <!-- Componente de Perfil de Usuario -->
          <PerfilChatComponent v-model="profileModal" />

          <!-- Componente de Información del Contacto -->
          <ContactInfoComponent
            v-model="contactProfileModal"
            :contact="selectedContact"
            @contact-updated="handleContactUpdated"
            @open-notes="handleOpenNotes"
          />

          <!-- Componente de Notas del Contacto -->
          <NotesComponent
            v-model="notesModal"
            :contact="notesContact"
          />

          <!-- Componente de Previsualización de Archivos -->
          <PrevewArchiveComponent 
            v-model="showFilePreview"
            :file="previewFile"
            :file-url="previewFileUrl"
            :phone-number="currentChat ? limpiarNumero(currentChat) : ''"
            :user-id="userId"
            @send-file="handleSendFile"
            @close="closeFilePreview"
          />

          <!-- Menú Contextual -->
          <div
            v-if="showContextMenuFlag"
            ref="contextMenu"
            class="context-menu"
            :style="contextMenuStyle"
            @click.stop
          >
            <!-- Fila superior con 3 botones de iconos -->
            <div class="context-menu-icon-row">
              <div
                class="context-menu-icon-btn"
                title="Recargar mensajes"
                @click="handleContextOption('reload')"
              >
                <VIcon
                  icon="ri-refresh-line"
                  size="18"
                />
              </div>
              <div
                class="context-menu-icon-btn"
                title="Etiquetar"
                @click="handleContextOption('etiquetar')"
              >
                <VIcon
                  icon="ri-price-tag-3-line"
                  size="18"
                />
              </div>
              <div
                class="context-menu-icon-btn"
                title="Transferir"
                @click="handleContextOption('transferir')"
              >
                <VIcon
                  icon="ri-share-forward-line"
                  size="18"
                />
              </div>
            </div>

            <!-- Divider después de la fila de iconos -->
            <div class="context-menu-divider" />

            <!-- Opciones de menú con texto -->
            <div
              class="context-menu-item"
              @click="handleContextOption('info')"
            >
              <VIcon
                icon="ri-user-line"
                size="16"
              />
              <span>Info. del contacto</span>
            </div>
            <div
              class="context-menu-item"
              @click="handleContextOption('multimedia')"
            >
              <VIcon
                icon="ri-file-list-3-line"
                size="16"
              />
              <span>Multimedia</span>
            </div>
            <div
              class="context-menu-item"
              @click="handleContextOption('notas')"
            >
              <VIcon
                icon="ri-sticky-note-line"
                size="16"
              />
              <span>Notas del chat</span>
            </div>
            <div class="context-menu-divider" />
            <div
              class="context-menu-item context-menu-danger"
              @click="handleContextOption('finalizar')"
            >
              <VIcon
                icon="ri-close-circle-line"
                size="16"
              />
              <span>Finalizar Chat</span>
            </div>
          </div>

          <!-- Popup de información del usuario -->
          <div
            v-if="showUserInfoPopup && userInfoData"
            class="user-info-popup"
            :style="userInfoPopupStyle"
            @click.stop
          >
            <!-- Header del popup -->
            <div class="user-info-header">
              <VIcon
                icon="ri-user-line"
                size="16"
                color="primary"
              />
              <span class="user-info-title">Info. Remitente:</span>
              <VBtn
                icon
                variant="text"
                size="x-small"
                @click="closeUserInfoPopup"
              >
                <VIcon
                  icon="ri-close-line"
                  size="12"
                />
              </VBtn>
            </div>

            <!-- Contenido del popup -->
            <div class="user-info-content">
              <!-- Nombres -->
              <div class="user-info-item">
                <span class="user-info-label">Nombres:</span>
                <span class="user-info-value">{{ getUserFullNames(userInfoData) }}</span>
              </div>

              <!-- Apellidos -->
              <div class="user-info-item">
                <span class="user-info-label">Apellidos:</span>
                <span class="user-info-value">{{ getUserFullLastNames(userInfoData) }}</span>
              </div>

              <!-- Documento -->
              <div class="user-info-item">
                <span class="user-info-label">Doc:</span>
                <span class="user-info-value">{{ getUserDocument(userInfoData) }}</span>
              </div>

              <!-- Rol -->
              <div class="user-info-role">
                <VChip
                  color="primary"
                  size="small"
                  variant="flat"
                >
                  {{ userInfoData.role?.name || 'Sin rol' }}
                </VChip>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Componente de Nueva Conversación -->
      <NewChatComponent 
        v-model="newChatModal" 
        @chat-created="handleChatCreated"
      />

      <!-- Componente de Nuevo Contacto -->
      <NewContactComponent
        v-model="newContactModal"
        :current-phone="currentChat"
        @contact-created="handleContactCreated"
      />

      <!-- Componente de Nueva Comunidad -->
      <NewComunityComponent
        v-model="showCommunityModal"
      />

      <!-- Componente de Respuestas Rápidas -->
      <RequestComponent 
        v-model="showRequestDialog" 
        @response-selected="handleResponseSelected"
      />

      <!-- Componente de Redactar Email -->
      <SendMailComponent
        v-model="showEmailDialog"
        @email-sent="handleEmailSent"
        @draft-saved="handleDraftSaved"
      />

      <!-- Componente de Agregar Notas -->
      <VDialog
        v-model="showNoteComponent"
        max-width="800"
        persistent
      >
        <AddNoteComponent
          :user-id="userId"
          :current-chat="currentChat"
          :conversation-id="currentConversationId"
          @close="showNoteComponent = false"
          @note-added="handleNoteAdded"
          @note-updated="handleNoteUpdated"
          @note-deleted="handleNoteDeleted"
        />
      </VDialog>

      
      <!-- Modal de Previsualización de Imagen -->
      <VDialog 
        v-model="showImagePreview" 
        max-width="80vw" 
        max-height="80vh"
        class="image-preview-dialog"
      >
        <VCard class="image-preview-card">
          <VCardActions class="justify-end pa-2">
            <VBtn 
              icon 
              variant="text" 
              class="close-btn"
              @click="closeImagePreview"
            >
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardActions>
          <VCardText class="pa-0">
            <div class="image-preview-container">
              <img 
                :src="previewImageUrl" 
                alt="Imagen en pantalla completa"
                class="preview-image-full"
              >
            </div>
          </VCardText>
        </VCard>
      </VDialog>

      <!-- Componente Multimedia -->
      <MultimediaComponent
        v-model="showMultimediaDialog"
        :chat-id="currentConversationId?.toString() || ''"
      />

      <!-- Componente Transferir -->
      <TransferComponent
        v-model="showTransferDialog"
        :conversation-id="currentConversationId"
      />

      <!-- Componente Compartir -->
      <ShareComponent
        v-model="showShareDialog"
        :conversation-id="currentConversationId"
      />

      <!-- Modal de Etiquetas -->
      <VDialog
        v-model="showTagsDialog"
        max-width="500"
        persistent
      >
        <VCard>
          <VCardTitle class="d-flex justify-space-between align-center pa-4">
            <div class="d-flex align-center">
              <VIcon
                icon="ri-price-tag-3-line"
                color="primary"
                size="20"
                class="mr-2"
              />
              <span class="text-h6">Etiquetas de Conversación</span>
            </div>
            <VBtn
              icon
              variant="text"
              color="secondary"
              @click="closeTagsDialog"
            >
              <VIcon icon="ri-close-line" />
            </VBtn>
          </VCardTitle>

          <VDivider />

          <VCardText class="pa-4">
            <div v-if="loadingTags" class="text-center py-4">
              <VProgressCircular
                indeterminate
                color="primary"
                size="32"
              />
              <p class="mt-2 text-body-2">Cargando etiquetas...</p>
            </div>

            <div v-else>
              <div v-if="availableTags.length === 0">
                <p class="text-body-2 text-medium-emphasis text-center">
                  Etiquetas no disponibles
                </p>
              </div>

              <div v-else>
                <p class="text-body-2 mb-4 text-medium-emphasis">
                  Selecciona las etiquetas que deseas aplicar a esta conversación
                </p>

                <VSelect
                  v-model="selectedTags"
                  :items="availableTags"
                  item-title="name"
                  item-value="id"
                  label="Buscar y seleccionar etiquetas"
                  placeholder="Escribe para buscar etiquetas..."
                  variant="outlined"
                  multiple
                  chips
                  :loading="loadingTags"
                  return-object
                >
                <template #item="{ props, item }">
                  <VListItem v-bind="props">
                    <template #prepend>
                      <VIcon
                        icon="ri-price-tag-3-fill"
                        :style="{ color: item.raw.color }"
                        size="18"
                      />
                    </template>
                  </VListItem>
                </template>

                <template #chip="{ props, item }">
                  <VChip
                    v-bind="props"
                    :style="{
                      backgroundColor: item.raw.color + '20',
                      color: item.raw.color,
                      border: `1px solid ${item.raw.color}40`
                    }"
                    size="small"
                  >
                    <VIcon
                      icon="ri-price-tag-3-fill"
                      :style="{ color: item.raw.color }"
                      size="14"
                      start
                    />
                    {{ item.raw.name }}
                  </VChip>
                </template>

                <template #selection="{ item }">
                  <VChip
                    :style="{
                      backgroundColor: item.raw.color + '20',
                      color: item.raw.color,
                      border: `1px solid ${item.raw.color}40`
                    }"
                    size="small"
                    :closable="!isTagNonRemovable(item.raw)"
                    @click:close="removeTag(item.raw)"
                  >
                    <VIcon
                      icon="ri-price-tag-3-fill"
                      :style="{ color: item.raw.color }"
                      size="14"
                      start
                    />
                    {{ item.raw.name }}
                  </VChip>
                </template>
              </VSelect>

              <div v-if="selectedTags.length > 0" class="selected-tags-info mt-3">
                <p class="text-body-2 text-medium-emphasis">
                  {{ selectedTags.length }} etiqueta{{ selectedTags.length !== 1 ? 's' : '' }} seleccionada{{ selectedTags.length !== 1 ? 's' : '' }} para {{ getDisplayName(currentChat) }}
                </p>
              </div>
              </div>
            </div>
          </VCardText>

          <VDivider />

          <VCardActions class="pa-4">
            <VSpacer />
            <VBtn
              variant="outlined"
              color="secondary"
              @click="closeTagsDialog"
            >
              <VIcon
                start
                icon="ri-close-line"
              />
              Cancelar
            </VBtn>
            <VBtn
              color="primary"
              :disabled="loadingTags"
              @click="saveConversationTags"
            >
              <VIcon
                start
                icon="ri-save-line"
              />
              Guardar Etiquetas
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>

      <!-- Componente de Notificaciones y Recordatorios -->
      <NotificationsComponent
        v-model="showNotificationsDialog"
      />

      <!-- Tooltip de Notificaciones -->
      <NotificationTooltipComponent
        :show="showNotificationTooltip"
        :reminders="personalReminders"
        :position="tooltipPosition"
        :max-visible="3"
        @open-full-modal="openFullNotificationModal"
        @mouse-enter="cancelTooltipHide"
        @mouse-leave="hideNotificationTooltip"
      />
    </VCard>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import './chat.css'
import NewContactComponent from './newContact_Component.vue'
import NewChatComponent from './newChat_Component.vue'
import NewComunityComponent from './newComunity_Component.vue'
import RequestComponent from './request_Component.vue'
import ContactInfoComponent from './ContactInfo_Component.vue'
import NotesComponent from './notes_Component.vue'
import PerfilChatComponent from './perfilChat_Component.vue'
import PrevewArchiveComponent from './prevewArchive_Component.vue'
import SendMailComponent from './sendMail_Component.vue'
import ChatLoader from './chatLoader_Component.vue'
import InputSendMessageComponent from './inputSendMessage_Component.vue'
import MultimediaComponent from './multimedia_Component.vue'
import AddNoteComponent from './addNote_Component.vue'
import AudioMessageComponent from './audioMessage_Component.vue'
import NotificationsComponent from './notifications_Component.vue'
import NotificationTooltipComponent from './notificationTooltip_Component.vue'
import TransferComponent from './transfer_Component.vue'
import ShareComponent from './share_Component.vue'

// Obtener el user_id desde localStorage
let userId = ref(null)
try {
  const user = JSON.parse(localStorage.getItem('user'))

  userId.value = user?.id ? user.id.toString() : null
} catch (e) {
  userId.value = null
}

// Estados reactivos
const chats = ref({})
const currentChat = ref(null)
const currentConversationId = ref(null)
const messageText = ref('')
const searchText = ref('')
const activeFilter = ref('all') // 'all', 'unread', 'favorites'
const showCreateCommunityButton = ref(false) // Controla si mostrar el botón "Crear comunidad"
const showCommunityModal = ref(false) // Controla el diálogo de crear comunidad
const newChatNumber = ref('')
const newChatError = ref('')
const creatingChat = ref(false)
const showStatusOptions = ref(false)
const showMenu = ref(false)
const messagesContainer = ref(null)
const isTyping = ref(false)
const typingTimeout = ref(null)
const showEmailDialog = ref(false)
const showRequestDialog = ref(false)
const showNoteComponent = ref(false)
const noteText = ref('')
const showMultimediaDialog = ref(false)
const showTagsDialog = ref(false)
const showTransferDialog = ref(false)
const showShareDialog = ref(false)
const availableTags = ref([])
const selectedTagsInternal = ref([])
const loadingTags = ref(false)
const loadingMessages = ref(false)

// Computed property para controlar la selección de etiquetas
const selectedTags = computed({
  get: () => selectedTagsInternal.value,
  set: (newTags) => {
    console.log('selectedTags setter called')
    console.log('Current tags:', selectedTagsInternal.value)
    console.log('New tags:', newTags)

    // Separar etiquetas removibles y no removibles del estado actual
    const nonRemovableTags = []
    const removableTags = []

    selectedTagsInternal.value.forEach(tag => {
      const isNonRemovable = (tag.function != null) || (tag.user_id != null)
      console.log(`Tag ${tag.name}: function=${tag.function}, user_id=${tag.user_id}, isNonRemovable=${isNonRemovable}`)
      if (isNonRemovable) {
        nonRemovableTags.push(tag)
      } else {
        removableTags.push(tag)
      }
    })

    console.log('Non-removable tags that MUST stay in original order:', nonRemovableTags)

    // Obtener solo las etiquetas removibles del nuevo array
    const nonRemovableIds = nonRemovableTags.map(t => t.id)
    const newRemovableTags = newTags.filter(tag => !nonRemovableIds.includes(tag.id))

    console.log('New removable tags:', newRemovableTags)

    // Construir el array final: primero las no removibles en su orden original, luego las removibles
    const finalTags = [...nonRemovableTags, ...newRemovableTags]

    console.log('Final tags with preserved order:', finalTags)
    selectedTagsInternal.value = finalTags
  }
})
const showNotificationsDialog = ref(false)

// Variables para el tooltip de notificaciones
const showNotificationTooltip = ref(false)
const notificationButtonRef = ref(null)
const tooltipPosition = ref({ top: 0, left: 0, right: 0 })

// Variables para el contador de tiempo
const timeCounter = ref(0)
const timeInterval = ref(null)
const isTimerRunning = ref(false)

// Datos de ejemplo para recordatorios (luego podrían venir de una API)
const personalReminders = ref([
  {
    id: 1,
    name: 'Reunión con equipo',
    priority: 'Alta',
    category: 'Trabajo',
    date: new Date().toISOString().split('T')[0], // Fecha de hoy
    time: '10:00',
    description: 'Revisión semanal del proyecto'
  },
  {
    id: 2,
    name: 'Cita médica',
    priority: 'Media',
    category: 'Salud',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Mañana
    time: '14:30',
    description: 'Control anual'
  },
  {
    id: 3,
    name: 'Revisar documentos',
    priority: 'Urgente',
    category: 'Trabajo',
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Pasado mañana
    time: '09:00',
    description: 'Documentos del proyecto X'
  }
])

// Datos inicializados correctamente

// Variables para drag & drop
const isDragActive = ref(false)
const showFilePreview = ref(false)
const previewFile = ref(null)
const previewFileUrl = ref('')

// Nuevas variables para el polling
const pollingInterval = ref(null)
const pollingTime = 3000 // 3 segundos entre peticiones
const isPolling = ref(false)

// Variables para controlar la primera carga
const isInitialLoading = ref(true)
const hasLoadedInitialData = ref(false)

// Estado para guardar las conversaciones del servidor
const conversations = ref([])

// Variables para el modal de perfil
const profileModal = ref(false)

// Variables para control global de audio
const currentlyPlayingAudioId = ref(null)
const audioInstances = ref(new Map())

// Variables para el modal de nuevo contacto - simplificadas
const newContactModal = ref(false)

// Variables para notificaciones de Windows
const notificationsEnabled = ref(false)
const lastMessageCounts = ref({})
const notifiedMessages = ref(new Set()) // IDs de mensajes ya notificados
const notificationDebounce = ref(null) // Debounce para agrupar notificaciones
const showNotificationBanner = ref(false)
const newChatModal = ref(false)
const contactProfileModal = ref(false)
const selectedContact = ref(null)
const notesModal = ref(false)
const notesContact = ref(null)

// Nueva función para abrir el modal de perfil
function openProfileModal() {
  // Cerrar modal de contacto si está abierto
  contactProfileModal.value = false
  selectedContact.value = null
  
  profileModal.value = true
}

// Función para verificar si un número tiene contacto
function hasContact(numero) {
  const cleanNumber = limpiarNumero(numero)
  const foundConversation = conversations.value.find(conv => conv.number === cleanNumber)
  
  return foundConversation && foundConversation.contact_name
}

// Función para cambiar el filtro activo
function setActiveFilter(filter) {
  activeFilter.value = filter
  // Mostrar el botón "Crear comunidad" solo cuando el filtro es "groups" (Comunidad)
  showCreateCommunityButton.value = filter === 'groups'
}

// Función para crear una nueva comunidad
function createCommunity() {
  showCommunityModal.value = true
}

// Funciones simplificadas para abrir los modales
function openNewContactModal() {
  if (!currentChat.value) return
  
  // Cerrar modal de perfil de usuario si está abierto
  profileModal.value = false
  
  const cleanNumber = limpiarNumero(currentChat.value)
  const conversation = conversations.value.find(conv => conv.number === cleanNumber)
  
  // Si tiene contacto, abrir modal de perfil del contacto
  if (conversation && conversation.contact_name) {
    selectedContact.value = conversation
    contactProfileModal.value = true
  } else {
    // Si no tiene contacto, abrir modal para añadir contacto
    newContactModal.value = true
  }
}

function openNewChatModal() {
  // Cerrar modales de perfil si están abiertos
  profileModal.value = false
  contactProfileModal.value = false
  selectedContact.value = null
  
  newChatModal.value = true
}

// Función para manejar cuando se crea un contacto
function handleContactCreated(contactData) {
  console.log('Contacto creado desde el componente:', contactData)
  
  // Crear chat con el nuevo contacto
  const numeroCompleto = contactData.phone.replace(/^\+/, '') + '@s.whatsapp.net'
  if (!chats.value[numeroCompleto]) {
    chats.value[numeroCompleto] = []
  }
  currentChat.value = numeroCompleto
}

// Nueva función para manejar cuando se crea un chat
function handleChatCreated(chatData) {
  console.log('Chat creado desde el componente:', chatData)
  
  if (!chats.value[chatData.formattedNumber]) {
    chats.value[chatData.formattedNumber] = []
  }
  
  currentChat.value = chatData.formattedNumber
}

// Función para manejar actualización del contacto desde el componente
function handleContactUpdated(updatedContact) {
  console.log('Contacto actualizado:', updatedContact)

  // Actualizar el contacto seleccionado
  selectedContact.value = updatedContact

  // Buscar y actualizar el contacto en la lista de conversaciones
  const conversationIndex = conversations.value.findIndex(conv => conv.number === updatedContact.number)
  if (conversationIndex !== -1) {
    conversations.value[conversationIndex] = { ...conversations.value[conversationIndex], ...updatedContact }
  }
}

// Nueva función para manejar apertura de notas
function handleOpenNotes(contact) {
  console.log('Abriendo notas para el contacto:', contact.contact_name)

  // Cerrar modal de perfil de contacto
  contactProfileModal.value = false
  selectedContact.value = null

  // Abrir modal de notas
  notesContact.value = contact
  notesModal.value = true
}

// Función para obtener mensajes desde el servidor
async function fetchMessages() {
  if (isPolling.value) return // Evitar peticiones simultáneas

  isPolling.value = true
  try {
    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/get/messages`, {
      method: 'GET',
    })

    const data = await (response.json ? response.json() : response)

    console.log('Respuesta del request:', data)

    if (data && data.success) {
      // Detectar nuevos mensajes antes de procesar
      detectNewMessages(data.data.data)

      // Validar si el chat abierto sigue existiendo en el request
      if (currentChat.value && currentConversationId.value) {
        const currentNumber = limpiarNumero(currentChat.value)
        const chatStillExists = data.data.data.some(conv => conv.number === currentNumber)

        if (!chatStillExists) {
          // El chat ya no existe en el request, cerrarlo
          currentChat.value = null
          currentConversationId.value = null
        }
      }

      // Éxito: procesa las conversaciones
      conversations.value = data.data.data
      processConversations(data.data.data)
      
      // Marcar como carga inicial completada
      if (isInitialLoading.value && !hasLoadedInitialData.value) {
        // Pequeño delay para mostrar el loading un momento
        setTimeout(() => {
          hasLoadedInitialData.value = true
          isInitialLoading.value = false
        }, 800)
      }
    } else {
      // Error real del backend
      console.error('Error en la respuesta del backend:', data)
      
      // En caso de error, también ocultar el loading inicial
      if (isInitialLoading.value && !hasLoadedInitialData.value) {
        setTimeout(() => {
          hasLoadedInitialData.value = true
          isInitialLoading.value = false
        }, 1000)
      }
    }
  } catch (error) {
    console.error('Error en la petición de mensajes:', error)
    
    // En caso de error, también ocultar el loading inicial
    if (isInitialLoading.value && !hasLoadedInitialData.value) {
      setTimeout(() => {
        hasLoadedInitialData.value = true
        isInitialLoading.value = false
      }, 1000)
    }
  } finally {
    isPolling.value = false
  }
}

// Funciones para notificaciones de Windows
function checkNotificationStatus() {
  if (!('Notification' in window)) {
    console.log('Este navegador no soporta notificaciones')
    return
  }

  if (Notification.permission === 'granted') {
    notificationsEnabled.value = true
    showNotificationBanner.value = false
  } else if (Notification.permission === 'default') {
    // Mostrar banner para solicitar permisos
    showNotificationBanner.value = true
  } else {
    // Permisos denegados
    showNotificationBanner.value = false
  }
}

async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('Este navegador no soporta notificaciones')
    return false
  }

  if (Notification.permission === 'granted') {
    notificationsEnabled.value = true
    showNotificationBanner.value = false
    return true
  }

  if (Notification.permission !== 'denied') {
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        notificationsEnabled.value = true
        showNotificationBanner.value = false

        // Mostrar notificación de confirmación
        sendWindowsNotification(
          'Notificaciones activadas',
          'Ahora recibirás notificaciones de nuevos mensajes',
          null
        )
        return true
      } else {
        showNotificationBanner.value = false
      }
    } catch (error) {
      console.error('Error al solicitar permisos:', error)
    }
  }

  console.log('Permisos de notificación denegados')
  return false
}

// Función para ocultar el banner sin solicitar permisos
function dismissNotificationBanner() {
  showNotificationBanner.value = false
}

// Función para enviar notificación de Windows
function sendWindowsNotification(title, body, contact) {
  if (!notificationsEnabled.value) return

  try {
    const notification = new Notification(title, {
      body: body,
      icon: '/favicon.ico', // Puedes cambiar por el logo de tu app
      badge: '/favicon.ico',
      tag: 'whatsapp-message', // Evita notificaciones duplicadas
      requireInteraction: false,
      silent: false,
    })

    // Configurar eventos de la notificación
    notification.onclick = function() {
      // Enfocar la ventana del navegador
      window.focus()

      // Si tienes el contacto, seleccionarlo automáticamente
      if (contact) {
        selectChat(contact.number + '@s.whatsapp.net')
      }

      // Cerrar la notificación
      notification.close()
    }

    notification.onerror = function(error) {
      console.error('Error en notificación:', error)
    }

    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
      notification.close()
    }, 5000)

  } catch (error) {
    console.error('Error al enviar notificación:', error)
  }
}

// Función mejorada para detectar nuevos mensajes con deduplicación y filtro contextual
function detectNewMessages(conversationsData) {
  // Solo notificar si la ventana no está en foco o si está minimizada
  const shouldNotify = document.hidden || !document.hasFocus()

  if (!shouldNotify) return

  const pendingNotifications = []

  // Obtener el número de la conversación activa actual (sin @s.whatsapp.net)
  const activeConversationNumber = currentChat.value ? limpiarNumero(currentChat.value) : null

  conversationsData.forEach(conversation => {
    const phoneNumber = conversation.number
    const currentMessages = conversation.messages || []
    const lastCount = lastMessageCounts.value[phoneNumber] || 0

    // Si hay más mensajes que antes, revisar cuáles son nuevos
    if (currentMessages.length > lastCount && hasLoadedInitialData.value && lastCount > 0) {
      // Obtener solo los mensajes nuevos (los últimos N mensajes)
      const newMessages = currentMessages.slice(lastCount)

      newMessages.forEach(message => {
        const messageId = message.wamid || message.id

        // Verificar que sea mensaje entrante y no haya sido notificado antes
        if (!message.outgoing &&
            messageId &&
            !notifiedMessages.value.has(messageId)) {

          // 🎯 FILTRO CONTEXTUAL: Solo notificar si NO es la conversación activa
          const isActiveConversation = activeConversationNumber === phoneNumber

          if (!isActiveConversation) {
            // Marcar como notificado inmediatamente
            notifiedMessages.value.add(messageId)

            const contactName = conversation.contact_name || phoneNumber
            const messageText = message.body || 'Archivo multimedia'
            const truncatedText = messageText.length > 50
              ? messageText.substring(0, 50) + '...'
              : messageText

            pendingNotifications.push({
              title: `Nuevo mensaje de ${contactName}`,
              body: truncatedText,
              conversation: conversation,
              messageId: messageId
            })

            console.log(`💬 Nuevo mensaje detectado de ${contactName}: ${truncatedText}`)
          } else {
            // Marcar como notificado pero no enviar notificación (usuario ya está viendo la conversación)
            notifiedMessages.value.add(messageId)
            console.log(`👁️ Mensaje de ${conversation.contact_name || phoneNumber} en conversación activa - no notificar`)
          }
        }
      })
    }

    // Actualizar el contador de mensajes
    lastMessageCounts.value[phoneNumber] = currentMessages.length
  })

  // Enviar notificaciones con debounce para evitar spam
  if (pendingNotifications.length > 0) {
    debouncedNotifications(pendingNotifications)
  }
}

// Función con debounce para agrupar notificaciones
function debouncedNotifications(notifications) {
  // Limpiar timeout anterior si existe
  if (notificationDebounce.value) {
    clearTimeout(notificationDebounce.value)
  }

  // Agrupar notificaciones por contacto
  const groupedNotifications = {}
  notifications.forEach(notif => {
    const key = notif.conversation.number
    if (!groupedNotifications[key]) {
      groupedNotifications[key] = {
        contact: notif.conversation.contact_name || notif.conversation.number,
        messages: [],
        conversation: notif.conversation
      }
    }
    groupedNotifications[key].messages.push(notif.body)
  })

  // Esperar 1 segundo para agrupar posibles mensajes adicionales
  notificationDebounce.value = setTimeout(() => {
    Object.values(groupedNotifications).forEach(group => {
      const title = group.messages.length > 1
        ? `${group.messages.length} mensajes nuevos de ${group.contact}`
        : `Nuevo mensaje de ${group.contact}`

      const body = group.messages.length > 1
        ? group.messages.slice(0, 2).join('\n') + (group.messages.length > 2 ? '\n...' : '')
        : group.messages[0]

      sendWindowsNotification(title, body, group.conversation)
    })
  }, 1000)
}

// Función para limpiar mensajes notificados antiguos (optimización de memoria)
function cleanupOldNotifications() {
  // Mantener solo los últimos 1000 IDs de mensajes notificados
  if (notifiedMessages.value.size > 1000) {
    const messageIds = Array.from(notifiedMessages.value)
    const toKeep = messageIds.slice(-500) // Mantener solo los últimos 500
    notifiedMessages.value = new Set(toKeep)
  }
}

// Función de prueba para notificaciones (temporal para debugging)
window.testNotification = function() {
  console.log('🧪 Probando notificación manualmente...')
  console.log('Estado actual:', {
    notificationsEnabled: notificationsEnabled.value,
    permission: Notification.permission,
    hasLoadedInitialData: hasLoadedInitialData.value,
    notifiedMessages: notifiedMessages.value.size,
    currentChat: currentChat.value,
    activeConversationNumber: currentChat.value ? limpiarNumero(currentChat.value) : null,
    windowFocused: !document.hidden && document.hasFocus()
  })

  sendWindowsNotification(
    'Prueba de Notificación',
    'Esta es una notificación de prueba para verificar que funcione correctamente',
    null
  )
}

// Función adicional para simular mensaje de un contacto específico (debugging)
window.simulateMessage = function(phoneNumber, contactName = null, messageText = 'Mensaje de prueba') {
  console.log(`🧪 Simulando mensaje de ${contactName || phoneNumber}...`)

  const activeConversationNumber = currentChat.value ? limpiarNumero(currentChat.value) : null
  const isActiveConversation = activeConversationNumber === phoneNumber

  console.log('Estado de simulación:', {
    phoneNumber,
    contactName,
    activeConversationNumber,
    isActiveConversation,
    windowFocused: !document.hidden && document.hasFocus()
  })

  if (!isActiveConversation && (!document.hidden && document.hasFocus())) {
    console.log('❌ No se enviará notificación: ventana en foco')
    return
  }

  if (isActiveConversation) {
    console.log('👁️ No se enviará notificación: conversación activa')
    return
  }

  sendWindowsNotification(
    `Nuevo mensaje de ${contactName || phoneNumber}`,
    messageText,
    { number: phoneNumber, contact_name: contactName }
  )
}

// Funciones para el contador de tiempo
function startTimer() {
  if (!isTimerRunning.value) {
    isTimerRunning.value = true
    timeInterval.value = setInterval(() => {
      timeCounter.value++
    }, 1000)
  }
}

function stopTimer() {
  if (isTimerRunning.value) {
    isTimerRunning.value = false
    if (timeInterval.value) {
      clearInterval(timeInterval.value)
      timeInterval.value = null
    }
  }
}

function resetTimer() {
  stopTimer()
  timeCounter.value = 0
}

function toggleTimer() {
  if (isTimerRunning.value) {
    stopTimer()
  } else {
    startTimer()
  }
}

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  } else {
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
}

// Función para procesar las conversaciones recibidas
function processConversations(conversationsData) {
  conversationsData.forEach(conversation => {
    const phoneNumber = conversation.number + '@s.whatsapp.net'
    
    // Si no existe la conversación, crearla
    if (!chats.value[phoneNumber]) {
      chats.value[phoneNumber] = []
    }
    
    // Crear un mapa de mensajes existentes por ID
    const existingMessages = {}
    const temporaryMessages = []
    
    chats.value[phoneNumber].forEach(msg => {
      if (msg.id) {
        if (msg.isTemporary) {
          // Guardar mensajes temporales aparte
          temporaryMessages.push(msg)
        } else {
          existingMessages[msg.id] = msg
        }
      }
    })
    
    // Array para los mensajes procesados del servidor
    const serverMessages = []
    
    if (conversation.messages && conversation.messages.length > 0) {
      conversation.messages.forEach(msg => {
        const messageId = msg.id || msg.wamid
        
        // Si el mensaje ya existe localmente, preservarlo con actualizaciones
        if (existingMessages[messageId]) {
          existingMessages[messageId].read = msg.read || existingMessages[messageId].read
          serverMessages.push(existingMessages[messageId])
        } else {
          // Es un mensaje nuevo del servidor
          const isOutgoing = msg.from !== conversation.number || 
                            (userId.value && msg.user_id === userId.value) ||
                            (msg.direction && msg.direction === 'outgoing')
          
          serverMessages.push({
            id: messageId,
            numericId: msg.id, // Agregar el ID numérico por separado
            wamid: msg.wamid, // Agregar el wamid por separado
            from: msg.from,
            body: msg.body,
            outgoing: isOutgoing,
            timestamp: new Date(msg.created_at),
            created_at: msg.created_at, // Preservar el created_at original
            read: msg.read || false,
            conversation_id: msg.conversation_id,
            tempId: msg.temp_id || null, // Preservar el temp_id si viene del servidor
            document: msg.document || null, // Agregar información del documento
            type_msg: msg.type_msg || 'text', // Tipo de mensaje
          })
        }
      })
    }
    
    // Combinar mensajes del servidor con mensajes temporales locales
    // Los temporales se mantienen hasta que el servidor los confirme
    const allMessages = [...serverMessages]
    
    // Agregar mensajes temporales que aún no han sido confirmados
    temporaryMessages.forEach(tempMsg => {
      // Verificar que el mensaje temporal no esté duplicado o reemplazado
      const isDuplicate = serverMessages.some(serverMsg => {
        const timeDiff = Math.abs(new Date(serverMsg.timestamp) - new Date(tempMsg.timestamp))
        
        // 1. Duplicado exacto (mismo cuerpo)
        if (serverMsg.body === tempMsg.body && 
            serverMsg.outgoing === tempMsg.outgoing &&
            timeDiff < 5000) {
          return true
        }
        
        // 2. Mensaje reemplazado por tempId (para traducciones y otros comandos)
        if (serverMsg.tempId && serverMsg.tempId === tempMsg.id) {
          return true
        }
        
        // 3. Mensaje outgoing en ventana de tiempo cercana (posible traducción u otro comando)
        if (serverMsg.outgoing === tempMsg.outgoing && 
            serverMsg.outgoing === true && 
            timeDiff < 10000) { // 10 segundos para comandos que pueden tomar más tiempo
          return true
        }
        
        return false
      })
      
      if (!isDuplicate) {
        allMessages.push(tempMsg)
      }
    })
    
    // Actualizar los mensajes de la conversación
    chats.value[phoneNumber] = allMessages
    
    // Ordenar por fecha
    chats.value[phoneNumber].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
  })
}

// Computed properties
const conversationsList = computed(() => {
  // Filtrar conversaciones de tipo "status" primero
  let filteredConversations = conversations.value.filter(conversation =>
    conversation.number !== 'status'
  )

  // Aplicar filtro por categoría primero
  switch (activeFilter.value) {
  case 'unread':
    // Filtrar conversaciones que tengan exactamente 1 etiqueta y que esa etiqueta tenga id = 1
    filteredConversations = filteredConversations.filter(conversation => {
      const labels = conversation.labels || []
      return labels.length === 1 && labels[0].id === 1
    })
    break
  case 'tagged':
    // Para etiquetados, filtrar por conversaciones que tienen etiquetas
    filteredConversations = filteredConversations.filter(conversation =>
      conversation.labels && conversation.labels.length > 0,
    )
    break
  case 'groups':
    // Para comunidad, no mostrar ninguna conversación, solo el botón "Crear comunidad"
    filteredConversations = []
    break
  case 'all':
  default:
    // Mostrar todas las conversaciones
    break
  }
  
  // Aplicar filtro de búsqueda si hay texto
  if (searchText.value && searchText.value.trim() !== '') {
    filteredConversations = filteredConversations.filter(conversation => {
      const searchTerm = searchText.value.toLowerCase()
      const contactName = conversation.contact_name ? conversation.contact_name.toLowerCase() : ''
      const phoneNumber = conversation.number.toLowerCase()
      
      return contactName.includes(searchTerm) || phoneNumber.includes(searchTerm)
    })
  }
  
  return filteredConversations
})

const currentChatMessages = computed(() => {
  if (!currentChat.value || !chats.value[currentChat.value]) {
    return []
  }

  return chats.value[currentChat.value]
})

// Computed para obtener las etiquetas de la conversación actual
const currentConversationLabels = computed(() => {
  if (!currentConversationId.value) return []

  // Buscar la conversación actual en conversationsList
  const conversation = conversationsList.value.find(conv => conv.id === currentConversationId.value)

  // Usar conversation_labels si existe (contiene created_at para ordenar)
  if (conversation && conversation.conversation_labels && Array.isArray(conversation.conversation_labels)) {
    // Ordenar por created_at (más antigua primero)
    return conversation.conversation_labels
      .slice()
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map(item => item.label)
  }

  // Fallback a labels si conversation_labels no existe
  if (conversation && conversation.labels && Array.isArray(conversation.labels)) {
    return conversation.labels
  }

  return []
})

// Métodos de utilidad
function limpiarNumero(numero) {
  return numero.replace('@s.whatsapp.net', '').replace(':', '')
}

// Nueva función para obtener el nombre a mostrar (contacto o número)
function getDisplayName(numero, conversation = null) {
  // Si tenemos una conversación específica, usar su información de contacto
  if (conversation && conversation.contact_name) {
    return conversation.contact_name
  }
  
  // Si no tenemos conversación específica, buscar en la lista de conversaciones
  const cleanNumber = limpiarNumero(numero)
  const foundConversation = conversations.value.find(conv => conv.number === cleanNumber)
  
  if (foundConversation && foundConversation.contact_name) {
    return foundConversation.contact_name
  }
  
  // Si no hay información de contacto, mostrar el número limpio
  return cleanNumber
}

function esNumeroValido(numero) {
  return /^\d{10,15}@s\.whatsapp\.net$/.test(numero)
}

function getInitials(numero, conversation = null) {
  const displayName = getDisplayName(numero, conversation)
  
  // Si es un nombre de contacto (contiene letras), tomar las primeras dos letras
  if (displayName && /[a-zA-Z]/.test(displayName)) {
    const words = displayName.split(' ')
    if (words.length >= 2) {
      return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
    }
    
    return displayName.substring(0, 2).toUpperCase()
  }
  
  // Si es un número, tomar los primeros dos dígitos
  return displayName.substring(0, 2).toUpperCase()
}

// Función mejorada para formatear tiempo de mensajes individuales (solo hora)
function formatMessageTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  
  return date.toLocaleTimeString('es-ES', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false, // Cambiar a true si quieres formato AM/PM
  })
}

function getMessageStatusIcon(msg) {
  if (!msg.outgoing) return null
  
  if (msg.failed) {
    return { icon: 'ri-error-warning-line', color: 'error' }
  } else if (msg.isTemporary) {
    return { icon: 'ri-time-line', color: 'default' } // Reloj = enviando
  } else if (msg.read) {
    return { icon: 'ri-check-double-line', color: 'primary' } // Doble check azul
  } else {
    return { icon: 'ri-check-double-line', color: 'default' } // Doble check gris
  }
}

// Función para formatear la hora en el preview del chat (mantener la existente pero mejorada)
function getLastMessageTime(conversation) {
  if (!conversation.messages || conversation.messages.length === 0) return ''
  const lastMsg = conversation.messages[conversation.messages.length - 1]
  const date = new Date(lastMsg.created_at)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  
  if (messageDate.getTime() === today.getTime()) {
    // Hoy - mostrar hora
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false,
    })
  } else if (messageDate.getTime() === today.getTime() - 86400000) {
    // Ayer
    return 'Ayer'
  } else {
    // Otra fecha
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit', 
    })
  }
}

// Función para obtener el preview del último mensaje
function getLastMessagePreview(conversation) {
  if (!conversation.messages || conversation.messages.length === 0) return { text: 'No hay mensajes', icon: null }

  const lastMsg = conversation.messages[conversation.messages.length - 1]
  const isOutgoing = lastMsg.from !== conversation.number
  const prefix = isOutgoing ? 'Tú: ' : ''

  // Mostrar iconos para diferentes tipos de mensajes multimedia
  switch(lastMsg.type_msg) {
    case 'image':
      return { text: `${prefix}Imagen`, icon: 'ri-image-line' }
    case 'audio':
      return { text: `${prefix}Audio`, icon: 'ri-mic-line' }
    case 'document':
      return { text: `${prefix}Documento`, icon: 'ri-file-text-line' }
    case 'video':
      return { text: `${prefix}Video`, icon: 'ri-video-line' }
    default:
      // Para mensajes de texto normales
      const preview = `${prefix}${lastMsg.body}`
      return {
        text: preview.length > 35 ? preview.substring(0, 35) + '...' : preview,
        icon: null
      }
  }
}

// Función para obtener el conteo de mensajes no leídos
function getUnreadCount(conversation) {
  if (!conversation.messages) return 0
  
  return conversation.messages.filter(msg => !msg.read && msg.from === conversation.number).length
}

// Nueva función para determinar si mostrar separador de fecha
function shouldShowDateSeparator(message, index) {
  if (index === 0) return true // Primer mensaje siempre tiene separador
  
  const currentMsg = new Date(message.timestamp)
  const previousMsg = new Date(currentChatMessages.value[index - 1].timestamp)
  
  // Comparar solo la fecha (sin hora)
  const currentDate = new Date(currentMsg.getFullYear(), currentMsg.getMonth(), currentMsg.getDate())
  const previousDate = new Date(previousMsg.getFullYear(), previousMsg.getMonth(), previousMsg.getDate())
  
  return currentDate.getTime() !== previousDate.getTime()
}

// Nueva función para obtener el texto del separador de fecha
function getDateSeparatorText(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  
  const diffTime = today.getTime() - messageDate.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return 'Hoy'
  } else if (diffDays === 1) {
    return 'Ayer'
  } else if (diffDays <= 7) {
    return date.toLocaleDateString('es-ES', { weekday: 'long' })
  } else {
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'long',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    })
  }
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

async function sendMessage() {
  const message = messageText.value.trim()
  
  if (!currentChat.value || !message) return

  const cleanNumber = currentChat.value.replace('@s.whatsapp.net', '')

  if (!chats.value[currentChat.value]) {
    chats.value[currentChat.value] = []
  }
  
  // Procesar comandos del mensaje
  const processedMessage = processMessageCommands(message)
  const cleanMessage = processedMessage.cleanMessage
  const commands = processedMessage.commands
  
  // Verificar que aún hay contenido después de procesar comandos
  if (!cleanMessage.trim()) return
  
  // Crear un ID temporal único
  const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  // Crear el mensaje con ID temporal y marca de tiempo precisa
  const newMessage = {
    id: tempId,
    from: cleanNumber,
    body: cleanMessage, // Usar el mensaje limpio sin comandos
    outgoing: true,
    timestamp: new Date(),
    read: false,
    isTemporary: true, // Importante: marcar como temporal
    commands: commands, // Agregar comandos como metadata
  }
  
  chats.value[currentChat.value].push(newMessage)
  messageText.value = ''
  
  nextTick(() => {
    scrollToBottom()
  })

  try {
    // Preparar el cuerpo de la petición
    const requestBody = { 
      number: cleanNumber, 
      message: cleanMessage, // Enviar el mensaje limpio
      user_id: userId.value,
      tempId: tempId,
    }
    
    // Agregar comandos si existen
    if (Object.keys(commands).length > 0) {
      requestBody.commands = commands
    }
    
    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/send`, {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })

    const data = await (response.json ? response.json() : response)
    if (!data || !data.success) {
      throw new Error('Error al enviar mensaje')
    }
    
    // Si el servidor devuelve el wamid del mensaje, actualizar
    if (data.wamid || data.messageId) {
      const messageIndex = chats.value[currentChat.value].findIndex(m => m.id === tempId)
      if (messageIndex !== -1) {
        // Para mensajes con comandos de traducción, el servidor procesará y devolverá la traducción
        // En este caso, no actualizamos el mensaje local aquí, sino que esperamos el polling
        // que recibirá la traducción con el temp_id correspondiente
        
        if (!commands.translate) {
          // Para mensajes normales (sin comandos), actualizar normalmente
          chats.value[currentChat.value][messageIndex].id = data.wamid || data.messageId
          chats.value[currentChat.value][messageIndex].isTemporary = false
          
          // Opcional: actualizar el estado de lectura si el servidor lo proporciona
          if (data.read !== undefined) {
            chats.value[currentChat.value][messageIndex].read = data.read
          }
        } else {
          // Para mensajes con comandos (como traducir), mantener el mensaje temporal
          // hasta que llegue la respuesta procesada del servidor
          console.log('Mensaje con comando enviado, esperando respuesta procesada del servidor...')
        }
      }
    }
    
    // Opcional: Si quieres forzar una actualización inmediata después de enviar
    // setTimeout(() => {
    //   fetchMessages()
    // }, 500)
    
  } catch (error) {
    console.error('Error enviando mensaje:', error)


    // Marcar el mensaje como fallido
    const messageIndex = chats.value[currentChat.value].findIndex(m => m.id === tempId)
    if (messageIndex !== -1) {
      chats.value[currentChat.value][messageIndex].failed = true
      chats.value[currentChat.value][messageIndex].isTemporary = false
    }
  }
}


// Función para manejar la selección de archivos desde el explorador
function handleFileSelection(event) {
  const files = event.target.files

  if (files.length > 0) {
    const file = files[0]

    showFilePreview.value = true
    previewFile.value = file

    if (file && file.type.startsWith('image/')) {
      if (file.isFromLibrary) {
        // Para archivos de biblioteca, usar la URL del servidor
        previewFileUrl.value = `https://webhookapi.ngrok.app/storage/${file.path}`
      } else {
        // Para archivos normales, crear blob URL
        previewFileUrl.value = URL.createObjectURL(file)
      }
    }

    console.log('Archivo seleccionado:', file.isFromLibrary ? 'desde biblioteca' : 'desde explorador', file.name)
  }
}

// Funciones para drag & drop
function handleDragEnter(e) {
  e.preventDefault()
  e.stopPropagation()
  isDragActive.value = true
}

function handleDragOver(e) {
  e.preventDefault()
  e.stopPropagation()
}

function handleDragLeave(e) {
  e.preventDefault()
  e.stopPropagation()

  // Solo desactivar si sale completamente del área de drag
  if (!e.currentTarget.contains(e.relatedTarget)) {
    isDragActive.value = false
  }
}

function handleDrop(e) {
  e.preventDefault()
  e.stopPropagation()
  isDragActive.value = false
  
  const files = e.dataTransfer.files
  if (files.length > 0) {
    const file = files[0] // Tomar solo el primer archivo

    showFilePreview.value = true
    previewFile.value = file
    
    // Si es una imagen, crear URL de previsualización
    if (file && file.type.startsWith('image/')) {
      previewFileUrl.value = URL.createObjectURL(file)
    }
  }
}

// Función para cerrar el modal de previsualización
function closeFilePreview() {
  showFilePreview.value = false
  previewFile.value = null
  if (previewFileUrl.value) {
    URL.revokeObjectURL(previewFileUrl.value)
    previewFileUrl.value = ''
  }
}

// Función para manejar el envío de archivo desde el componente
async function handleSendFile(data) {
  if (!data || !data.file || !currentChat.value) return
  
  try {
    // Aquí puedes agregar la lógica para enviar el archivo al servidor
    console.log('Enviando archivo:', data.file.name)
    if (data.message) {
      console.log('Con mensaje:', data.message)
    }
    
    // Simular envío (reemplazar con la lógica real)
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Cerrar el modal después del envío exitoso
    closeFilePreview()
    
  } catch (error) {
    console.error('Error enviando archivo:', error)
    alert('Error al enviar el archivo')
  }
}


// Pausar/reanudar el polling según la visibilidad de la página
function handleVisibilityChange() {
  if (document.hidden) {
    if (pollingInterval.value) {
      clearInterval(pollingInterval.value)
      pollingInterval.value = null
    }
  } else {
    if (!pollingInterval.value) {
      fetchMessages()
      pollingInterval.value = setInterval(fetchMessages, pollingTime)
    }
  }
}

// Variables para la búsqueda
const showSearchBar = ref(false)
const searchQuery = ref('')
const searchResults = ref([])
const currentSearchIndex = ref(-1)
const messageRefs = ref({})

// Funciones para la búsqueda
function toggleSearch() {
  showSearchBar.value = !showSearchBar.value
  if (!showSearchBar.value) {
    closeSearch()
  }
}

// Función para notificaciones
function toggleNotifications() {
  showNotificationsDialog.value = !showNotificationsDialog.value
}

// Funciones para el tooltip de notificaciones
function showNotificationTooltipHandler(event) {
  if (notificationButtonRef.value) {
    const rect = notificationButtonRef.value.$el ? notificationButtonRef.value.$el.getBoundingClientRect() : notificationButtonRef.value.getBoundingClientRect()
    tooltipPosition.value = {
      top: rect.top,
      left: rect.left,
      right: rect.right
    }
  } else {
    // Fallback usando el evento
    const rect = event.currentTarget.getBoundingClientRect()
    tooltipPosition.value = {
      top: rect.top,
      left: rect.left,
      right: rect.right
    }
  }
  showNotificationTooltip.value = true
}

let tooltipTimeout = null

function hideNotificationTooltip() {
  // Agregar un pequeño delay para permitir que el mouse se mueva al tooltip
  tooltipTimeout = setTimeout(() => {
    showNotificationTooltip.value = false
  }, 150)
}

function cancelTooltipHide() {
  if (tooltipTimeout) {
    clearTimeout(tooltipTimeout)
    tooltipTimeout = null
  }
}

function openFullNotificationModal() {
  hideNotificationTooltip()
  showNotificationsDialog.value = true
}

function closeSearch() {
  showSearchBar.value = false
  searchQuery.value = ''
  searchResults.value = []
  currentSearchIndex.value = -1
}

function searchNext() {
  if (searchResults.value.length === 0) return
  
  if (currentSearchIndex.value < searchResults.value.length - 1) {
    currentSearchIndex.value++
    scrollToSearchResult(currentSearchIndex.value)
  }
}

function searchPrevious() {
  if (searchResults.value.length === 0) return
  
  if (currentSearchIndex.value > 0) {
    currentSearchIndex.value--
    scrollToSearchResult(currentSearchIndex.value)
  }
}

function scrollToSearchResult(index) {
  if (index < 0 || index >= searchResults.value.length) return
  
  const result = searchResults.value[index]
  const messageElement = messageRefs.value[result.messageId]
  
  if (messageElement && messagesContainer.value) {
    messageElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }
}

function isSearchHighlighted(messageId) {
  return searchResults.value.some(result => result.messageId === messageId)
}

function getHighlightedText(text, messageId) {
  if (!searchQuery.value.trim() || !isSearchHighlighted(messageId)) {
    return text
  }
  
  const query = searchQuery.value.trim()
  const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi')
  
  return text.replace(regex, '<mark class="search-highlight-text">$1</mark>')
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Lifecycle hooks
onMounted(() => {
  fetchMessages()
  pollingInterval.value = setInterval(fetchMessages, pollingTime)
  document.addEventListener('visibilitychange', handleVisibilityChange)

  // Verificar estado de permisos sin solicitarlos
  checkNotificationStatus()
})

onUnmounted(() => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
  }
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

watch(() => currentChatMessages.value.length, () => {
  nextTick(() => {
    scrollToBottom()
  })
})

// Función para marcar mensajes como leídos
async function markMessagesAsRead(conversation) {
  if (!conversation || !conversation.messages) {
    return
  }

  // Filtrar mensajes no leídos que no sean enviados por el usuario actual
  const unreadMessageIds = conversation.messages
    .filter(msg => !msg.read && msg.from === conversation.number)
    .map(msg => msg.id)

  // Si no hay mensajes por marcar como leídos, no hacer nada
  if (unreadMessageIds.length === 0) {
    return
  }

  try {
    console.log('Marcando mensajes como leídos:', unreadMessageIds)

    const requestBody = {
      message_ids: unreadMessageIds
    }

    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/tick/read`, {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })

    const data = await (response.json ? response.json() : response)

    if (data && data.success) {
      console.log('Mensajes marcados como leídos exitosamente')

      // Actualizar el estado local de los mensajes
      const phoneNumber = conversation.number + '@s.whatsapp.net'
      if (chats.value[phoneNumber]) {
        chats.value[phoneNumber].forEach(msg => {
          if (unreadMessageIds.includes(msg.id)) {
            msg.read = true
          }
        })
      }

      // También actualizar en la lista de conversaciones
      conversation.messages.forEach(msg => {
        if (unreadMessageIds.includes(msg.id)) {
          msg.read = true
        }
      })
    } else {
      console.error('Error al marcar mensajes como leídos:', data)
    }
  } catch (error) {
    console.error('Error en la petición para marcar mensajes como leídos:', error)
  }
}

// Limpiar búsqueda al cambiar de chat
async function openConversation(conversation) {
  closeSearch() // Cerrar búsqueda al cambiar de chat

  // Pausar todos los audios al cambiar de conversación
  pauseAllAudios()

  // Cerrar todos los modales al cambiar de chat
  profileModal.value = false // Cerrar modal de perfil de usuario
  contactProfileModal.value = false // Cerrar modal de perfil del contacto
  selectedContact.value = null // Limpiar contacto seleccionado
  notesModal.value = false // Cerrar modal de notas
  notesContact.value = null // Limpiar contacto de notas

  // Activar pantalla de carga
  loadingMessages.value = true

  currentConversationId.value = conversation.id
  currentChat.value = conversation.number + '@s.whatsapp.net'

  // Marcar mensajes como leídos al abrir la conversación
  await markMessagesAsRead(conversation)

  // Esperar mínimo 1 segundo para mostrar la pantalla de carga
  const startTime = Date.now()

  await nextTick()

  // Esperar a que las imágenes se carguen
  const images = messagesContainer.value?.querySelectorAll('img')
  if (images && images.length > 0) {
    const imagePromises = Array.from(images).map(img => {
      if (img.complete) return Promise.resolve()
      return new Promise(resolve => {
        img.onload = resolve
        img.onerror = resolve
      })
    })
    await Promise.all(imagePromises)
  }

  // Calcular tiempo restante para completar 1 segundo
  const elapsedTime = Date.now() - startTime
  const remainingTime = Math.max(0, 1000 - elapsedTime)

  // Esperar el tiempo restante
  if (remainingTime > 0) {
    await new Promise(resolve => setTimeout(resolve, remainingTime))
  }

  loadingMessages.value = false
  await nextTick()
  scrollToBottom()
}

function performSearch() {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    currentSearchIndex.value = -1
    
    return
  }

  const query = searchQuery.value.toLowerCase()
  const results = []

  currentChatMessages.value.forEach((message, index) => {
    if (message.body.toLowerCase().includes(query)) {
      results.push({
        messageId: message.id,
        index: index,
        message: message,
      })
    }
  })

  searchResults.value = results
  currentSearchIndex.value = results.length > 0 ? 0 : -1
  
  if (results.length > 0) {
    scrollToSearchResult(0)
  }
}

function setMessageRef(el, messageId) {
  if (el) {
    messageRefs.value[messageId] = el
  }
}

function isCurrentSearchResult(messageId) {
  if (currentSearchIndex.value === -1) return false
  
  return searchResults.value[currentSearchIndex.value]?.messageId === messageId
}

// Variable para el dropdown de opciones del chat
const showChatOptions = ref(false)

// Variables para el menú contextual
const showContextMenuFlag = ref(false)
const contextMenuStyle = ref({})
const contextMenu = ref(null)

// Variables para el popup de información del usuario
const showUserInfoPopup = ref(false)
const userInfoPopupStyle = ref({})
const userInfoData = ref(null)


// Función mejorada para manejar input de mensajes
function handleMessageInput(event) {
  handleTyping()
}

// Nueva función para manejar selección de respuesta rápida
function handleResponseSelected(responseText) {
  messageText.value = responseText
}

// Función para abrir el modal de respuestas rápidas
function openRequestDialog() {
  showRequestDialog.value = true
}

// Función para abrir el modal de email
function openEmailDialog() {
  showEmailDialog.value = true
}

// Función para abrir el componente de notas
function openNoteComponent() {
  showNoteComponent.value = true
}

// Funciones para manejar etiquetas
async function openTagsDialog() {
  if (!currentConversationId.value) return

  showTagsDialog.value = true
  await loadTags()
  await loadCurrentConversationTags()
}

async function loadTags() {
  loadingTags.value = true

  try {
    console.info('Iniciando petición para cargar etiquetas...')

    const response = await $api(`8586e553-b98d-458f-84cc-e3ef40ede03d/labels/forAgent`, {
      method: 'GET'
    })

    console.info('Respuesta recibida de la API de etiquetas:', response)

    // Verificar si response es directamente un array o está anidado
    let apiLabels = []

    if (Array.isArray(response)) {
      apiLabels = response
      console.info('Response de etiquetas es directamente un array')
    } else if (response && response.data && Array.isArray(response.data)) {
      apiLabels = response.data
      console.info('Datos de etiquetas están en response.data')
    } else if (response && response.labels && Array.isArray(response.labels)) {
      apiLabels = response.labels
      console.info('Datos de etiquetas están en response.labels')
    } else {
      console.warn('No se encontraron datos de etiquetas en la respuesta')
      console.info('Estructura de response etiquetas:', Object.keys(response || {}))
      return
    }

    console.info('Array de etiquetas:', apiLabels)
    console.info('Número de etiquetas:', apiLabels.length)

    if (apiLabels.length > 0) {
      // Mapear las etiquetas de la API al formato que necesita el componente
      availableTags.value = apiLabels.map(label => ({
        id: label.id,
        name: label.name,
        color: label.color || '#2196F3', // Color por defecto si no viene
        description: label.description
      }))

      console.info(`Se cargaron ${apiLabels.length} etiquetas exitosamente`)
      console.info('Etiquetas mapeadas:', availableTags.value)
    } else {
      console.warn('No hay etiquetas para cargar')
      availableTags.value = []
    }

  } catch (error) {
    console.error('Error al cargar etiquetas:', error)
    console.error('Detalles del error de etiquetas:', error.response || error.message)
    // En caso de error, dejar vacío
    availableTags.value = []
  } finally {
    loadingTags.value = false
  }
}

async function loadCurrentConversationTags() {
  if (!currentConversationId.value) return

  try {
    // Obtener las etiquetas actuales de la conversación desde los datos que ya tenemos
    const currentLabels = currentConversationLabels.value

    console.log('Etiquetas actuales de la conversación:', currentLabels)

    // Preseleccionar las etiquetas que ya están asignadas
    selectedTagsInternal.value = [...currentLabels]

  } catch (error) {
    console.error('Error al cargar etiquetas de la conversación:', error)
    selectedTagsInternal.value = []
  }
}

function isTagNonRemovable(tag) {
  return (tag.function != null) || (tag.user_id != null)
}


function removeTag(tag) {
  // No permitir remover etiquetas que tengan function o user_id
  if (isTagNonRemovable(tag)) {
    return
  }

  const index = selectedTagsInternal.value.findIndex(t => t.id === tag.id)
  if (index > -1) {
    selectedTagsInternal.value.splice(index, 1)
  }
}

async function saveConversationTags() {
  if (!currentConversationId.value) return

  try {
    console.log('Guardando etiquetas para conversación:', currentConversationId.value)
    console.log('Etiquetas seleccionadas:', selectedTags.value)

    // Obtener todos los IDs de las etiquetas seleccionadas
    const labelIds = selectedTags.value.map(tag => tag.id)
    console.log('IDs de etiquetas a enviar:', labelIds)

    const response = await $api(`2f5197c7-201e-4d0c-8e62-0e52bacc4c86/addLabel`, {
      method: 'POST',
      body: {
        conversationId: currentConversationId.value,
        labelIds: labelIds
      }
    })

    console.log('Etiquetas guardadas exitosamente:', response)

    showTagsDialog.value = false
    console.log('Todas las etiquetas guardadas exitosamente')
  } catch (error) {
    console.error('Error al guardar etiquetas:', error)
    alert(`Error al guardar etiquetas: ${error.message || error}`)
  }
}

function closeTagsDialog() {
  showTagsDialog.value = false
  selectedTagsInternal.value = []
}

// Funciones para manejar eventos del componente AddNote
function handleNoteAdded(note) {
  console.log('Nota agregada:', note)
  // Aquí puedes agregar lógica adicional si es necesaria
}

function handleNoteUpdated(note) {
  console.log('Nota actualizada:', note)
  // Aquí puedes agregar lógica adicional si es necesaria
}

function handleNoteDeleted(note) {
  console.log('Nota eliminada:', note)
  // Aquí puedes agregar lógica adicional si es necesaria
}

// Función para guardar la nota
function saveNote() {
  if (!noteText.value.trim() || !currentChat.value) return
  
  console.log('Guardando nota para el chat:', currentChat.value)
  console.log('Contenido de la nota:', noteText.value)
  
  // Aquí puedes agregar la lógica para guardar la nota en el backend
  // Por ejemplo, enviar a una API o guardar localmente
  
  // Limpiar y cerrar el modal
  noteText.value = ''
  showNoteDialog.value = false
  
  // Mostrar confirmación (opcional)
  console.log('Nota guardada exitosamente')
}

// Funciones para manejar eventos del componente de email
function handleEmailSent(emailData) {
  console.log('Email enviado:', emailData)
}

function handleDraftSaved(draftData) {
  console.log('Borrador guardado:', draftData)
}

// Función para procesar comandos en el mensaje
function processMessageCommands(messageText) {
  const result = {
    cleanMessage: messageText,
    commands: {},
  }
  
  // Lista local de idiomas para procesamiento de comandos
  const availableLanguages = [
    { code: 'en', name: 'inglés', nativeName: 'English' },
    { code: 'es', name: 'español', nativeName: 'Español' },
    { code: 'fr', name: 'francés', nativeName: 'Français' },
    { code: 'de', name: 'alemán', nativeName: 'Deutsch' },
    { code: 'it', name: 'italiano', nativeName: 'Italiano' },
    { code: 'pt', name: 'portugués', nativeName: 'Português' },
    { code: 'zh', name: 'chino', nativeName: '中文' },
    { code: 'ja', name: 'japonés', nativeName: '日本語' },
    { code: 'ko', name: 'coreano', nativeName: '한국어' },
    { code: 'ar', name: 'árabe', nativeName: 'العربية' },
  ]
  
  // Detectar comando @traducir
  const translatePattern = /@traducir\s+([a-záéíóúñü]+)\s+/i
  const translateMatch = messageText.match(translatePattern)
  
  if (translateMatch) {
    const languageName = translateMatch[1].toLowerCase()
    
    // Buscar el idioma en nuestra lista
    const selectedLanguage = availableLanguages.find(lang => 
      lang.name.toLowerCase() === languageName,
    )
    
    if (selectedLanguage) {
      // Agregar comando a metadata
      result.commands.translate = {
        targetLanguage: selectedLanguage.code,
        languageName: selectedLanguage.name,
        nativeName: selectedLanguage.nativeName,
      }
      
      // Remover el comando del mensaje
      result.cleanMessage = messageText.replace(translatePattern, '').trim()
    }
  }
  
  return result
}

// Función mejorada para manejar typing (mantener la funcionalidad existente)
function handleTyping() {
  if (typingTimeout.value) clearTimeout(typingTimeout.value)
  
  typingTimeout.value = setTimeout(() => {
    isTyping.value = false
  }, 1000)
}

// Función para manejar las opciones del chat
async function handleChatOption(option) {
  showChatOptions.value = false

  switch (option) {
  case 'etiquetar':
    console.log('Etiquetando conversación...')
    openTagsDialog()
    break
  case 'transferir':
    console.log('Transfiriendo conversación...')
    showTransferDialog.value = true
    break
  case 'compartir':
    console.log('Compartiendo conversación...')
    showShareDialog.value = true
    break
  case 'multimedia':
    console.log('Abriendo multimedia del chat:', currentConversationId.value)
    showMultimediaDialog.value = true
    break
  case 'finalizar':
    console.log('Finalizando chat...')
    await finishConversation()
    break
  default:
    console.log(`Opción ${option} no reconocida`)
  }
}

// Función para finalizar conversación
async function finishConversation() {
  if (!currentConversationId.value) {
    console.error('No hay conversación activa para finalizar')

return
  }

  try {
    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/finish/conversation`, {
      method: 'POST',
      body: {
        conversationId: currentConversationId.value,
      },
    })

    console.log('Conversación finalizada exitosamente:', response)

    if (response.success) {
      // Cerrar el chat actual
      currentChat.value = null
      currentConversationId.value = null
    }
  } catch (error) {
    console.error('Error al finalizar la conversación:', error)
  }
}

// Función para manejar las opciones de archivos
function handleFileOption(option) {
  switch (option) {
  case 'equipo':
    console.log('Abriendo explorador desde este equipo...')

    // El componente maneja internamente el file explorer
    break
  case 'biblioteca':
    console.log('Abriendo biblioteca...')
    break
  default:
    console.log(`Opción de archivo ${option} no reconocida`)
  }
}

// Función para manejar las opciones de la sidebar
function handleSidebarOption(option) {
  showMenu.value = false
  
  switch (option) {
  case 'perfil':
    openProfileModal()
    break
  case 'configuracion':
    console.log('Abriendo configuración...')

    // Aquí puedes agregar la lógica para abrir configuración
    break
  case 'privacidad':
    console.log('Abriendo privacidad...')

    // Aquí puedes agregar la lógica para abrir privacidad
    break
  case 'bloqueados':
    console.log('Abriendo usuarios bloqueados...')

    // Aquí puedes agregar la lógica para ver usuarios bloqueados
    break
  default:
    console.log(`Opción de sidebar ${option} no reconocida`)
  }
}

// Funciones para manejo de documentos
function getDocumentUrl(path) {
  return `https://webhookapi.ngrok.app/storage/${path}`
}

// Función auxiliar para URLs de audio con headers CORS
function getAudioUrl(path) {
  const url = `https://webhookapi.ngrok.app/storage/${path}`
  // Para audio, podríamos necesitar configuración adicional en el servidor
  // Por ahora devolvemos la URL normal, pero podríamos añadir parámetros
  return url
}

function isVisualMedia(mimeType, typeMsg = null) {
  // Verificar primero por type_msg si está disponible
  if (typeMsg) {
    return typeMsg === 'image' || typeMsg === 'video' || typeMsg === 'gif'
  }
  // Fallback al mimeType
  return isImage(mimeType) || isVideo(mimeType) || isGif(mimeType)
}

function isImage(mimeType, typeMsg = null) {
  if (typeMsg === 'image') return true
  return mimeType && mimeType.startsWith('image/') && !mimeType.includes('gif')
}

function isVideo(mimeType, typeMsg = null) {
  if (typeMsg === 'video') return true
  return mimeType && mimeType.startsWith('video/')
}

function isGif(mimeType, typeMsg = null) {
  if (typeMsg === 'gif') return true
  return mimeType && mimeType.includes('gif')
}

function isAudio(mimeType, typeMsg = null) {
  if (typeMsg === 'audio') return true
  return mimeType && mimeType.startsWith('audio/')
}

function getDocumentIcon(mimeType) {
  if (!mimeType) return 'ri-file-line'

  if (mimeType.includes('pdf')) return 'ri-file-pdf-line'
  if (mimeType.includes('word') || mimeType.includes('document')) return 'ri-file-word-line'
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'ri-file-excel-line'
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'ri-file-ppt-line'
  if (mimeType.includes('text')) return 'ri-file-text-line'
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('compressed')) return 'ri-file-zip-line'
  if (mimeType.includes('audio')) return 'ri-file-music-line'

  return 'ri-file-line'
}

function getFileName(path) {
  if (!path) return 'Archivo'
  const fileName = path.split('/').pop()
  
  return fileName || 'Archivo'
}

function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

function downloadDocument(url, filename) {
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Variable para modal de previsualización de imagen
const showImagePreview = ref(false)
const previewImageUrl = ref('')

// Variables para funcionalidad "leer más"
const expandedMessages = ref(new Set())
const messageCharacterLimit = 650

function openImagePreview(url) {
  previewImageUrl.value = url
  showImagePreview.value = true
}

function closeImagePreview() {
  showImagePreview.value = false
  previewImageUrl.value = ''
}

// Funciones para "leer más"
function shouldShowReadMore(text) {
  return text && text.length > messageCharacterLimit
}

function isMessageExpanded(messageId) {
  return expandedMessages.value.has(messageId)
}

function toggleMessageExpansion(messageId) {
  if (expandedMessages.value.has(messageId)) {
    expandedMessages.value.delete(messageId)
  } else {
    expandedMessages.value.add(messageId)
  }
}

function getTruncatedText(text, messageId) {
  if (!shouldShowReadMore(text)) {
    return text
  }
  
  if (isMessageExpanded(messageId)) {
    return text
  }
  
  return text.substring(0, messageCharacterLimit)
}

function getDisplayText(text, messageId) {
  if (!shouldShowReadMore(text)) {
    return getHighlightedText(text, messageId)
  }
  
  const isExpanded = isMessageExpanded(messageId)
  const displayText = isExpanded ? text : text.substring(0, messageCharacterLimit)
  
  return getHighlightedText(displayText, messageId)
}

function getReadMoreButtonText(messageId) {
  return isMessageExpanded(messageId) ? 'leer menos...' : 'leer más...'
}



// Función para mostrar el menú contextual
function showContextMenu(event) {
  if (!currentChat.value) return
  
  event.preventDefault()
  event.stopPropagation()
  
  const x = event.clientX
  const y = event.clientY
  
  // Posicionar el menú donde se hizo clic
  contextMenuStyle.value = {
    position: 'fixed',
    left: `${x}px`,
    top: `${y}px`,
    zIndex: 9999,
  }
  
  showContextMenuFlag.value = true
  
  // Ajustar posición si se sale de la pantalla
  nextTick(() => {
    if (contextMenu.value) {
      const menuRect = contextMenu.value.getBoundingClientRect()
      const windowWidth = window.innerWidth
      const windowHeight = window.innerHeight
      
      let newX = x
      let newY = y
      
      // Ajustar horizontalmente
      if (x + menuRect.width > windowWidth) {
        newX = windowWidth - menuRect.width - 10
      }
      
      // Ajustar verticalmente
      if (y + menuRect.height > windowHeight) {
        newY = windowHeight - menuRect.height - 10
      }
      
      contextMenuStyle.value = {
        position: 'fixed',
        left: `${newX}px`,
        top: `${newY}px`,
        zIndex: 9999,
      }
    }
  })
}

// Funciones auxiliares para formatear datos del usuario
function getUserFullNames(userData) {
  const names = []
  if (userData.name) names.push(userData.name)
  if (userData.second_name) names.push(userData.second_name)
  return names.length > 0 ? names.join(' ') : 'No especificado'
}

function getUserFullLastNames(userData) {
  const lastNames = []
  if (userData.lastname) lastNames.push(userData.lastname)
  if (userData.second_lastname) lastNames.push(userData.second_lastname)
  return lastNames.length > 0 ? lastNames.join(' ') : 'No especificado'
}

function getUserDocument(userData) {
  const code = userData.legal_documents_type?.code || ''
  const number = userData.document_number || ''
  return `${code} ${number}`.trim() || 'No especificado'
}

// Funciones para manejar mensajes de audio
function getWaveformFromRaw(rawPayload) {
  if (!rawPayload) return null
  
  try {
    const payload = JSON.parse(rawPayload)
    return payload.audioMessage?.waveform || null
  } catch (error) {
    console.warn('Error parsing raw payload for waveform:', error)
    return null
  }
}

function getDurationFromRaw(rawPayload) {
  if (!rawPayload) return null
  
  try {
    const payload = JSON.parse(rawPayload)
    return payload.audioMessage?.seconds || null
  } catch (error) {
    console.warn('Error parsing raw payload for duration:', error)
    return null
  }
}

// Handlers para eventos de audio
function handleAudioPlay(audioId) {
  console.log('Audio started playing:', audioId)
  
  // Si hay otro audio reproduciéndose, pausarlo
  if (currentlyPlayingAudioId.value && currentlyPlayingAudioId.value !== audioId) {
    const previousAudio = audioInstances.value.get(currentlyPlayingAudioId.value)
    if (previousAudio && previousAudio.pause) {
      previousAudio.pause()
    }
  }
  
  currentlyPlayingAudioId.value = audioId
}

function handleAudioPause(audioId) {
  console.log('Audio paused:', audioId)
  
  if (currentlyPlayingAudioId.value === audioId) {
    currentlyPlayingAudioId.value = null
  }
}

function handleAudioEnded(audioId) {
  console.log('Audio finished playing:', audioId)
  
  if (currentlyPlayingAudioId.value === audioId) {
    currentlyPlayingAudioId.value = null
  }
}

// Función para registrar una instancia de audio
function registerAudioInstance(audioId, audioComponent) {
  audioInstances.value.set(audioId, audioComponent)
}

// Función para desregistrar una instancia de audio
function unregisterAudioInstance(audioId) {
  audioInstances.value.delete(audioId)
  
  if (currentlyPlayingAudioId.value === audioId) {
    currentlyPlayingAudioId.value = null
  }
}

// Función para pausar todos los audios
function pauseAllAudios() {
  audioInstances.value.forEach((audioComponent, audioId) => {
    if (audioComponent && audioComponent.pause) {
      audioComponent.pause()
    }
  })
  
  currentlyPlayingAudioId.value = null
}

// Función para mostrar el popup con los datos del usuario
function displayUserInfoPopup(userData, event) {
  userInfoData.value = userData

  // Posicionar el popup cerca del elemento clickeado
  const rect = event.target.closest('.message-action-button').getBoundingClientRect()
  const windowWidth = window.innerWidth
  const windowHeight = window.innerHeight

  let left = rect.left - 210 // Ancho aproximado del popup ajustado
  let top = rect.top

  // Ajustar si se sale de la pantalla
  if (left < 10) left = rect.right + 10
  if (top + 200 > windowHeight) top = windowHeight - 210

  userInfoPopupStyle.value = {
    position: 'fixed',
    left: `${left}px`,
    top: `${top}px`,
    zIndex: 10000,
  }

  showUserInfoPopup.value = true
}

// Función para cerrar el popup de información del usuario
function closeUserInfoPopup() {
  showUserInfoPopup.value = false
  userInfoData.value = null
}

// Función para manejar el botón de acción en mensajes enviados
async function handleMessageAction(message, event) {
  console.log('🔍 Estructura completa del mensaje:', message)
  console.log('📋 Propiedades del mensaje:', Object.keys(message))

  // Intentar extraer el id numérico del mensaje
  let messageIdToSend = null

  if (message.numericId) {
    messageIdToSend = message.numericId
    console.log('✅ numeric message id encontrado:', messageIdToSend)
  } else if (message.id) {
    messageIdToSend = message.id
    console.log('⚠️ usando id general (puede ser UUID):', messageIdToSend)
  } else {
    console.error('❌ No se encontró id en el mensaje')
    console.log('🔍 Verificar estructura:', {
      hasNumericId: !!message.numericId,
      hasMessageId: !!message.id,
      messageProps: Object.keys(message)
    })
    return
  }

  try {
    console.log('🚀 Enviando petición para message id:', messageIdToSend)

    // Realizar petición GET con message id como parámetro
    const response = await $api(`cad86caa-d4a7-4a0c-9a3b-b1e02604b0b6/whatsapp/get/user/from/message?message_id=${messageIdToSend}`, {
      method: 'GET',
    })

    console.log('📡 Respuesta de la API:', response)

    // Si la respuesta es exitosa y tiene datos del usuario, mostrar el popup
    if (response && response.success && response.user) {
      displayUserInfoPopup(response.user, event)
    } else {
      console.error('❌ No se recibieron datos del usuario válidos')
    }

  } catch (error) {
    console.error('💥 Error en la petición de usuario:', error)
  }
}

// Función para manejar las opciones del menú contextual
function handleContextOption(option) {
  showContextMenuFlag.value = false

  switch (option) {
  case 'reload':
    console.log('Recargando mensajes...')

    // Forzar recarga de mensajes
    fetchMessages()
    break
  case 'info':
    openNewContactModal()
    break
  case 'etiquetar':
    console.log('Etiquetando conversación...')

    // Reutilizar la lógica existente de etiquetar
    handleChatOption('etiquetar')
    break
  case 'transferir':
    console.log('Transfiriendo conversación...')

    // Reutilizar la lógica existente de transferir
    handleChatOption('transferir')
    break
  case 'multimedia':
    console.log('Viendo multimedia...')

    // Reutilizar la lógica existente de multimedia
    handleChatOption('multimedia')
    break
  case 'notas':
    console.log('Abriendo notas del chat...')
    showNoteComponent.value = true
    break
  case 'finalizar':
    console.log('Finalizando chat...')

    // Reutilizar la lógica existente de finalizar
    handleChatOption('finalizar')
    break
  default:
    console.log(`Opción de menú contextual ${option} no reconocida`)
  }
}

// Función para cerrar el dropdown cuando se hace clic fuera
function handleClickOutside(event) {
  if (!event.target.closest('.chat-options-container')) {
    showChatOptions.value = false
  }
  if (!event.target.closest('.sidebar-options-container')) {
    showMenu.value = false
  }
  if (!event.target.closest('.context-menu')) {
    showContextMenuFlag.value = false
  }
  if (showUserInfoPopup.value && !event.target.closest('.user-info-popup')) {
    closeUserInfoPopup()
  }
}

// Lifecycle hooks
onMounted(() => {
  fetchMessages()
  pollingInterval.value = setInterval(fetchMessages, pollingTime)
  document.addEventListener('visibilitychange', handleVisibilityChange)
  document.addEventListener('click', handleClickOutside)

  // Verificar estado de permisos sin solicitarlos
  checkNotificationStatus()

  // Iniciar automáticamente el contador de tiempo
  startTimer()

  // Limpiar notificaciones antiguas cada 5 minutos
  setInterval(cleanupOldNotifications, 5 * 60 * 1000)
})

onUnmounted(() => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value)
  }
  if (notificationDebounce.value) {
    clearTimeout(notificationDebounce.value)
  }

  // Limpiar el timer del contador
  if (timeInterval.value) {
    clearInterval(timeInterval.value)
  }

  // Pausar todos los audios y limpiar instancias
  pauseAllAudios()
  audioInstances.value.clear()

  document.removeEventListener('visibilitychange', handleVisibilityChange)
  document.removeEventListener('click', handleClickOutside)
})

watch(() => currentChatMessages.value.length, () => {
  nextTick(() => {
    scrollToBottom()
  })
})
</script>
