export const restingEnergy = 0.75;

export function useEnergy() {
  return useState("smoke-energy", () => restingEnergy);
}
