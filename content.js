// Global constants and variables
const DEBUG = false;
const debugLog = DEBUG ? (...args) => console.log("X.com Media Saver:", ...args) : () => {};

const processedContainers = new Set();
const processedVideoContainers = new Set();
let isProcessing = false; // Prevents concurrent full scans

window.lastKnownPath = ''; // Initialize

const SELECTOR_CACHE = {
  tweetPhoto: '[data-testid="tweetPhoto"], [data-testid="tweetPhotoContainer"]',
  mediaImg: 'img[src*="twimg.com/media"]',
  modalImg: 'div[role="dialog"] img[src*="twimg.com"]',
  attachments: '[data-testid="attachments"] img[src*="twimg.com/media"]',
  photoLinks: 'a[href*="/photo/"] img[src*="twimg.com/media"]',
  gallery: '[data-testid="cellInnerDiv"] [role="group"]',
  carousel: '[aria-label="Carousel"]',
  grid: '[aria-label="Image grid"]',
  videoPlayerWrappers: '[data-testid="videoPlayer"]',
  videoContainers: 'article [data-testid*="video"], [role="dialog"] [data-testid*="video"], [data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetDetail"] [data-testid*="video"]',
  videoTag: 'video',
  embeddedVideo: 'div[data-testid="tweetEmbed"] video',
  forYouVideos: '[data-testid="cellInnerDiv"] video, article video',
  tweetParents: 'article[data-testid="tweet"], [data-testid="cellInnerDiv"], [role="dialog"]',
};

const specificButtonClassName = 'x-media-save-button';

// --- START: Content Script Logging ---
function logContentScriptEntry(level, message, details = {}) {
  const errorForStack = details.error || new Error();

  const logEntry = {
    timestamp: new Date().toISOString(),
    source: 'CONTENT_SCRIPT',
    level: level.toUpperCase(),
    message: String(message),
    stack: details.stack || errorForStack?.stack?.split('\n').slice(errorForStack === details.error ? 1 : 2).join('\n') || null,
    contextUrl: details.contextUrl || window.location.href,
    details: {
        ...(details.error ? { errorName: details.error.name, errorMessage: details.error.message } : {}),
        ...(details.additionalDetails || {})
    }
  };

  if (logEntry.details && Object.keys(logEntry.details).length === 0) {
    delete logEntry.details;
  }

  const consoleArgs = [`XMS CS [${logEntry.level}]:`, logEntry.message];
  if (logEntry.stack && (logEntry.level === 'ERROR' || logEntry.level === 'CRITICAL')) consoleArgs.push('\nStack:', logEntry.stack);
  if (logEntry.details && Object.keys(logEntry.details).length > 0) {
    try {
        consoleArgs.push('\nDetails:', JSON.parse(JSON.stringify(logEntry.details)));
      } catch (e) {
        consoleArgs.push('\nDetails (raw):', logEntry.details);
      }
  }


  switch(logEntry.level) {
      case 'CRITICAL':
      case 'ERROR':
          console.error(...consoleArgs);
          break;
      case 'WARN':
          console.warn(...consoleArgs);
          break;
      case 'DEBUG':
          // console.debug(...consoleArgs);
          break;
      default: // INFO
          console.log(...consoleArgs);
          break;
  }

  if (isContextValid()) {
    chrome.runtime.sendMessage(
      { action: 'logExternalEntry', logEntry: logEntry },
      (response) => {
        if (chrome.runtime.lastError) {
          // console.warn("XMS CS: Error sending log to background:", chrome.runtime.lastError.message, "Original log:", logEntry.message.substring(0,50));
        } else if (response && !response.success) {
          // console.warn("XMS CS: Failed to send log to background. Response:", response, "Original log:", logEntry.message.substring(0,50));
        }
      }
    );
  } else if (logEntry.level !== 'DEBUG') {
    // console.warn("XMS CS: Context invalid, cannot send log to background. Original log:", logEntry.message.substring(0,50));
  }
}

window.onerror = function(message, sourceURL, lineno, colno, error) {
  logContentScriptEntry(
    'CRITICAL',
    `Content Uncaught: ${message}`,
    {
      error: error,
      stack: error?.stack,
      contextUrl: sourceURL,
      additionalDetails: { lineno, colno, source: 'window.onerror' }
    }
  );
  return false;
};

window.addEventListener('unhandledrejection', function(event) {
  const reason = event.reason;
  logContentScriptEntry(
    'CRITICAL',
    `Content Unhandled Rejection: ${reason?.message || String(reason)}`,
    {
      error: reason instanceof Error ? reason : new Error(String(reason)),
      stack: reason?.stack,
      contextUrl: window.location.href,
      additionalDetails: {
        reasonRaw: String(reason),
        source: 'window.onunhandledrejection'
      }
    }
  );
});

// --- END: Content Script Logging ---

// Utility Functions
function isContextValid() {
  return typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id;
}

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

function getOriginalImageUrl(imageUrl) {
    if (!imageUrl || typeof imageUrl !== 'string') return '';
    if (imageUrl.startsWith('blob:')) return imageUrl;

    try {
        const url = new URL(imageUrl);
        url.searchParams.set('name', 'orig');

        let format = url.searchParams.get('format');
        if (!format) {
            const pathParts = url.pathname.split('/');
            const filename = pathParts[pathParts.length - 1];
            const extMatch = filename.match(/\.(jpg|jpeg|png|gif|webp)$/i);
            if (extMatch && extMatch[1]) {
                format = extMatch[1].toLowerCase();
            }
        }

        if (format === 'jpeg') format = 'jpg';

        if (format && ['jpg', 'png', 'webp', 'gif'].includes(format)) {
            url.searchParams.set('format', format);
        } else {
            if (!url.searchParams.has('format') || !['jpg', 'png', 'webp', 'gif'].includes(url.searchParams.get('format'))) {
                 url.searchParams.set('format', 'jpg');
            }
        }
        return url.toString();
    } catch (e) {
        logContentScriptEntry('DEBUG', "Using fallback in getOriginalImageUrl due to URL parsing error.", { error: e, additionalDetails: { input: imageUrl }});
        let originalUrl = imageUrl;
        if (!originalUrl.includes('name=')) {
            originalUrl += (originalUrl.includes('?') ? '&' : '?') + 'name=orig';
        } else if (!originalUrl.includes('name=orig')) {
            originalUrl = originalUrl.replace(/name=\w+/g, 'name=orig');
        }
        const formatRegex = /[?&]format=(\w+)/i;
        const formatMatch = originalUrl.match(formatRegex);
        let currentFormat = formatMatch ? formatMatch[1].toLowerCase() : null;
        const pathParts = originalUrl.split('?')[0].split('/');
        const filename = pathParts.length > 0 ? pathParts[pathParts.length - 1] : '';
        const extMatchPath = filename.match(/\.(jpg|jpeg|png|gif|webp)$/i);
        const pathFormat = extMatchPath ? (extMatchPath[1].toLowerCase() === 'jpeg' ? 'jpg' : extMatchPath[1].toLowerCase()) : null;
        const validFormats = ['jpg', 'png', 'webp', 'gif'];
        let finalFormat = 'jpg';
        if (currentFormat && validFormats.includes(currentFormat)) {
            finalFormat = currentFormat;
        } else if (pathFormat && validFormats.includes(pathFormat)) {
            finalFormat = pathFormat;
        }
        if (formatMatch) {
            originalUrl = originalUrl.replace(formatRegex, `format=${finalFormat}`);
        } else {
            originalUrl += (originalUrl.includes('?') ? '&' : '?') + `format=${finalFormat}`;
        }
        originalUrl = originalUrl.replace('?&', '?').replace('&&', '&');
        if (originalUrl.endsWith('?') || originalUrl.endsWith('&')) {
            originalUrl = originalUrl.slice(0, -1);
        }
        return originalUrl;
    }
}


