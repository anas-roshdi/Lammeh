import * as FileSystem from 'expo-file-system/legacy';
import * as SQLite from 'expo-sqlite';
import { Asset } from 'expo-asset';

export interface Category {
    id: number;
    name: string;
    icon: string;
    is_premium: number;
}

export interface Word {
    id: number;
    category_id: number;
    word: string;
}

// Bump this constant whenever the bundled lammeh.db asset is updated.
// The value must match the PRAGMA user_version set inside the .db file.
const DB_VERSION = 14;
const DB_NAME = 'lammeh.db';

let cachedDbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Copies the bundled asset database to the device's local SQLite directory,
 * replacing any outdated version detected via PRAGMA user_version.
 * Also cleans up legacy lammeh_v*.db files left by older app versions.
 */
export const initDB = async (): Promise<SQLite.SQLiteDatabase | null> => {
    try {
        if (cachedDbInstance) {
            return cachedDbInstance;
        }

        const dbDir = `${FileSystem.documentDirectory}SQLite/`;
        const dbPath = `${dbDir}${DB_NAME}`;

        // Ensure the SQLite directory exists
        const dirInfo = await FileSystem.getInfoAsync(dbDir);
        if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(dbDir, { intermediates: true });
        }

        // Helper: copy the bundled asset to dbPath (overwrites if present)
        const copyAsset = async (): Promise<void> => {
            const asset = Asset.fromModule(require('../../assets/db/lammeh.db'));
            await asset.downloadAsync();
            await FileSystem.copyAsync({
                from: asset.localUri || asset.uri,
                to: dbPath,
            });
            console.log(`[DB] Asset copied to local storage (target version: ${DB_VERSION}).`);
        };

        const dbInfo = await FileSystem.getInfoAsync(dbPath);

        if (!dbInfo.exists) {
            // First install — copy fresh from assets
            await copyAsset();
        } else {
            // File exists — open temporarily to read PRAGMA user_version
            const nativeDirCheck = dbDir.replace('file://', '');
            const tempDb = await SQLite.openDatabaseAsync(DB_NAME, {}, nativeDirCheck);
            const versionRow = await tempDb.getFirstAsync<{ user_version: number }>(
                'PRAGMA user_version'
            );
            const installedVersion = versionRow?.user_version ?? 0;
            console.log(`[DB] Installed version: ${installedVersion}, required: ${DB_VERSION}`);

            if (installedVersion < DB_VERSION) {
                // Outdated — close the stale connection and replace the file
                await tempDb.closeAsync();
                await copyAsset();
                console.log('[DB] Outdated database replaced with new asset.');
            } else {
                // Up-to-date — reuse the already-opened connection
                cachedDbInstance = tempDb;
                console.log('[DB] Database is current, reusing open connection.');
                return cachedDbInstance;
            }
        }

        // Remove legacy lammeh_v*.db files left by previous app versions
        try {
            const dirContents = await FileSystem.readDirectoryAsync(dbDir);
            const legacyFiles = dirContents.filter(
                (name) => /^lammeh_v\d+\.db$/.test(name)
            );
            await Promise.all(
                legacyFiles.map((name) => {
                    console.log(`[DB] Deleting legacy file: ${name}`);
                    return FileSystem.deleteAsync(`${dbDir}${name}`, { idempotent: true });
                })
            );
        } catch (cleanupError) {
            // Non-fatal: missing legacy files are fine
            console.warn('[DB] Legacy file cleanup skipped:', cleanupError);
        }

        // Strip 'file://' prefix so Android native SQLite can resolve the directory
        const nativeDir = dbDir.replace('file://', '');

        // Open the final (freshly copied or verified) database
        cachedDbInstance = await SQLite.openDatabaseAsync(DB_NAME, {}, nativeDir);
        console.log('[DB] Database ready.');

        return cachedDbInstance;
    } catch (error) {
        console.error('[DB] --- DATABASE INIT ERROR ---', error);
        return null;
    }
};

export const getCategories = async (db: SQLite.SQLiteDatabase | null): Promise<Category[]> => {
    if (!db) return [];

    try {
        return await db.getAllAsync<Category>('SELECT * FROM categories');
    } catch (error) {
        console.error('Error fetching categories: ', error);
        return [];
    }
};

export const getRandomWord = async (db: SQLite.SQLiteDatabase | null, categoryId: number): Promise<string | null> => {
    if (!db) return null;

    try {
        const safeId = Number(categoryId);
        const result = await db.getFirstAsync<{ word: string }>(
            'SELECT word FROM words WHERE category_id = ? ORDER BY RANDOM() LIMIT 1',
            [safeId]
        );
        return result ? result.word : null;
    } catch (error) {
        console.error('Error fetching random word: ', error);
        return null;
    }
};