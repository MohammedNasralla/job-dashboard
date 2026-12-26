/** A plain dotted backdrop for the pages somebody sees before they are signed in. */
export function AuthBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-20"
      style={{
        backgroundImage: 'radial-gradient(white 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
      aria-hidden="true"
    />
  );
}