function findAuthorUsername(element) {
  try {
    let authorUsername = 'unknown';
    const tweetElement = element.closest(SELECTOR_CACHE.tweetParents);
    if (tweetElement) {
      const usernameElement = tweetElement.querySelector('[data-testid="User-Name"] span');
      if (usernameElement && usernameElement.textContent) {
        const spans = tweetElement.querySelectorAll('[data-testid="User-Name"] span');
        for (const span of spans) {
          const text = span.textContent.trim();
          if (text.startsWith('@')) {
            authorUsername = text.substring(1); break;
          }
        }
      }
      if (authorUsername === 'unknown') {
        const statusLink = tweetElement.querySelector('a[href*="/status/"]');
        if (statusLink) {
          const match = statusLink.getAttribute('href').match(/\/([^\/]+)\/status\//);
          if (match && match[1]) authorUsername = match[1];
        }
      }
       if (authorUsername === 'unknown') {
        const userLinks = tweetElement.querySelectorAll('a[href^="/"][role="link"]');
        for(const userLink of userLinks){
            if(userLink.offsetParent !== null) {
                const href = userLink.getAttribute('href');
                if (href && href.startsWith('/') && !href.includes('/status/')) {
                    const usernameParts = href.split('/');
                    if(usernameParts.length > 1 && usernameParts[1] && !['i', 'notifications', 'messages', 'explore', 'home', 'search'].includes(usernameParts[1])) {
                        authorUsername = usernameParts[1];
                        break;
                    }
                }
            }
        }
      }
    }
    if (authorUsername === 'unknown') {
      const profileMatch = window.location.href.match(/https:\/\/(x|twitter)\.com\/([^\/\?]+)/);
      if (profileMatch && profileMatch[2] && !['home', 'explore', 'notifications', 'messages', 'settings', 'i', 'search', 'compose', 'communities'].includes(profileMatch[2]) && !profileMatch[2].includes('status')) {
        authorUsername = profileMatch[2];
      }
    }
    if (authorUsername === 'unknown') {
      const container = element.closest('[data-testid="cellInnerDiv"]');
      if (container) {
        const match = container.textContent.match(/@(\w{1,15})/);
        if (match && match[1]) authorUsername = match[1];
      }
    }
    if (authorUsername === 'unknown') {
      const dialog = element.closest('div[role="dialog"]');
      if (dialog) {
        const usernameElements = dialog.querySelectorAll('span');
        for (let el of usernameElements) {
          if (el.textContent.trim().startsWith('@')) {
            authorUsername = el.textContent.trim().substring(1); break;
          }
        }
      }
    }
    return '@' + authorUsername.replace('@','');
  } catch (err) {
    logContentScriptEntry('ERROR', "Error finding username", { error: err, additionalDetails: { elementOuterHTML: element?.outerHTML?.substring(0, 100) } });
    return '@unknown';
  }
}

function findTweetId(element) {
  try {
    const statusLink = element.closest(SELECTOR_CACHE.tweetParents)?.querySelector('a[href*="/status/"]');
    if (statusLink) {
      const href = statusLink.getAttribute('href');
      const match = href.match(/\/status\/(\d+)/);
      if (match && match[1]) return match[1];
    }
    const currentUrl = window.location.href;
    const urlMatch = currentUrl.match(/\/status\/(\d+)/);
    if (urlMatch && urlMatch[1]) return urlMatch[1];
    let parent = element.parentElement;
    for(let i=0; i < 10 && parent; i++){
        const links = parent.querySelectorAll('a[href*="/status/"]');
        for(const link of links){
            const href = link.getAttribute('href');
            const match = href.match(/\/status\/(\d+)/);
            if (match && match[1]) return match[1];
        }
        parent = parent.parentElement;
    }
    return null;
  } catch (err) {
    logContentScriptEntry('ERROR', "Error finding tweet ID", { error: err, additionalDetails: { elementOuterHTML: element?.outerHTML?.substring(0,100) } });
    return null;
  }
}

function getVideoSourceUrl(video) {
  try {
    let videoUrl = video.src || (video.querySelector('source') && video.querySelector('source').src) || video.currentSrc;
    if (!videoUrl && video.poster) {
        if (video.poster.includes('ext_tw_video_thumb')) {
            videoUrl = video.poster.replace('ext_tw_video_thumb', 'vid').replace(/\.(jpg|png|jpeg|webp)(\?|$)/, '.mp4$2');
        } else if (video.poster.includes('/tweet_video_thumb/')) {
             videoUrl = video.poster.replace('/tweet_video_thumb/', '/tweet_video/').replace(/\.(jpg|png|jpeg|webp)(\?|$)/, '.mp4$2');
        } else {
             const potentialUrl = video.poster.replace(/\.(jpg|png|jpeg|webp)(\?|$)/, '.mp4$2');
             if(potentialUrl !== video.poster) videoUrl = potentialUrl;
        }
    }
    if (videoUrl && videoUrl.startsWith('//')) videoUrl = 'https:' + videoUrl;
    return videoUrl;
  } catch (err) {
    logContentScriptEntry('WARN', "Error getting video source URL", {error: err, additionalDetails: {videoPoster: video?.poster}});
    return null;
  }
}

function getFilenameFromVideoUrl(url) {
  try {
    if (!url) return `video_${Date.now()}`;
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    return pathParts[pathParts.length - 1] || `video_${Date.now()}`;
  } catch (e) {
    if (typeof url === 'string' && (url.startsWith('data:') || url.startsWith('blob:'))) {
        const typeMatch = url.match(/^data:.+\/(.+);base64/);
        if (typeMatch && typeMatch[1]) {
            return `video_${Date.now()}.${typeMatch[1].split('+')[0]}`;
        }
        return `video_${Date.now()}`;
    }
    return `video_${Date.now()}`;
  }
}

function getImageIdFromUrl(url) {
  try {
    const baseUrl = url.split('?')[0];
    const parts = baseUrl.split('/');
    return parts[parts.length - 1] || url;
  } catch (e) { return url; }
}

function ensureVideoElementHasUniqueId(videoElement) {
    if (!videoElement.dataset.xmsUniqueVideoId) {
        videoElement.dataset.xmsUniqueVideoId = `xms-video-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
    return videoElement.dataset.xmsUniqueVideoId;
}


function getVideoIdFromElement(video) {
  try {
    const uniqueIdAttr = video.dataset.xmsUniqueVideoId;
    if (uniqueIdAttr) return uniqueIdAttr;

    const sourceUrl = getVideoSourceUrl(video);
    if (sourceUrl) {
      if(sourceUrl.startsWith('blob:')) {
        const parts = sourceUrl.split('/');
        return `video-${parts[parts.length -1]}`;
      }
      const match = sourceUrl.match(/\/([^\/]+)\.(mp4|webm|mov|m3u8|gif)/);
      if (match && match[1]) return `video-${match[1]}`;
      return `video-${String(sourceUrl).split('').reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) & 0xFFFFFFFF, 0).toString(16)}`;
    }
    if (video.poster) {
        const posterBase = video.poster.substring(video.poster.lastIndexOf('/') + 1).split('.')[0];
        return `video-poster-${posterBase}`;
    }
    return 'video-' + Math.random().toString(36).substring(2, 15);
  } catch (err) {
    logContentScriptEntry('WARN', "Error generating video ID from element, using random.", { error: err, additionalDetails: { videoSrc: video?.src } });
    return 'video-' + Math.random().toString(36).substring(2, 15);
  }
}

function handleSaveError(saveButton, errorMessage, errorDetails = {}) {
  if (saveButton) {
    saveButton.textContent = saveButton.title.includes('GIF') ? 'Save GIF' : 'Save Video';
    if (errorMessage && errorMessage.toLowerCase().includes("context")) {
        saveButton.textContent = 'Extn Error';
        saveButton.disabled = true;
    } else {
        saveButton.disabled = false;
    }
    saveButton.classList.remove('saving', 'saved', 'retryable');
    delete saveButton.dataset.recordingState;
  }
  showNotification(errorMessage || "An unknown error occurred.", 'error');
  logContentScriptEntry('WARN', `X.com Media Saver user-facing error: ${errorMessage}`, { additionalDetails: errorDetails });
}

function updateButtonForRetry(saveButton, mediaElement, mediaType, errorMessage) {
    if (!saveButton || !mediaElement) return;

    saveButton.textContent = 'Retry';
    saveButton.classList.add('retryable');
    saveButton.classList.remove('saving', 'saved');
    saveButton.disabled = false;
    delete saveButton.dataset.recordingState;

    saveButton.onclick = (event) => {
        event.stopPropagation();
        event.preventDefault();
        if (mediaType === 'image') {
            saveImage(mediaElement, saveButton);
        } else if (mediaType === 'video') {
            saveVideo(mediaElement, saveButton);
        }
    };
    if(errorMessage) showNotification(errorMessage, 'error');
}


function showNotification(message, type = 'info') {
  try {
    const existingNotifications = document.querySelectorAll('.x-image-saver-notification');
    existingNotifications.forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `x-image-saver-notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    requestAnimationFrame(() => notification.classList.add('show'));

    setTimeout(() => {
      notification.classList.remove('show');
      notification.addEventListener('transitionend', () => {
        if (notification.parentNode) notification.remove();
      }, { once: true });
    }, type === 'error' ? 4000 : 2000);
  } catch (err) {
    logContentScriptEntry('ERROR', "Error showing notification", { error: err, additionalDetails: { messageContent: message, type: type } });
    if (type === 'error') alert("X.com Media Saver: " + message);
  }
}

