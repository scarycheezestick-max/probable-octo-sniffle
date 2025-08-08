// Gallery state
let galleryData = [];
let filteredData = [];
let currentPage = 1;
const imagesPerPage = 12;
let currentAuthor = 'all';
let currentCollectionFilter = 'all';
let currentSort = 'newest';
let currentDateFilter = 'all';
let currentTypeFilter = 'all';
let searchQuery = '';

const DB_NAME = 'XMediaGalleryDB';
const STORE_NAME = 'mediaItems';
const FAVORITE_AUTHORS_KEY = 'x_media_saver_favorite_authors';
let favoriteAuthorsList = [];
let collectionsList = [];

// Import state
const IMPORT_PROGRESS_KEY = 'xmsImportProgress_completedPaths';
let isImportAborted = false;
const IMPORT_COMPLETED_PATHS_SAVE_INTERVAL = 20;

// Batch delete state
let isSelectModeActive = false;
let selectedItemsForBatchDelete = new Set();


// Star SVG Path
const STAR_SVG_PATH = "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2l-2.81 6.63L2 9.24l5.46 4.73L5.82 21z";
const FOLDER_PLUS_SVG_PATH = "M10 4H4c-1.11 0-2 .89-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z M16 15h-2v2h-2v-2h-2v-2h2v-2h2v2h2v2z";
const FOLDER_ICON_SVG_PATH = "M10 4H4c-1.11 0-2 .89-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z";
const PEN_SVG_PATH_GALLERY = "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z";
const TRASH_SVG_PATH_GALLERY = "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z";
const PLUS_ICON_SVG_PATH = "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z";
const CHECK_SVG_PATH = "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z";
const CANCEL_SVG_PATH = "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z";
const VIDEO_PLACEHOLDER_ICON_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24"><path fill="rgba(128,128,128,0.3)" d="M10 16.5v-9l6 4.5-6 4.5zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>';
const VIDEO_UNPLAYABLE_ICON_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24"><path fill="rgba(128,128,128,0.4)" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/><path fill="rgba(255,80,80,0.7)" d="M11 7h2v6h-2zm0 8h2v2h-2z"/></svg>';
const VIDEO_THUMBNAIL_ONLY_ICON_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ADADAD" width="24px" height="24px"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M10 16.5l6-4.5-6-4.5v9zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM7 7h2v2H7V7zm0 4h2v2H7v-2zm0 4h2v2H7v-2zm10 2h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2z"/></svg>';
const IMAGE_ERROR_ICON_SVG = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24"><path fill="rgba(150,150,150,0.5)" d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>';
const DOWNLOAD_SVG_PATH = "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z";
const EXTERNAL_LINK_SVG_PATH = "M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z";
const USER_SVG_PATH = "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z";


// --- START: Gallery Logging ---
function logGalleryEntry(level, message, details = {}) {
  const errorForStack = details.error || new Error();

  const logEntry = {
    timestamp: new Date().toISOString(),
    source: 'GALLERY',
    level: level.toUpperCase(),
    message: String(message),
    stack: details.stack || errorForStack?.stack?.split('\n').slice(errorForStack === details.error ? 1 : 2).join('\n') || null,
    contextUrl: window.location.href,
    details: {
        ...(details.error ? {
            errorName: details.error.name,
            errorMessage: details.error.message
        } : {}),
        ...(details.additionalDetails || {})
    }
  };

  // Removed: if (logEntry.details && Object.keys(logEntry.details).length === 0) { delete logEntry.details; }
  // Let logEntry.details be {} if it's empty, to avoid it becoming undefined.

  // Console output
  let consoleOutput = `XMS Gallery [${logEntry.level}]: ${logEntry.message}`;
  if (logEntry.stack && (logEntry.level === 'ERROR' || logEntry.level === 'CRITICAL')) {
      consoleOutput += `\nStack: ${logEntry.stack}`;
  }
  if (logEntry.details && Object.keys(logEntry.details).length > 0) { // Check details again after not deleting it
      try {
          consoleOutput += `\nDetails: ${JSON.stringify(logEntry.details, null, 2)}`;
      } catch (e) {
          consoleOutput += `\nDetails (raw, stringify failed): ${String(logEntry.details)}`;
      }
  }

  switch(logEntry.level) {
      case 'CRITICAL':
      case 'ERROR':
          console.error(consoleOutput);
          break;
      case 'WARN':
          console.warn(consoleOutput);
          break;
      case 'DEBUG':
          console.debug(consoleOutput);
          break;
      default: // INFO
          console.log(consoleOutput);
          break;
  }

  if (chrome.runtime && chrome.runtime.sendMessage) {
    // Send the original logEntry. Its details property is already correctly formed.
    chrome.runtime.sendMessage({ action: 'logExternalEntry', logEntry: logEntry }, (response) => {
      if (chrome.runtime.lastError) {
        // Minimal console output to avoid loops if logging is broken
        // console.warn("XMS Gallery: Error sending log to background:", chrome.runtime.lastError.message);
      } else if (response && !response.success) {
        // console.warn("XMS Gallery: Failed to send log to background. Response:", response);
      }
    });
  } else if (logEntry.level !== 'DEBUG') {
    // console.warn("XMS Gallery: Runtime or sendMessage not available.");
  }
}

window.onerror = function(message, sourceURL, lineno, colno, error) {
  logGalleryEntry(
    'CRITICAL',
    `Gallery Uncaught: ${message}`,
    {
      error: error,
      stack: error?.stack,
      contextUrl: sourceURL,
      additionalDetails: { lineno, colno, source: 'gallery.window.onerror' }
    }
  );
  return false;
};

window.addEventListener('unhandledrejection', function(event) {
  const reason = event.reason;
  logGalleryEntry(
    'CRITICAL',
    `Gallery Unhandled Rejection: ${reason?.message || String(reason)}`,
    {
      error: reason instanceof Error ? reason : new Error(String(reason)),
      stack: reason?.stack,
      contextUrl: window.location.href,
      additionalDetails: {
        reasonRaw: String(reason),
        source: 'gallery.window.onunhandledrejection'
      }
    }
  );
});
// --- END: Gallery Logging ---


