import { useRef, useState } from 'react';
import SafeImage from './SafeImage';
import Lightbox from './Lightbox';
import { showToast } from './Toast';
import { ACCEPTED_TYPES, MAX_PHOTOS, processPhoto, formatBytes } from '../utils/images';

/**
 * Multi-photo picker with previews. Photos are compressed to JPEG data URLs
 * (never blob: URLs) so they can be saved with the complaint.
 * photos: [{ id, name, dataUrl, size }]
 */
export default function PhotoUploader({ photos, onChange, max = MAX_PHOTOS, disabled = false }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(null);

  const remaining = max - photos.length;

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (remaining <= 0) {
      showToast(`You can attach up to ${max} photos. Remove one to add another.`, 'warning');
      return;
    }
    const accepted = files.slice(0, remaining);
    if (files.length > remaining) {
      showToast(`Only ${remaining} more photo${remaining === 1 ? '' : 's'} can be added — extra files were skipped.`, 'warning');
    }
    setBusy(true);
    const added = [];
    for (const file of accepted) {
      try {
        added.push(await processPhoto(file));
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    setBusy(false);
    if (added.length) onChange([...photos, ...added]);
    if (inputRef.current) inputRef.current.value = ''; // allow re-selecting the same file
  }

  function remove(id) {
    onChange(photos.filter((p) => p.id !== id));
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (!disabled && !busy) addFiles(e.dataTransfer.files);
  }

  const items = photos.map((p, i) => ({
    id: p.id, src: p.dataUrl, alt: `Evidence photo ${i + 1}: ${p.name}`, title: p.name, description: formatBytes(p.size),
  }));

  return (
    <div className="photo-uploader">
      {photos.length > 0 && (
        <ul className="photo-preview-grid" aria-label="Selected photos">
          {photos.map((p, i) => (
            <li key={p.id} className="photo-preview">
              <button type="button" className="photo-preview-open" onClick={() => setPreviewIndex(i)} aria-label={`Preview photo ${i + 1}: ${p.name}`}>
                <SafeImage src={p.dataUrl} alt={`Preview of ${p.name}`} />
              </button>
              <button type="button" className="photo-remove" onClick={() => remove(p.id)} aria-label={`Remove photo ${p.name}`} disabled={disabled}>×</button>
              <span className="photo-preview-meta">{formatBytes(p.size)}</span>
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 && (
        <button
          type="button"
          className={`upload-zone${dragging ? ' dragging' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          disabled={disabled || busy}
        >
          <strong>{busy ? 'Processing photos…' : photos.length ? 'Add another photo' : 'Click to choose photos, or drag and drop'}</strong>
          <small>JPG, PNG or WebP · up to {max} photos · {photos.length}/{max} added</small>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose complaint photos"
        data-testid="photo-input"
        onChange={(e) => addFiles(e.target.files)}
      />

      {previewIndex !== null && (
        <Lightbox items={items} index={previewIndex} onIndexChange={setPreviewIndex} onClose={() => setPreviewIndex(null)} label="Photo preview" />
      )}
    </div>
  );
}
