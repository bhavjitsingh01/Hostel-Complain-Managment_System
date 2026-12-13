// Headline that italicises the last word, matching the rest of the design.
export default function TitleAccent({ title }) {
  const words = String(title || '').trim().split(/\s+/);
  if (words.length < 2) return <em>{title}.</em>;
  return <>{words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}.</em></>;
}