function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func.apply(this, args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.gallery-notification');
    if (existingNotification) existingNotification.remove();

    const notification = document.createElement('div');
    notification.className = `gallery-notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    requestAnimationFrame(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translate(-50%, 20px)';
        requestAnimationFrame(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translate(-50%, 0)';
        });
    });

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translate(-50%, 20px)';
        notification.addEventListener('transitionend', () => {
            if (notification.parentNode) notification.remove();
        }, { once: true });
    }, type === 'error' || type === 'warn' ? 5000 : 3000);
}

function updateFavoriteButtonUI(button, isFavorite) {
    button.classList.toggle('is-favorite', isFavorite);
    button.setAttribute('aria-label', isFavorite ? 'Unfavorite this item' : 'Favorite this item');
    button.setAttribute('aria-pressed', isFavorite.toString());
    button.title = isFavorite ? 'Unfavorite' : 'Favorite';
}

async function toggleFavorite(mediaId, favoriteBtn) {
    const itemIndex = galleryData.findIndex(item => item.id === mediaId);
    if (itemIndex === -1) return;

    const currentItem = galleryData[itemIndex];
    const oldFavoriteStatus = currentItem.favorite;
    const newFavoriteStatus = !currentItem.favorite;

    updateFavoriteButtonUI(favoriteBtn, newFavoriteStatus);
    currentItem.favorite = newFavoriteStatus;

    const needsReRender = currentTypeFilter === 'favorites' && oldFavoriteStatus !== newFavoriteStatus;

    if (needsReRender) {
        applyFilters();
        renderGallery();
    }

    try {
        await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(
                { action: 'updateMediaFavoriteStatus', mediaId: mediaId, favorite: newFavoriteStatus },
                (res) => {
                    if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                    else if (res && res.success) resolve(res);
                    else reject(new Error(res?.error || 'Unknown error updating favorite status'));
                }
            );
        });
        showNotification(newFavoriteStatus ? 'Added to favorites' : 'Removed from favorites', 'success');
    } catch (error) {
        logGalleryEntry('ERROR', 'Error toggling favorite status from Gallery', { error: error });
        currentItem.favorite = oldFavoriteStatus;
        updateFavoriteButtonUI(favoriteBtn, oldFavoriteStatus);
        showNotification('Failed to update favorite status.', 'error');
        if (needsReRender) {
            applyFilters();
            renderGallery();
        }
    }
}

async function loadFavoriteAuthors() {
    return new Promise((resolve) => {
        chrome.storage.local.get([FAVORITE_AUTHORS_KEY], (result) => {
            if (chrome.runtime.lastError) {
                logGalleryEntry('WARN', "Error loading favorite authors from Gallery", { error: chrome.runtime.lastError });
                favoriteAuthorsList = [];
            } else {
                favoriteAuthorsList = Array.isArray(result[FAVORITE_AUTHORS_KEY]) ? result[FAVORITE_AUTHORS_KEY] : [];
            }
            resolve();
        });
    });
}

async function saveFavoriteAuthors() {
    try {
        await chrome.storage.local.set({ [FAVORITE_AUTHORS_KEY]: favoriteAuthorsList });
        chrome.runtime.sendMessage({ action: 'favoriteAuthorsUpdated' }).catch(err => logGalleryEntry('WARN', "Error sending favoriteAuthorsUpdated message from Gallery", { error: err }));
    } catch (error) {
        logGalleryEntry('ERROR', "Error saving favorite authors from Gallery", { error: error });
    }
}

function updateMediaCardAuthorFavoriteButtonUI(button, authorUsername) {
    if (!button || !authorUsername) return;
    const isFavorite = favoriteAuthorsList.includes(authorUsername);
    button.classList.toggle('is-favorite-author', isFavorite);
    const actionText = isFavorite ? 'Unfavorite' : 'Favorite';
    button.title = `${actionText} author ${authorUsername}`;
    button.setAttribute('aria-label', `${actionText} author ${authorUsername}`);
    button.setAttribute('aria-pressed', isFavorite.toString());
}

async function handleMediaCardAuthorFavoriteToggle(authorUsername, clickedButton) {
    if (!authorUsername) return;
    if (!Array.isArray(favoriteAuthorsList)) favoriteAuthorsList = [];

    const index = favoriteAuthorsList.indexOf(authorUsername);
    const wasFavorite = index > -1;
    if (wasFavorite) {
        favoriteAuthorsList.splice(index, 1);
        showNotification(`${authorUsername} unfavorited.`, 'info');
    } else {
        favoriteAuthorsList.push(authorUsername);
        showNotification(`${authorUsername} favorited!`, 'success');
    }
    await saveFavoriteAuthors();
    updateFilterOptions();
    updateMediaCardAuthorFavoriteButtonUI(clickedButton, authorUsername);

    document.querySelectorAll(`.media-card[data-author="${authorUsername}"] .media-card-author-favorite-btn`)
        .forEach(btn => { if (btn !== clickedButton) updateMediaCardAuthorFavoriteButtonUI(btn, authorUsername); });

    if ((currentAuthor === authorUsername && wasFavorite) || currentSort === 'author_az' || currentSort === 'author_za') {
        applyFilters();
        renderGallery();
    }
}

document.addEventListener('DOMContentLoaded', async () => {
  logGalleryEntry('INFO', 'Gallery DOMContentLoaded. Initializing...');
  const urlParams = new URLSearchParams(window.location.search);
  const authorFilterParam = urlParams.get('author');
  if (authorFilterParam) currentAuthor = authorFilterParam;

  const collectionFilterParam = urlParams.get('collection');
  if (collectionFilterParam) currentCollectionFilter = collectionFilterParam;

  const typeParam = urlParams.get('type');
  if (typeParam) {
    currentTypeFilter = typeParam;
    const typeSelect = document.getElementById('type-filter');
    if (typeSelect) typeSelect.value = typeParam;
  }

  const sortParam = urlParams.get('sort');
   if (sortParam) {
    currentSort = sortParam;
    const sortSelect = document.getElementById('sort-order');
    if (sortSelect) sortSelect.value = sortParam;
  }

  const version = chrome.runtime.getManifest().version;
  const versionElement = document.getElementById('extension-version-gallery');
  if (versionElement) versionElement.textContent = `v${version}`;

  await loadFavoriteAuthors();
  await loadCollections();
  await loadMediaDataFromBackground();
  setupEventListeners();

  chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    logGalleryEntry('DEBUG', 'Received message in gallery', { additionalDetails: { action: message.action, mediaId: message.mediaId } });
    let needsFullReload = false;
    let needsUIRefreshOnly = false; // For less disruptive UI updates

    if (message.action === 'mediaStoreUpdated') {
        if (message.mediaId && typeof message.favorite === 'boolean') {
            const itemIndex = galleryData.findIndex(item => item.id === message.mediaId);
            if (itemIndex > -1) {
                const itemChanged = galleryData[itemIndex];
                if (itemChanged.favorite !== message.favorite) {
                    itemChanged.favorite = message.favorite;
                    needsUIRefreshOnly = true;
                    if (currentTypeFilter === 'favorites') needsFullReload = true;
                }
            }
        } else if (message.deleted === true || (message.item && (message.item.imported || message.created))) {
            needsFullReload = true;
        } else if (message.item && message.item.id) {
            const itemIndex = galleryData.findIndex(i => i.id === message.item.id);
            if (itemIndex > -1) { // Item updated
                const oldItem = galleryData[itemIndex];
                galleryData[itemIndex] = { ...oldItem, ...message.item };
                 Object.keys(galleryData[itemIndex]).forEach(key => {
                    if (galleryData[itemIndex][key] === undefined && message.item[key] !== undefined) {
                         galleryData[itemIndex][key] = message.item[key];
                    }
                });
                 // If type changed due to metadata save (image became video), full reload is better
                if (oldItem.type !== galleryData[itemIndex].type || oldItem.savedAsMetadata !== galleryData[itemIndex].savedAsMetadata) {
                   needsFullReload = true;
                } else {
                   needsUIRefreshOnly = true; // Less disruptive for simple metadata updates
                }
            } else { // New item
                galleryData.push(message.item);
                needsFullReload = true;
            }
        } else {
            needsFullReload = true; // Default to full reload if unsure
        }

    } else if (message.action === 'mediaStoreUpdatedBatch') {
        logGalleryEntry('INFO', 'Received mediaStoreUpdatedBatch, performing full reload.', { additionalDetails: { itemCount: message.items?.length } });
        needsFullReload = true;

    } else if (message.action === 'favoriteAuthorsUpdated') {
        await loadFavoriteAuthors();
        updateFilterOptions();
        document.querySelectorAll('.media-card[data-author] .media-card-author-favorite-btn').forEach(btn => {
            const cardAuthor = btn.closest('.media-card').dataset.author;
            if (cardAuthor) updateMediaCardAuthorFavoriteButtonUI(btn, cardAuthor);
        });
        if (currentAuthor !== 'all' || currentSort === 'author_az' || currentSort === 'author_za') {
            needsUIRefreshOnly = true;
        }
    } else if (message.action === 'collectionsUpdated') {
        await loadCollections();
        updateCollectionFilterOptions();
        needsUIRefreshOnly = true;
    }

    if (needsFullReload) {
        await loadMediaDataFromBackground(); // This calls applyFilters and renderGallery internally
        await loadCollections();
        updateCollectionFilterOptions();
    } else if (needsUIRefreshOnly) {
        applyFilters(); renderGallery();
    }

     // Common modal refresh logic after data updates
    const itemCollectionsModal = document.getElementById('manage-collections-modal');
    if (itemCollectionsModal && itemCollectionsModal.classList.contains('active') && currentMediaItemForCollectionModal) {
        const updatedItemInstance = galleryData.find(item => item.id === currentMediaItemForCollectionModal.id);
        if (updatedItemInstance) {
            openManageCollectionsModal(updatedItemInstance); // Re-open/refresh
        } else { // Item might have been deleted or its ID changed (less likely)
            closeManageCollectionsModal();
        }
    }

    return true;
  });
  logGalleryEntry('INFO', 'Gallery initialized.');
});

async function loadMediaDataFromBackground() {
    logGalleryEntry('DEBUG', 'Loading media data from background DB.');
    return new Promise((resolve, reject) => {
        const openRequest = indexedDB.open(DB_NAME);
        openRequest.onsuccess = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                logGalleryEntry('WARN', "Media items store not found during load in Gallery.");
                galleryData = [];
            } else {
                const transaction = db.transaction(STORE_NAME, 'readonly');
                const store = transaction.objectStore(STORE_NAME);
                const request = store.getAll();

                request.onsuccess = () => {
                    galleryData = (request.result || []).map(item => ({
                        ...item,
                        type: item.type || (item.url && (item.url instanceof Blob || (typeof item.url === 'string' && item.url.includes('video')) || (item.thumbnailUrl && (item.thumbnailUrl instanceof Blob || (typeof item.thumbnailUrl === 'string' && item.thumbnailUrl.includes('video'))))) ? 'video' : 'image'),
                        favorite: typeof item.favorite === 'boolean' ? item.favorite : false,
                        isGif: typeof item.isGif === 'boolean' ? item.isGif : (item.type === 'video' && item.url && (item.url instanceof Blob || (typeof item.url === 'string' && (item.url.includes('/tweet_video/') || item.url.toLowerCase().includes('.gif'))))),
                        localDataUrl: item.localDataUrl || null,
                        url: item.url || null,
                        originalRemoteUrl: item.originalRemoteUrl || (typeof item.url === 'string' && !item.url.startsWith('data:') && !item.url.startsWith('blob:') ? item.url : null),
                        savedAsMetadata: item.savedAsMetadata === true // Ensure this is boolean
                    }));
                    logGalleryEntry('INFO', `Loaded ${galleryData.length} media items from DB.`);
                };
                request.onerror = (e) => {
                    logGalleryEntry('ERROR', 'Error loading media from DB for Gallery', { error: e.target.error });
                    galleryData = [];
                };
                transaction.oncomplete = () => {
                    updateFilterOptions();
                    updateCollectionFilterOptions();
                    applyFilters();
                    renderGallery();
                    resolve();
                };
                transaction.onerror = (e) => {
                    logGalleryEntry('ERROR', 'Transaction error loading media for Gallery', { error: e.target.error });
                    galleryData = [];
                    updateFilterOptions(); updateCollectionFilterOptions(); applyFilters(); renderGallery();
                    reject(e.target.error);
                };
                return;
            }
            updateFilterOptions(); updateCollectionFilterOptions(); applyFilters(); renderGallery();
            resolve();
        };
        openRequest.onerror = (event) => {
            logGalleryEntry('ERROR', 'Failed to open DB for media in Gallery', { error: event.target.error });
            galleryData = [];
            updateFilterOptions(); updateCollectionFilterOptions(); applyFilters(); renderGallery();
            reject(event.target.error);
        };
    });
}
function handleClearFilters() {
    logGalleryEntry('INFO', 'Clear filters button clicked.');
    currentAuthor = 'all';
    currentCollectionFilter = 'all';
    currentTypeFilter = 'all';
    currentSort = 'newest';
    currentDateFilter = 'all';
    searchQuery = '';
    currentPage = 1;

    document.getElementById('author-filter').value = 'all';
    document.getElementById('collection-filter').value = 'all';
    document.getElementById('type-filter').value = 'all';
    document.getElementById('sort-order').value = 'newest';
    document.getElementById('date-filter').value = 'all';
    document.getElementById('image-search').value = '';

    applyFilters();
    renderGallery();
    showNotification('Filters cleared', 'info');
}
function handleRandomAuthorButtonClick() {
    logGalleryEntry('INFO', 'Random author button clicked.');
    const authorSelect = document.getElementById('author-filter');
    const allAuthors = new Set(galleryData.map(item => item.author).filter(Boolean));
    const authorArray = Array.from(allAuthors);

    if (authorArray.length > 0) {
        const randomAuthor = authorArray[Math.floor(Math.random() * authorArray.length)];
        logGalleryEntry('INFO', `Random author selected: ${randomAuthor}`);
        currentAuthor = randomAuthor;
        authorSelect.value = randomAuthor;
        currentPage = 1;
        applyFilters();
        renderGallery();
    } else {
        showNotification('No authors available to select randomly.', 'info');
    }
}

function setupEventListeners() {
  logGalleryEntry('DEBUG', 'Setting up gallery event listeners.');
  const authorFilterSelect = document.getElementById('author-filter');
  if (authorFilterSelect) authorFilterSelect.addEventListener('change', function() { currentAuthor = this.value; currentPage = 1; applyFilters(); renderGallery(); });

  const randomAuthorBtn = document.getElementById('random-author-btn');
  if (randomAuthorBtn) randomAuthorBtn.addEventListener('click', handleRandomAuthorButtonClick);

  const collectionFilterSelect = document.getElementById('collection-filter');
  if (collectionFilterSelect) collectionFilterSelect.addEventListener('change', function() { currentCollectionFilter = this.value; currentPage = 1; applyFilters(); renderGallery(); });

  const sortOrderSelect = document.getElementById('sort-order');
  if (sortOrderSelect) sortOrderSelect.addEventListener('change', function() { currentSort = this.value; applyFilters(); renderGallery(); });

  const dateFilterSelect = document.getElementById('date-filter');
  if (dateFilterSelect) dateFilterSelect.addEventListener('change', function() { currentDateFilter = this.value; currentPage = 1; applyFilters(); renderGallery(); });

  const typeFilterSelect = document.getElementById('type-filter');
  if (typeFilterSelect) typeFilterSelect.addEventListener('change', function() { currentTypeFilter = this.value; currentPage = 1; applyFilters(); renderGallery(); });

  const imageSearchInput = document.getElementById('image-search');
  if (imageSearchInput) imageSearchInput.addEventListener('input', debounce(function() { searchQuery = this.value.trim().toLowerCase(); currentPage = 1; applyFilters(); renderGallery(); }, 300));

  const clearFiltersBtn = document.getElementById('clear-filters-btn');
  if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', handleClearFilters);

  const prevPageBtn = document.getElementById('prev-page');
  if (prevPageBtn) prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderGallery(); window.scrollTo(0, 0); } });

  const nextPageBtn = document.getElementById('next-page');
  if (nextPageBtn) nextPageBtn.addEventListener('click', () => { const totalPages = Math.ceil(filteredData.length / imagesPerPage); if (currentPage < totalPages) { currentPage++; renderGallery(); window.scrollTo(0, 0); } });

  const modal = document.getElementById('media-modal');
  if (modal) {
    modal.querySelector('.modal-overlay')?.addEventListener('click', closeModal);
    modal.querySelector('.close-modal')?.addEventListener('click', closeModal);
    document.getElementById('download-media')?.addEventListener('click', () => requestModalMediaDownload());
    document.getElementById('open-tweet')?.addEventListener('click', openTweetPage);
  }

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    if (document.getElementById('media-modal')?.classList.contains('active')) closeModal();
    if (document.getElementById('manage-collections-modal')?.classList.contains('active')) closeManageCollectionsModal();
  });

  const manageCollectionsModal = document.getElementById('manage-collections-modal');
  if(manageCollectionsModal){
    manageCollectionsModal.querySelector('.modal-overlay')?.addEventListener('click', closeManageCollectionsModal);
    document.getElementById('close-manage-collections-modal')?.addEventListener('click', closeManageCollectionsModal);
    document.getElementById('cancel-collection-changes-gallery')?.addEventListener('click', closeManageCollectionsModal);
    document.getElementById('create-and-add-collection-gallery')?.addEventListener('click', handleCreateAndAddCollectionGallery);
    document.getElementById('save-collection-changes-gallery')?.addEventListener('click', handleSaveCollectionChangesGallery);
    document.getElementById('search-collections-modal-gallery')?.addEventListener('input', debounce(handleSearchCollectionsInModal, 250));
    document.getElementById('remove-from-all-collections-gallery')?.addEventListener('click', handleRemoveMediaFromAllCollectionsGallery);
  }

  const toggleImportBtn = document.getElementById('toggle-import-controls-btn');
  const importControlsContainer = document.getElementById('gallery-import-controls-container');
  if (toggleImportBtn && importControlsContainer) {
    toggleImportBtn.addEventListener('click', () => {
        const isExpanded = toggleImportBtn.getAttribute('aria-expanded') === 'true';
        importControlsContainer.classList.toggle('hidden', isExpanded);
        toggleImportBtn.setAttribute('aria-expanded', !isExpanded);
        logGalleryEntry('INFO', `Import controls ${!isExpanded ? 'shown' : 'hidden'}.`);
    });
  }

  const directoryImportInputGallery = document.getElementById('directoryImportInputGallery');
  const folderSelectionFeedbackGallery = document.getElementById('folderSelectionFeedbackGallery');
  if (directoryImportInputGallery && folderSelectionFeedbackGallery) {
    directoryImportInputGallery.addEventListener('change', function() {
        folderSelectionFeedbackGallery.textContent = (this.files && this.files.length > 0) ?
            `${this.files.length} items found in selected folder.` :
            'No folder selected or folder is empty.';
    });
  }

  document.getElementById('processDirectoryImportGallery')?.addEventListener('click', handleDirectoryImportGallery);
  document.getElementById('abortImportGallery')?.addEventListener('click', () => {
    isImportAborted = true;
    const abortButton = document.getElementById('abortImportGallery');
    if(abortButton) { abortButton.disabled = true; abortButton.textContent = "Aborting..."; }
    logGalleryEntry('INFO', "User requested import abort.");
    showNotification("Import abort requested. Finishing current file...", "warn");
  });

   const advancedOptionsToggle = document.getElementById('import-advanced-options-toggle');
   const advancedOptionsContainer = document.getElementById('import-advanced-options-container');
   if(advancedOptionsToggle && advancedOptionsContainer){
     advancedOptionsToggle.addEventListener('click', () => {
        const isHidden = advancedOptionsContainer.classList.toggle('hidden');
        advancedOptionsToggle.textContent = isHidden ? 'Advanced options ▲' : 'Advanced options ▼';
     });
   }

  document.getElementById('batch-select-toggle-btn')?.addEventListener('click', toggleBatchSelectMode);
  document.getElementById('select-all-visible-btn')?.addEventListener('click', handleSelectAllVisible);
  document.getElementById('deselect-all-visible-btn')?.addEventListener('click', handleDeselectAllVisible);
  document.getElementById('delete-selected-btn')?.addEventListener('click', handleDeleteSelected);
  logGalleryEntry('DEBUG', 'Gallery event listeners setup complete.');
}

// --- START: Folder Import Functions (Optimized for Gallery) ---
async function handleDirectoryImportGallery() {
    const directoryInput = document.getElementById('directoryImportInputGallery');
    const importButton = document.getElementById('processDirectoryImportGallery');
    const abortButton = document.getElementById('abortImportGallery');
    const folderSelectionFeedback = document.getElementById('folderSelectionFeedbackGallery');
    const progressBarFill = document.getElementById('importProgressBarFillGallery');
    const importProgressText = document.getElementById('importProgressTextGallery');
    const importProgressContainer = document.getElementById('importProgressContainerGallery');
    const startFreshCheckbox = document.getElementById('startFreshImportGallery');

    isImportAborted = false;
    if (abortButton) {
        abortButton.classList.remove('hidden');
        abortButton.disabled = false;
        abortButton.textContent = 'Abort Import';
    }

    const files = directoryInput.files;
    logGalleryEntry('INFO', `Processing folder import from Gallery. File count: ${files ? files.length : 'N/A'}`);

    if (!files || files.length === 0) {
        if (folderSelectionFeedback) folderSelectionFeedback.textContent = "No files selected. Please choose a folder.";
        showNotification("No files to import. Select a folder.", "info");
        if (importProgressContainer) importProgressContainer.style.display = 'none';
        if (abortButton) abortButton.classList.add('hidden');
        return;
    }

    if (startFreshCheckbox.checked) {
        localStorage.removeItem(IMPORT_PROGRESS_KEY);
        logGalleryEntry('INFO', "Starting fresh import. Cleared previous progress.");
        showNotification("Starting fresh import, previous progress cleared.", "info");
    }
    let completedPaths = new Set(JSON.parse(localStorage.getItem(IMPORT_PROGRESS_KEY) || '[]'));
    let skippedDueToPreviousImport = 0;

    if (folderSelectionFeedback) folderSelectionFeedback.textContent = '';
    if (importProgressContainer) importProgressContainer.style.display = 'block';
    if (progressBarFill) progressBarFill.style.width = '0%';
    if (importProgressText) importProgressText.textContent = `Analyzing folder structure (${files.length} items)...`;

    const originalButtonText = importButton.textContent;
    importButton.textContent = 'Preparing...';
    importButton.disabled = true;

    if (startFreshCheckbox.checked) {
        const authorsInSelection = new Set();
        for (const file of files) {
            if (file.webkitRelativePath) {
                const pathParts = file.webkitRelativePath.split('/');
                if (pathParts.length >= 3 && pathParts[pathParts.length - 3]?.startsWith('@')) {
                    authorsInSelection.add(pathParts[pathParts.length - 3]);
                } else if (pathParts.length === 2 && pathParts[0]?.startsWith('@')) {
                    authorsInSelection.add(pathParts[0]);
                }
            }
        }

        try {
            if (importProgressText) importProgressText.textContent = `Preparing import: Clearing data for ${authorsInSelection.size} authors...`;
            await new Promise((resolvePromise, rejectPromise) => {
                chrome.runtime.sendMessage({
                    action: 'prepareAndClearAuthorsForImport',
                    authors: Array.from(authorsInSelection),
                    totalFiles: files.length
                }, (response) => {
                    if (chrome.runtime.lastError) rejectPromise(new Error(chrome.runtime.lastError.message));
                    else if (response && response.success) resolvePromise(response);
                    else rejectPromise(new Error(response?.error || 'Failed to prepare background for batch import.'));
                });
            });
        } catch (error) {
            logGalleryEntry('ERROR', 'Error preparing background (clearing authors)', { error: error });
            showNotification(`Error preparing import: ${error.message}. Please try again.`, 'error');
            importButton.textContent = originalButtonText;
            importButton.disabled = false;
            if (importProgressContainer) importProgressContainer.style.display = 'none';
            if (abortButton) abortButton.classList.add('hidden');
            return;
        }
    } else {
        if (completedPaths.size > 0) {
            logGalleryEntry('INFO', `Resuming import with ${completedPaths.size} previously completed items. Author data will not be cleared.`);
        }
    }

    importButton.textContent = 'Importing...';

    let overallItemsSentToBackground = 0;
    let overallSuccess = true;
    let filesProcessedInLocalStorageBatch = 0;
    const totalFilesToProcess = files.length;

    for (let i = 0; i < totalFilesToProcess; i++) {
        if (isImportAborted) break;

        const file = files[i];
        const currentFileProgressDisplay = i + 1;

        const analysisPhaseProgressPercentage = (currentFileProgressDisplay / totalFilesToProcess) * 50;
        if (progressBarFill) progressBarFill.style.width = `${analysisPhaseProgressPercentage}%`;
        if (importProgressText) importProgressText.textContent = `Analyzing ${currentFileProgressDisplay}/${totalFilesToProcess}: ${file.name.substring(0,20)}...`;

        await new Promise(resolve => setTimeout(resolve, 1));

        if (!file.webkitRelativePath) {
            logGalleryEntry('WARN', `Skipping file without webkitRelativePath: ${file.name}.`, { additionalDetails: { filename: file.name, type: file.type } });
            continue;
        }

        if (completedPaths.has(file.webkitRelativePath)) {
            skippedDueToPreviousImport++;
            continue;
        }

        const pathParts = file.webkitRelativePath.split('/');
        let authorName = '@unknown_import';
        let mediaTypeFromFile = file.type.startsWith('image/') ? 'image' : (file.type.startsWith('video/') ? 'video' : null);
        let typeFolder = null;

        if (pathParts.length >= 3) {
            if (pathParts[pathParts.length - 3]?.startsWith('@')) authorName = pathParts[pathParts.length - 3];
            const typePart = pathParts[pathParts.length - 2].toLowerCase();
            if (typePart === 'images') typeFolder = 'image';
            else if (typePart === 'videos') typeFolder = 'video';
        } else if (pathParts.length === 2) {
            if (pathParts[0]?.startsWith('@')) authorName = pathParts[0];
        }

        let actualMediaType = mediaTypeFromFile;
        if (typeFolder) actualMediaType = typeFolder;

        const validImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        const validVideoExtensions = ['.mp4', '.webm', '.mov', '.ogv', '.mkv'];
        const fileNameLower = file.name.toLowerCase();

        if (!actualMediaType) {
            if (validImageExtensions.some(ext => fileNameLower.endsWith(ext))) actualMediaType = 'image';
            else if (validVideoExtensions.some(ext => fileNameLower.endsWith(ext))) actualMediaType = 'video';
            else continue;
        } else {
            if (actualMediaType === 'image' && !validImageExtensions.some(ext => fileNameLower.endsWith(ext)) && !file.type.startsWith('image/')) continue;
            if (actualMediaType === 'video' && !validVideoExtensions.some(ext => fileNameLower.endsWith(ext)) && !file.type.startsWith('video/')) continue;
        }


        let itemToSend = null;
        try {
            const fileUrl = await readFileAsDataURLGallery(file);
            const mediaElementProperties = await getMediaPropertiesGallery(fileUrl, actualMediaType === 'video');

            itemToSend = {
                id: file.name,
                originalFilename: file.name,
                url: fileUrl, localDataUrl: fileUrl,
                thumbnailUrl: actualMediaType === 'image' ? fileUrl : (mediaElementProperties.width > 0 ? '' : 'icons/icon_video_placeholder.png'),
                author: authorName, date: new Date(file.lastModified).toISOString(),
                type: actualMediaType, isGif: file.type === 'image/gif' || (actualMediaType === 'video' && fileNameLower.endsWith('.gif')),
                savedAsMetadata: false, imported: true, favorite: false,
                width: mediaElementProperties.width, height: mediaElementProperties.height,
                duration: mediaElementProperties.duration, tweetId: null,
                _import_webkitRelativePath: file.webkitRelativePath,
                originalRemoteUrlIfUrlIsBlob: null,
                mimeType: file.type // Store the original MIME type of the file
            };
        } catch (error) {
            logGalleryEntry('ERROR', `Error processing file content for import: ${file.webkitRelativePath}`, { error: error });
            continue;
        }

        if (itemToSend) {
            const sendResponse = await sendBatchImportMessageGallery(
                [itemToSend], progressBarFill, importProgressText,
                overallItemsSentToBackground, totalFilesToProcess - skippedDueToPreviousImport,
                analysisPhaseProgressPercentage, itemToSend.originalFilename
            );

            if (sendResponse.success && sendResponse.itemReceivedCountForProgress > 0) {
                overallItemsSentToBackground += sendResponse.itemReceivedCountForProgress;
                if (sendResponse.successfullySentPathsInBatch?.length > 0) {
                    sendResponse.successfullySentPathsInBatch.forEach(path => completedPaths.add(path));
                    filesProcessedInLocalStorageBatch++;
                }
            } else if (!sendResponse.success) {
                overallSuccess = false;
            }
        }

        if (filesProcessedInLocalStorageBatch >= IMPORT_COMPLETED_PATHS_SAVE_INTERVAL || i === totalFilesToProcess - 1) {
            localStorage.setItem(IMPORT_PROGRESS_KEY, JSON.stringify(Array.from(completedPaths)));
            filesProcessedInLocalStorageBatch = 0;
        }

        if (i % 10 === 0) await new Promise(resolve => setTimeout(resolve, 5));
    }

    if (abortButton) { abortButton.classList.add('hidden'); abortButton.disabled = true; }
    const finalItemsSent = overallItemsSentToBackground;

    if (isImportAborted) {
        showNotification(`Import aborted. ${finalItemsSent} files sent. ${skippedDueToPreviousImport} skipped. Progress saved.`, 'warn');
        if (importProgressText) importProgressText.textContent = `Import aborted. ${finalItemsSent} files sent.`;
    } else if (overallSuccess && (finalItemsSent > 0 || skippedDueToPreviousImport > 0)) {
        let successMsg = `${finalItemsSent} new files sent for import.`;
        if (skippedDueToPreviousImport > 0) successMsg += ` ${skippedDueToPreviousImport} files were already processed.`;
        showNotification(successMsg, 'success');
        if (importProgressText) importProgressText.textContent = `Import complete: ${finalItemsSent} new items.`;
        if (progressBarFill) progressBarFill.style.width = '100%';
        localStorage.removeItem(IMPORT_PROGRESS_KEY);
    } else if (finalItemsSent > 0 && !overallSuccess) {
        showNotification(`Import partially completed. ${finalItemsSent} files sent. Some errors. Progress saved.`, 'warn');
        if (importProgressText) importProgressText.textContent = `Import partially complete. ${finalItemsSent} items.`;
    } else if (!overallSuccess && finalItemsSent === 0 && skippedDueToPreviousImport === 0) {
        showNotification('Import failed. No files processed. Please check logs. Progress saved.', 'error');
        if (importProgressText) importProgressText.textContent = `Import failed.`;
    } else {
        showNotification('No new media files found or all files were skipped.', 'info');
        if (importProgressText) importProgressText.textContent = `No new media for import. ${skippedDueToPreviousImport} skipped.`;
        if (skippedDueToPreviousImport > 0 && totalFilesToProcess === skippedDueToPreviousImport) localStorage.removeItem(IMPORT_PROGRESS_KEY);
    }

    if (directoryInput) directoryInput.value = '';
    importButton.textContent = originalButtonText;
    importButton.disabled = false;
    if (importProgressContainer) {
        setTimeout(() => {
            importProgressContainer.style.display = 'none';
            if (progressBarFill) progressBarFill.style.width = '0%';
        }, isImportAborted ? 2000 : 5000);
    }
}


function readFileAsDataURLGallery(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => {
        logGalleryEntry('ERROR', `FileReader error for ${file.name}`, { error: reader.error, additionalDetails: { filename: file.name, type: file.type } });
        reject(reader.error);
    }
    reader.readAsDataURL(file);
  });
}

function getMediaPropertiesGallery(fileUrl, isVideo) {
  return new Promise((resolve) => {
    const mediaElement = isVideo ? document.createElement('video') : new Image();
    const handleSuccess = () => {
      resolve({
        width: isVideo ? mediaElement.videoWidth : mediaElement.naturalWidth,
        height: isVideo ? mediaElement.videoHeight : mediaElement.naturalHeight,
        duration: isVideo ? mediaElement.duration : 0,
      });
      mediaElement.onloadedmetadata = null; mediaElement.onload = null; mediaElement.onerror = null;
      if (isVideo) { mediaElement.src = ''; mediaElement.removeAttribute('src'); }
    };
    const handleError = (e) => {
      logGalleryEntry('WARN', `Failed to load media for properties (Gallery): ${e.type || 'Unknown'}`, { additionalDetails: { fileUrlStart: fileUrl.substring(0,50)+'...', isVideo } });
      resolve({ width: 0, height: 0, duration: 0 });
      mediaElement.onloadedmetadata = null; mediaElement.onload = null; mediaElement.onerror = null;
      if (isVideo) { mediaElement.src = ''; mediaElement.removeAttribute('src'); }
    };
    mediaElement.onloadedmetadata = handleSuccess; mediaElement.onload = handleSuccess; mediaElement.onerror = handleError;
    mediaElement.src = fileUrl;
    if (isVideo) mediaElement.load();
  });
}

async function sendBatchImportMessageGallery(
    mediaItemsChunkToSend, progressBarFill, importProgressText,
    itemsSuccessfullySentToBgBeforeThisChunk, totalFilesToActuallySendInSession,
    currentAnalysisPhaseProgressPercentage,
    originalFilenameForDisplay
) {
  if (isImportAborted) {
    return { success: true, aborted: true, successfullySentPathsInBatch: [], itemReceivedCountForProgress: 0 };
  }

  const successfullySentPathsInCurrentBatch = [];
  let anyItemFailedToSendThisChunk = false;
  let itemsAcknowledgedByBgThisChunk = 0;

  for (let i = 0; i < mediaItemsChunkToSend.length; i++) {
    if (isImportAborted) break;
    const singleMediaItem = mediaItemsChunkToSend[i];

    const itemsConsideredOrSentThisSendingPhase = itemsSuccessfullySentToBgBeforeThisChunk + itemsAcknowledgedByBgThisChunk + 1;
    let sendingPhaseProgressContribution = 0;
    if (totalFilesToActuallySendInSession > 0) {
        sendingPhaseProgressContribution = (1 / totalFilesToActuallySendInSession) * 50;
    }

    const currentOverallProgress = currentAnalysisPhaseProgressPercentage +
                                 ((itemsSuccessfullySentToBgBeforeThisChunk + itemsAcknowledgedByBgThisChunk) / totalFilesToActuallySendInSession * 50) +
                                 sendingPhaseProgressContribution;

    if (progressBarFill) progressBarFill.style.width = `${Math.min(100, currentOverallProgress)}%`;
    if (importProgressText) {
        const displayFilename = originalFilenameForDisplay || singleMediaItem.id.substring(0,15);
        importProgressText.textContent = `Sending to BG ${itemsConsideredOrSentThisSendingPhase} of ${totalFilesToActuallySendInSession} (Item: ${displayFilename})...`;
    }

    try {
      const messagePayload = {
          action: 'batchImportAuthorMedia',
          mediaItems: [singleMediaItem],
          originalFilename: singleMediaItem.originalFilename
      };
      const response = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage(messagePayload, (res) => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else if (res && res.success !== undefined) resolve(res);
          else reject(new Error(res?.error || 'Malformed response from background.'));
        });
      });

      if (response.success && response.itemReceived) {
        itemsAcknowledgedByBgThisChunk++;
        if (singleMediaItem._import_webkitRelativePath) {
           successfullySentPathsInCurrentBatch.push(singleMediaItem._import_webkitRelativePath);
        }
      } else {
        anyItemFailedToSendThisChunk = true;
        logGalleryEntry('ERROR', `Background script reported failure for item ${singleMediaItem.id} (Path: ${singleMediaItem._import_webkitRelativePath})`, {additionalDetails: {error: response.error}});
         if (importProgressText) importProgressText.textContent = `Error for item ${singleMediaItem.id}: ${response.error?.substring(0,30)||"Unknown"}...`;
      }

    } catch (error) {
      anyItemFailedToSendThisChunk = true;
      logGalleryEntry('ERROR', `Error sending item ${singleMediaItem.id} (Path: ${singleMediaItem._import_webkitRelativePath}) to background`, { error: error });
      if (importProgressText) importProgressText.textContent = `Error sending item ${singleMediaItem.id}: ${error.message.substring(0,30)}...`;
    }
  }

  return {
    success: !anyItemFailedToSendThisChunk,
    aborted: isImportAborted,
    successfullySentPathsInCurrentBatch: successfullySentPathsInCurrentBatch,
    itemReceivedCountForProgress: itemsAcknowledgedByBgThisChunk
  };
}


// --- END: Folder Import Functions ---

function updateFilterOptions() {
    const authorSelect = document.getElementById('author-filter');
    if (!authorSelect) return;

    const currentSelectedValue = authorSelect.value;
    const firstOptionValue = 'all', firstOptionText = 'All Authors';
    authorSelect.innerHTML = `<option value="${firstOptionValue}">${firstOptionText}</option>`;

    const allAuthorsSet = new Set(galleryData.map(item => item.author).filter(Boolean));
    const sortedAllAuthors = Array.from(allAuthorsSet).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    const favoriteAuthorsGroup = favoriteAuthorsList
        .filter(favAuthor => allAuthorsSet.has(favAuthor))
        .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    const otherAuthorsGroup = sortedAllAuthors.filter(author => !favoriteAuthorsList.includes(author));

    const createOptgroup = (label, authors) => {
        if (authors.length === 0) return null;
        const optgroup = document.createElement('optgroup');
        optgroup.label = label;
        authors.forEach(author => {
            const option = document.createElement('option');
            option.value = author;
            option.textContent = author;
            optgroup.appendChild(option);
        });
        return optgroup;
    };

    const favOptgroup = createOptgroup('⭐ Favorite Authors', favoriteAuthorsGroup);
    if (favOptgroup) authorSelect.appendChild(favOptgroup);

    const otherOptgroupLabel = favoriteAuthorsGroup.length > 0 ? 'Other Authors' : (allAuthorsSet.size > 0 ? 'Authors' : 'All Authors (None found)');
    const otherOptgroup = createOptgroup(otherOptgroupLabel, otherAuthorsGroup);
    if (otherOptgroup) authorSelect.appendChild(otherOptgroup);

    let valueToSet = 'all';
    if (Array.from(authorSelect.options).some(opt => opt.value === currentSelectedValue)) {
      valueToSet = currentSelectedValue;
    } else if (currentAuthor !== 'all' && Array.from(authorSelect.options).some(opt => opt.value === currentAuthor)) {
      valueToSet = currentAuthor;
    }
    authorSelect.value = valueToSet;
    currentAuthor = authorSelect.value;
}

function updateCollectionFilterOptions() {
    const collectionSelect = document.getElementById('collection-filter');
    if (!collectionSelect) return;
    const currentSelectedValue = collectionSelect.value;

    collectionSelect.innerHTML = '<option value="all">All Media</option>';

    collectionsList.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

    collectionsList.forEach(collection => {
        const option = document.createElement('option');
        option.value = collection.id.toString();
        option.textContent = `${collection.name} (${collection.mediaIds.length})`;
        collectionSelect.appendChild(option);
    });

    if (Array.from(collectionSelect.options).some(opt => opt.value === currentSelectedValue)) {
        collectionSelect.value = currentSelectedValue;
    } else {
        collectionSelect.value = 'all';
        currentCollectionFilter = 'all';
    }
}

function applyFilters() {
    let dataToFilter = [...galleryData];

    if (currentAuthor !== 'all') {
        dataToFilter = dataToFilter.filter(item => item.author === currentAuthor);
    }
    if (currentCollectionFilter !== 'all') {
        const collection = collectionsList.find(c => c.id.toString() === currentCollectionFilter);
        if (collection) {
            const mediaIdsInCollection = new Set(collection.mediaIds);
            dataToFilter = dataToFilter.filter(item => mediaIdsInCollection.has(item.id));
        } else {
            dataToFilter = [];
        }
    }
    if (currentTypeFilter === 'favorites') {
        dataToFilter = dataToFilter.filter(item => item.favorite === true);
    } else if (currentTypeFilter === 'gif') {
        dataToFilter = dataToFilter.filter(item => item.type === 'video' && item.isGif === true);
    } else if (currentTypeFilter !== 'all') {
        dataToFilter = dataToFilter.filter(item => item.type === currentTypeFilter);
    }
    if (currentDateFilter !== 'all') {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        dataToFilter = dataToFilter.filter(item => {
            const itemDate = new Date(item.date);
            switch (currentDateFilter) {
                case 'today': return itemDate >= today;
                case 'yesterday': return itemDate >= new Date(today.getTime() - 86400000) && itemDate < today;
                case 'week':
                    const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
                    return itemDate >= firstDayOfWeek;
                case 'last_7_days':
                    return itemDate >= new Date(now.getTime() - 7 * 86400000);
                case 'month':
                    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                    return itemDate >= firstDayOfMonth;
                case 'last_30_days':
                     return itemDate >= new Date(now.getTime() - 30 * 86400000);
                default: return true;
            }
        });
    }
    if (searchQuery) {
        dataToFilter = dataToFilter.filter(item =>
            (item.author && item.author.toLowerCase().includes(searchQuery)) ||
            (item.tweetId && item.tweetId.includes(searchQuery)) ||
            (item.id && item.id.toLowerCase().includes(searchQuery)) ||
            (item.originalFilename && item.originalFilename.toLowerCase().includes(searchQuery))
        );
    }

    const sortFunctions = {
        'newest': (a,b) => new Date(b.date) - new Date(a.date),
        'oldest': (a,b) => new Date(a.date) - new Date(b.date),
        'author_az': (a,b) => (a.author || '').toLowerCase().localeCompare((b.author || '').toLowerCase()) || (new Date(b.date) - new Date(a.date)),
        'author_za': (a,b) => (b.author || '').toLowerCase().localeCompare((a.author || '').toLowerCase()) || (new Date(b.date) - new Date(a.date)),
        'random': () => 0.5 - Math.random()
    };

    if (sortFunctions[currentSort]) {
        dataToFilter.sort(sortFunctions[currentSort]);
    }

    filteredData = dataToFilter;
    logGalleryEntry('INFO', `Applied filters. Filtered items: ${filteredData.length}`);
}

function renderGallery() {
    const mediaGrid = document.getElementById('media-grid');
    const emptyState = document.getElementById('empty-state');
    if (!mediaGrid || !emptyState) {
        logGalleryEntry('ERROR', 'Media grid or empty state element not found for rendering gallery.');
        return;
    }

    // Revoke object URLs from previous render
    Array.from(mediaGrid.children).forEach(cardElement => {
        const mediaPreview = cardElement.querySelector('.media-preview');
        if (mediaPreview) {
            const mediaContentElement = mediaPreview.querySelector('img, video');
            if (mediaContentElement) {
                if (mediaContentElement.dataset.activeObjectURL && mediaContentElement.dataset.activeObjectURL.startsWith('blob:')) {
                    URL.revokeObjectURL(mediaContentElement.dataset.activeObjectURL);
                    mediaContentElement.dataset.activeObjectURL = '';
                }
                if (mediaContentElement.tagName === 'VIDEO' && mediaContentElement.dataset.posterObjectURL && mediaContentElement.dataset.posterObjectURL.startsWith('blob:')) {
                    URL.revokeObjectURL(mediaContentElement.dataset.posterObjectURL);
                    mediaContentElement.dataset.posterObjectURL = '';
                }
            }
        }
        const videoMetadataThumb = cardElement.querySelector('.video-metadata-only .video-thumbnail img');
        if(videoMetadataThumb && videoMetadataThumb.src.startsWith('blob:')) {
            URL.revokeObjectURL(videoMetadataThumb.src);
        }
    });
    mediaGrid.innerHTML = '';

    if (filteredData.length === 0) {
        emptyState.classList.remove('hidden');
        mediaGrid.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        mediaGrid.classList.remove('hidden');
        const startIndex = (currentPage - 1) * imagesPerPage;
        const endIndex = Math.min(startIndex + imagesPerPage, filteredData.length);
        const paginatedItems = filteredData.slice(startIndex, endIndex);

        const fragment = document.createDocumentFragment();
        paginatedItems.forEach(item => {
            fragment.appendChild(createMediaCard(item));
        });
        mediaGrid.appendChild(fragment);
    }
    updatePagination();
}


function generatePageNumbers(totalPages, currentPage) {
    const pageNumbersContainer = document.getElementById('page-numbers-container');
    pageNumbersContainer.innerHTML = '';

    const maxPagesToShow = 5;
    let startPage, endPage;

    if (totalPages <= maxPagesToShow) {
        startPage = 1; endPage = totalPages;
    } else {
        if (currentPage <= Math.ceil(maxPagesToShow / 2)) {
            startPage = 1; endPage = maxPagesToShow;
        } else if (currentPage + Math.floor(maxPagesToShow / 2) >= totalPages) {
            startPage = totalPages - maxPagesToShow + 1; endPage = totalPages;
        } else {
            startPage = currentPage - Math.floor(maxPagesToShow / 2);
            endPage = currentPage + Math.floor(maxPagesToShow / 2);
        }
    }

    const createButton = (page, text, isActive, isDisabled, isEllipsis = false) => {
        const button = document.createElement('button');
        button.textContent = text || page;
        button.className = 'page-number-btn';
        if (isActive) button.classList.add('active');
        if (isDisabled) button.disabled = true;
        if (isEllipsis) button.classList.add('ellipsis');
        if (!isEllipsis) {
             button.addEventListener('click', () => {
                currentPage = page; renderGallery(); window.scrollTo(0,0);
            });
        }
        return button;
    };

    if (startPage > 1) {
        pageNumbersContainer.appendChild(createButton(1, '1'));
        if (startPage > 2) {
             pageNumbersContainer.appendChild(createButton(0, '...', false, true, true));
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        pageNumbersContainer.appendChild(createButton(i, null, i === currentPage, false));
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            pageNumbersContainer.appendChild(createButton(0, '...', false, true, true));
        }
        pageNumbersContainer.appendChild(createButton(totalPages, totalPages.toString()));
    }
}

function updatePagination() {
    const totalPages = Math.ceil(filteredData.length / imagesPerPage);
    document.getElementById('prev-page').disabled = currentPage === 1 || totalPages === 0;
    document.getElementById('next-page').disabled = currentPage === totalPages || totalPages === 0;
    generatePageNumbers(totalPages, currentPage);
}

function setAndHandleMediaPreviewGallery(mediaElement, sourcesToTry, mediaData, placeholderSvg) {
    const parent = mediaElement.parentNode;

    if (mediaElement.dataset.activeObjectURL && mediaElement.dataset.activeObjectURL.startsWith('blob:')) {
        URL.revokeObjectURL(mediaElement.dataset.activeObjectURL);
    }
    mediaElement.dataset.activeObjectURL = '';

    if (mediaElement.tagName === 'VIDEO' && mediaElement.dataset.posterObjectURL && mediaElement.dataset.posterObjectURL.startsWith('blob:')) {
        URL.revokeObjectURL(mediaElement.dataset.posterObjectURL);
        mediaElement.dataset.posterObjectURL = '';
    }

    const originalOnError = mediaElement.onerror;
    const originalOnLoad = mediaElement.onload;
    const originalOnLoadedData = mediaElement.onloadeddata;

    const cleanupListeners = () => {
        mediaElement.onload = originalOnLoad;
        mediaElement.onerror = originalOnError;
        mediaElement.onloadeddata = originalOnLoadedData;
    };

    const attemptLoad = (sources) => {
        if (sources.length === 0) {
            cleanupListeners();
            if (mediaElement.tagName === 'VIDEO' && mediaData.thumbnailUrl &&
                (typeof mediaData.thumbnailUrl === 'string' && (mediaData.thumbnailUrl.startsWith('data:image') || /\.(jpe?g|png|webp|gif)$/i.test(mediaData.thumbnailUrl)))) {

                if (parent && parent.contains(mediaElement)) {
                    const imgPlaceholder = document.createElement('img');
                    imgPlaceholder.alt = mediaData.alt || "Video thumbnail";
                    imgPlaceholder.style.width = "100%";
                    imgPlaceholder.style.height = "100%";
                    imgPlaceholder.style.objectFit = "cover";
                    imgPlaceholder.src = mediaData.thumbnailUrl;
                    imgPlaceholder.onerror = () => { imgPlaceholder.src = VIDEO_UNPLAYABLE_ICON_SVG; imgPlaceholder.style.objectFit = "contain"; };
                    parent.replaceChild(imgPlaceholder, mediaElement);
                } else {
                    logGalleryEntry('DEBUG', 'MediaElement parent not found or mediaElement already replaced (attemptLoad video thumbnail fallback).', { additionalDetails: { mediaId: mediaData.id } });
                    mediaElement.src = VIDEO_UNPLAYABLE_ICON_SVG;
                }
            } else {
                mediaElement.src = placeholderSvg;
                if (mediaElement.tagName === 'IMG' || (mediaElement.tagName === 'VIDEO' && !parent.contains(mediaElement))) {
                    mediaElement.style.objectFit = "contain";
                } else if (mediaElement.tagName === 'VIDEO') {
                     if (parent && parent.contains(mediaElement)) {
                        const imgPlaceholder = document.createElement('img');
                        imgPlaceholder.src = VIDEO_UNPLAYABLE_ICON_SVG;
                        imgPlaceholder.alt = "Video unplayable";
                        imgPlaceholder.style.width = "100%";
                        imgPlaceholder.style.height = "100%";
                        imgPlaceholder.style.objectFit = "contain";
                        parent.replaceChild(imgPlaceholder, mediaElement);
                    }
                }
            }
            return;
        }

        const currentSource = sources[0];
        const remainingSources = sources.slice(1);
        let objectUrlForThisSrcAttempt = null;

        if (currentSource instanceof Blob) {
            objectUrlForThisSrcAttempt = URL.createObjectURL(currentSource);
            mediaElement.src = objectUrlForThisSrcAttempt;
            mediaElement.dataset.activeObjectURL = objectUrlForThisSrcAttempt;
        } else if (typeof currentSource === 'string') {
            mediaElement.src = currentSource;
        } else {
            logGalleryEntry('WARN', `Skipping invalid source type for gallery preview ${mediaData.id}: type ${typeof currentSource}`, { additionalDetails: { mediaId: mediaData.id }});
            attemptLoad(remainingSources);
            return;
        }

        const handleLoadSuccess = () => {
            cleanupListeners();
            if (mediaElement.tagName === 'VIDEO') mediaElement.currentTime = 0.01;
        };

        const handleError = (e) => {
            cleanupListeners();
            const failedSrcType = (typeof currentSource === 'string')
                ? `String URL (${currentSource.substring(0,60)}...)`
                : `Blob (${currentSource?.type || 'unknown type'}, ${currentSource?.size || 'unknown size'}b)`;

            const mediaError = e.target?.error;
            const errorDetailsForLog = {
                mediaId: mediaData.id,
                eventType: e.type,
                failedSrcDisplay: failedSrcType,
                mediaErrorCode: mediaError?.code,
                mediaErrorMessage: mediaError?.message
            };

            logGalleryEntry('WARN', `Gallery ${mediaElement.tagName} thumbnail error for ${mediaData.id}, source: ${failedSrcType}`, {
                error: mediaError ? new Error(`Media Error (Gallery Preview): ${mediaError.message} (Code: ${mediaError.code})`) : new Error('Unknown media preview error'),
                additionalDetails: errorDetailsForLog
            });

            if (objectUrlForThisSrcAttempt) { URL.revokeObjectURL(objectUrlForThisSrcAttempt); mediaElement.dataset.activeObjectURL = ''; }
            attemptLoad(remainingSources);
        };

        if (mediaElement.tagName === 'IMG') {
            mediaElement.onload = handleLoadSuccess;
            mediaElement.onerror = handleError;
        } else if (mediaElement.tagName === 'VIDEO') {
            mediaElement.onloadeddata = handleLoadSuccess;
            mediaElement.onerror = handleError;
            if (mediaElement.src.startsWith('blob:')) {
                if(mediaElement.readyState < HTMLMediaElement.HAVE_METADATA) mediaElement.load();
            }
        }
    };

    attemptLoad(sourcesToTry);
}


function createMediaCard(item) {
    const template = document.getElementById('media-card-template');
    if (!template || !template.content) {
        logGalleryEntry('CRITICAL', 'Media card template not found.');
        return document.createElement('div');
    }
    const card = template.content.cloneNode(true).querySelector('.media-card');

    const existingMediaElementInTemplate = card.querySelector('.media-preview img, .media-preview video');
    if (existingMediaElementInTemplate) {
        if (existingMediaElementInTemplate.dataset.activeObjectURL?.startsWith('blob:')) URL.revokeObjectURL(existingMediaElementInTemplate.dataset.activeObjectURL);
        if (existingMediaElementInTemplate.dataset.posterObjectURL?.startsWith('blob:')) URL.revokeObjectURL(existingMediaElementInTemplate.dataset.posterObjectURL);
    }

    const mediaPreviewContainer = card.querySelector('.media-preview');
    mediaPreviewContainer.innerHTML = '';

    const isVideo = item.type === 'video';
    const isGif = item.isGif === true;
    const isMetadataOnlyVideo = isVideo && item.savedAsMetadata === true;

    let mediaElement;
    let placeholderForType = isVideo ? VIDEO_UNPLAYABLE_ICON_SVG : IMAGE_ERROR_ICON_SVG;
    let sourcesToTry = [];

    if (card.dataset.posterObjectURL?.startsWith('blob:')) {
        URL.revokeObjectURL(card.dataset.posterObjectURL);
    }
    card.dataset.posterObjectURL = '';

    if (isMetadataOnlyVideo) {
        mediaElement = document.createElement('img');
        mediaElement.alt = `Video thumbnail: ${item.id} by ${item.author || 'Unknown'}`;
        placeholderForType = VIDEO_THUMBNAIL_ONLY_ICON_SVG;
        if (item.localDataUrl instanceof Blob) sourcesToTry.push(item.localDataUrl);
        else if (typeof item.localDataUrl === 'string' && item.localDataUrl.startsWith('data:image')) sourcesToTry.push(item.localDataUrl);
        if (item.thumbnailUrl && typeof item.thumbnailUrl === 'string' && !sourcesToTry.includes(item.thumbnailUrl)) sourcesToTry.push(item.thumbnailUrl);
        if (item.url && typeof item.url === 'string' && !sourcesToTry.includes(item.url) && !item.url.startsWith('blob:')) sourcesToTry.push(item.url);
        mediaPreviewContainer.classList.add('video-item', 'metadata-only-thumb-container');
    } else if (isGif) {
        let preferredStaticThumbnail = null;
        if (item.thumbnailUrl && (typeof item.thumbnailUrl === 'string' && (item.thumbnailUrl.startsWith('data:image/') || /\.(jpe?g|png|webp)$/i.test(item.thumbnailUrl)))) {
            preferredStaticThumbnail = item.thumbnailUrl;
        } else if (item.localDataUrl && (typeof item.localDataUrl === 'string' && item.localDataUrl.startsWith('data:image/'))) {
             preferredStaticThumbnail = item.localDataUrl;
        } else if (item.url && (typeof item.url === 'string' && item.url.startsWith('data:image/'))) {
             preferredStaticThumbnail = item.url;
        }

        if (preferredStaticThumbnail) {
            mediaElement = document.createElement('img');
            mediaElement.alt = `GIF preview: ${item.id} by ${item.author || 'Unknown'}`;
            sourcesToTry.push(preferredStaticThumbnail);
            placeholderForType = IMAGE_ERROR_ICON_SVG; // Default for images
        } else {
            mediaElement = document.createElement('video');
            Object.assign(mediaElement, { muted: true, playsinline: true, loop: true, autoplay: true, preload: "metadata" });
            mediaElement.alt = `GIF: ${item.id} by ${item.author || 'Unknown'}`;
            if (item.localDataUrl instanceof Blob) sourcesToTry.push(item.localDataUrl);
            if (item.url && typeof item.url === 'string' && !sourcesToTry.includes(item.url)) sourcesToTry.push(item.url);
            placeholderForType = VIDEO_UNPLAYABLE_ICON_SVG; // Default for videos
        }
    } else if (isVideo) {
        mediaElement = document.createElement('video');
        Object.assign(mediaElement, { muted: true, playsinline: true, preload: "metadata" });
        mediaElement.alt = `Video: ${item.id} by ${item.author || 'Unknown'}`;
        if (item.localDataUrl instanceof Blob) sourcesToTry.push(item.localDataUrl);
        if (item.url && typeof item.url === 'string' && !sourcesToTry.includes(item.url)) sourcesToTry.push(item.url);
        placeholderForType = VIDEO_UNPLAYABLE_ICON_SVG;

        if (item.thumbnailUrl) {
            if (item.thumbnailUrl instanceof Blob) {
                const posterObjUrl = URL.createObjectURL(item.thumbnailUrl);
                mediaElement.poster = posterObjUrl;
                mediaElement.dataset.posterObjectURL = posterObjUrl;
            } else if (typeof item.thumbnailUrl === 'string') {
                mediaElement.poster = item.thumbnailUrl;
            }
        }
    } else {
        mediaElement = document.createElement('img');
        mediaElement.alt = `Image: ${item.id} by ${item.author || 'Unknown'}`;
        if (item.localDataUrl instanceof Blob) sourcesToTry.push(item.localDataUrl);
        else if (typeof item.localDataUrl === 'string' && item.localDataUrl.startsWith('data:image')) sourcesToTry.push(item.localDataUrl);
        if (item.url && typeof item.url === 'string' && !sourcesToTry.includes(item.url)) sourcesToTry.push(item.url);
        if (item.thumbnailUrl && typeof item.thumbnailUrl === 'string' && !sourcesToTry.includes(item.thumbnailUrl)) sourcesToTry.push(item.thumbnailUrl);
        if (item.originalRemoteUrl && typeof item.originalRemoteUrl === 'string' && !sourcesToTry.includes(item.originalRemoteUrl)) sourcesToTry.push(item.originalRemoteUrl);
        placeholderForType = IMAGE_ERROR_ICON_SVG;
    }

    mediaElement.style.width = "100%"; mediaElement.style.height = "100%"; mediaElement.style.objectFit = "cover";
    mediaPreviewContainer.appendChild(mediaElement);
    sourcesToTry = sourcesToTry.filter(s => s);
    setAndHandleMediaPreviewGallery(mediaElement, sourcesToTry, item, placeholderForType);

    const favoriteBtn = document.createElement('button');
    favoriteBtn.className = 'favorite-btn';
    favoriteBtn.innerHTML = `<svg class="star-icon" viewBox="0 0 24 24"><path d="${STAR_SVG_PATH}"></path></svg>`;
    updateFavoriteButtonUI(favoriteBtn, item.favorite);
    favoriteBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFavorite(item.id, favoriteBtn); });
    card.querySelector('.media-thumbnail').appendChild(favoriteBtn);

    if (isMetadataOnlyVideo) {
        const metadataIndicator = document.createElement('div');
        metadataIndicator.className = 'gif-indicator';
        metadataIndicator.style.backgroundColor = 'rgba(100, 100, 200, 0.8)';
        metadataIndicator.innerHTML = `<img src="${VIDEO_THUMBNAIL_ONLY_ICON_SVG}" alt="Thumbnail" title="Video (Thumbnail Only)" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 2px;"> TN`;
        metadataIndicator.style.fontSize = '9px';
        card.querySelector('.media-thumbnail').appendChild(metadataIndicator);
    } else if (isVideo && !isGif) {
        mediaPreviewContainer.classList.add('video-item');
        const videoIndicator = document.createElement('div');
        videoIndicator.className = 'video-indicator';
        videoIndicator.innerHTML = '<span>▶</span>';
        mediaPreviewContainer.appendChild(videoIndicator);
    }
    if (item.isGif) {
        const gifIndicator = document.createElement('div');
        gifIndicator.className = 'gif-indicator';
        gifIndicator.textContent = 'GIF';
        card.querySelector('.media-thumbnail').appendChild(gifIndicator);
    }
    if (isVideo && !isMetadataOnlyVideo && item.duration > 0) {
        const durationIndicator = document.createElement('div');
        durationIndicator.className = 'video-duration';
        durationIndicator.textContent = formatDuration(item.duration);
        mediaPreviewContainer.appendChild(durationIndicator);
    }

    const mediaInfo = card.querySelector('.media-info');
    mediaInfo.innerHTML = '';

    const authorDetailsDiv = document.createElement('div');
    authorDetailsDiv.className = 'author-details';
    authorDetailsDiv.innerHTML = `<span class="author-name">${item.author || 'Unknown'}</span>`;
    const authorFavoriteBtn = document.createElement('button');
    authorFavoriteBtn.type = 'button';
    authorFavoriteBtn.className = 'media-card-author-favorite-btn';
    authorFavoriteBtn.innerHTML = `<svg class="star-icon" viewBox="0 0 24 24"><path d="${STAR_SVG_PATH}"></path></svg>`;
    updateMediaCardAuthorFavoriteButtonUI(authorFavoriteBtn, item.author);
    authorFavoriteBtn.addEventListener('click', (e) => { e.stopPropagation(); handleMediaCardAuthorFavoriteToggle(item.author, authorFavoriteBtn); });
    authorDetailsDiv.appendChild(authorFavoriteBtn);
    mediaInfo.appendChild(authorDetailsDiv);

    const dateSpan = document.createElement('span');
    dateSpan.className = 'media-date';
    dateSpan.textContent = formatDate(item.date);
    mediaInfo.appendChild(dateSpan);

    const itemCollections = collectionsList.filter(c => c.mediaIds.includes(item.id));
    if (itemCollections.length > 0) {
        const collectionIndicator = document.createElement('div');
        collectionIndicator.className = 'media-card-collection-indicator';
        collectionIndicator.innerHTML = `
            <svg viewBox="0 0 24 24"><path fill="currentColor" d="${FOLDER_ICON_SVG_PATH}"></path></svg>
            <span>${itemCollections.length} Collection${itemCollections.length > 1 ? 's' : ''}</span>
            <span class="tooltiptext">${itemCollections.map(c => c.name).join(', ')}</span>
        `;
        mediaInfo.appendChild(collectionIndicator);
    }

    // Add Action Buttons
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'media-actions';

    // Download Button
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'action-btn download-btn';
    downloadBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${DOWNLOAD_SVG_PATH}"></path></svg> Download`;
    downloadBtn.title = "Download media";
    downloadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const originalText = downloadBtn.textContent;
        downloadBtn.disabled = true;
        downloadBtn.textContent = 'Downloading...';
        chrome.runtime.sendMessage({ action: 'downloadMediaItem', mediaId: item.id }, (response) => {
            if (chrome.runtime.lastError || !response || !response.success) {
                showNotification(`Download failed: ${chrome.runtime.lastError?.message || response?.error || 'Unknown error'}`, 'error');
            } else {
                showNotification('Download started.', 'success');
            }
            downloadBtn.disabled = false;
            downloadBtn.textContent = originalText;
        });
    });
    actionsContainer.appendChild(downloadBtn);

    // Open Tweet Button
    if (item.tweetId && item.author) {
        const tweetBtn = document.createElement('button');
        tweetBtn.className = 'action-btn open-btn';
        tweetBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${EXTERNAL_LINK_SVG_PATH}"></path></svg> Tweet`;
        tweetBtn.title = "View on X.com";
        tweetBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const authorCleaned = item.author.startsWith('@') ? item.author.substring(1) : item.author;
            window.open(`https://x.com/${authorCleaned}/status/${item.tweetId}`, '_blank');
        });
        actionsContainer.appendChild(tweetBtn);
    }

    // Original Media Button
    if (item.originalRemoteUrl && !item.originalRemoteUrl.startsWith('data:') && !item.originalRemoteUrl.startsWith('blob:')) {
        const originalBtn = document.createElement('button');
        originalBtn.className = 'action-btn original-btn';
        originalBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${EXTERNAL_LINK_SVG_PATH}"></path></svg> Original`;
        originalBtn.title = "Open original media source";
        originalBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.open(item.originalRemoteUrl, '_blank');
        });
        actionsContainer.appendChild(originalBtn);
    }

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete-btn';
    deleteBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${TRASH_SVG_PATH_GALLERY}"></path></svg> Delete`;
    deleteBtn.title = "Delete media";
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm(`Are you sure you want to delete this media by ${item.author || 'Unknown'}?`)) {
            card.classList.add('deleting');
            chrome.runtime.sendMessage({ action: 'deleteMedia', mediaId: item.id }, (response) => {
                // The onMessage listener will handle removal and data refresh
                if (chrome.runtime.lastError || !response || !response.success) {
                    showNotification(`Error deleting: ${chrome.runtime.lastError?.message || response?.error || 'Unknown'}`, 'error');
                    card.classList.remove('deleting');
                } else {
                     showNotification('Media deleted.', 'success');
                }
            });
        }
    });
    actionsContainer.appendChild(deleteBtn);

    // View Author's Media Button
    const authorBtn = document.createElement('button');
    authorBtn.className = 'action-btn author-btn';
    authorBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${USER_SVG_PATH}"></path></svg> Author`;
    authorBtn.title = `View all media by ${item.author || 'Unknown'}`;
    authorBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currentAuthor = item.author;
        document.getElementById('author-filter').value = item.author;
        currentPage = 1;
        applyFilters();
        renderGallery();
    });
    actionsContainer.appendChild(authorBtn);

    // Add to Collection Button
    const collectBtn = document.createElement('button');
    collectBtn.className = 'action-btn add-to-collection-btn';
    collectBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${FOLDER_PLUS_SVG_PATH}"></path></svg> Collect`;
    collectBtn.title = "Add to/remove from collections";
    collectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openManageCollectionsModal(item);
    });
    actionsContainer.appendChild(collectBtn);

    mediaInfo.appendChild(actionsContainer);


    const viewButton = card.querySelector('.view-media');
    viewButton.onclick = (e) => { e.stopPropagation(); openModal(item); };

    const checkboxContainer = card.querySelector('.batch-select-checkbox-container');
    const checkbox = checkboxContainer.querySelector('.batch-select-checkbox');
    checkbox.id = `batch-select-${item.id}`;
    checkbox.checked = selectedItemsForBatchDelete.has(item.id);
    checkbox.onchange = () => handleBatchItemSelect(item.id, checkbox.checked);
    checkboxContainer.querySelector('.custom-checkbox-gallery').setAttribute('aria-labelledby', `label-batch-select-${item.id}`);

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.id = `label-batch-select-${item.id}`;
    label.className = 'visually-hidden';
    label.textContent = `Select item by ${item.author || 'Unknown'}`;
    checkboxContainer.appendChild(label);


    if (isSelectModeActive) {
        checkboxContainer.style.display = 'block';
        card.classList.add('select-mode');
        if(checkbox.checked) card.classList.add('selected-for-batch-delete');
    } else {
        checkboxContainer.style.display = 'none';
        card.classList.remove('select-mode', 'selected-for-batch-delete');
    }

    card.dataset.mediaId = item.id;
    card.dataset.author = item.author;
    return card;
}

