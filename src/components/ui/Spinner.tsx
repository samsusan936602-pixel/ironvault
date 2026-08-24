export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div className="inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="animate-spin" width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="#2C2C2E" strokeWidth="3" />
        <path d="M12 2a10 10 0 0 1 10 10" stroke="#FF6B1A" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
