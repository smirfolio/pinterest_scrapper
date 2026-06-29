import React, { useState, useEffect } from 'react';
import { useSelection } from '../content/SelectionProvider.jsx';

const ActionBar = () => {
  const { count, clearSelection } = useSelection();
  const [downloadStatus, setDownloadStatus] = useState('idle');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleMessage = (message) => {
      if (message.type === 'PROGRESS_UPDATE') {
        setProgress(message.progress);
        setDownloadStatus('downloading');
      } else if (message.type === 'DOWNLOAD_COMPLETE') {
        setDownloadStatus('completed');
        setProgress(100);
      } else if (message.type === 'DOWNLOAD_FAILED') {
        setDownloadStatus('failed');
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  const startDownload = () => {
    setDownloadStatus('downloading');
    setProgress(0);
    try {
      chrome.runtime.sendMessage({ type: 'START_DOWNLOAD' }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Background script error:', chrome.runtime.lastError.message);
          setDownloadStatus('failed');
        }
      });
    } catch (e) {
      console.error('Download error:', e);
      setDownloadStatus('failed');
    }
  };

  const cancelDownload = () => {
    chrome.runtime.sendMessage({ type: 'CANCEL_DOWNLOAD' });
    setDownloadStatus('idle');
    setProgress(0);
  };

  return (
    <div className="tw-p-4 tw-border-t tw-border-gray-100 tw-bg-white">
      {downloadStatus === 'downloading' ? (
        <div className="tw-space-y-3">
          <div className="tw-flex tw-justify-between tw-items-center tw-mb-1">
            <span className="tw-text-xs tw-font-medium tw-text-gray-600">Downloading...</span>
            <span className="tw-text-xs tw-font-bold tw-text-red-600">{Math.round(progress)}%</span>
          </div>
          <div className="tw-w-full tw-h-2 tw-bg-gray-200 tw-rounded-full tw-overflow-hidden">
            <div 
              className="tw-h-full tw-bg-red-500 tw-transition-all tw-duration-300" 
              style={{ width: `${progress}%` }} 
            />
          </div>
          <button 
            onClick={cancelDownload}
            className="tw-w-full tw-py-2 tw-text-xs tw-text-gray-500 tw-hover:text-red-600 tw-transition-colors"
          >
            Cancel Download
          </button>
        </div>
      ) : (
        <>
          <button 
            onClick={startDownload}
            disabled={count === 0}
            className="tw-w-full tw-bg-red-600 tw-text-white tw-py-3 tw-rounded-lg tw-font-bold tw-hover:bg-red-700 disabled:tw-opacity-50 disabled:tw-cursor-not-allowed tw-transition-all tw-shadow-md"
          >
            Download Selected ({count})
          </button>
          {count > 0 && (
            <button 
              onClick={clearSelection}
              className="tw-w-full tw-mt-2 tw-py-2 tw-text-xs tw-text-gray-500 tw-hover:text-red-600 tw-border tw-border-gray-200 tw-rounded-lg tw-transition-colors tw-flex tw-items-center tw-justify-center tw-gap-1"
            >
              <svg className="tw-w-3 tw-h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Unselect All Pins
            </button>
          )}
        </>
      )}
      
      {downloadStatus === 'completed' && (
        <div className="tw-mt-2 tw-text-center tw-text-xs tw-text-green-600 tw-font-medium">
          ✓ Download complete!
        </div>
      )}
      {downloadStatus === 'failed' && (
        <div className="tw-mt-2 tw-text-center tw-text-xs tw-text-red-600 tw-font-medium">
          ✗ Download failed.
        </div>
      )}
    </div>
  );
};

export default ActionBar;