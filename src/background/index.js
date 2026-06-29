chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'START_DOWNLOAD') {
    handleDownload().then(() => {
      sendResponse({ success: true });
    }).catch((err) => {
      console.error('Download error:', err);
      sendResponse({ success: false, error: err.message });
    });
    return true;
  } else if (message.type === 'CANCEL_DOWNLOAD') {
    cancelCurrentDownload();
    sendResponse({ success: true });
  }
  return false;
});

let isCancelled = false;

async function handleDownload() {
  isCancelled = false;

  try {
    const data = await chrome.storage.local.get(['selectedPins', 'settings']);
    const selectedPins = data.selectedPins || [];
    const settings = data.settings || {};

    const config = Object.assign({
      batchLimit: 25,
      filenamePrefix: 'pinterest-scrap',
      saveFolder: 'pinterest-scraper'
    }, settings);

    if (selectedPins.length === 0) {
      chrome.runtime.sendMessage({ type: 'DOWNLOAD_FAILED', error: 'No pins selected' });
      return;
    }

    const pins = selectedPins.map(function(pin) {
      if (typeof pin === 'string') {
        return { id: pin, imageUrl: pin, sourceUrl: pin, title: 'Pin' };
      }
      return {
        id: pin.id || pin.sourceUrl || pin.imageUrl,
        imageUrl: pin.imageUrl || pin.sourceUrl,
        sourceUrl: pin.sourceUrl || pin.imageUrl,
        title: pin.title || 'Pin'
      };
    }).filter(function(p) { return p.imageUrl; });

    const pinsToDownload = pins.slice(0, config.batchLimit);
    await downloadIndividually(pinsToDownload, config);

    if (!isCancelled) {
      chrome.runtime.sendMessage({ type: 'DOWNLOAD_COMPLETE' });
    }
  } catch (error) {
    console.error('Download process error:', error);
    chrome.runtime.sendMessage({ type: 'DOWNLOAD_FAILED', error: error.message });
  }
}

async function downloadIndividually(pins, config) {
  let completed = 0;
  const total = pins.length;

  for (let i = 0; i < pins.length; i++) {
    if (isCancelled) break;
    const pin = pins[i];

    try {
      const safeTitle = (pin.title || 'pin').replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 50);
      const pinIdShort = (pin.id || '').replace(/[^a-z0-9]/gi, '').slice(-8) || Date.now().toString().slice(-8);

      let ext = 'jpg';
      const match = pin.imageUrl.match(/\.(\w+)(?:\?|$)/);
      if (match) {
        ext = match[1].toLowerCase();
        if (ext.length > 4) ext = 'jpg';
      }

      const filename = config.saveFolder + '/' + config.filenamePrefix + '_' + safeTitle + '_' + pinIdShort + '.' + ext;

      await chrome.downloads.download({
        url: pin.imageUrl,
        filename: filename,
        conflictAction: 'uniquify',
        saveAs: false
      });

      completed++;
      const progress = (completed / total) * 100;
      chrome.runtime.sendMessage({ type: 'PROGRESS_UPDATE', progress: progress });
    } catch (err) {
      console.error('Failed to download pin:', err);
    }
  }
}

function cancelCurrentDownload() {
  isCancelled = true;
}