function updateAllSaveButtons(originalImageUrl) {
  try {
    const imageId = getImageIdFromUrl(getOriginalImageUrl(originalImageUrl));
    const buttons = document.querySelectorAll(`.x-image-save-button[data-img-id="${imageId}"]:not(.${specificButtonClassName})`);
    buttons.forEach(button => {
        button.textContent = 'Saved';
        button.classList.remove('saving', 'retryable');
        button.classList.add('saved');
        button.disabled = false;
        const imgElement = button.closest(SELECTOR_CACHE.tweetPhoto)?.querySelector('img[src*="twimg.com"]');
        if (imgElement) {
             button.onclick = (event) => {
                event.stopPropagation(); event.preventDefault();
                if (!button.classList.contains('saving')) {
                    saveImage(imgElement, button);
                }
            };
        }
    });
  } catch (err) {
    logContentScriptEntry('ERROR', "Error updating save buttons for images", { error: err, additionalDetails: { imageUrl: originalImageUrl } });
  }
}

function updateAllVideoSaveButtons(videoData) {
  try {
    const videoElementId = videoData.uniqueVideoElementId || getVideoIdFromElement({ src: videoData.originalVideoUrl || videoData.videoUrl, poster: videoData.poster });
    const buttons = document.querySelectorAll(`.${specificButtonClassName}[data-video-element-id="${videoElementId}"], .${specificButtonClassName}[data-video-id="${videoElementId}"]`);

    buttons.forEach(button => {
        if (videoData.isGif) {
            button.textContent = 'GIF Saved';
        } else {
            button.textContent = 'Video Saved';
        }
        button.classList.remove('saving', 'retryable');
        button.classList.add('saved');
        button.disabled = false;
        delete button.dataset.recordingState;
    });
  } catch (err) {
    logContentScriptEntry('ERROR', "Error in updateAllVideoSaveButtons", { error: err, additionalDetails: { videoData: videoData ? JSON.stringify(videoData).substring(0,100) : "N/A" } });
  }
}


// Media Identification and Processing Helpers
function isRelevantImage(img) {
  try {
    if (!img || !img.src || typeof img.src !== 'string' || !img.src.includes('twimg.com/media')) return false;
    if (img.src.includes('profile_images') || img.alt === "Profile picture" || img.closest('[data-testid="UserAvatar"], [data-testid="Tweet-User-Avatar"]')) return false;
    const imgWidth = img.naturalWidth || img.width || parseInt(img.style.width, 10) || 0;
    const imgHeight = img.naturalHeight || img.height || parseInt(img.style.height, 10) || 0;
    if (imgWidth > 0 && imgHeight > 0 && (imgWidth < 50 || imgHeight < 50)) return false;
    return !!img.closest(SELECTOR_CACHE.tweetParents);
  } catch (err) { return false; }
}

function isRelevantVideo(video) {
  try {
    if (!video || video.tagName.toLowerCase() !== 'video') return false;
    let hasValidSource = !!(video.src || video.currentSrc);
    if (!hasValidSource) {
      const sourceEl = video.querySelector('source');
      hasValidSource = sourceEl && !!sourceEl.src;
    }
    if (!hasValidSource && !video.poster) return false;
    const width = video.videoWidth || video.clientWidth || 0;
    const height = video.videoHeight || video.clientHeight || 0;
    if (width > 0 && height > 0 && (width < 30 || height < 30)) return false;
    if (video.closest('[data-testid*="icon"], [role="button"][data-testid*="icon"]')) return false;
    return !!video.closest(SELECTOR_CACHE.tweetParents);
  } catch (err) { return false; }
}

