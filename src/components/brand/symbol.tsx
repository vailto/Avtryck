/** Avtrycks symbol (platsmarkör med tre människor) som SVG-grupp, ritad i en ruta på 100 × 114. */
export function SymbolPaths({ color }: { color: string }) {
  return (
    <g fill={color}>
      <path
        fillRule="evenodd"
        d="M50 4C24.6 4 5 22.9 5 46.5C5 65.8 23.3 85.3 50 110C76.7 85.3 95 65.8 95 46.5C95 22.9 75.4 4 50 4ZM50 12C70.5 12 86.8 27.1 86.8 46.2C86.8 65 70.5 79.2 50 79.2C29.5 79.2 13.2 65 13.2 46.2C13.2 27.1 29.5 12 50 12Z"
      />
      <circle cx="50" cy="35" r="9.2" />
      <circle cx="29.5" cy="40.5" r="6.4" />
      <circle cx="70.5" cy="40.5" r="6.4" />
      <path d="M35.5 66.8V61C35.5 52.9 41.8 46.5 50 46.5C58.2 46.5 64.5 52.9 64.5 61V66.8C55.1 70.8 44.9 70.8 35.5 66.8ZM32.8 65.2C26.7 62.9 22.4 59.4 19.3 55.8C20.8 50.8 24.7 48.4 29.5 48.4C32.5 48.4 35.1 49.4 37 51.1C33.8 55.3 32.8 59.5 32.8 65.2ZM67.2 65.2C73.3 62.9 77.6 59.4 80.7 55.8C79.2 50.8 75.3 48.4 70.5 48.4C67.5 48.4 64.9 49.4 63 51.1C66.2 55.3 67.2 59.5 67.2 65.2Z" />
    </g>
  );
}

/** Symbolen som fristående ikon, t.ex. i nyckeltal och sidomenyer. */
export function BrandSymbol({ className, color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 100 114" className={className} aria-hidden>
      <SymbolPaths color={color} />
    </svg>
  );
}
