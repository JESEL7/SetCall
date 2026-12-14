export function ClapperboardIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z" />
      <path d="m6.2 5.3 3.1 3.9" />
      <path d="m12.4 3.4 3.1 4" />
      <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

export function GroupIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export function TheaterMasksIcon({ className = 'w-6 h-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Left comedy mask */}
      <path d="M2 5.5c0-.8.7-1.5 1.5-1.5h7c.8 0 1.5.7 1.5 1.5v4.8c0 3.2-2.2 5.7-5 5.7S2 13.5 2 10.3V5.5Z" />
      <path d="M5 8.5h.01" />
      <path d="M9 8.5h.01" />
      <path d="M5.2 11.5c.9 1 2.7 1 3.6 0" />
      {/* Right tragedy mask */}
      <path d="M12 8.5h8.5c.8 0 1.5.7 1.5 1.5v4.8c0 3.2-2.2 5.7-5 5.7-2.2 0-4-1.5-4.7-3.6" />
      <path d="M15 12.5h.01" />
      <path d="M19 12.5h.01" />
      <path d="M15.2 16.5c.9-1 2.7-1 3.6 0" />
    </svg>
  );
}