function findNearestContainer(img) {
  return img.closest(SELECTOR_CACHE.tweetPhoto) ||
    img.closest('div[aria-label*="Image"]') ||
    img.closest('a[href*="/photo/"]') ||
    img.closest('div[role="link"][data-testid*="tweetPhotoContainer"]') ||
    img.parentElement;
}

async function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (reader.error) {
                logContentScriptEntry("ERROR", "FileReader error in content.js blobToDataURL", { error: reader.error });
                reject(reader.error);
            } else {
                resolve(reader.result);
            }
        };
        reader.onerror = (err) => {
            logContentScriptEntry("ERROR", "FileReader critical error in content.js blobToDataURL", { error: err });
            reject(err);
        };
        reader.readAsDataURL(blob);
    });
}

async function getCheckableUrl(url, mediaTypeForLog = 'media') {
  if (typeof url === 'string' && url.startsWith('blob:')) {
    logContentScriptEntry('DEBUG', `getCheckableUrl: blob URL detected for ${mediaTypeForLog}. Hashing will be skipped as background can't resolve it.`, { additionalDetails: { blobUrl: url.substring(0,100) } });
    return null;
  }
  return url;
}

async function getMediaDimensionsFromBlob(blob) {
    return new Promise((resolve) => {
        const isVideo = blob.type.startsWith('video/');
        const mediaElement = isVideo ? document.createElement('video') : new Image();
        const objectUrl = URL.createObjectURL(blob);

        const cleanupAndResolve = (result) => {
            URL.revokeObjectURL(objectUrl);
            mediaElement.onload = null;
            mediaElement.onerror = null;
            mediaElement.onloadedmetadata = null;
            if (mediaElement.parentNode) mediaElement.parentNode.removeChild(mediaElement);
            resolve(result);
        };

        mediaElement.onloadedmetadata = mediaElement.onload = () => {
            cleanupAndResolve({
                width: isVideo ? mediaElement.videoWidth : mediaElement.naturalWidth,
                height: isVideo ? mediaElement.videoHeight : mediaElement.naturalHeight,
                duration: isVideo ? mediaElement.duration : 0
            });
        };
        mediaElement.onerror = (errEvent) => {
            logContentScriptEntry('WARN', 'Error loading media blob for dimensions in content script.', {
                error: new Error(`Media element error: ${errEvent.type}`),
                additionalDetails: { blobType: blob.type, srcLength: mediaElement.src ? mediaElement.src.length : 'N/A' }
            });
            cleanupAndResolve({ width: 0, height: 0, duration: 0 });
        };
        mediaElement.src = objectUrl;
        if(isVideo) {
          mediaElement.preload = 'metadata';
          mediaElement.load();
        }
    });
}


async function addSaveButton(container, img) {
  try {
    const mediaElement = img;
    const buttonClassName = 'x-image-save-button';
    const imgId = getImageIdFromUrl(img.src);

    document.querySelectorAll(`.${buttonClassName}[data-img-id="${imgId}"]:not(.${specificButtonClassName})`).forEach(oldBtn => {
        logContentScriptEntry('DEBUG', `Global Cleanup: Removing existing image button for imgId ${imgId} (text: "${oldBtn.textContent}") from document.`);
        oldBtn.remove();
    });

    const buttonHost = img.closest(SELECTOR_CACHE.tweetPhoto) || img.parentElement;
    if (!buttonHost || buttonHost.querySelector(`.${buttonClassName}:not(.${specificButtonClassName})`)) {
        return false;
    }
     if (getComputedStyle(buttonHost).position === 'static') {
        buttonHost.style.position = 'relative';
        logContentScriptEntry('DEBUG', `Set position:relative on image buttonHost for imgId ${imgId}`, { additionalDetails: { hostTag: buttonHost.tagName, hostClasses: buttonHost.className }});
    }

    buttonHost.querySelectorAll(`.${buttonClassName}:not(.${specificButtonClassName})`).forEach(btn => {
        logContentScriptEntry('DEBUG', `Local Host Cleanup: Removing existing image button (text: "${btn.textContent}") from host ${buttonHost.tagName} for image ID ${imgId}.`);
        btn.remove();
    });


    const saveButton = document.createElement('button');
    saveButton.className = buttonClassName;
    saveButton.textContent = 'Save';
    saveButton.title = 'Save Image';
    saveButton.dataset.imgId = imgId;

    if (img.src) {
        if (!isContextValid()) {
          logContentScriptEntry('WARN', "Extension context invalid. Cannot check image status.", { additionalDetails: { imgSrc: img.src.substring(0,50) } });
          saveButton.textContent = 'Extn Error';
          saveButton.disabled = true;
        } else {
          const authorUsername = findAuthorUsername(img);
          const tweetId = findTweetId(img);
          const checkableMediaUrl = await getCheckableUrl(img.src, 'image');

          chrome.runtime.sendMessage(
            {
              action: 'checkSavedStatus',
              mediaUrl: checkableMediaUrl,
              type: 'image',
              author: authorUsername,
              tweetId: tweetId,
              originalUrlForId: img.src
            },
            (response) => {
              if (!isContextValid() || !saveButton.isConnected) {
                logContentScriptEntry('WARN', "Context invalidated during checkSavedStatus (image) callback.", { additionalDetails: { imgSrc: img.src.substring(0,50) } });
                if (saveButton.isConnected) {
                    saveButton.textContent = 'Extn Error';
                    saveButton.disabled = true;
                }
                return;
              }
              if (chrome.runtime.lastError) {
                logContentScriptEntry('WARN', "Error checking saved status for image: " + chrome.runtime.lastError.message, { error: chrome.runtime.lastError, additionalDetails: { imgSrc: img.src.substring(0,50) } });
              } else if (response && response.isSaved) {
                saveButton.textContent = 'Saved';
                saveButton.classList.add('saved');
              }
            }
          );
        }
    }

    saveButton.addEventListener('click', (event) => {
      event.stopPropagation(); event.preventDefault();
      if (!saveButton.classList.contains('saving') && !saveButton.disabled) {
        saveImage(img, saveButton);
      }
      return false;
    });

    buttonHost.appendChild(saveButton);
    mediaElement.dataset.xmsButtonAdded = 'true';
    return true;
  } catch (err) {
    logContentScriptEntry('ERROR', "Error adding save button for image", { error: err, additionalDetails: { imgSrc: img?.src?.substring(0,50) } });
    return false;
  }
}

