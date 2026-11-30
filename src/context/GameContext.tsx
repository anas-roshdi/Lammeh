import React, { createContext, useState, useContext, ReactNode } from 'react';
import { SavedGame, clearGame } from '../services/GameStorage';
import { getMaxImposters } from '../constants/scoring';

interface GameContextType {
    players: string[];
    impostersCount: number;
    isRandomImposters: boolean;
    selectedCategoryId: number | null;
    secretWord: string | null;
    imposters: string[];
    currentRound: number;
    scores: Record<string, number>;
    categoryPool: number[]; // <--- سلة الفئات المتاحة

    setPlayers: (players: string[]) => void;
    setImpostersCount: (count: number) => void;
    setIsRandomImposters: (val: boolean) => void;
    setSelectedCategoryId: (id: number | null) => void;
    setSecretWord: (word: string | null) => void;
    setImposters: (imposters: string[]) => void;
    updateScore: (playerName: string, points: number) => void;
    setCategoryPool: (ids: number[]) => void; // <--- دالة تحديث السلة

    resetGame: () => void;
    nextRoundContext: () => void;
    // Clears all round-specific state (word, imposters, category) while keeping
    // players, impostersCount, scores, and categoryPool intact.
    startNewRound: () => void;
    // Restores a persisted game snapshot and prepares the next round.
    restoreGame: (snapshot: SavedGame) => void;
    // Returns a snapshot of the current game state.
    getSnapshot: () => SavedGame;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
    const [players, setPlayers] = useState<string[]>([]);
    const [impostersCount, setImpostersCount] = useState<number>(1);
    const [isRandomImposters, setIsRandomImposters] = useState<boolean>(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
    const [secretWord, setSecretWord] = useState<string | null>(null);
    const [imposters, setImposters] = useState<string[]>([]);
    const [currentRound, setCurrentRound] = useState<number>(1);
    const [scores, setScores] = useState<Record<string, number>>({});
    const [categoryPool, setCategoryPool] = useState<number[]>([]);

    const updateScore = (playerName: string, points: number) => {
        setScores((prev) => ({
            ...prev,
            [playerName]: (prev[playerName] || 0) + points,
        }));
    };

    const resetGame = () => {
        setPlayers([]);
        setImpostersCount(1);
        setIsRandomImposters(false);
        setSelectedCategoryId(null);
        setSecretWord(null);
        setImposters([]);
        setCurrentRound(1);
        setScores({});
        setCategoryPool([]);
        // Clear persisted snapshot so old sessions do not linger
        clearGame().catch((err) => {
            console.error('[GameContext] Failed to clear game storage on reset:', err);
        });
    };

    const nextRoundContext = () => {
        setSecretWord(null);
        setImposters([]);
        // مسح فئة الجولة السابقة لكي تختار شاشة التوزيع فئة جديدة من السلة
        setSelectedCategoryId(null);
        setCurrentRound((prev) => prev + 1);
    };

    // Clears round-specific state so RoleRevealScreen always picks fresh roles/word.
    // Preserves players, impostersCount, scores, and categoryPool across rounds.
    const startNewRound = () => {
        setSecretWord(null);
        setImposters([]);
        setSelectedCategoryId(null);
    };

    // Restores players, impostersCount, and scores from a saved snapshot,
    // sets the next round to roundsCompleted + 1, and clears round state.
    const restoreGame = (snapshot: SavedGame) => {
        setPlayers(snapshot.players);
        const maxAllowed = getMaxImposters(snapshot.players.length);
        setImpostersCount(Math.min(snapshot.impostersCount, maxAllowed));
        setIsRandomImposters(false);
        setScores(snapshot.scores);
        setCurrentRound(snapshot.roundsCompleted + 1);
        setSecretWord(null);
        setImposters([]);
        setSelectedCategoryId(null);
    };

    // Returns a snapshot representing the current completed game state.
    const getSnapshot = (): SavedGame => {
        return {
            version: 1,
            players: [...players],
            impostersCount,
            scores: { ...scores },
            roundsCompleted: currentRound,
            savedAt: Date.now(),
        };
    };

    return (
        <GameContext.Provider
            value={{
                players, impostersCount, isRandomImposters, selectedCategoryId, secretWord, imposters, currentRound, scores, categoryPool,
                setPlayers, setImpostersCount, setIsRandomImposters, setSelectedCategoryId, setSecretWord, setImposters, updateScore, setCategoryPool,
                resetGame, nextRoundContext, startNewRound, restoreGame, getSnapshot,
            }}
        >
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) throw new Error('useGame must be used within a GameProvider');
    return context;
};