let currentModalItem = null;
let modalMediaObjectUrl = null;

function openModal(item) {
  currentModalItem = item;
  const modal = document.getElementById('media-modal');
  const modalAuthor = document.getElementById('modal-author');
  const modalDate = document.getElementById('modal-date');
  const modalBody = modal.querySelector('.modal-body');

  modalAuthor.textContent = item.author || 'Unknown Author';
  modalDate.textContent = formatDate(item.date);

  if (modalMediaObjectUrl) {
    URL.revokeObjectURL(modalMediaObjectUrl);
    modalMediaObjectUrl = null;
  }
  const activePosterUrl = modal.dataset.activeModalPosterObjectUrl;
  if (activePosterUrl && activePosterUrl.startsWith('blob:')) {
      URL.revokeObjectURL(activePosterUrl);
      delete modal.dataset.activeModalPosterObjectUrl;
  }
  modalBody.innerHTML = '<div class="loading-indicator">Loading media...</div>';

  let mediaElement;
  const isVideo = item.type === 'video';
  const isGif = item.isGif === true;
  const isMetadataOnlyVideo = isVideo && item.savedAsMetadata === true;

  if (isMetadataOnlyVideo) {
    mediaElement = document.createElement('img');
    mediaElement.alt = "Video Thumbnail";
    let sourcesToTry = [];
    if (item.localDataUrl instanceof Blob) sourcesToTry.push(item.localDataUrl);
    else if (typeof item.localDataUrl === 'string' && item.localDataUrl.startsWith('data:image')) sourcesToTry.push(item.localDataUrl);
    if (item.thumbnailUrl && typeof item.thumbnailUrl === 'string' && !sourcesToTry.includes(item.thumbnailUrl)) sourcesToTry.push(item.thumbnailUrl);
    if (item.url && typeof item.url === 'string' && !sourcesToTry.includes(item.url) && !item.url.startsWith('blob:')) sourcesToTry.push(item.url);
    sourcesToTry = sourcesToTry.filter(s => s);

    const videoInfoDiv = document.createElement('div');
    videoInfoDiv.className = 'video-metadata-only';
    videoInfoDiv.innerHTML = `
      <div class="video-info">
        <h3>Video (Thumbnail Only)</h3>
        <p>Full video download is not available through the extension for this item. You may need to find the original video on X.com and use browser developer tools if you wish to download it.</p>
      </div>
      <div class="video-thumbnail"></div>`;
    videoInfoDiv.querySelector('.video-thumbnail').appendChild(mediaElement);
    modalBody.innerHTML = '';
    modalBody.appendChild(videoInfoDiv);

    if (sourcesToTry.length > 0) {
        if (sourcesToTry[0] instanceof Blob) {
            modalMediaObjectUrl = URL.createObjectURL(sourcesToTry[0]);
            mediaElement.src = modalMediaObjectUrl;
        } else {
            mediaElement.src = sourcesToTry[0];
        }
        mediaElement.onerror = () => {
             if (modalMediaObjectUrl) { URL.revokeObjectURL(modalMediaObjectUrl); modalMediaObjectUrl = null;}
             mediaElement.src = IMAGE_ERROR_ICON_SVG; mediaElement.style.objectFit = 'contain';
        };
    } else {
        mediaElement.src = IMAGE_ERROR_ICON_SVG; mediaElement.style.objectFit = 'contain';
    }

  } else if (isVideo || isGif) {
    mediaElement = document.createElement('video');
    mediaElement.className = 'modal-video';
    mediaElement.controls = true;
    mediaElement.autoplay = isGif;
    mediaElement.loop = isGif;
    mediaElement.muted = isGif;
    mediaElement.playsinline = true;

    modalBody.innerHTML = '';
    modalBody.appendChild(mediaElement);

    let sourceToUse = null;
    let cannotPlayDirectlyReason = null;

    if (item.localDataUrl instanceof Blob) {
      sourceToUse = item.localDataUrl;
      logGalleryEntry('DEBUG', `Modal: Using Blob from localDataUrl for video/gif: ${item.id}`);
    } else if (typeof item.url === 'string' && (item.url.startsWith('http:') || item.url.startsWith('https:'))) {
      sourceToUse = item.url;
      logGalleryEntry('DEBUG', `Modal: Using remote URL from item.url for video/gif: ${item.id}`);
    } else if (typeof item.originalRemoteUrl === 'string' && (item.originalRemoteUrl.startsWith('http:') || item.originalRemoteUrl.startsWith('https:'))) {
      sourceToUse = item.originalRemoteUrl;
      logGalleryEntry('DEBUG', `Modal: Using remote URL from item.originalRemoteUrl for video/gif: ${item.id}`);
    } else if (typeof item.url === 'string' && item.url.startsWith('data:video/')) {
      if (!isGif && item.url.length > 1024 * 1024 * 2) {
         cannotPlayDirectlyReason = "Direct playback of large embedded video data is not supported to prevent browser issues. Please use the download button.";
         logGalleryEntry('WARN', `Modal: Avoiding large Data URL (length: ${item.url.length}) for video playback: ${item.id}`);
      } else {
        sourceToUse = item.url;
        logGalleryEntry('DEBUG', `Modal: Attempting Data URL from item.url for ${isGif ? 'GIF' : 'video'}: ${item.id}`);
      }
    }

    if (cannotPlayDirectlyReason) {
      modalBody.innerHTML = `<div class="video-error" style="padding: 20px; text-align: center; color: #fff;">${cannotPlayDirectlyReason}</div>`;
    } else if (sourceToUse) {
      if (sourceToUse instanceof Blob) {
        modalMediaObjectUrl = URL.createObjectURL(sourceToUse);
        mediaElement.src = modalMediaObjectUrl;
      } else {
        mediaElement.src = sourceToUse;
      }
      mediaElement.onloadeddata = () => {
        if (!isGif) mediaElement.play().catch(e => logGalleryEntry('DEBUG', 'Autoplay prevented in modal for video', {error: e}));
      };
      mediaElement.onerror = (e) => {
        const mediaError = mediaElement.error;
        const additionalErrorDetails = {
            srcAttempted: mediaElement.src ? mediaElement.src.substring(0,100) : 'N/A',
            mediaErrorCode: mediaError?.code,
            mediaErrorMessage: mediaError?.message
        };
        logGalleryEntry('ERROR', `Error loading video/gif in modal for ${item.id}`, {
            error: mediaError ? new Error(`Media Error (Modal): ${mediaError.message} (Code: ${mediaError.code})`) : new Error('Unknown media error in modal'),
            additionalDetails: additionalErrorDetails
        });
        if (modalMediaObjectUrl) { URL.revokeObjectURL(modalMediaObjectUrl); modalMediaObjectUrl = null;}
        modalBody.innerHTML = '<div class="video-error" style="padding: 20px; text-align: center; color: #fff;">Could not load video. It might be corrupted or in an unsupported format.</div>';
      };
    } else {
      modalBody.innerHTML = '<div class="video-error" style="padding: 20px; text-align: center; color: #fff;">No playable video source found.</div>';
      logGalleryEntry('WARN', `Modal: No playable source found for video/gif: ${item.id}`);
    }

    if (!isGif && mediaElement.tagName === 'VIDEO' && item.thumbnailUrl) {
      if (item.thumbnailUrl instanceof Blob) {
          const posterObjUrl = URL.createObjectURL(item.thumbnailUrl);
          mediaElement.poster = posterObjUrl;
          modal.dataset.activeModalPosterObjectUrl = posterObjUrl;
      } else if (typeof item.thumbnailUrl === 'string') {
          mediaElement.poster = item.thumbnailUrl;
      }
    }
  } else { // Image
    mediaElement = document.createElement('img');
    mediaElement.alt = "Saved Image";
    let imgSrc = null;

    if (item.localDataUrl instanceof Blob) {
        imgSrc = item.localDataUrl;
    } else if (typeof item.localDataUrl === 'string' && item.localDataUrl.startsWith('data:image')) {
        imgSrc = item.localDataUrl;
    } else if (typeof item.url === 'string' && (item.url.startsWith('http:') || item.url.startsWith('https:'))) {
        imgSrc = item.url;
    } else if (typeof item.thumbnailUrl === 'string' && (item.thumbnailUrl.startsWith('http:') || item.thumbnailUrl.startsWith('https:'))) { // Prefer thumbnail if it's a direct URL
        imgSrc = item.thumbnailUrl;
    } else if (typeof item.originalRemoteUrl === 'string' && (item.originalRemoteUrl.startsWith('http:') || item.originalRemoteUrl.startsWith('https:'))) {
        imgSrc = item.originalRemoteUrl;
    } else if (typeof item.url === 'string' && item.url.startsWith('data:image')) {
        imgSrc = item.url;
    } else if (typeof item.thumbnailUrl === 'string' && item.thumbnailUrl.startsWith('data:image')) {
        imgSrc = item.thumbnailUrl;
    }

    modalBody.innerHTML = '';
    modalBody.appendChild(mediaElement);

    if (imgSrc) {
        if (imgSrc instanceof Blob) {
            modalMediaObjectUrl = URL.createObjectURL(imgSrc);
            mediaElement.src = modalMediaObjectUrl;
        } else {
            mediaElement.src = imgSrc;
        }
        mediaElement.onerror = () => {
            logGalleryEntry('ERROR', `Error loading image in modal for ${item.id}`, { additionalDetails: { src: mediaElement.src.substring(0,100) }});
            if (modalMediaObjectUrl) { URL.revokeObjectURL(modalMediaObjectUrl); modalMediaObjectUrl = null;}
            mediaElement.src = IMAGE_ERROR_ICON_SVG;
            mediaElement.style.objectFit = 'contain';
        };
    } else {
        mediaElement.src = IMAGE_ERROR_ICON_SVG;
        mediaElement.style.objectFit = 'contain';
        logGalleryEntry('WARN', `Modal: No displayable source found for image: ${item.id}`);
    }
  }
  modal.classList.add('active');
}


