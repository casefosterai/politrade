/**
 * The mandatory casefoster.ai badge. Identical across all casefoster.ai apps.
 *
 * Pinned bottom-right with a backdrop-blurred pill, links to the gallery
 * page for this specific app.
 */
export default function CasefosterBadge({ slug }: { slug: string }) {
  return (
    <a
      href={`https://casefoster.ai/${slug}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full px-3 py-1.5 backdrop-blur-md transition-opacity"
      style={{
        backgroundColor: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.08)",
        marginBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: "#FF4D4D" }}
        aria-hidden
      />
      <span
        className="font-medium tracking-wide hover:opacity-100"
        style={{
          fontSize: "11px",
          color: "rgba(255,255,255,0.7)",
          fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        }}
      >
        casefoster.ai
      </span>
      <svg
        width="9"
        height="9"
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
        style={{ opacity: 0.7 }}
      >
        <path
          d="M3 9L9 3M9 3H4M9 3V8"
          stroke="white"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
