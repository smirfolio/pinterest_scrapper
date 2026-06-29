import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';

const SelectionContext = createContext();

export const SelectionProvider = ({ children }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // Load count from storage
    chrome.storage.local.get(['selectedPins'], (result) => {
      const pins = result.selectedPins || [];
      setCount(pins.length);
    });

    // Listen for changes
    const listener = (changes) => {
      if (changes.selectedPins) {
        const newPins = changes.selectedPins.newValue || [];
        setCount(newPins.length);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const clearSelection = () => {
    chrome.storage.local.set({ selectedPins: [] });
  };

  return (
    <SelectionContext.Provider value={{ 
      count, 
      clearSelection,
    }}>
      {children}
    </SelectionContext.Provider>
  );
};

export const useSelection = () => useContext(SelectionContext);