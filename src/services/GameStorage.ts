import AsyncStorage from '@react-native-async-storage/async-storage';

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

const SAVED_GAME_KEY = '@saved_game';

export interface SavedGame {
    version: 1;
    players: string[];
    impostersCount: number;
    scores: Record<string, number>;
    roundsCompleted: number;
    savedAt: number;
}

// ---------------------------------------------------------------------------
// Storage Functions
// ---------------------------------------------------------------------------

/**
 * Persists the given game snapshot to AsyncStorage.
 */
export const saveGame = async (snapshot: SavedGame): Promise<void> => {
    try {
        await AsyncStorage.setItem(SAVED_GAME_KEY, JSON.stringify(snapshot));
    } catch (error) {
        console.error('[GameStorage] Failed to save game snapshot:', error);
    }
};

/**
 * Loads the saved game snapshot from AsyncStorage.
 * Validates version and schema integrity. If data is corrupt or invalid,
 * it clears the storage key and returns null.
 */
export const loadGame = async (): Promise<SavedGame | null> => {
    try {
        const json = await AsyncStorage.getItem(SAVED_GAME_KEY);
        if (!json) return null;

        const data = JSON.parse(json);

        // Schema validation
        const isValid = (
            data &&
            data.version === 1 &&
            Array.isArray(data.players) &&
            data.players.length > 0 &&
            typeof data.impostersCount === 'number' &&
            data.impostersCount >= 1 &&
            data.scores &&
            typeof data.scores === 'object' &&
            !Array.isArray(data.scores) &&
            typeof data.roundsCompleted === 'number' &&
            data.roundsCompleted >= 1 &&
            typeof data.savedAt === 'number'
        );

        if (!isValid) {
            console.warn('[GameStorage] Corrupted or incompatible game data found. Clearing key.');
            await clearGame();
            return null;
        }

        return data as SavedGame;
    } catch (error) {
        console.error('[GameStorage] Failed to load saved game:', error);
        await clearGame();
        return null;
    }
};

/**
 * Clears the persisted game snapshot from AsyncStorage.
 */
export const clearGame = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(SAVED_GAME_KEY);
    } catch (error) {
        console.error('[GameStorage] Failed to clear saved game:', error);
    }
};