function closeModal() {
  const modal = document.getElementById('media-modal');
  if (modalMediaObjectUrl) {
    URL.revokeObjectURL(modalMediaObjectUrl);
    modalMediaObjectUrl = null;
  }
  const activePosterUrl = modal.dataset.activeModalPosterObjectUrl;
  if (activePosterUrl && activePosterUrl.startsWith('blob:')) {
      URL.revokeObjectURL(activePosterUrl);
      delete modal.dataset.activeModalPosterObjectUrl;
  }
  modal.classList.remove('active');
  modal.querySelector('.modal-body').innerHTML = '';
  currentModalItem = null;
}

function openTweetPage() {
  if (currentModalItem && currentModalItem.tweetId && currentModalItem.author) {
    const authorCleaned = currentModalItem.author.startsWith('@') ? currentModalItem.author.substring(1) : currentModalItem.author;
    window.open(`https://x.com/${authorCleaned}/status/${currentModalItem.tweetId}`, '_blank');
  } else {
    showNotification('Tweet information not available for this item.', 'info');
  }
}

async function requestModalMediaDownload() {
    if (!currentModalItem) return;

    const downloadButton = document.getElementById('download-media');
    const originalButtonText = downloadButton.textContent;
    downloadButton.disabled = true;
    downloadButton.textContent = 'Preparing...';

    try {
        const response = await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(
                { action: 'downloadMediaItem', mediaId: currentModalItem.id },
                (res) => {
                    if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                    else if (res && res.success) resolve(res);
                    else reject(new Error(res?.error || 'Unknown error starting download.'));
                }
            );
        });
        showNotification('Download started!', 'success');
    } catch (error) {
        logGalleryEntry('ERROR', `Error initiating download for media ID ${currentModalItem.id} from modal.`, { error: error });
        showNotification(`Download failed: ${error.message}`, 'error');
    } finally {
        downloadButton.disabled = false;
        downloadButton.textContent = originalButtonText;
    }
}


