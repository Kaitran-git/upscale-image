import React, { useState, useEffect, useRef } from 'react';
import JSZip from 'jszip';
import Header from './components/Header.jsx';
import DropZone from './components/DropZone.jsx';
import ComparisonSlider from './components/ComparisonSlider.jsx';
import ImageInspector from './components/ImageInspector.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';
import BatchQueue from './components/BatchQueue.jsx';
import ExportModal from './components/ExportModal.jsx';
import { getImageDimensions, createImageUrl, revokeImageUrl } from './utils/fileHelpers.js';
import { applyBrightnessContrast, applyUnsharpMask, applyDenoise } from './utils/imageFilters.js';
import { upscaleCanvasImageAsync } from './services/canvasUpscaler.js';
import { upscaleWithAiEngine } from './services/aiUpscaler.js';

export default function App() {
  // Global hidden file input ref so "New Image" works anytime
  const hiddenFileInputRef = useRef(null);

  // Queue items state
  const [queue, setQueue] = useState([]);
  const [activeId, setActiveId] = useState(null);

  // Settings state
  const [settings, setSettings] = useState({
    scaleFactor: 2,
    engine: 'ai', // 'ai' | 'lanczos3'
    sharpen: 40,
    denoise: 10,
    brightness: 0,
    contrast: 0
  });

  // UI state
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const activeItem = queue.find((q) => q.id === activeId) || queue[0];

  // Add files to queue
  const handleFilesSelected = async (files) => {
    const newItems = [];

    for (const file of files) {
      const url = createImageUrl(file);
      let dimensions = { width: 0, height: 0 };
      try {
        dimensions = await getImageDimensions(file);
      } catch (e) {
        console.error(e);
      }

      newItems.push({
        id: Math.random().toString(36).substring(2, 9),
        file,
        name: file.name,
        size: file.size,
        previewSrc: url,
        originalWidth: dimensions.width,
        originalHeight: dimensions.height,
        upscaledSrc: null,
        upscaledWidth: 0,
        upscaledHeight: 0,
        status: 'queued',
        progress: 0
      });
    }

    setQueue((prev) => [...prev, ...newItems]);
    if (!activeId && newItems.length > 0) {
      setActiveId(newItems[0].id);
    }
  };

  const handleGlobalFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((f) => f.type.startsWith('image/'));
      if (files.length > 0) {
        handleFilesSelected(files);
      }
    }
    // reset input value so re-selecting same file triggers onChange
    e.target.value = '';
  };

  // Run upscale on an item
  const processItem = async (itemId, customSettings = settings) => {
    const item = queue.find((q) => q.id === itemId);
    if (!item || !item.previewSrc) return;

    setIsProcessing(true);
    setQueue((prev) =>
      prev.map((q) => (q.id === itemId ? { ...q, status: 'processing', progress: 10 } : q))
    );

    try {
      const img = new Image();
      img.src = item.previewSrc;
      await new Promise((res) => { img.onload = res; });

      // Render image onto offscreen canvas to get ImageData
      const canvas = document.createElement('canvas');
      canvas.width = item.originalWidth || img.naturalWidth || img.width;
      canvas.height = item.originalHeight || img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const srcImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      let upscaledImageData;
      if (customSettings.engine === 'ai') {
        upscaledImageData = await upscaleWithAiEngine(
          srcImageData,
          customSettings.scaleFactor,
          (prog) => {
            setQueue((prev) =>
              prev.map((q) => (q.id === itemId ? { ...q, progress: prog } : q))
            );
          }
        );
      } else {
        upscaledImageData = await upscaleCanvasImageAsync(
          srcImageData,
          customSettings.scaleFactor,
          'lanczos3'
        );
      }

      // Apply Post-Processing Filters
      if (customSettings.brightness !== 0 || customSettings.contrast !== 0) {
        upscaledImageData = applyBrightnessContrast(upscaledImageData, customSettings.brightness, customSettings.contrast);
      }
      if (customSettings.denoise > 0) {
        upscaledImageData = applyDenoise(upscaledImageData, customSettings.denoise / 100);
      }
      if (customSettings.sharpen > 0) {
        upscaledImageData = applyUnsharpMask(upscaledImageData, customSettings.sharpen / 100);
      }

      // Convert result to Data URL
      const outCanvas = document.createElement('canvas');
      outCanvas.width = upscaledImageData.width;
      outCanvas.height = upscaledImageData.height;
      const outCtx = outCanvas.getContext('2d');
      outCtx.putImageData(upscaledImageData, 0, 0);

      const outUrl = outCanvas.toDataURL('image/png');

      setQueue((prev) =>
        prev.map((q) =>
          q.id === itemId
            ? {
                ...q,
                upscaledSrc: outUrl,
                upscaledWidth: outCanvas.width,
                upscaledHeight: outCanvas.height,
                status: 'completed',
                progress: 100
              }
            : q
        )
      );
    } catch (err) {
      console.error('Upscale failed:', err);
      setQueue((prev) =>
        prev.map((q) => (q.id === itemId ? { ...q, status: 'error' } : q))
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-process when active item is added or selected for first time
  useEffect(() => {
    if (activeItem && activeItem.status === 'queued' && !isProcessing) {
      processItem(activeItem.id);
    }
  }, [activeId, queue]);

  // Remove single item
  const handleRemoveItem = (id) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
    if (activeId === id) {
      const remaining = queue.filter((q) => q.id !== id);
      setActiveId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Clear all
  const handleClearQueue = () => {
    queue.forEach((q) => revokeImageUrl(q.previewSrc));
    setQueue([]);
    setActiveId(null);
  };

  // Upscale All
  const handleUpscaleAll = async () => {
    for (const item of queue) {
      await processItem(item.id);
    }
  };

  // Single Image Download
  const handleSingleExport = ({ format, quality, fileName }) => {
    if (!activeItem || !activeItem.upscaledSrc) return;

    const img = new Image();
    img.src = activeItem.upscaledSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = activeItem.upscaledWidth;
      canvas.height = activeItem.upscaledHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL(format, quality);
      link.click();
      setIsExportOpen(false);
    };
  };

  // Bulk ZIP Download
  const handleZipExport = async () => {
    const zip = new JSZip();
    const folder = zip.folder('upscaled_images');

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if (item.upscaledSrc) {
        const base64Data = item.upscaledSrc.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
        folder.file(`upscaled_${i + 1}_${item.name}`, base64Data, { base64: true });
      }
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = 'upscaled_images_batch.zip';
    link.click();
    setIsExportOpen(false);
  };

  return (
    <div className="app-shell">
      {/* Hidden global file input for "New Image" button */}
      <input
        type="file"
        ref={hiddenFileInputRef}
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleGlobalFileInput}
      />

      {/* Header Bar */}
      <Header
        hasImage={queue.length > 0}
        onNewImage={() => {
          hiddenFileInputRef.current?.click();
        }}
        onOpenExport={() => setIsExportOpen(true)}
        onReset={handleClearQueue}
      />

      {/* Main Content Area */}
      {queue.length === 0 ? (
        <div style={{ maxWidth: '800px', width: '100%', margin: '40px auto' }}>
          <DropZone onFilesSelected={handleFilesSelected} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>
          {/* Left Column: Comparison & Inspector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <ComparisonSlider
              originalSrc={activeItem?.previewSrc}
              upscaledSrc={activeItem?.upscaledSrc}
              originalWidth={activeItem?.originalWidth}
              originalHeight={activeItem?.originalHeight}
              upscaledWidth={activeItem?.upscaledWidth}
              upscaledHeight={activeItem?.upscaledHeight}
              scaleFactor={settings.scaleFactor}
              isProcessing={isProcessing}
            />

            <ImageInspector
              fileSize={activeItem?.size}
              originalWidth={activeItem?.originalWidth}
              originalHeight={activeItem?.originalHeight}
              upscaledWidth={activeItem?.upscaledWidth}
              upscaledHeight={activeItem?.upscaledHeight}
              scaleFactor={settings.scaleFactor}
              engineName={settings.engine === 'ai' ? 'Edge-Adaptive AI' : 'Lanczos-3 Sinc'}
            />

            <BatchQueue
              items={queue}
              activeId={activeId}
              onSelectItem={(id) => setActiveId(id)}
              onRemoveItem={handleRemoveItem}
              onClearQueue={handleClearQueue}
              onUpscaleAll={handleUpscaleAll}
            />
          </div>

          {/* Right Column: Controls Sidebar */}
          <ControlsPanel
            scaleFactor={settings.scaleFactor}
            engine={settings.engine}
            sharpen={settings.sharpen}
            denoise={settings.denoise}
            brightness={settings.brightness}
            contrast={settings.contrast}
            isProcessing={isProcessing}
            onSettingsChange={(newSettings) => {
              setSettings(newSettings);
            }}
            onRunUpscale={() => {
              if (activeItem) processItem(activeItem.id, settings);
            }}
          />
        </div>
      )}

      {/* Export Download Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExport={handleSingleExport}
        onExportZip={handleZipExport}
        fileName={activeItem ? `upscaled_${activeItem.name}` : 'upscaled_image.png'}
        hasBatchItems={queue.length > 1}
      />
    </div>
  );
}
