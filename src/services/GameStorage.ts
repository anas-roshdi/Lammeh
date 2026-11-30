import AsyncStorage from '@react-native-async-storage/async-storage';

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

const SAVED_GAME_KEY = '@saved_game';
const SETUP_PREFS_KEY = '@setup_prefs';

export interface SavedGame {
    version: 1;
    players: string[];
    impostersCount: number;
    scores: Record<string, number>;
    roundsCompleted: number;
    savedAt: number;
}

export interface SetupPrefs {
    impostersCount: number;
    isRandom: boolean;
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

/**
 * Persists user setup preferences (impostersCount and random toggle) to AsyncStorage.
 */
export const saveSetupPrefs = async (prefs: SetupPrefs): Promise<void> => {
    try {
        await AsyncStorage.setItem(SETUP_PREFS_KEY, JSON.stringify(prefs));
    } catch (error) {
        console.error('[GameStorage] Failed to save setup preferences:', error);
    }
};

/**
 * Loads user setup preferences from AsyncStorage.
 * Validates that impostersCount is an integer >= 1 and isRandom is a boolean.
 * Returns null if data is missing or invalid, without clearing or modifying other keys.
 */
export const loadSetupPrefs = async (): Promise<SetupPrefs | null> => {
    try {
        const json = await AsyncStorage.getItem(SETUP_PREFS_KEY);
        if (!json) return null;

        const data = JSON.parse(json);

        const isValid = (
            data &&
            typeof data.impostersCount === 'number' &&
            Number.isInteger(data.impostersCount) &&
            data.impostersCount >= 1 &&
            typeof data.isRandom === 'boolean'
        );

        if (!isValid) {
            return null;
        }

        return {
            impostersCount: data.impostersCount,
            isRandom: data.isRandom,
        };
    } catch (error) {
        console.error('[GameStorage] Failed to load setup preferences:', error);
        return null;
    }
};