function formatDate(dateString) {
  if (!dateString) return 'Date Unknown';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch (e) {
    return dateString;
  }
}

function formatDuration(seconds) {
  if (isNaN(seconds) || seconds < 0) return '';
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

// Collections functions
async function loadCollections() {
    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ action: 'getCollections' }, (response) => {
            if (chrome.runtime.lastError) {
                logGalleryEntry('ERROR', 'Error loading collections', { error: chrome.runtime.lastError });
                collectionsList = [];
                reject(chrome.runtime.lastError);
            } else if (response && response.success) {
                collectionsList = response.collections || [];
                resolve();
            } else {
                logGalleryEntry('ERROR', 'Failed to load collections', { additionalDetails: {error: response ? response.error : "Unknown error"}});
                collectionsList = [];
                reject(response ? response.error : 'Unknown error');
            }
        });
    });
}

let currentMediaItemForCollectionModal = null;
function openManageCollectionsModal(item) {
    currentMediaItemForCollectionModal = item;
    const modal = document.getElementById('manage-collections-modal');
    const title = document.getElementById('manage-collections-modal-title');
    const mediaIdDisplay = document.getElementById('manage-collections-media-id-gallery');
    const previewContainer = document.getElementById('manage-collections-media-preview-container');
    const searchInput = document.getElementById('search-collections-modal-gallery');
    const newNameInput = document.getElementById('new-collection-name-gallery');

    title.textContent = `Manage Collections for "${item.id.substring(0,20)}..."`;
     if (mediaIdDisplay) {
        const displayId = item.id.length > 30 ? item.id.substring(0, 27) + '...' : item.id;
        mediaIdDisplay.textContent = `Item ID: ${displayId}`;
    }

    previewContainer.innerHTML = '';
    const previewImg = document.createElement('img');

    let previewSrcCandidate = null;
    if (item.localDataUrl instanceof Blob && item.localDataUrl.type.startsWith('image/')) {
        previewSrcCandidate = item.localDataUrl;
    } else if (typeof item.localDataUrl === 'string' && item.localDataUrl.startsWith('data:image')) {
        previewSrcCandidate = item.localDataUrl;
    } else if (item.thumbnailUrl && (item.thumbnailUrl instanceof Blob || (typeof item.thumbnailUrl === 'string' && item.thumbnailUrl.startsWith('data:image')))) {
        previewSrcCandidate = item.thumbnailUrl;
    } else if (typeof item.thumbnailUrl === 'string' && /\.(jpe?g|png|webp|gif)$/i.test(item.thumbnailUrl)) {
        previewSrcCandidate = item.thumbnailUrl;
    } else if (typeof item.url === 'string' && item.url.startsWith('data:image')) {
        previewSrcCandidate = item.url;
    } else {
        previewSrcCandidate = IMAGE_ERROR_ICON_SVG;
    }

    let tempObjectUrl = null;
    if (previewSrcCandidate instanceof Blob) {
        tempObjectUrl = URL.createObjectURL(previewSrcCandidate);
        previewImg.src = tempObjectUrl;
    } else {
        previewImg.src = previewSrcCandidate;
    }
    previewImg.alt = `Preview of ${item.id}`;

    const cleanupObjectURL = () => { if (tempObjectUrl) URL.revokeObjectURL(tempObjectUrl); tempObjectUrl = null; };
    if (tempObjectUrl) {
        previewImg.onload = cleanupObjectURL;
        previewImg.onerror = () => { cleanupObjectURL(); previewImg.src = IMAGE_ERROR_ICON_SVG; };
    } else {
        previewImg.onerror = () => { previewImg.src = IMAGE_ERROR_ICON_SVG; };
    }
    previewContainer.appendChild(previewImg);

    searchInput.value = '';
    newNameInput.value = '';
    populateCollectionsListInModal(item.id);
    modal.classList.add('active');
}

