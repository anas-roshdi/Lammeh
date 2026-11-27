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
let initPromise: Promise<SQLite.SQLiteDatabase | null> | null = null;

/**
 * Internal initialization logic. Copies the bundled asset database to the device's
 * local SQLite directory, replacing any outdated or corrupted version detected via
 * PRAGMA user_version. Also cleans up legacy lammeh_v*.db files.
 */
const runInit = async (): Promise<SQLite.SQLiteDatabase | null> => {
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

        // Helper: copy the bundled asset to dbPath (deletes existing files first)
        const copyAsset = async (): Promise<void> => {
            const asset = Asset.fromModule(require('../../assets/db/lammeh.db'));
            await asset.downloadAsync();

            // Delete target dbPath and companion journal/WAL files before copying
            const filesToDelete = [
                dbPath,
                `${dbPath}-wal`,
                `${dbPath}-shm`,
                `${dbPath}-journal`,
            ];
            await Promise.all(
                filesToDelete.map((file) =>
                    FileSystem.deleteAsync(file, { idempotent: true })
                )
            );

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
            // File exists — check PRAGMA user_version with corruption recovery
            let shouldReplace = false;
            let tempDb: SQLite.SQLiteDatabase | null = null;

            try {
                const nativeDirCheck = dbDir.replace('file://', '');
                tempDb = await SQLite.openDatabaseAsync(DB_NAME, {}, nativeDirCheck);
                const versionRow = await tempDb.getFirstAsync<{ user_version: number }>(
                    'PRAGMA user_version'
                );
                const installedVersion = versionRow?.user_version ?? 0;
                console.log(`[DB] Installed version: ${installedVersion}, required: ${DB_VERSION}`);

                if (installedVersion < DB_VERSION) {
                    shouldReplace = true;
                } else {
                    // Up-to-date version — run a quick sanity check on table row counts
                    try {
                        const catRow = await tempDb.getFirstAsync<{ c: number }>(
                            'SELECT COUNT(*) AS c FROM categories'
                        );
                        const wordRow = await tempDb.getFirstAsync<{ c: number }>(
                            'SELECT COUNT(*) AS c FROM words'
                        );
                        if (!catRow || catRow.c === 0 || !wordRow || wordRow.c === 0) {
                            console.warn('[DB] Sanity check failed: empty tables detected, treating as corrupted.');
                            shouldReplace = true;
                        } else {
                            // Sanity check passed — reuse the already-opened connection
                            cachedDbInstance = tempDb;
                            console.log('[DB] Database is current and healthy, reusing open connection.');
                            return cachedDbInstance;
                        }
                    } catch (sanityError) {
                        console.warn('[DB] Sanity check query failed, treating as corrupted:', sanityError);
                        shouldReplace = true;
                    }
                }
            } catch (inspectError) {
                // Database file is corrupted or failed to read version — treat as outdated
                console.warn('[DB] Failed to inspect database version, treating as corrupted/outdated:', inspectError);
                shouldReplace = true;
            } finally {
                if (shouldReplace && tempDb) {
                    try {
                        await tempDb.closeAsync();
                    } catch (closeError) {
                        console.warn('[DB] Error closing temporary database connection:', closeError);
                    }
                }
            }

            if (shouldReplace) {
                await copyAsset();
                console.log('[DB] Outdated or corrupted database replaced with new asset.');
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

/**
 * Initializes and returns the SQLite database instance.
 * Guarantees a single in-flight initialization promise to prevent concurrent runs.
 */
export const initDB = async (): Promise<SQLite.SQLiteDatabase | null> => {
    if (cachedDbInstance) {
        return cachedDbInstance;
    }

    if (!initPromise) {
        initPromise = runInit().then((db) => {
            if (!db) {
                // Reset promise on failure so retry is permitted
                initPromise = null;
            }
            return db;
        }).catch((err) => {
            initPromise = null;
            throw err;
        });
    }

    return initPromise;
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