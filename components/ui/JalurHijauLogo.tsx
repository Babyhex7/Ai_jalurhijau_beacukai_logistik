export function JalurHijauLogo({
  size = 28,
  showWordmark = true,
  subtitle,
}: {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#0F3D2E" />
        {/* Parallel trade lane lines converging into a verified green path */}
        <path
          d="M8.5 11.5H15.5L19 15"
          stroke="#6EE7B7"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.65"
        />
        <path
          d="M8.5 20.5H14.5L23.5 11.5"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19 11.5H23.5V16"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[15.5px] font-bold tracking-[-0.02em] text-[#0F3D2E]">
            Jalur<span className="text-[#12805A]">Hijau</span>
          </span>
          {subtitle && (
            <span className="mt-0.5 text-[10.5px] font-medium text-[#6D7F78]">{subtitle}</span>
          )}
        </span>
      )}
    </span>
  );
}
