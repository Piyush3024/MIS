


import { X, ZoomIn, ZoomOut, RotateCw } from "lucide-react";
import { useState, useEffect } from "react";

const ImagePreviewModal = ({ imageSrc, isOpen, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Reset zoom and rotation when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
    }
  }, [isOpen]);

  // Close modal on Escape key press
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !imageSrc) return null;

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative bg-white mt-10 rounded-2xl shadow-2xl border border-gray-200 max-w-2xl  max-h-2xl w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white/80 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-gray-800">Image Preview</h3>
          <div className="flex items-center space-x-2">
            {/* Zoom Out */}
            <button
              onClick={handleZoomOut}
              disabled={zoom <= 0.5}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-gray-800"
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            
            {/* Zoom Level */}
            <span className="text-sm text-gray-700 min-w-[60px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            
            {/* Zoom In */}
            <button
              onClick={handleZoomIn}
              disabled={zoom >= 3}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-gray-800"
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            
            {/* Rotate */}
            <button
              onClick={handleRotate}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-100 transition-all duration-200 text-gray-800"
              title="Rotate"
            >
              <RotateCw className="h-4 w-4" />
            </button>
            
            {/* Divider */}
            <div className="w-px h-6 bg-gray-600 mx-2"></div>
            
            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-red-600 hover:bg-red-700 transition-all duration-200 text-gray-800"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Image Container */}
        <div className="relative overflow-auto max-h-[calc(90vh-80px)] bg-emerald-50/50">
          <div className="flex items-center justify-center min-h-[400px] p-8">
            <div 
              className="transition-all duration-300 ease-in-out"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'center'
              }}
            >
              <img 
                src={imageSrc} 
                alt="Preview" 
                className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                style={{
                  maxWidth: '80vw',
                  maxHeight: '60vh'
                }}
                draggable={false}
              />
            </div>
          </div>
        </div>

        {/* Footer with image info */}
        <div className="px-4 py-3 bg-white/80 backdrop-blur-sm border-t border-gray-200">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Profile Image Preview</span>
            <div className="flex items-center space-x-4">
              <span>Press ESC to close</span>
              <span>•</span>
              <span>Click outside to close</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImagePreviewModal;
