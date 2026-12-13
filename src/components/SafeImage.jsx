import { useState } from 'react';

export const FALLBACK_IMAGE = '/images/image-unavailable.svg';

// <img> that swaps in a placeholder when the source fails to load.
export default function SafeImage({ src, alt, fallback = FALLBACK_IMAGE, ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = failedSrc === src;
  return (
    <img
      {...rest}
      src={failed ? fallback : src}
      alt={failed ? `${alt} (image unavailable)` : alt}
      onError={() => { if (!failed) setFailedSrc(src); }}
    />
  );
}
