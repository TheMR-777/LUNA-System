export const EARTH_RADIUS = 2;
export const MOON_RADIUS = 0.54;
export const ORBIT_RADIUS = 15;
export const SUN_DISTANCE = 100;

export function getPositions(date: Date) {
  const baseDate = new Date('2000-01-06T18:14:00Z'); // New moon reference
  const daysSinceBase = (date.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24);
  
  // Earth rotation (radians) - 1 full rotation per day
  const earthRotation = (daysSinceBase % 1) * 2 * Math.PI;
  
  // Earth orbit around Sun
  const earthOrbitAngle = (daysSinceBase / 365.25) * 2 * Math.PI;
  
  // Moon orbit around Earth (synodic month is 29.53 days, which is relative to the sun)
  // Sidereal month is 27.32 days (relative to stars)
  // For phases, we care about the angle between Sun and Moon.
  // Let's position the Sun based on earthOrbitAngle.
  const sunX = Math.cos(earthOrbitAngle) * SUN_DISTANCE;
  const sunZ = Math.sin(earthOrbitAngle) * SUN_DISTANCE;
  
  // Moon position relative to Earth. 
  // Angle relative to Sun = (days / 29.53) * 2PI
  const moonPhaseAngle = (daysSinceBase / 29.53) * 2 * Math.PI;
  const absoluteMoonAngle = earthOrbitAngle + moonPhaseAngle;
  
  const moonX = Math.cos(absoluteMoonAngle) * ORBIT_RADIUS;
  const moonZ = Math.sin(absoluteMoonAngle) * ORBIT_RADIUS;
  
  // Moon is tidally locked, so its rotation matches its absolute angle
  const moonRotation = absoluteMoonAngle;

  // Calculate phase (0 = New Moon, 0.5 = Full Moon, 1 = New Moon)
  const phase = (daysSinceBase / 29.53) % 1;
  const normalizedPhase = phase < 0 ? phase + 1 : phase;

  return {
    earthRotation,
    sunPosition: [sunX, 0, sunZ] as [number, number, number],
    moonPosition: [moonX, 0, moonZ] as [number, number, number],
    moonRotation,
    phase: normalizedPhase
  };
}

export function getPhaseName(phase: number): string {
  if (phase < 0.03 || phase > 0.97) return "New Moon";
  if (phase < 0.22) return "Waxing Crescent";
  if (phase < 0.28) return "First Quarter";
  if (phase < 0.47) return "Waxing Gibbous";
  if (phase < 0.53) return "Full Moon";
  if (phase < 0.72) return "Waning Gibbous";
  if (phase < 0.78) return "Third Quarter";
  return "Waning Crescent";
}
