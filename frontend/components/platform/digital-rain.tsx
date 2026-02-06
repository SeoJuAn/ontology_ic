"use client";

/**
 * Lightweight ambient background.
 * Uses only CSS gradients - zero blur, zero canvas, zero GPU layers.
 * Total memory cost: ~0 MB additional.
 */
export function DigitalRain() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Deep space gradient base */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -20%, rgb(var(--glass-tint) / 0.06), transparent),
            radial-gradient(ellipse 60% 40% at 80% 100%, rgb(var(--glass-tint) / 0.03), transparent)
          `,
        }}
      />
      {/* Grid lines */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `
            linear-gradient(rgb(var(--glass-tint) / 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgb(var(--glass-tint) / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: "64px 64px",
        }}
      />
    </div>
  );
}
