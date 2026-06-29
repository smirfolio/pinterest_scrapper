// Pinterest Scraper - Content Script (Vanilla JS)
// Simplified: always reads from storage to avoid race conditions
console.log('Pinterest Scraper: Content script loaded');

const STORAGE_KEY = 'selectedPins';
let injectedNodes = new WeakSet(); // Track DOM nodes that already have checkboxes
let injectScheduled = false;
let isExtensionValid = true;

function safeStorageGet() {
  return new Promise((resolve) => {
    if (!isExtensionValid) return resolve([]);
    try {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        if (chrome.runtime.lastError) {
          isExtensionValid = false;
          return resolve([]);
        }
        resolve(result[STORAGE_KEY] || []);
      });
    } catch (e) {
      isExtensionValid = false;
      resolve([]);
    }
  });
}

async function safeStorageSet(newSelection) {
  if (!isExtensionValid) return;
  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: newSelection });
  } catch (e) {
    isExtensionValid = false;
  }
}

async function togglePin(pinData) {
  if (!isExtensionValid) return;
  const id = pinData.imageUrl;
  if (!id) return;
  
  // Always read current state from storage (no stale local state)
  const current = await safeStorageGet();
  const isSelected = current.some(p => p && p.id === id);
  
  let newSelection;
  if (isSelected) {
    newSelection = current.filter(p => p && p.id !== id);
  } else {
    const pinRecord = {
      id,
      imageUrl: pinData.imageUrl,
      sourceUrl: pinData.sourceUrl || '',
      title: pinData.title || 'Pin',
    };
    newSelection = [...current, pinRecord];
  }
  
  await safeStorageSet(newSelection);
  await updateCheckboxesUI(newSelection);
}

async function updateCheckboxesUI(selection) {
  if (!isExtensionValid) return;
  if (!selection) {
    selection = await safeStorageGet();
  }
  const selectedIds = new Set(selection.map(p => p.id));
  
  document.querySelectorAll('.pinterest-scraper-checkbox').forEach(cb => {
    const pinId = cb.dataset.pinId;
    const isSelected = selectedIds.has(pinId);
    cb.classList.toggle('selected', isSelected);
    const svg = cb.querySelector('svg');
    if (svg) svg.style.display = isSelected ? 'block' : 'none';
  });
}

const PINTEREST_SELECTORS = {
  pin: 'div[data-test-id="pin"], div[data-test-id="pin-visual-wrapper"], div[data-grid-item="true"], div[role="listitem"]',
};

function detectPins() {
  try {
    const pinNodes = document.querySelectorAll(PINTEREST_SELECTORS.pin);
    const pins = [];
    const seen = new Set();
    
    pinNodes.forEach((node) => {
      const img = node.querySelector('img');
      if (!img) return;
      
      // Get highest resolution from srcset
      let highResUrl = img.src;
      const srcset = img.getAttribute('srcset');
      if (srcset) {
        const sources = srcset.split(',').map(s => s.trim().split(' '));
        const urls = sources.map(s => s[0]);
        highResUrl = urls.sort((a, b) => b.length - a.length)[0] || img.src;
      }
      
      if (!highResUrl || highResUrl.startsWith('data:')) return;
      
      // Deduplicate by imageUrl
      if (seen.has(highResUrl)) return;
      seen.add(highResUrl);
      
      // Get pin page URL
      const link = node.querySelector('a[href*="/pin/"]') 
                || node.closest('a[href*="/pin/"]')
                || node.querySelector('a');
      const sourceUrl = link ? link.href : '';
      
      pins.push({
        node: node,
        imageUrl: highResUrl,
        title: img.alt || 'Untitled Pin',
        sourceUrl: sourceUrl,
      });
    });
    return pins;
  } catch (error) {
    return [];
  }
}