function closeManageCollectionsModal() {
    const modal = document.getElementById('manage-collections-modal');
    modal.classList.remove('active');
    const previewImg = document.getElementById('manage-collections-media-preview-container').querySelector('img');
    if (previewImg && previewImg.src.startsWith('blob:')) {
        URL.revokeObjectURL(previewImg.src);
    }
    currentMediaItemForCollectionModal = null;
}

function populateCollectionsListInModal(mediaItemId, searchTerm = '') {
    const listUl = document.getElementById('existing-collections-list-gallery');
    const loadingP = document.getElementById('manage-collections-loading');
    const emptyP = document.getElementById('manage-collections-empty');
    listUl.innerHTML = '';
    loadingP.style.display = 'block';
    emptyP.style.display = 'none';

    const filteredCollections = collectionsList.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));

    if (filteredCollections.length === 0) {
        loadingP.style.display = 'none';
        emptyP.style.display = 'block';
        emptyP.textContent = searchTerm ? 'No collections match search.' : 'No collections yet. Create one above!';
        return;
    }
    loadingP.style.display = 'none';
    const fragment = document.createDocumentFragment();
    filteredCollections.forEach(collection => {
        const li = document.createElement('li');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `gallery-coll-checkbox-${collection.id}`;
        checkbox.value = collection.id.toString();
        checkbox.checked = collection.mediaIds.includes(mediaItemId);
        const label = document.createElement('label');
        label.htmlFor = `gallery-coll-checkbox-${collection.id}`;
        label.textContent = `${collection.name} (${collection.mediaIds.length})`;
        li.appendChild(checkbox);
        li.appendChild(label);
        fragment.appendChild(li);
    });
    listUl.appendChild(fragment);
}

