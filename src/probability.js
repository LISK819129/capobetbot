/**
 * Casino Probability Engine
 * 
 * MATHEMATICAL EXPLANATION:
 * 
 * Math.random() generates a number between 0 (inclusive) and 1 (exclusive)
 * 
 * For 49% player win probability:
 * - If random number < 0.49 → Player WINS (49% of the time)
 * - If random number >= 0.49 → Player LOSES (51% of the time)
 * 
 * House Edge Calculation:
 * - Player wins 49% of the time
 * - House wins 51% of the time
 * - House edge = 51% - 49% = 2% net advantage
 * 
 * Over 1000 games:
 * - Player wins ~490 games
 * - House wins ~510 games
 * - Net house profit: 20 games worth of bets
 * 
 * WHY THIS WORKS:
 * Math.random() is cryptographically unpredictable for each call,
 * but over large samples it distributes uniformly. This means
 * the house advantage is guaranteed mathematically over time.
 */

const PLAYER_WIN_PROBABILITY = 0.49; // 49%
const HOUSE_EDGE = 0.01; // 1%
// Loss probability = 1 - 0.49 = 0.51 (51%)

/**
 * Determines if the player wins based on house probability
 * @returns {boolean} true if player wins, false if player loses
 */
function playerWins() {
  const randomValue = Math.random();
  const result = randomValue < PLAYER_WIN_PROBABILITY;
  
  // Optional: Log for debugging (remove in production)
  console.log(`🎲 Random: ${randomValue.toFixed(4)} | Player ${result ? 'WINS' : 'LOSES'}`);
  
  return result;
}

/**
 * Get current probability settings
 * @returns {object} Probability configuration
 */
function getProbabilityInfo() {
  return {
    playerWinChance: `${(PLAYER_WIN_PROBABILITY * 100).toFixed(1)}%`,
    houseLossChance: `${(PLAYER_WIN_PROBABILITY * 100).toFixed(1)}%`,
    playerLoseChance: `${((1 - PLAYER_WIN_PROBABILITY) * 100).toFixed(1)}%`,
    houseEdge: `${(HOUSE_EDGE * 100).toFixed(1)}%`,
    explanation: 'Player wins 49% of the time. House wins 51% of the time.'
  };
}

module.exports = {
  playerWins,
  getProbabilityInfo,
  PLAYER_WIN_PROBABILITY
};