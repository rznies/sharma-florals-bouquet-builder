export function FlowerMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <g fill="currentColor">
        <ellipse cx="16" cy="7.2" rx="4.4" ry="6.1" />
        <ellipse cx="16" cy="24.8" rx="4.4" ry="6.1" />
        <ellipse cx="7.2" cy="16" rx="6.1" ry="4.4" />
        <ellipse cx="24.8" cy="16" rx="6.1" ry="4.4" />
        <ellipse cx="9.8" cy="9.8" rx="4.3" ry="5.8" transform="rotate(-45 9.8 9.8)" />
        <ellipse cx="22.2" cy="22.2" rx="4.3" ry="5.8" transform="rotate(-45 22.2 22.2)" />
        <ellipse cx="22.2" cy="9.8" rx="4.3" ry="5.8" transform="rotate(45 22.2 9.8)" />
        <ellipse cx="9.8" cy="22.2" rx="4.3" ry="5.8" transform="rotate(45 9.8 22.2)" />
      </g>
      <circle cx="16" cy="16" r="4.2" fill="#FFF7EC" />
      <circle cx="16" cy="16" r="1.9" fill="currentColor" opacity=".7" />
    </svg>
  );
}