function handleSearchCollectionsInModal() {
    const searchTerm = document.getElementById('search-collections-modal-gallery').value;
    if (currentMediaItemForCollectionModal) {
        populateCollectionsListInModal(currentMediaItemForCollectionModal.id, searchTerm);
    }
}

async function handleCreateAndAddCollectionGallery() {
    const nameInput = document.getElementById('new-collection-name-gallery');
    const name = nameInput.value.trim();
    if (!name) { showNotification('Collection name cannot be empty.', 'error'); return; }
    if (!currentMediaItemForCollectionModal) return;

    const createBtn = document.getElementById('create-and-add-collection-gallery');
    const originalBtnHTML = createBtn.innerHTML;
    createBtn.disabled = true; createBtn.innerHTML = 'Creating...';

    try {
        const response = await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage({ action: 'createCollection', name: name }, (res) => {
                if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                else if (res && res.success) resolve(res);
                else reject(new Error(res ? res.error : 'Failed to create collection'));
            });
        });
        const newCollection = response.collection;
        await new Promise((resolve, reject) => {
            chrome.runtime.sendMessage({ action: 'updateMediaInCollection', collectionId: newCollection.id, mediaId: currentMediaItemForCollectionModal.id, shouldBeInCollection: true }, (res) => {
                if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                else if (res && res.success) resolve(res);
                else reject(new Error(res ? res.error : 'Failed to add media to new collection'));
            });
        });
        showNotification(`Collection "${name}" created and item added.`, 'success');
        nameInput.value = '';
        await loadCollections(); // Reload all collections
        populateCollectionsListInModal(currentMediaItemForCollectionModal.id, document.getElementById('search-collections-modal-gallery').value);
        updateCollectionFilterOptions(); // Update main filter
    } catch (error) {
        logGalleryEntry('ERROR', 'Error creating/adding collection', { error: error, additionalDetails: {name} });
        showNotification(`Error: ${error.message}`, 'error');
    } finally {
        createBtn.disabled = false; createBtn.innerHTML = originalBtnHTML;
    }
}

