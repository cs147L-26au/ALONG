export type Energy = "low" | "medium" | "high";

export type Suggestions = {
  current: Record<Energy, string[]>;
  previous: Partial<Record<Energy, string[]>>;
};

type CatalogEntry = { id: string; energy: Energy };

function drawThree(
  catalog: readonly CatalogEntry[],
  random: () => number,
): string[] {
  const available = [...new Set(catalog.map(({ id }) => id))];
  const selected: string[] = [];
  while (selected.length < 3 && available.length > 0) {
    const index = Math.floor(random() * available.length);
    const [id] = available.splice(index, 1);
    selected.push(id);
  }
  return selected;
}

export function createSuggestions(
  catalog: readonly CatalogEntry[],
  random: () => number = Math.random,
): Suggestions {
  return {
    current: {
      low: drawThree(filterActivities(catalog, "low"), random),
      medium: drawThree(filterActivities(catalog, "medium"), random),
      high: drawThree(filterActivities(catalog, "high"), random),
    },
    previous: {},
  };
}

export function createDiscovery(
  catalog: readonly CatalogEntry[],
  random: () => number = Math.random,
): { energy: Energy; suggestions: Suggestions } {
  return { energy: "low", suggestions: createSuggestions(catalog, random) };
}

export function refreshSuggestions(
  state: Suggestions,
  energy: Energy,
  catalog: readonly CatalogEntry[],
  random: () => number = Math.random,
): Suggestions {
  const visible = state.current[energy];
  const candidates = filterActivities(catalog, energy).filter(
    ({ id }) => !visible.includes(id),
  );
  const next = drawThree(candidates, random);
  if (next.length === 0) return state;

  return {
    current: { ...state.current, [energy]: next },
    previous: { ...state.previous, [energy]: visible },
  };
}

export function undoSuggestions(
  state: Suggestions,
  energy: Energy,
): Suggestions {
  const previousSet = state.previous[energy];
  if (!previousSet) return state;

  const previous = { ...state.previous };
  delete previous[energy];
  return { current: { ...state.current, [energy]: previousSet }, previous };
}

export function filterActivities<T extends { energy: Energy }>(
  catalog: readonly T[],
  filter: Energy | "all",
): T[] {
  return filter === "all"
    ? [...catalog]
    : catalog.filter(({ energy }) => energy === filter);
}
