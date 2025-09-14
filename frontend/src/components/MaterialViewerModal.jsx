

import { useState, useEffect, useRef } from "react";
import { 
  X, 
  Download, 
  FileText, 
  Image, 
  Video, 
  Music, 
  Archive, 
  File,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Printer,
  Share2,
  Calendar,
  User,
  BookOpen,
  HardDrive,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  MoreHorizontal
} from "lucide-react";

const MaterialViewerModal = ({ material, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [showMetadata, setShowMetadata] = useState(true);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768
  });
  
  const iframeRef = useRef(null);
  const modalRef = useRef(null);

  // Track window size for responsive behavior
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
      
      // Auto-hide metadata on small screens
      if (window.innerWidth < 768 && showMetadata) {
        setShowMetadata(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [showMetadata]);

  const isMobile = windowSize.width < 768;
  const isTablet = windowSize.width >= 768 && windowSize.width < 1024;

  useEffect(() => {
    if (material) {
      setIsLoading(false);
      setError(null);
    }
  }, [material]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'F11') {
        e.preventDefault();
        toggleFullscreen();
      }
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        handlePrint();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!material) return null;

  const handleDownload = async () => {
    try {
      const response = await fetch(material.file_url);
      console.log("Response", material.file_url);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${material.title}.${getFileExtension(material.file_type)}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setError('Failed to download file');
    }
  };

  const handlePrint = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow?.print();
    } else {
      window.print();
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: material.title,
      text: material.description,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        copyToClipboard(window.location.href);
      }
    } else {
      copyToClipboard(window.location.href);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy to clipboard');
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 300));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 25));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const getFileIcon = (fileType) => {
    const iconClass = isMobile ? "h-5 w-5" : "h-6 w-6";
    
    if (fileType?.includes("pdf")) {
      return <FileText className={`${iconClass} text-red-400`} />;
    } else if (fileType?.includes("image")) {
      return <Image className={`${iconClass} text-purple-400`} />;
    } else if (fileType?.includes("video")) {
      return <Video className={`${iconClass} text-blue-400`} />;
    } else if (fileType?.includes("audio")) {
      return <Music className={`${iconClass} text-green-400`} />;
    } else if (fileType?.includes("word") || fileType?.includes("document")) {
      return <FileText className={`${iconClass} text-blue-500`} />;
    } else if (fileType?.includes("excel") || fileType?.includes("sheet")) {
      return <FileText className={`${iconClass} text-green-500`} />;
    } else if (fileType?.includes("presentation") || fileType?.includes("powerpoint")) {
      return <FileText className={`${iconClass} text-orange-500`} />;
    } else if (fileType?.includes("zip") || fileType?.includes("rar")) {
      return <Archive className={`${iconClass} text-yellow-400`} />;
    } else {
      return <File className={`${iconClass} text-gray-600`} />;
    }
  };

  const getFileExtension = (fileType) => {
    const typeMap = {
      'application/pdf': 'pdf',
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'video/mp4': 'mp4',
      'audio/mpeg': 'mp3',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.ms-excel': 'xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    };
    return typeMap[fileType] || 'file';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderFileContent = () => {
    const { file_type, file_url, title } = material;

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-600 p-4">
          <AlertCircle className={`${isMobile ? 'h-12 w-12' : 'h-16 w-16'} mb-4 text-red-400`} />
          <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold mb-2 text-center`}>Error Loading File</h3>
          <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-center max-w-md px-4`}>{error}</p>
          <button 
            onClick={() => {setError(null); setIsLoading(true);}}
            className={`mt-4 px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors ${isMobile ? 'text-sm' : ''}`}
          >
            Retry
          </button>
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <Loader2 className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'} animate-spin text-emerald-400 mb-4`} />
          <p className={`text-gray-600 ${isMobile ? 'text-sm' : ''}`}>Loading file...</p>
        </div>
      );
    }

    const containerStyle = {
      transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
      transformOrigin: 'center center',
      transition: 'transform 0.3s ease'
    };

    // Handle different file types
    if (file_type?.includes('image')) {
      return (
        <div className="flex items-center justify-center h-full p-2 sm:p-4">
          <img
            src={file_url}
            alt={title}
            style={containerStyle}
            className="max-w-full max-h-full object-contain"
            onError={() => setError('Failed to load image')}
            onLoad={() => setIsLoading(false)}
          />
        </div>
      );
    }

    if (file_type?.includes('video')) {
      return (
        <div className="flex items-center justify-center h-full p-2 sm:p-4">
          <video
            controls
            style={containerStyle}
            className="max-w-full max-h-full"
            onError={() => setError('Failed to load video')}
            onLoadedData={() => setIsLoading(false)}
          >
            <source src={file_url} type={file_type} />
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (file_type?.includes('audio')) {
      return (
        <div className="flex items-center justify-center h-full p-2 sm:p-4">
          <div className="text-center w-full max-w-md">
            <Music className={`${isMobile ? 'h-16 w-16' : 'h-24 w-24'} text-green-400 mx-auto mb-4`} />
            <audio
              controls
              className="w-full"
              onError={() => setError('Failed to load audio')}
              onLoadedData={() => setIsLoading(false)}
            >
              <source src={file_url} type={file_type} />
              Your browser does not support the audio tag.
            </audio>
          </div>
        </div>
      );
    }

    // Default to iframe for PDFs and documents
    return (
      <iframe
        ref={iframeRef}
        src={file_url}
        style={containerStyle}
        className="w-full h-full border-0"
        title={title}
        onError={() => setError('Failed to load document')}
        onLoad={() => setIsLoading(false)}
        allow="fullscreen"
      />
    );
  };

  // Mobile toolbar buttons
  const renderMobileToolbar = () => (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-1">
        <button
          onClick={handleDownload}
          className="p-2 text-emerald-600 hover:bg-gray-100 rounded transition-colors"
          title="Download"
        >
          <Download className="h-4 w-4" />
        </button>
        <button
          onClick={handleShare}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
          title="Share"
        >
          <Share2 className="h-4 w-4" />
        </button>
      </div>
      
      <div className="flex items-center gap-1">
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
          title="More options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
        <button
          onClick={onClose}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  // Desktop toolbar buttons
  const renderDesktopToolbar = () => (
    <>
      <button
        onClick={handleZoomOut}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title="Zoom Out"
      >
        <ZoomOut className="h-4 w-4" />
      </button>
      <span className="text-sm text-gray-600 min-w-[3rem] text-center">{zoom}%</span>
      <button
        onClick={handleZoomIn}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title="Zoom In"
      >
        <ZoomIn className="h-4 w-4" />
      </button>
      
      <div className="h-6 w-px bg-gray-300 mx-2" />
      
      <button
        onClick={handleRotate}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title="Rotate"
      >
        <RotateCw className="h-4 w-4" />
      </button>
      
      <button
        onClick={handlePrint}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title="Print (Ctrl+P)"
      >
        <Printer className="h-4 w-4" />
      </button>
      
      <button
        onClick={handleShare}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title="Share"
      >
        <Share2 className="h-4 w-4" />
      </button>
      
      <button
        onClick={handleDownload}
        className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-gray-100 rounded transition-colors"
        title="Download"
      >
        <Download className="h-4 w-4" />
      </button>
      
      <div className="h-6 w-px bg-gray-300 mx-2" />
      
      <button
        onClick={toggleFullscreen}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title={isFullscreen ? "Exit Fullscreen (F11)" : "Fullscreen (F11)"}
      >
        {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </button>
      
      <button
        onClick={onClose}
        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
        title="Close (Esc)"
      >
        <X className="h-4 w-4" />
      </button>
    </>
  );

  const modalClasses = isFullscreen 
    ? "fixed inset-0 bg-white z-50 flex flex-col"
    : "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4";

  const contentClasses = isFullscreen
    ? "bg-white w-full h-full flex flex-col"
    : `bg-white rounded-lg shadow-xl w-full flex flex-col ${
        isMobile 
          ? "max-w-full h-[100vh] max-h-[100vh] rounded-none" 
          : isTablet 
            ? "max-w-4xl h-[95vh] max-h-[95vh]" 
            : "max-w-6xl h-[90vh] max-h-[90vh]"
      }`;

  return (
    <div className={modalClasses} ref={modalRef}>
      <div className={contentClasses}>
        {/* Header */}
        <div className={`flex justify-between items-center border-b border-gray-200 bg-white ${isMobile ? 'p-3' : 'p-4'}`}>
          <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
            {getFileIcon(material.file_type)}
            <div className="min-w-0 flex-1">
              <h3 className={`font-semibold text-gray-800 truncate ${isMobile ? 'text-base' : 'text-xl'}`}>
                {material.title}
              </h3>
              {!isMobile && (
                <p className="text-sm text-gray-600 truncate">{material.subjects?.subject_name}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0 ml-2">
            {isMobile ? renderMobileToolbar() : renderDesktopToolbar()}
          </div>
        </div>
        
        {/* Mobile expandable menu */}
        {isMobile && showMobileMenu && (
          <div className="bg-gray-50 border-b border-gray-200 p-3">
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={handleZoomOut}
                className="flex flex-col items-center p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4 mb-1" />
                <span className="text-xs">Zoom-</span>
              </button>
              <button
                onClick={handleZoomIn}
                className="flex flex-col items-center p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4 mb-1" />
                <span className="text-xs">Zoom+</span>
              </button>
              <button
                onClick={handleRotate}
                className="flex flex-col items-center p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title="Rotate"
              >
                <RotateCw className="h-4 w-4 mb-1" />
                <span className="text-xs">Rotate</span>
              </button>
              <button
                onClick={toggleFullscreen}
                className="flex flex-col items-center p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title="Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4 mb-1" /> : <Maximize2 className="h-4 w-4 mb-1" />}
                <span className="text-xs">{isFullscreen ? 'Exit' : 'Full'}</span>
              </button>
            </div>
            <div className="mt-2 text-center">
              <span className="text-sm text-gray-600">Zoom: {zoom}%</span>
            </div>
          </div>
        )}
        
        {/* Metadata Section */}
        {showMetadata && (
          <div className={`bg-emerald-50 border-b border-gray-200 ${isMobile ? 'p-3' : 'p-4'}`}>
            <div className={`grid gap-3 text-sm ${
              isMobile 
                ? 'grid-cols-1' 
                : isTablet 
                  ? 'grid-cols-2' 
                  : 'grid-cols-2 lg:grid-cols-4'
            }`}>
              <div className="flex items-center space-x-2">
                <BookOpen className="h-4 w-4 text-blue-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-gray-600">Subject</p>
                  <p className="text-gray-800 font-medium truncate">{material.subjects?.subject_name || 'N/A'}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-green-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-gray-600">Uploaded by</p>
                  <p className="text-gray-800 font-medium truncate">{material.user?.full_name || 'Unknown'}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-purple-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-gray-600">Uploaded</p>
                  <p className="text-gray-800 font-medium truncate">{formatDate(material.created_at)}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <HardDrive className="h-4 w-4 text-orange-400 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-gray-600">File Info</p>
                  <p className="text-gray-800 font-medium truncate">
                    {formatFileSize(material.file_size)} • {material.materialtype?.type_name}
                  </p>
                </div>
              </div>
            </div>
            
            {material.description && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className={`text-gray-700 leading-relaxed ${isMobile ? 'text-sm' : 'text-sm'}`}>
                  {material.description}
                </p>
              </div>
            )}
            
            <button
              onClick={() => setShowMetadata(false)}
              className="mt-2 flex items-center text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ChevronUp className="h-3 w-3 mr-1" />
              Hide Details
            </button>
          </div>
        )}
        
        {!showMetadata && (
          <button
            onClick={() => setShowMetadata(true)}
            className={`bg-emerald-50 border-b border-gray-200 text-xs text-gray-500 hover:text-gray-700 transition-colors text-left flex items-center ${isMobile ? 'px-3 py-2' : 'px-4 py-2'}`}
          >
            <ChevronDown className="h-3 w-3 mr-1" />
            Show Details
          </button>
        )}
        
        {/* Content */}
        <div className="flex-1 overflow-hidden bg-white min-h-0">
          {renderFileContent()}
        </div>
      </div>
    </div>
  );
};

export default MaterialViewerModal;