async function handleSaveCollectionChangesGallery() {
    if (!currentMediaItemForCollectionModal) return;
    const mediaId = currentMediaItemForCollectionModal.id;
    const checkboxes = document.getElementById('existing-collections-list-gallery').querySelectorAll('input[type="checkbox"]');
    let changesMade = 0;
    const saveBtn = document.getElementById('save-collection-changes-gallery');
    const originalBtnHTML = saveBtn.innerHTML;
    saveBtn.disabled = true; saveBtn.innerHTML = "Saving...";

    const promises = Array.from(checkboxes).map(async checkbox => {
        const collectionId = parseInt(checkbox.value);
        const shouldBeInCollection = checkbox.checked;
        const collection = collectionsList.find(c => c.id === collectionId);
        if (!collection) return;
        const isAlreadyIn = collection.mediaIds.includes(mediaId);
        if ((shouldBeInCollection && !isAlreadyIn) || (!shouldBeInCollection && isAlreadyIn)) {
            try {
                await new Promise((resolve, reject) => {
                    chrome.runtime.sendMessage({ action: 'updateMediaInCollection', collectionId: collectionId, mediaId: mediaId, shouldBeInCollection: shouldBeInCollection }, (res) => {
                        if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                        else if (res && res.success) resolve(res);
                        else reject(new Error(res ? res.error : 'Failed to update collection'));
                    });
                });
                changesMade++;
            } catch (error) {
                 logGalleryEntry('ERROR', 'Error updating collection membership', { error: error, additionalDetails: { collectionId, mediaId } });
                showNotification(`Error updating "${collection.name}": ${error.message}`, 'error');
            }
        }
    });
    await Promise.all(promises);
    saveBtn.disabled = false; saveBtn.innerHTML = originalBtnHTML;
    if (changesMade > 0) {
        showNotification('Collection memberships updated!', 'success');
        await loadCollections(); // Reload collections
        populateCollectionsListInModal(mediaId, document.getElementById('search-collections-modal-gallery').value);
        updateCollectionFilterOptions();
        renderGallery(); // Re-render gallery for indicator updates
    }
    closeManageCollectionsModal();
}

async function handleRemoveMediaFromAllCollectionsGallery() {
  if (!currentMediaItemForCollectionModal) return;
  const mediaId = currentMediaItemForCollectionModal.id;
  const collectionsContainingItem = collectionsList.filter(c => c.mediaIds.includes(mediaId));

  if (collectionsContainingItem.length === 0) {
    showNotification("Item is not in any collections.", "info");
    return;
  }

  if (!confirm(`Remove this item from all ${collectionsContainingItem.length} collections it belongs to?`)) return;

  const removeBtn = document.getElementById('remove-from-all-collections-gallery');
  const originalBtnHTML = removeBtn.innerHTML;
  removeBtn.disabled = true; removeBtn.innerHTML = "Removing...";
  let errorsOccurred = false;

  const promises = collectionsContainingItem.map(async collection => {
    try {
      await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ action: 'updateMediaInCollection', collectionId: collection.id, mediaId: mediaId, shouldBeInCollection: false }, (res) => {
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else if (res && res.success) resolve(res);
          else reject(new Error(res?.error || `Failed to remove from ${collection.name}`));
        });
      });
    } catch (error) {
      errorsOccurred = true;
      logGalleryEntry('ERROR', `Error removing item from collection "${collection.name}"`, { error, additionalDetails: { mediaId, collectionId: collection.id } });
      showNotification(`Error removing from "${collection.name}": ${error.message}`, 'error');
    }
  });

  await Promise.all(promises);
  removeBtn.disabled = false; removeBtn.innerHTML = originalBtnHTML;

  if (!errorsOccurred) {
    showNotification('Item removed from all its collections.', 'success');
  } else {
    showNotification('Some errors occurred while removing item from collections. Check logs.', 'warn');
  }
  await loadCollections();
  populateCollectionsListInModal(mediaId, document.getElementById('search-collections-modal-gallery').value);
  updateCollectionFilterOptions();
  renderGallery();
}


// Batch Selection Functions
function toggleBatchSelectMode() {
    isSelectModeActive = !isSelectModeActive;
    const batchActionsContainer = document.getElementById('batch-actions-container');
    const toggleBtn = document.getElementById('batch-select-toggle-btn');

    if (isSelectModeActive) {
        batchActionsContainer.classList.remove('hidden');
        toggleBtn.innerHTML = `<svg viewBox="0 0 24 24" style="width:1em;height:1em;margin-right:4px;"><path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>Cancel Select`;
        toggleBtn.classList.add('danger-button');
        toggleBtn.classList.remove('secondary-button');
    } else {
        batchActionsContainer.classList.add('hidden');
        selectedItemsForBatchDelete.clear();
        toggleBtn.innerHTML = `<svg viewBox="0 0 24 24" style="width:1em;height:1em;margin-right:4px;"><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm0-8h3V4H5v5h2V6zm12 8h-3v4h5v-5h-2v3zM14 4v2h3v3h2V4h-5z"></path></svg>Select Items`;
        toggleBtn.classList.remove('danger-button');
        toggleBtn.classList.add('secondary-button');
    }
    renderGallery(); // Re-render to show/hide checkboxes
    updateSelectionCounter();
}

function handleBatchItemSelect(mediaId, isSelected) {
    if (isSelected) {
        selectedItemsForBatchDelete.add(mediaId);
    } else {
        selectedItemsForBatchDelete.delete(mediaId);
    }
    const card = document.querySelector(`.media-card[data-media-id="${mediaId}"]`);
    if(card) card.classList.toggle('selected-for-batch-delete', isSelected);
    updateSelectionCounter();
}

function updateSelectionCounter() {
    const count = selectedItemsForBatchDelete.size;
    document.getElementById('selection-counter').textContent = `${count} item${count === 1 ? '' : 's'} selected`;
    document.getElementById('delete-selected-btn').disabled = count === 0;
}

function handleSelectAllVisible() {
    const mediaGrid = document.getElementById('media-grid');
    mediaGrid.querySelectorAll('.media-card').forEach(card => {
        const mediaId = card.dataset.mediaId;
        if (mediaId && !selectedItemsForBatchDelete.has(mediaId)) {
            selectedItemsForBatchDelete.add(mediaId);
            const checkbox = card.querySelector('.batch-select-checkbox');
            if (checkbox) checkbox.checked = true;
            card.classList.add('selected-for-batch-delete');
        }
    });
    updateSelectionCounter();
}

function handleDeselectAllVisible() {
    const mediaGrid = document.getElementById('media-grid');
    mediaGrid.querySelectorAll('.media-card').forEach(card => {
        const mediaId = card.dataset.mediaId;
        if (mediaId && selectedItemsForBatchDelete.has(mediaId)) {
            selectedItemsForBatchDelete.delete(mediaId);
            const checkbox = card.querySelector('.batch-select-checkbox');
            if (checkbox) checkbox.checked = false;
            card.classList.remove('selected-for-batch-delete');
        }
    });
    updateSelectionCounter();
}

async function handleDeleteSelected() {
    const itemsToDelete = Array.from(selectedItemsForBatchDelete);
    if (itemsToDelete.length === 0) {
        showNotification("No items selected for deletion.", "info");
        return;
    }
    if (!confirm(`Are you sure you want to delete ${itemsToDelete.length} item(s)? This cannot be undone.`)) {
        return;
    }

    const deleteBtn = document.getElementById('delete-selected-btn');
    const originalBtnText = deleteBtn.innerHTML;
    deleteBtn.disabled = true;
    deleteBtn.innerHTML = `<svg viewBox="0 0 24 24" class="spin" style="width:1em;height:1em;margin-right:4px;"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"></path></svg>Deleting...`;

    let successCount = 0;
    let errorCount = 0;

    for (const mediaId of itemsToDelete) {
        try {
            await new Promise((resolve, reject) => {
                chrome.runtime.sendMessage({ action: 'deleteMedia', mediaId: mediaId }, (response) => {
                    if (chrome.runtime.lastError || !response || !response.success) {
                        reject(chrome.runtime.lastError?.message || response?.error || "Unknown error");
                    } else {
                        resolve();
                    }
                });
            });
            successCount++;
            const card = document.querySelector(`.media-card[data-media-id="${mediaId}"]`);
            if (card) card.classList.add('deleting');
        } catch (error) {
            errorCount++;
            logGalleryEntry('ERROR', `Failed to delete media ID ${mediaId} during batch delete.`, { error });
        }
    }

    deleteBtn.disabled = false;
    deleteBtn.innerHTML = originalBtnText;

    if (errorCount > 0) {
        showNotification(`Deleted ${successCount} items. ${errorCount} items failed to delete.`, "warn");
    } else {
        showNotification(`${successCount} items deleted successfully.`, "success");
    }

    selectedItemsForBatchDelete.clear();
    updateSelectionCounter();

    // Full reload can be disruptive but ensures data consistency
    await loadMediaDataFromBackground();
    if (isSelectModeActive) { // Keep select mode if it was active
       renderGallery(); // Will re-apply select mode styles
    } else {
       toggleBatchSelectMode(); // This will call renderGallery and clear styles
    }
}