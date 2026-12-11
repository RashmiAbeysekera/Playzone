import { getStorageItem, setStorageItem } from '../../services/storage';
import type { Team } from '../sports/sportsTypes';

const FAVOURITES_STORAGE_KEY = 'playzone_favourites_v1';

export interface PersistedFavourites {
  ids: string[];
  entities: Record<string, Team>;
}

export async function loadPersistedFavourites(): Promise<PersistedFavourites> {
  const saved = await getStorageItem<PersistedFavourites>(FAVOURITES_STORAGE_KEY);
  if (!saved || !Array.isArray(saved.ids) || typeof saved.entities !== 'object' || !saved.entities) {
    return { ids: [], entities: {} };
  }

  const validIds = saved.ids.filter((id) => typeof id === 'string' && Boolean(saved.entities[id]?.id));
  const validEntities: Record<string, Team> = {};
  for (const id of validIds) {
    const team = saved.entities[id];
    if (team) {
      validEntities[id] = team;
    }
  }

  return { ids: validIds, entities: validEntities };
}

export async function savePersistedFavourites(payload: PersistedFavourites): Promise<void> {
  await setStorageItem<PersistedFavourites>(FAVOURITES_STORAGE_KEY, payload);
}
