import logoUrl from '../assets/esen-logo.png';

export function LogoMark({ size = 36 }) {
  const dots = [];
  const rings = [
    { r: 15, n: 11, size: 2.6 },
    { r: 10.5, n: 8, size: 2.9 },
    { r: 6, n: 5, size: 3.2 },
    { r: 1.8, n: 1, size: 4 }
  ];
  rings.forEach(({ r, n, size }, ri) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ri * 0.35;
      dots.push(
        <circle
          key={`${ri}-${i}`}
          cx={16 + r * Math.cos(a)}
          cy={16 + r * Math.sin(a)}
          r={size / 2}
          fill="#0077C8"
          opacity={0.45 + 0.55 * (1 - r / 16)}
        />
      );
    }
  });
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="ESEN">
      {dots}
    </svg>
  );
}

export function LogoFull({ compact = false }) {
  return (
    <img
      src={logoUrl}
      alt="ESEN — École Supérieure de l'Économie Numérique"
      style={{ height: compact ? 34 : 56, width: 'auto', display: 'block' }}
    />
  );
}
