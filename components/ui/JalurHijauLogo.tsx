export function JalurHijauLogo({
  size = 28,
  showWordmark = true,
  subtitle,
}: {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}) {
  const width = Math.round(size * 1.25);

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={width}
        height={size}
        viewBox="0 0 40 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M3 4H14.2C15.3 4 16.3 4.5 17 5.3L24.4 14.3C25.3 15.3 25.3 16.7 24.4 17.7L17 26.7C16.3 27.5 15.3 28 14.2 28H3C2.4 28 2 27.6 2 27V23.2C2 22.7 2.4 22.3 3 22.3H11.8L17.2 16L11.8 9.7H3C2.4 9.7 2 9.3 2 8.8V5C2 4.4 2.4 4 3 4Z"
          fill="#0B3327"
        />
        <path
          d="M2 22.3L8.2 14.1C8.8 13.3 9.7 12.9 10.7 12.9H13.8C14.5 12.9 15.1 13.2 15.5 13.8L16.8 15.6C17 15.9 17 16.3 16.7 16.6L15.3 18C14.9 18.4 14.4 18.6 13.8 18.6H9.6L6.2 22.3H2Z"
          fill="#10A86B"
        />
        <path
          d="M20.8 4H26.2C27.2 4 28.2 4.5 28.9 5.3L36.8 14.5C37.6 15.4 37.6 16.6 36.8 17.5L28.9 26.7C28.2 27.5 27.2 28 26.2 28H20.8C20.1 28 19.7 27.2 20.2 26.6L28.6 16.7C29 16.3 29 15.7 28.6 15.3L20.2 5.4C19.7 4.8 20.1 4 20.8 4Z"
          fill="#10A86B"
        />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[16.5px] tracking-[-0.025em] text-[#0B3327]">
            <span className="font-bold">Jalur</span>
            <span className="font-normal">Hijau</span>
          </span>
          {subtitle && (
            <span className="mt-0.5 text-[10.5px] font-medium text-[#6D7F78]">{subtitle}</span>
          )}
        </span>
      )}
    </span>
  );
}
