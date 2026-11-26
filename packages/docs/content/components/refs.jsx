// The API entries a chapter names in `refs`, under its text.
export default function Refs({ section }) {
  const refs = section?.front.refs ?? [];
  if (refs.length === 0) return null;
  return (
    <>
      <span>Reference</span>{" "}
      {refs.map((ref, at) => (
        <span key={ref}>{at > 0 ? ", " : ""}<a href={`api.html#${ref}`}><code>{ref}</code></a></span>
      ))}
    </>
  );
}
