import { useState } from 'react';
import SafeImage from './SafeImage';
import Lightbox from './Lightbox';

// Read-only grid of a complaint's attached photos, with a preview viewer.
export default function EvidenceGallery({ images, complaintTitle }) {
  const [openIndex, setOpenIndex] = useState(null);
  if (!images || images.length === 0) return null;

  const items = images.map((img, i) => ({
    id: img.id || `photo-${i}`,
    src: img.dataUrl,
    alt: `Evidence photo ${i + 1} for “${complaintTitle}”`,
    title: img.name || `Photo ${i + 1}`,
    description: `Photo ${i + 1} of ${images.length}`,
  }));

  return (
    <>
      <ul className="evidence-grid">
        {items.map((item, i) => (
          <li key={item.id}>
            <button type="button" className="evidence-thumb" onClick={() => setOpenIndex(i)} aria-label={`Open ${item.alt}`}>
              <SafeImage src={item.src} alt={item.alt} loading="lazy" />
              <span className="evidence-zoom" aria-hidden="true">View</span>
            </button>
          </li>
        ))}
      </ul>
      {openIndex !== null && (
        <Lightbox items={items} index={openIndex} onIndexChange={setOpenIndex} onClose={() => setOpenIndex(null)} label="Complaint photos" />
      )}
    </>
  );
}
