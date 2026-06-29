import { PINTEREST_SELECTORS } from '../../constants/pinterestSelectors.js';

const DEBOUNCE_TIME = 300;

function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

export function detectPins() {
  try {
    const pinNodes = document.querySelectorAll(PINTEREST_SELECTORS.pin);
    const pins = [];

    pinNodes.forEach((node) => {
      const data = extractPinData(node);
      if (!data) return;

      pins.push({
        ...data,
        node: node,
      });
    });

    return pins;
  } catch (error) {
    console.error('Pinterest Scraper: Error detecting pins', error);
    return [];
  }
}

export function extractPinData(node) {
  const img = node.querySelector(PINTEREST_SELECTORS.image);
  if (!img) return null;

  let highResUrl = img.src;
  const srcset = img.getAttribute('srcset');
  if (srcset) {
    const sources = srcset.split(',').map(s => s.trim().split(' '));
    const urls = sources.map(s => s[0]);
    highResUrl = urls.sort((a, b) => b.length - a.length)[0];
  }

  const idAttr = node.querySelector(PINTEREST_SELECTORS.pinId);
  
  // Attempt to find pinner name from the DOM (often in a nested a tag or span)
  const pinnerElement = node.querySelector('div[role="button"] a, a[href*="/user/"], a[href*="/(username)/"]');
  const pinnerName = pinnerElement ? pinnerElement.textContent.trim() : 'Unknown Pinner';

  return {
    id: idAttr ? idAttr.getAttribute('data-test-pin-id') : highResUrl,
    imageUrl: highResUrl,
    title: img.alt || 'Untitled Pin',
    sourceUrl: node.querySelector('a')?.href || window.location.href,
    boardName: document.title.replace(' | Pinterest', ''),
    pinnerName: pinnerName,
  };
}

export function setupMutationObserver(callback) {
  const observer = new MutationObserver((mutations) => {
    const hasNewPins = mutations.some(mutation => 
      Array.from(mutation.addedNodes).some(node => 
        node.nodeType === 1 && (node.matches(PINTEREST_SELECTORS.pin) || node.querySelector(PINTEREST_SELECTORS.pin))
      )
    );
    if (hasNewPins) {
      callback();
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  return observer;
}
