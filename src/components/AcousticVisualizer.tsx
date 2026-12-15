import { LiveConnectionStatus } from "../hooks/useTopBoyLive";

interface AcousticVisualizerProps {
  status: LiveConnectionStatus;
  isSpeaking: boolean;
  isMuted: boolean;
  audioLevel: number;
}

const BAR_WEIGHTS = [0.28, 0.48, 0.72, 0.92, 1, 0.88, 0.68, 0.45, 0.25];

export function AcousticVisualizer({
  status,
  isSpeaking,
  isMuted,
  audioLevel,
}: AcousticVisualizerProps) {
  const isActive = status === "connected";
  const effectiveLevel = isActive ? Math.min(1, Math.max(0.08, audioLevel)) : 0;

  const ringScaleOne = isActive ? 1 + effectiveLevel * 0.16 : 1;
  const ringScaleTwo = isActive ? 1 + effectiveLevel * 0.28 : 1;

  return (
    <div
      className="relative flex h-36 w-full items-center justify-center overflow-hidden border-y border-[#E4DEC9] bg-[#F8F5EE]"
      aria-hidden="true"
    >
      <div
        className="pointer-events-none absolute h-28 w-28 rounded-full border border-[#D8D0BE] transition-transform duration-150 ease-out"
        style={{
          transform: `scale(${ringScaleTwo.toFixed(3)})`,
          opacity: isActive ? 0.65 : 0.4,
        }}
      />
      <div
        className="pointer-events-none absolute h-20 w-20 rounded-full border border-[#1E3A5F]/25 transition-transform duration-150 ease-out"
        style={{
          transform: `scale(${ringScaleOne.toFixed(3)})`,
          opacity: isActive ? 0.9 : 0.45,
        }}
      />

      <div className="relative z-10 flex items-center gap-1.5">
        {BAR_WEIGHTS.map((weight, index) => {
          const idleScale = 0.2;
          const activeScale =
            status === "connecting"
              ? 0.35 + ((index % 3) * 0.12)
              : isMuted && !isSpeaking
                ? 0.18
                : Math.min(1, 0.22 + effectiveLevel * weight * 1.15);
          const scaleY = isActive || status === "connecting" ? activeScale : idleScale;

          return (
            <span
              key={index}
              className={`block h-12 w-[2px] origin-center rounded-full transition-transform duration-150 ease-out ${
                isSpeaking
                  ? "bg-[#1E3A5F]"
                  : isActive
                    ? "bg-[#181715]/80"
                    : "bg-[#181715]/25"
              }`}
              style={{
                transform: `scaleY(${scaleY.toFixed(3)})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