async function addSaveButtonToVideo(container, videoElement) {
  try {
    const buttonClassNameBase = 'x-image-save-button';
    const uniqueVideoElementId = ensureVideoElementHasUniqueId(videoElement);

    document.querySelectorAll(`.${buttonClassNameBase}.${specificButtonClassName}[data-video-element-id="${uniqueVideoElementId}"]`).forEach(oldBtn => {
      logContentScriptEntry('DEBUG', `Global Cleanup: Removing existing video button for uniqueVideoElementId ${uniqueVideoElementId} (text: "${oldBtn.textContent}")`);
      oldBtn.remove();
    });

    const buttonHost = videoElement.closest(SELECTOR_CACHE.videoPlayerWrappers) || videoElement.parentElement;
    if (!buttonHost || buttonHost.querySelector(`.${specificButtonClassName}`)) {
        return false;
    }
    if (getComputedStyle(buttonHost).position === 'static') {
        buttonHost.style.position = 'relative';
        logContentScriptEntry('DEBUG', `Set position:relative on video buttonHost for videoId ${uniqueVideoElementId}`, { additionalDetails: { hostTag: buttonHost.tagName, hostClasses: buttonHost.className }});
    }

    buttonHost.querySelectorAll(`.${buttonClassNameBase}.${specificButtonClassName}`).forEach(btn => {
      logContentScriptEntry('DEBUG', `Local Host Cleanup: Removing existing video button (text: "${btn.textContent}") from host ${buttonHost.tagName} for video ${uniqueVideoElementId}.`);
      btn.remove();
    });

    const saveButton = document.createElement('button');
    saveButton.className = `${buttonClassNameBase} ${specificButtonClassName}`;
    saveButton.dataset.videoElementId = uniqueVideoElementId;

    const videoUrl = getVideoSourceUrl(videoElement);
    const isPotentialGif = (videoUrl && (videoUrl.toLowerCase().endsWith('.gif') || videoUrl.includes('/tweet_video/'))) ||
                           videoElement.closest('[data-testid="tweetGifContainer"]') !== null ||
                           (videoUrl && videoUrl.includes('video.twimg.com') && videoElement.loop);

    saveButton.textContent = isPotentialGif ? 'Save GIF' : 'Save Video';
    saveButton.title = isPotentialGif ? 'Save GIF' : 'Save Video';

    saveButton.style.top = '8px'; saveButton.style.right = '8px';

    if (videoUrl || videoElement.poster) {
        if (!isContextValid()) {
          logContentScriptEntry('WARN', "Extension context invalid. Cannot check video status.", { additionalDetails: { videoId: uniqueVideoElementId } });
          saveButton.textContent = 'Extn Error';
          saveButton.disabled = true;
        } else {
          const authorUsername = findAuthorUsername(videoElement);
          const tweetId = findTweetId(videoElement);
          const checkableMediaUrl = await getCheckableUrl(videoUrl || videoElement.poster, 'video');

          chrome.runtime.sendMessage(
            {
              action: 'checkSavedStatus',
              mediaUrl: checkableMediaUrl,
              type: 'video',
              author: authorUsername,
              tweetId: tweetId,
              originalUrlForId: videoUrl || getFilenameFromVideoUrl(videoElement.poster || `video_${uniqueVideoElementId}`)
            },
            (response) => {
              if (!isContextValid() || !saveButton.isConnected) { return; }
              if (chrome.runtime.lastError) {
                logContentScriptEntry('WARN', `Error checking status for video ${uniqueVideoElementId}: ${chrome.runtime.lastError.message}`);
              } else if (response && response.isSaved) {
                if (response.item && response.item.isGif) {
                     saveButton.textContent = 'GIF Saved';
                } else if (response.item && !response.item.isGif && response.item.savedAsMetadata){
                     saveButton.textContent = 'Video Saved';
                } else { // It's an old full video save, treat as unsaved for frame context
                     saveButton.textContent = isPotentialGif ? 'Save GIF' : 'Save Video';
                }
                saveButton.classList.add('saved');
              }
            }
          );
        }
    }

    saveButton.addEventListener('click', (event) => {
      event.stopPropagation(); event.preventDefault();
      if (saveButton.disabled) return;
      saveVideo(videoElement, saveButton); // Will now save frame or GIF
      return false;
    });

    buttonHost.appendChild(saveButton);
    videoElement.dataset.xmsButtonAdded = 'true';
    return true;
  } catch (err) {
    logContentScriptEntry('ERROR', "Error adding save button to video", { error: err, additionalDetails: { videoId: videoElement?.dataset?.xmsUniqueVideoId, videoSrc: videoElement?.src?.substring(0,50) } });
    return false;
  }
}


// --- START: Media Processing Functions ---
function processImageContainer(container) {
  try {
    if (!container || !container.nodeType) return;
    const images = container.querySelectorAll('img[src*="twimg.com"]');
    if (images.length === 0) return;
    for (const img of images) {
      if (isRelevantImage(img) && !img.dataset.xmsButtonAdded) {
        addSaveButton(container, img).catch(err => {
          logContentScriptEntry('ERROR', "Error from async addSaveButton in processImageContainer", { error: err });
        });
      }
    }
  } catch (err) { logContentScriptEntry('ERROR', "Error processing image container", { error: err }); }
}

