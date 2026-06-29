import React, { useState, useEffect } from 'react';

const SettingsPanel = () => {
  const [settings, setSettings] = useState({
    batchLimit: 25,
    filenamePrefix: 'pinterest-scrap',
    saveFolder: 'pinterest-scraper',
    downloadMode: 'individual',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    chrome.storage.local.get(['settings'], (result) => {
      if (result.settings) {
        setSettings({ ...settings, ...result.settings });
      }
    });
  }, []);

  const handleSave = () => {
    chrome.storage.local.set({ settings }, () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    });
  };

  return (
    <div className="tw-p-4 tw-bg-gray-50 tw-border-t tw-border-gray-200">
      <h3 className="tw-text-xs tw-font-bold tw-text-gray-500 tw-uppercase tw-mb-3">Settings</h3>
      <div className="tw-space-y-3">
        <div>
          <label className="tw-block tw-text-[10px] tw-text-gray-400 tw-mb-1">Max Pins Per Batch</label>
          <input 
            type="number" 
            value={settings.batchLimit}
            onChange={(e) => setSettings({...settings, batchLimit: parseInt(e.target.value) || 25})}
            className="tw-w-full tw-px-2 tw-py-1 tw-text-xs tw-border tw-rounded tw-focus:ring-1 tw-focus:ring-red-500 tw-outline-none"
            min="1" max="100"
          />
        </div>
        <div>
          <label className="tw-block tw-text-[10px] tw-text-gray-400 tw-mb-1">Filename Prefix</label>
          <input 
            type="text" 
            value={settings.filenamePrefix}
            onChange={(e) => setSettings({...settings, filenamePrefix: e.target.value})}
            className="tw-w-full tw-px-2 tw-py-1 tw-text-xs tw-border tw-rounded tw-focus:ring-1 tw-focus:ring-red-500 tw-outline-none"
          />
        </div>
        <div>
          <label className="tw-block tw-text-[10px] tw-text-gray-400 tw-mb-1">Save Folder</label>
          <input 
            type="text" 
            value={settings.saveFolder}
            onChange={(e) => setSettings({...settings, saveFolder: e.target.value})}
            className="tw-w-full tw-px-2 tw-py-1 tw-text-xs tw-border tw-rounded tw-focus:ring-1 tw-focus:ring-red-500 tw-outline-none"
          />
        </div>
        <div>
          <label className="tw-block tw-text-[10px] tw-text-gray-400 tw-mb-1">Download Mode</label>
          <select
            value={settings.downloadMode}
            onChange={(e) => setSettings({...settings, downloadMode: e.target.value})}
            className="tw-w-full tw-px-2 tw-py-1 tw-text-xs tw-border tw-rounded tw-focus:ring-1 tw-focus:ring-red-500 tw-outline-none"
          >
            <option value="individual">Individual Files</option>
          </select>
          <p className="tw-text-[10px] tw-text-gray-400 tw-mt-1">Files are saved one-by-one with descriptive names</p>
        </div>
        <button 
          onClick={handleSave}
          className="tw-w-full tw-bg-gray-800 tw-text-white tw-py-1 tw-rounded tw-text-xs tw-font-medium tw-hover:bg-black tw-transition-colors"
        >
          {saved ? '✓ Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};

export default SettingsPanel;