/**
 * Editorial-style figure slot for the marketing page only.
 * Abstract line schematic (not diagnostic imagery). Replace with
 * licensed clinical artwork when available.
 */
export function AnatomicalFigurePlaceholder() {
  return (
    <figure className="rounded-[3px] border border-[#C9D3DD] bg-[#FAF7F3] p-6 max-w-md mx-auto lg:mx-0">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B6560]">
          Figure 1 (placeholder)
        </p>
        <span className="text-[10px] text-[#6B6560] border border-[#C9D3DD] rounded-[2px] px-2 py-0.5 shrink-0 bg-white/70">
          Not clinical media
        </span>
      </div>

      <svg
        viewBox="0 0 200 240"
        className="w-full h-auto max-h-[220px] text-[#1E1E1E]"
        aria-hidden="true"
        role="presentation"
      >
        {/* Minimal abstract pelvic bowl + uterine body - geometric, non-photorealistic */}
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.35"
          d="M48 168 Q100 148 152 168 M56 174 Q100 196 144 174"
        />
        <ellipse
          cx="100"
          cy="118"
          rx="52"
          ry="72"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.55"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          d="M100 52 L100 196 M72 136 Q100 128 128 136"
          opacity="0.4"
        />
        {/* Fallopian stubs */}
        <path
          fill="none"
          stroke="#B05C6B"
          strokeWidth="1.25"
          strokeOpacity="0.55"
          d="M48 102 Q36 88 40 72 M152 102 Q164 88 160 72"
        />
        {/* Cervix / lower segment hint */}
        <ellipse
          cx="100"
          cy="182"
          rx="18"
          ry="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.45"
        />
      </svg>

      <figcaption className="text-[10px] text-[#6B6560] leading-relaxed mt-4 border-t border-[#C9D3DD] pt-3">
        <span className="text-xs text-[#1E1E1E] font-serif block mb-2">
          Pelvic organs, simplified anterior view (wireframe)
        </span>
        Placeholder only: not to scale, not for diagnosis. Reserved for licensed anatomical artwork or
        institution-approved figures; does not depict patient-specific anatomy.
      </figcaption>
    </figure>
  );
}
