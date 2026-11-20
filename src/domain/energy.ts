export function clampEnergyPosition(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(2, value)) : 0;
}
export function energyPositionAt(location: number, width: number): number {
  return width > 48
    ? clampEnergyPosition(((location - 24) / (width - 48)) * 2)
    : 0;
}
export function snapEnergy(value: number): number {
  return Math.round(clampEnergyPosition(value));
}
