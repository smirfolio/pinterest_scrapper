import React from 'react';
import { useSelection } from './SelectionProvider.jsx';

const Overlay = () => {
  const { count, clearSelection } = useSelection();

  return (
    <div className="tw-fixed tw-top-4 tw-right-4 tw-z-[9999] tw-flex tw-flex-col tw-gap-2">
      <div className="tw-bg-red-600 tw-text-white tw-px-4 tw-py-2 tw-rounded-full tw-shadow-lg tw-font-bold tw-flex tw-items-center tw-gap-4">
        <div className="tw-flex tw-items-center tw-gap-2">
          <span className="tw-text-sm">{count} Pins Selected</span>
        </div>
        <div className="tw-flex tw-gap-2">
          <button 
            onClick={clearSelection}
            className="tw-text-xs tw-bg-red-700 tw-hover:bg-red-800 tw-px-2 tw-py-1 tw-rounded-full tw-transition-colors"
          >
            Clear
          </button>
          <button 
            disabled={count === 0}
            className="tw-bg-white tw-text-red-600 tw-px-3 tw-py-1 tw-rounded-full tw-text-xs tw-font-bold tw-hover:bg-gray-100 disabled:tw-opacity-50 tw-transition-colors"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
};

export default Overlay;
