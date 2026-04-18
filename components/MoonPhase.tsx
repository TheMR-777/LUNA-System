export function MoonPhase({ phase }: { phase: number }) {
  const getPath = () => {
    const rx = Math.abs(Math.cos(phase * 2 * Math.PI)) * 50;
    
    if (phase < 0.25) {
      // Waxing crescent
      return `M 50,0 A 50,50 0 0,1 50,100 A ${rx},50 0 0,0 50,0`;
    } else if (phase < 0.5) {
      // Waxing gibbous
      return `M 50,0 A 50,50 0 0,1 50,100 A ${rx},50 0 0,1 50,0`;
    } else if (phase < 0.75) {
      // Waning gibbous
      return `M 50,0 A 50,50 0 0,0 50,100 A ${rx},50 0 0,0 50,0`;
    } else {
      // Waning crescent
      return `M 50,0 A 50,50 0 0,0 50,100 A ${rx},50 0 0,1 50,0`;
    }
  };

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
      <circle cx="50" cy="50" r="50" fill="#111" />
      <path d={getPath()} fill="#fff" />
    </svg>
  );
}
