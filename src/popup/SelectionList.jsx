import React, { useEffect, useState } from 'react';
import { useSelection } from '../content/SelectionProvider.jsx';
import { detectPins } from '../content/scraper.js';

const SelectionItem = ({ pin, onRemove }) => (
  <div className="tw-flex tw-items-center tw-gap-3 tw-p-2 tw-border-b tw-border-gray-100 tw-hover:bg-gray-50 tw-transition-colors">
    <img 
      src={pin.imageUrl} 
      alt={pin.title} 
      className="tw-w-12 tw-h-12 tw-object-cover tw-rounded tw-bg-gray-200" 
    />
    <div className="tw-flex-1 tw-min-w-0">
      <h4 className="tw-text-xs tw-font-medium tw-text-gray-900 tw-truncate">
        {pin.title}
      </h4>
      <p className="tw-text-[10px] tw-text-gray-500 tw-truncate">
        {pin.imageUrl}
      </p>
    </div>
    <button 
      onClick={() => onRemove(pin.id)}
      className="tw-text-gray-400 hover:tw-text-red-500 tw-p-1 tw-transition-colors"
    >
      <svg className="tw-w-4 tw-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
);

const SelectionList = () => {
  const [pins, setPins] = useState([]);
  const { selectedIds, togglePin, count } = useSelection();

  useEffect(() => {
    const updateList = async () => {
      // In a real extension, we'd fetch full metadata from a background cache/db
      // For the MVP, we'll simulate this by using the IDs to map from storage or content script
      // Since the popup is a separate window, we can't call detectPins() (it's for content pages)
      // We'll use a mock list for now that matches the IDs in storage for UI demo
      const idsArray = Array.from(selectedIds);
      const mockPins = idsArray.map(id => ({
        id,
        title: `Selected Pin ${id.slice(0, 5)}...`,
        imageUrl: id.startsWith('http') ? id : 'https://via.placeholder.com/50',
      }));
      setPins(mockPins);
    };

    updateList();
  }, [selectedIds]);

  if (count === 0) {
    return (
      <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10 tw-text-center tw-px-6">
        <div className="tw-bg-gray-100 tw-p-4 tw-rounded-full tw-mb-4">
          <svg className="tw-w-8 tw-h-8 tw-text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="tw-text-sm tw-text-gray-500">
          No pins selected yet. Go to Pinterest and click checkboxes to add pins!
        </p>
      </div>
    );
  }

  return (
    <div className="tw-max-h-64 tw-overflow-y-auto tw-border tw-border-gray-200 tw-rounded-lg">
      {pins.map(pin => (
        <SelectionItem 
          key={pin.id} 
          pin={pin} 
          onRemove={(id) => togglePin(id)} 
        />
      ))}
    </div>
  );
};

export default SelectionList;
