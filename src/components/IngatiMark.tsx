import { useId } from 'react';

interface IngatiMarkProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Símbolo da identidade Groupe Ingati: círculo sólido com um recorte
 * triangular (negative space) tocando a base — reproduzido em SVG a partir
 * da logo institucional (ver referência em DESIGN.md). O triângulo é um
 * recorte real (mask), então funciona sobre qualquer fundo, não só
 * `--surface`.
 */
export function IngatiMark({ size = 26, color = 'var(--accent)', className }: IngatiMarkProps) {
  const maskId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <mask id={maskId}>
        <rect width="100" height="100" fill="#fff" />
        <polygon points="47,28 78,88 16,88" fill="#000" />
      </mask>
      <circle cx="50" cy="50" r="48" fill={color} mask={`url(#${maskId})`} />
    </svg>
  );
}
