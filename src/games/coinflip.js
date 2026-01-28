const { playerWins } = require('../probability');

/**
 * Coin Flip Game
 * Player always sees a "coin flip" animation
 * But the outcome is determined by probability engine
 */
async function playCoinFlip(bot, chatId, userId) {
  const BET_AMOUNT = 10;
  
  // Show coin flipping animation
  const flipMsg = await bot.sendMessage(chatId, '🪙 Flipping coin...');
  
  // Simulate delay for realism
  await delay(1500);
  
  // Determine outcome using probability engine
  const playerWon = playerWins();
  
  // Random coin side for visual effect (doesn't affect outcome)
  const coinResult = Math.random() < 0.5 ? 'Heads' : 'Tails';
  
  let resultMessage;
  
  if (playerWon) {
    resultMessage = `
🪙 *${coinResult}!*

✅ *YOU WIN!*
💰 +${BET_AMOUNT} coins
    `;
  } else {
    resultMessage = `
🪙 *${coinResult}!*

❌ *YOU LOSE!*
💸 -${BET_AMOUNT} coins
    `;
  }
  
  // Edit message with result
  await bot.editMessageText(resultMessage, {
    chat_id: chatId,
    message_id: flipMsg.message_id,
    parse_mode: 'Markdown'
  });
  
  return {
    won: playerWon,
    amount: BET_AMOUNT,
    coinSide: coinResult
  };
}

// Utility delay function
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { playCoinFlip };