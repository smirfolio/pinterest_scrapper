import React from 'react';
import { useSelection } from './SelectionProvider.jsx';

const Checkbox = ({ pinId }) => {
  const { selectedIds, togglePin } = useSelection();
  const isSelected = selectedIds.has(pinId);

  return (
    <div 
      className={`tw-absolute tw-top-3 tw-left-3 tw-z-[9999] tw-w-7 tw-h-7 tw-rounded-full tw-flex tw-items-center tw-justify-center tw-cursor-pointer tw-transition-all tw-duration-200 tw-shadow-lg ${
        isSelected ? 'tw-bg-red-600 tw-ring-2 tw-ring-white' : 'tw-bg-white tw-border-2 tw-border-gray-300'
      }`}
      style={{ pointerEvents: 'auto' }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        togglePin(pinId);
      }}
    >
      {isSelected && (
        <svg className="tw-w-4 tw-h-4 tw-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </div>
  );
};

export default Checkbox;