function processVideoContainer(container) {
  try {
    if (!container || !container.nodeType) return;
    const video = container.querySelector('video');
    if (!video || !isRelevantVideo(video)) return;
    ensureVideoElementHasUniqueId(video);
    if (video.dataset.xmsButtonAdded) return;
    const videoUrl = getVideoSourceUrl(video);
    if (!videoUrl && !video.poster) {
        logContentScriptEntry('DEBUG', "Skipping video container, no valid video URL or poster found.", { additionalDetails: { containerClasses: container.className } });
        return;
    }
    addSaveButtonToVideo(container, video).catch(err => {
        logContentScriptEntry('ERROR', "Error from async addSaveButtonToVideo in processVideoContainer", { error: err, additionalDetails: { videoId: video?.dataset?.xmsUniqueVideoId } });
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error processing video container", { error: err }); }
}


function findImageContainers(containers) {
  try {
    document.querySelectorAll(SELECTOR_CACHE.tweetPhoto).forEach(c => containers.add(c));
    document.querySelectorAll(SELECTOR_CACHE.attachments).forEach(img => {
       if (isRelevantImage(img)) containers.add(img.closest('[data-testid="attachments"]') || img.parentElement);
    });
    document.querySelectorAll(SELECTOR_CACHE.photoLinks).forEach(img => {
       if (isRelevantImage(img)) containers.add(img.closest('a[href*="/photo/"]') || img.parentElement);
    });
    document.querySelectorAll(SELECTOR_CACHE.modalImg).forEach(img => {
      if (isRelevantImage(img)) containers.add(img.closest('div[role="dialog"]') || img.parentElement);
    });
    document.querySelectorAll(`${SELECTOR_CACHE.gallery} ${SELECTOR_CACHE.tweetPhoto}, ${SELECTOR_CACHE.carousel} [role="group"] > div, ${SELECTOR_CACHE.grid} div[role="button"]`)
        .forEach(c => containers.add(c));
    document.querySelectorAll(SELECTOR_CACHE.mediaImg).forEach(img => {
      if (isRelevantImage(img) && !img.dataset.xmsButtonAdded) {
        containers.add(findNearestContainer(img));
      }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error finding image containers", { error: err }); }
}

function findVideoContainers(videoContainersSet) {
  try {
    document.querySelectorAll(SELECTOR_CACHE.videoContainers).forEach(container => {
      const videoInContainer = container.querySelector('video');
      if (videoInContainer && isRelevantVideo(videoInContainer) && !videoInContainer.dataset.xmsButtonAdded) {
         videoContainersSet.add(container);
      }
    });
    document.querySelectorAll(SELECTOR_CACHE.videoTag).forEach(video => {
        if (isRelevantVideo(video) && !video.dataset.xmsButtonAdded) {
            const parentContainer = video.closest(SELECTOR_CACHE.tweetParents) || video.parentElement;
            if (parentContainer) videoContainersSet.add(parentContainer);
        }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error finding video containers", { error: err }); }
}


// Save Action Functions
async function saveImage(img, saveButton) {
  try {
    let imageUrl = getOriginalImageUrl(img.src);
    const authorUsername = findAuthorUsername(img);
    const tweetId = findTweetId(img);

    const isRetry = saveButton.classList.contains('retryable');
    const isAlreadySaved = saveButton.classList.contains('saved');

    saveButton.textContent = (isAlreadySaved || isRetry) ? 'Updating...' : 'Saving...';
    saveButton.classList.add('saving');
    saveButton.classList.remove('saved', 'retryable');
    saveButton.disabled = true;

    let dimensions = { width: img.naturalWidth, height: img.naturalHeight };
    if ((dimensions.width === 0 || dimensions.height === 0) && imageUrl) {
        try {
            dimensions = await new Promise((resolve) => {
                const tempImg = new Image();
                tempImg.onload = () => resolve({ width: tempImg.naturalWidth, height: tempImg.naturalHeight });
                tempImg.onerror = (errEvent) => {
                    logContentScriptEntry('WARN', 'Temporary image load for dimensions failed in content script.', {
                        additionalDetails: { src: imageUrl.substring(0,100), errorEventType: errEvent.type }
                    });
                    resolve({ width: 0, height: 0 });
                };
                tempImg.src = imageUrl;
            });
        } catch (dimError) {
            logContentScriptEntry('WARN', 'Error getting dimensions via temporary image in content script.', { error: dimError, additionalDetails: { src: imageUrl.substring(0,100) }});
            dimensions = { width: 0, height: 0 };
        }
    }

    if (imageUrl.startsWith('blob:')) {
        logContentScriptEntry('INFO', `Handling blob: image URL.`, { additionalDetails: { author: authorUsername, tweetId: tweetId } });
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            imageUrl = await blobToDataURL(blob);
        } catch (error) {
            logContentScriptEntry('ERROR', "Failed to fetch and convert blob: image URL.", { error: error });
            handleSaveError(saveButton, "Could not process blob image.");
            return;
        }
    }

    if (!isContextValid()) {
      handleSaveError(saveButton, "Extension context invalid. Refresh page.", { additionalDetails: { imageUrl: imageUrl, author: authorUsername, tweetId: tweetId } });
      return;
    }

    const saveArgs = {
        imageUrl: imageUrl,
        author: authorUsername,
        tweetId: tweetId,
        forceUpdate: isRetry || isAlreadySaved,
        width: dimensions.width,
        height: dimensions.height
    };

    chrome.runtime.sendMessage({action: 'ping'}, response => {
      if (!isContextValid() || !saveButton.isConnected) {
        handleSaveError(saveButton, "Extension context lost during ping. Refresh page.", { additionalDetails: { imageUrl: imageUrl } });
        return;
      }
      if (chrome.runtime.lastError) {
        logContentScriptEntry('ERROR', "Background connection error (ping):" + chrome.runtime.lastError.message, { error: chrome.runtime.lastError, additionalDetails: { imageUrl: imageUrl } });
        handleSaveError(saveButton, "Connection to extension failed. Refresh page.", { additionalDetails: { error: chrome.runtime.lastError.message } });
        return;
      }
      if (response && response.success) {
         sendSaveImageMessage(saveArgs, saveButton, img);
      } else {
        handleSaveError(saveButton, "Background script not responding.", { additionalDetails: { response: response } });
      }
    });
  } catch (err) {
    logContentScriptEntry('ERROR', "Error in saveImage", { error: err, additionalDetails: { imgSrc: img?.src?.substring(0,50) } });
    handleSaveError(saveButton, "Error preparing to save image");
  }
}

function sendSaveImageMessage(saveArgs, saveButton, imgElement){
    if (!isContextValid() || (saveButton && !saveButton.isConnected)) {
      if(saveButton && saveButton.isConnected) handleSaveError(saveButton, "Extension context invalid before sending message. Refresh page.", { additionalDetails: { imageUrl: saveArgs.imageUrl } });
      return;
    }
    chrome.runtime.sendMessage({
      action: 'saveImage',
      ...saveArgs
    }, (response) => {
      if (!isContextValid() || (saveButton && !saveButton.isConnected)) {
        logContentScriptEntry('WARN', "Context invalidated during saveImage callback.", { additionalDetails: { imageUrl: saveArgs.imageUrl } });
        if (saveButton && saveButton.isConnected) handleSaveError(saveButton, "Extension context lost. Refresh.");
        return;
      }
      if (chrome.runtime.lastError) {
        logContentScriptEntry('ERROR', "Save image/video message error:" + chrome.runtime.lastError.message, { error: chrome.runtime.lastError, additionalDetails: { imageUrl: saveArgs.imageUrl } });
        handleSaveError(saveButton, chrome.runtime.lastError.message, { additionalDetails: { error: chrome.runtime.lastError.message } });
        return;
      }

      if (response && response.success) {
        const isVideoPlaceholder = response.item && response.item.savedAsMetadata === true && response.item.type === 'video';
        saveButton.textContent = isVideoPlaceholder ? 'Video Saved' : 'Saved';
        saveButton.classList.add('saved'); // Always add 'saved' class for success
        saveButton.classList.remove('saving', 'retryable');
        saveButton.disabled = false;

        if (isVideoPlaceholder) {
            updateAllVideoSaveButtons({ ...response.item, uniqueVideoElementId: imgElement?.dataset?.xmsUniqueVideoId });
        } else {
            updateAllSaveButtons(saveArgs.imageUrl);
        }
        const message = response.updated ? '✓ Item position updated!' : (response.cached ? '✓ Item already saved!' : `✓ ${isVideoPlaceholder ? 'Video' : 'Image'} saved!`);
        const notifType = response.warning ? 'info' : 'success';
        showNotification(response.warning || message, notifType);
      } else {
        const errorMsg = (response && response.error) ? response.error : 'Failed to save image/video';
        updateButtonForRetry(saveButton, imgElement, saveArgs.isPlaceholderForVideo ? 'video' : 'image', errorMsg);
        logContentScriptEntry('WARN', `Image/Video save failed: ${errorMsg}`, { additionalDetails: { response: response, args: saveArgs } });
      }
    });
}

async function saveVideo(videoElement, saveButton) { // "Save Video" or "Save GIF"
    const originalVideoUrl = getVideoSourceUrl(videoElement);
    if (!originalVideoUrl && !videoElement.poster && !videoElement.src) {
        handleSaveError(saveButton, "Could not find video source or poster.");
        return;
    }

    const authorUsername = findAuthorUsername(videoElement);
    const tweetId = findTweetId(videoElement);
    const posterUrl = videoElement.poster || '';
    const originalFilenameForId = getFilenameFromVideoUrl(originalVideoUrl || videoElement.poster || `video_${Date.now()}`);
    const isGif = videoElement.loop;

    if (!isContextValid()) {
        handleSaveError(saveButton, "Extension context invalid. Refresh page.");
        return;
    }

    saveButton.textContent = isGif ? 'Saving GIF...' : 'Saving Video...';
    saveButton.classList.add('saving');
    saveButton.classList.remove('saved', 'retryable');
    saveButton.disabled = true;

    if (isGif) {
        let videoUrlForSaving = originalVideoUrl;
        // The check that blocked blobs is removed to allow fetching them.

        try {
            logContentScriptEntry('INFO', `Attempting to fetch GIF-like MP4: ${videoUrlForSaving}`, { additionalDetails: { author: authorUsername, tweetId } });
            const response = await fetch(videoUrlForSaving);
            if (!response.ok) throw new Error(`Failed to fetch GIF-like MP4: ${response.status} ${response.statusText}`);
            const videoBlob = await response.blob();
            const dataUrlToSendToBackground = await blobToDataURL(videoBlob);

            const gifSaveArgs = {
                action: 'saveVideo',
                videoUrl: dataUrlToSendToBackground,
                poster: posterUrl,
                author: authorUsername,
                tweetId: tweetId,
                forceUpdate: saveButton.classList.contains('retryable') || saveButton.classList.contains('saved'),
                isGifSource: true,
                filename: originalFilenameForId,
                width: videoElement.videoWidth,
                height: videoElement.videoHeight,
                duration: videoElement.duration || 0,
                originalVideoUrl: originalVideoUrl,
                uniqueVideoElementId: videoElement.dataset.xmsUniqueVideoId
            };
            sendSaveVideoMessageToBackground(gifSaveArgs, saveButton, videoElement);
        } catch (error) {
            logContentScriptEntry('ERROR', "Failed to process GIF-like MP4. The GIF could not be saved.", { error: error, additionalDetails: { videoUrlForSaving } });
            handleSaveError(saveButton, "Could not save GIF. Please try again.");
        }
    } else {
        if (originalVideoUrl && originalVideoUrl.startsWith('blob:')) {
            logContentScriptEntry('INFO', `Handling blob: video URL.`, { additionalDetails: { author: authorUsername, tweetId: tweetId } });
            try {
                const response = await fetch(originalVideoUrl);
                const videoBlob = await response.blob();
                const dataUrlToSendToBackground = await blobToDataURL(videoBlob);

                const videoSaveArgs = {
                    action: 'saveVideo',
                    videoUrl: dataUrlToSendToBackground,
                    poster: posterUrl,
                    author: authorUsername,
                    tweetId: tweetId,
                    forceUpdate: saveButton.classList.contains('retryable') || saveButton.classList.contains('saved'),
                    isGifSource: true, // Tell background to treat videoUrl as data
                    filename: originalFilenameForId,
                    width: videoElement.videoWidth,
                    height: videoElement.videoHeight,
                    duration: videoElement.duration || 0,
                    originalVideoUrl: originalVideoUrl,
                    uniqueVideoElementId: videoElement.dataset.xmsUniqueVideoId
                };
                sendSaveVideoMessageToBackground(videoSaveArgs, saveButton, videoElement);
            } catch (error) {
                logContentScriptEntry('ERROR', "Failed to process blob video.", { error: error });
                handleSaveError(saveButton, "Could not save blob video.");
            }
        } else {
            // For non-GIF videos, send the direct URL to the background script.
            logContentScriptEntry('INFO', `Requesting to save full video from URL: ${originalVideoUrl}`);

            const videoSaveArgs = {
                action: 'saveVideo',
                videoUrl: originalVideoUrl, // The direct, downloadable URL
                poster: posterUrl,
                author: authorUsername,
                tweetId: tweetId,
                forceUpdate: saveButton.classList.contains('retryable') || saveButton.classList.contains('saved'),
                isGifSource: false,
                filename: originalFilenameForId,
                width: videoElement.videoWidth,
                height: videoElement.videoHeight,
                duration: videoElement.duration || 0,
                uniqueVideoElementId: videoElement.dataset.xmsUniqueVideoId,
            };
            sendSaveVideoMessageToBackground(videoSaveArgs, saveButton, videoElement);
        }
    }
}


function sendSaveVideoMessageToBackground(metadataArgs, saveButton, originalVideoElem) {
  if (!isContextValid() || (saveButton && !saveButton.isConnected)) {
      if(saveButton && saveButton.isConnected) handleSaveError(saveButton, "Extension context invalid. Refresh page.", { additionalDetails: { videoUrlStart: metadataArgs.originalVideoUrl ? metadataArgs.originalVideoUrl.substring(0,100) : 'N/A' } });
      return;
  }

  const messagePayload = { action: 'saveVideo', ...metadataArgs };

  chrome.runtime.sendMessage(messagePayload, (response) => {
    if (!isContextValid() || (saveButton && !saveButton.isConnected)) {
        logContentScriptEntry('WARN', "Context invalidated during saveVideo (BG) callback (video/gif).", { additionalDetails: { videoUrlStart: metadataArgs.originalVideoUrl ? metadataArgs.originalVideoUrl.substring(0,100) : 'N/A' } });
        if (saveButton && saveButton.isConnected) handleSaveError(saveButton, "Extension context lost. Refresh.");
    } else if (chrome.runtime.lastError) {
      logContentScriptEntry('ERROR', "Save video (BG) message error (video/gif):" + chrome.runtime.lastError.message, { error: chrome.runtime.lastError, additionalDetails: { videoUrlStart: metadataArgs.originalVideoUrl ? metadataArgs.originalVideoUrl.substring(0,100) : 'N/A' } });
      if(saveButton) handleSaveError(saveButton, chrome.runtime.lastError.message, { additionalDetails: { error: chrome.runtime.lastError.message } });
    } else if (response && response.success) {
      if(saveButton) {
        saveButton.textContent = metadataArgs.isGifSource ? 'GIF Saved' : 'Video Saved';
        saveButton.classList.remove('saving', 'retryable');
        saveButton.classList.add('saved');
        saveButton.disabled = false;
      }
      updateAllVideoSaveButtons({
          originalVideoUrl: metadataArgs.originalVideoUrl, poster: metadataArgs.poster,
          isGif: metadataArgs.isGifSource, uniqueVideoElementId: metadataArgs.uniqueVideoElementId,
          savedAsMetadata: response.item?.savedAsMetadata
      });
      const message = response.updated ? 'Item position updated!' : (response.cached ? 'Item already saved!' : (metadataArgs.isGifSource ? 'GIF saved!' : 'Video saved!'));
      const notifType = response.warning ? 'info' : 'success';
      showNotification(response.warning || message, notifType);
    } else {
      const errorMsg = (response && response.error) ? response.error : `Failed to save ${metadataArgs.isGifSource ? 'GIF' : 'video'}`;
      if(saveButton) updateButtonForRetry(saveButton, originalVideoElem, 'video', errorMsg);
      logContentScriptEntry('WARN', `Video save (BG) (video/gif) failed: ${errorMsg}`, { additionalDetails: { response: response, args: { ...metadataArgs, videoUrl: 'DataURL (too long)', originalVideoUrl: metadataArgs.originalVideoUrl ? metadataArgs.originalVideoUrl.substring(0,100) + '...' : 'N/A' } } });
    }
  });
}


// Main Scanning Functions
function mediaTabGridScan() {
  try {
    const gridContainers = document.querySelectorAll('[data-testid="cellInnerDiv"] div[role="group"]');
    gridContainers.forEach(container => {
      if (processedContainers.has(container)) return;
      processedContainers.add(container);
      const mediaLinks = container.querySelectorAll('a[href*="/photo/"]');
      mediaLinks.forEach(link => {
        const img = link.querySelector('img[src*="twimg.com/media"]');
        if (img && isRelevantImage(img) && !img.dataset.xmsButtonAdded) {
          addSaveButton(container, img);
        }
      });
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error in mediaTabGridScan", { error: err }); }
}
function directVideoScan() {
  try {
    document.querySelectorAll('video').forEach(video => {
      if (isRelevantVideo(video) && !video.dataset.xmsButtonAdded) {
        const parentContainer = video.closest(SELECTOR_CACHE.tweetParents) || video.parentElement;
        if (parentContainer && !processedVideoContainers.has(parentContainer)) {
           processVideoContainer(parentContainer);
           processedVideoContainers.add(parentContainer);
        }
      }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error in directVideoScan", { error: err }); }
}
function scanForImages() {
  if (scanForImages.isScanning) return;
  scanForImages.isScanning = true;
  try {
    const uniqueContainers = new Set();
    findImageContainers(uniqueContainers);
    uniqueContainers.forEach(container => {
      if (!container.dataset.xmsImageProcessed) {
         processImageContainer(container);
         container.dataset.xmsImageProcessed = 'true';
      }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error scanning for images", { error: err }); }
  finally { scanForImages.isScanning = false; }
}
scanForImages.isScanning = false;
function scanForVideos() {
  if (scanForVideos.isScanning) return;
  scanForVideos.isScanning = true;
  try {
    const uniqueVideoContainers = new Set();
    findVideoContainers(uniqueVideoContainers);
    uniqueVideoContainers.forEach(container => {
      if (!container.dataset.xmsVideoProcessed) {
        processVideoContainer(container);
        container.dataset.xmsVideoProcessed = 'true';
      }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error scanning for videos", { error: err }); }
  finally { scanForVideos.isScanning = false; }
}
scanForVideos.isScanning = false;
function processGalleryPosts() {
  try {
    document.querySelectorAll('[data-testid="cellInnerDiv"]').forEach(cell => {
      if (processedContainers.has(cell)) return;
      const hasVideo = cell.querySelector(SELECTOR_CACHE.videoTag);
      const hasImageGrid = cell.querySelector(SELECTOR_CACHE.grid);
      if (hasVideo && !hasImageGrid) {
          processVideoContainer(cell);
      } else if (hasImageGrid || cell.querySelector(SELECTOR_CACHE.tweetPhoto)) {
          processImageContainer(cell);
      }
      processedContainers.add(cell);
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error processing gallery posts", { error: err }); }
}
function processEmbeddedVideos() {
  try {
    document.querySelectorAll(SELECTOR_CACHE.embeddedVideo).forEach(video => {
      if (isRelevantVideo(video) && !video.dataset.xmsButtonAdded) {
        const parentContainer = video.closest('div[data-testid="tweetEmbed"]') || video.parentElement;
        if (parentContainer) processVideoContainer(parentContainer);
      }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error processing embedded videos", { error: err }); }
}
function processDirectImages() {
  try {
    const images = document.querySelectorAll('img[src*="twimg.com/media"][loading="lazy"][draggable="true"]');
    images.forEach(img => {
      if (isRelevantImage(img) && !img.dataset.xmsButtonAdded) {
        const parentContainer = findNearestContainer(img);
        if (parentContainer) addSaveButton(parentContainer, img);
      }
    });
  } catch (err) { logContentScriptEntry('ERROR', "Error processing direct images", { error: err }); }
}
function checkForMediaTab() {
  try {
    const mediaTab = document.querySelector('[role="tablist"] [href$="/media"], [role="tablist"] [href$="/likes"]');
    if (mediaTab && mediaTab.getAttribute('aria-selected') === 'true') {
        mediaTabGridScan();
    }
  } catch (err) { logContentScriptEntry('ERROR', "Error checking for media tab", { error: err }); }
}
// --- END: Media Processing Functions ---
// --- START: Main Scan and Initialization ---
function scanPage() {
  if (!isContextValid()) {
    logContentScriptEntry('WARN', "X.com Media Saver: Extension context is invalid. Halting scanPage.", { additionalDetails: { path: window.location.pathname }});
    return;
  }
  if (isProcessing) return;
  isProcessing = true;

  try {
    checkForMediaTab();
    scanForImages();
    scanForVideos();
    processGalleryPosts();
    processEmbeddedVideos();
    directVideoScan();
    processDirectImages();
  } catch (err) {
    logContentScriptEntry('ERROR', "General error during scanPage", { error: err });
  } finally {
    isProcessing = false;
  }
}
function initializeExtension() {
  logContentScriptEntry('INFO', "X.com Media Saver content script initializing.");
  window.lastKnownPath = window.location.pathname + window.location.search;
  scanPage();
  const observer = new MutationObserver(debounce(scanPage, 500));
  observer.observe(document.body, { childList: true, subtree: true });
}

function monitorPathChanges() {
    const currentPath = window.location.pathname + window.location.search;
    if (currentPath !== window.lastKnownPath) {
        logContentScriptEntry('INFO', `Path changed from ${window.lastKnownPath || '(not set)'} to ${currentPath}. Clearing processed containers and re-scanning.`);
        processedContainers.clear();
        processedVideoContainers.clear();

        document.querySelectorAll('[data-xms-image-processed], [data-xms-video-processed], [data-xms-grid-processed], [data-xms-button-added]').forEach(el => {
            delete el.dataset.xmsImageProcessed;
            delete el.dataset.xmsVideoProcessed;
            delete el.dataset.xmsGridProcessed;
            delete el.dataset.xmsButtonAdded;
        });
        window.lastKnownPath = currentPath;
        scanPage();
    }
}

setInterval(monitorPathChanges, 1000);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeExtension, { once: true });
} else {
    initializeExtension();
}
// --- END: Main Scan and Initialization ---
