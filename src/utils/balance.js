const { db } = require('../database/firebase');

const STARTING_BALANCE = 1000;
const USERS_COLLECTION = 'users';

/**
 * Get user balance from Firestore
 * Creates user with starting balance if doesn't exist
 */
async function getUserBalance(userId) {
  try {
    const userRef = db.collection(USERS_COLLECTION).doc(userId.toString());
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      // Create new user with starting balance
      await userRef.set({
        balance: STARTING_BALANCE,
        createdAt: new Date(),
        gamesPlayed: 0,
        totalWins: 0,
        totalLosses: 0
      });
      
      return STARTING_BALANCE;
    }
    
    return userDoc.data().balance;
  } catch (error) {
    console.error('Error getting balance:', error);
    throw error;
  }
}

/**
 * Update user balance
 * @param {string} userId - Telegram user ID
 * @param {number} amount - Amount to add (positive) or subtract (negative)
 * @param {boolean} won - Whether player won or lost
 */
async function updateBalance(userId, amount, won = false) {
  try {
    const userRef = db.collection(USERS_COLLECTION).doc(userId.toString());
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      throw new Error('User not found');
    }
    
    const currentData = userDoc.data();
    const newBalance = currentData.balance + amount;
    
    // Prevent negative balance
    if (newBalance < 0) {
      throw new Error('Insufficient balance');
    }
    
    // Update balance and stats
    await userRef.update({
      balance: newBalance,
      gamesPlayed: (currentData.gamesPlayed || 0) + 1,
      totalWins: won ? (currentData.totalWins || 0) + 1 : (currentData.totalWins || 0),
      totalLosses: !won ? (currentData.totalLosses || 0) + 1 : (currentData.totalLosses || 0),
      lastPlayed: new Date()
    });
    
    return newBalance;
  } catch (error) {
    console.error('Error updating balance:', error);
    throw error;
  }
}

/**
 * Check if user has sufficient balance
 */
async function hasSufficientBalance(userId, requiredAmount) {
  const balance = await getUserBalance(userId);
  return balance >= requiredAmount;
}

/**
 * Get user stats
 */
async function getUserStats(userId) {
  try {
    const userRef = db.collection(USERS_COLLECTION).doc(userId.toString());
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return null;
    }
    
    return userDoc.data();
  } catch (error) {
    console.error('Error getting stats:', error);
    throw error;
  }
}

module.exports = {
  getUserBalance,
  updateBalance,
  hasSufficientBalance,
  getUserStats,
  STARTING_BALANCE
};