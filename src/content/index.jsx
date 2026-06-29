import React from 'react';
import { createRoot } from 'react-dom/client';
import { SelectionProvider } from './SelectionProvider.jsx';
import Overlay from './Overlay.jsx';
import Checkbox from './Checkbox.jsx';
import { detectPins, setupMutationObserver } from './scraper.js';

console.log('Pinterest Scraper: Content script loaded');

function injectRoot() {
  if (!document.getElementById('pinterest-scraper-root')) {
    const root = document.createElement('div');
    root.id = 'pinterest-scraper-root';
    root.style.position = 'absolute';
    root.style.zIndex = '2147483647';
    document.body.appendChild(root);
  }
}

injectRoot();

const mainRoot = createRoot(document.getElementById('pinterest-scraper-root'));
mainRoot.render(
  <SelectionProvider>
    <Overlay />
  </SelectionProvider>
);

export function injectCheckboxes() {
  const pins = detectPins();
  
  pins.forEach(pin => {
    // Only inject if not already present
    if (pin.node.querySelector('.pinterest-scraper-checkbox')) return;
    
    const container = document.createElement('div');
    container.className = 'pinterest-scraper-checkbox';
    
    // Ensure the pin wrapper can hold absolute children
    pin.node.style.position = 'relative';
    pin.node.style.zIndex = '10';
    pin.node.appendChild(container);
    
    const checkboxRoot = createRoot(container);
    checkboxRoot.render(
      <SelectionProvider>
        <Checkbox pinId={pin.id} />
      </SelectionProvider>
    );
  });
}

const handlePinsUpdate = () => {
  injectCheckboxes();
};

handlePinsUpdate();

setupMutationObserver(() => {
  handlePinsUpdate();
});
