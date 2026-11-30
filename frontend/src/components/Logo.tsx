interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  light?: boolean;
}

const sizes = {
  sm: { mark: "h-8 w-8", text: "text-xl" },
  md: { mark: "h-9 w-9", text: "text-2xl" },
  lg: { mark: "h-12 w-12", text: "text-3xl" },
};

/** Bitezy brand mark – a bitten "b" tile with a warm yellow crumb. */
export const LogoMark = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="bitezy-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FF8552" />
        <stop offset="1" stopColor="#EC5418" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#bitezy-g)" />
    <path
      d="M22 14v36h12.5c7.2 0 12-4.3 12-10.6 0-4.3-2.4-7.4-6.2-8.6 2.7-1.4 4.3-4 4.3-7.3C44.6 18 40.3 14 33.6 14H22Z"
      fill="#fff"
    />
    <circle cx="47" cy="17" r="8" fill="url(#bitezy-g)" />
    <circle cx="44" cy="44" r="4" fill="#FFC857" />
  </svg>
);

const Logo = ({ size = "md", showText = true, light = false }: LogoProps) => (
  <span className="inline-flex items-center gap-2.5">
    <span className={`shrink-0 rounded-[28%] ${light ? "bg-white p-0.5 shadow-lift" : ""}`}>
      <LogoMark className={`${sizes[size].mark} block drop-shadow-sm`} />
    </span>
    {showText && (
      <span
        className={`${sizes[size].text} font-extrabold tracking-tight ${
          light ? "text-white" : "text-ink"
        }`}
      >
        Bite<span className={light ? "text-sun-400" : "text-brand-500"}>zy</span>
      </span>
    )}
  </span>
);

export default Logo;
