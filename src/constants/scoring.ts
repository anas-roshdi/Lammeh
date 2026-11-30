export const SCORING = {
  CORRECT_VOTE: 100,               // normal player: per imposter correctly picked
  IMPOSTER_FOUND_IMPOSTER: 50,     // imposter: per other imposter picked
  IMPOSTER_NO_VOTES: 100,          // imposter: received zero votes
  IMPOSTER_WORD_GUESS: 100,        // imposter: guessed the secret word
  INNOCENT_MOST_VOTED_PENALTY: 50, // innocent who is the single most-voted player (set 0 to disable)
} as const;

export const getMaxImposters = (playerCount: number): number => {
  return Math.max(1, Math.floor(playerCount / 2));
};

export const drawRandomImposters = (playerCount: number): number => {
  const max = getMaxImposters(playerCount);
  return Math.floor(Math.random() * max) + 1;
};