function createCheckbox(pinData, isSelected) {
  const container = document.createElement('div');
  container.className = 'pinterest-scraper-checkbox';
  container.dataset.pinId = pinData.imageUrl;
  
  if (isSelected) container.classList.add('selected');
  
  container.innerHTML = `
    <svg style="display:${isSelected ? 'block' : 'none'}" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  `;
  
  // Prevent double-fire with a flag
  let processing = false;
  container.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (processing) return;
    processing = true;
    togglePin(pinData).then(() => {
      setTimeout(() => { processing = false; }, 100);
    });
  }, true);
  
  return container;
}

async function injectCheckboxes() {
  if (!isExtensionValid) return;
  
  const pins = detectPins();
  const selection = await safeStorageGet();
  const selectedIds = new Set(selection.map(p => p.id));
  
  let injectedCount = 0;
  
  pins.forEach(pin => {
    if (injectedNodes.has(pin.node)) return;
    
    // Find the best target - the pin container
    const target = pin.node.closest('div[data-test-id="pin"]') || pin.node;
    
    // Check if THIS target already has a checkbox
    if (target.querySelector('.pinterest-scraper-checkbox')) {
      injectedNodes.add(pin.node);
      return;
    }
    
    // Ensure parent can hold absolute children
    if (getComputedStyle(target).position === 'static') {
      target.style.position = 'relative';
    }
    
    const isSelected = selectedIds.has(pin.imageUrl);
    const checkbox = createCheckbox(pin, isSelected);
    target.appendChild(checkbox);
    injectedNodes.add(pin.node);
    injectedCount++;
  });
  
  if (injectedCount > 0) {
    console.log(`Pinterest Scraper: Injected ${injectedCount} checkboxes`);
  }
}

function scheduleInjection() {
  if (injectScheduled) return;
  injectScheduled = true;
  requestAnimationFrame(() => {
    injectScheduled = false;
    injectCheckboxes();
  });
}

// Inject styles
const style = document.createElement('style');
style.id = 'pinterest-scraper-styles';
style.textContent = `
  .pinterest-scraper-checkbox {
    position: absolute !important;
    top: 10px !important;
    left: 10px !important;
    z-index: 2147483646 !important;
    width: 26px !important;
    height: 26px !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    background: rgba(255,255,255,0.95) !important;
    border: 2px solid rgba(0,0,0,0.1) !important;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;
    transition: transform 0.15s, background 0.15s !important;
    pointer-events: auto !important;
  }
  .pinterest-scraper-checkbox:hover {
    transform: scale(1.15) !important;
  }
  .pinterest-scraper-checkbox.selected {
    background: #dc2626 !important;
    border-color: #fff !important;
    box-shadow: 0 0 0 2px #fff, 0 2px 8px rgba(0,0,0,0.2) !important;
  }
`;
document.head.appendChild(style);

// Initialize
function init() {
  // Initial injection
  injectCheckboxes();
  
  // Watch for DOM changes
  const observer = new MutationObserver(() => {
    scheduleInjection();
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  // Periodic re-injection
  setInterval(() => {
    scheduleInjection();
  }, 2000);
  
  // Listen for storage changes from popup
  try {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[STORAGE_KEY] && isExtensionValid) {
        updateCheckboxesUI(changes[STORAGE_KEY].newValue || []);
      }
    });
  } catch (e) {
    isExtensionValid = false;
  }
}

// Wait for Pinterest to finish hydrating
if (document.readyState === 'complete') {
  setTimeout(init, 1000);
} else {
  window.addEventListener('load', () => {
    setTimeout(init, 1000);
  });
}

// Clear old format data
if (isExtensionValid) {
  try {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      const stored = result[STORAGE_KEY] || [];
      const hasOldFormat = stored.some(item => typeof item === 'string');
      if (hasOldFormat) {
        chrome.storage.local.set({ [STORAGE_KEY]: [] });
      }
    });
  } catch (e) {}
}

console.log('Pinterest Scraper: Ready');