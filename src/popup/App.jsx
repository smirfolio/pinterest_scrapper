import React from 'react';
import { SelectionProvider } from '../content/SelectionProvider.jsx';
import SettingsPanel from './Settings.jsx';
import ActionBar from './ActionBar.jsx';

const App = () => {
  return (
    <SelectionProvider>
      <div className="tw-w-[320px] tw-bg-white tw-flex tw-flex-col tw-font-sans">
        {/* Header */}
        <div className="tw-flex tw-items-center tw-justify-between tw-p-4 tw-border-b tw-border-gray-100">
          <h1 className="tw-text-lg tw-font-bold tw-text-red-600 tw-flex tw-items-center tw-gap-2">
            <span className="tw-text-2xl">📌</span>
            Pinterest Scraper
          </h1>
        </div>
        {/* Settings */}
        <SettingsPanel />
        {/* Action Bar with download button */}
        <ActionBar />
      </div>
    </SelectionProvider>
  );
};

export default App;