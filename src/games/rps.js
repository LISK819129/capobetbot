const { playerWins } = require('../probability');

const CHOICES = ['rock', 'paper', 'scissors'];
const EMOJIS = {
  rock: '✊',
  paper: '✋',
  scissors: '✌️'
};

/**
 * Rock Paper Scissors Game
 * Bot's choice is cosmetic - outcome is probability-based
 */
async function playRPS(bot, chatId, userId, playerChoice) {
  const BET_AMOUNT = 10;
  
  // Validate input
  const choice = playerChoice.toLowerCase().trim();
  if (!CHOICES.includes(choice)) {
    bot.sendMessage(chatId, '❌ Invalid choice! Use: /rps rock, /rps paper, or /rps scissors');
    return null;
  }
  
  // Show game starting
  const gameMsg = await bot.sendMessage(chatId, '✊✋✌️ Rock... Paper... Scissors...');
  
  await delay(1200);
  
  // Determine outcome using probability engine
  const playerWon = playerWins();
  
  // Bot makes a "choice" for visual effect
  // This choice is selected to match the outcome
  let botChoice;
  
  if (playerWon) {
    // Bot picks what player beats
    botChoice = getLosingChoice(choice);
  } else {
    // Bot picks what beats player
    botChoice = getWinningChoice(choice);
  }
  
  // Format result message
  let resultMessage = `
${EMOJIS[choice]} You chose: *${choice}*
${EMOJIS[botChoice]} Bot chose: *${botChoice}*

`;
  
  if (playerWon) {
    resultMessage += `✅ *YOU WIN!*\n💰 +${BET_AMOUNT} coins`;
  } else {
    resultMessage += `❌ *YOU LOSE!*\n💸 -${BET_AMOUNT} coins`;
  }
  
  await bot.editMessageText(resultMessage, {
    chat_id: chatId,
    message_id: gameMsg.message_id,
    parse_mode: 'Markdown'
  });
  
  return {
    won: playerWon,
    amount: BET_AMOUNT,
    playerChoice: choice,
    botChoice: botChoice
  };
}

// Helper: What beats the choice
function getWinningChoice(choice) {
  const wins = {
    rock: 'paper',
    paper: 'scissors',
    scissors: 'rock'
  };
  return wins[choice];
}

// Helper: What loses to the choice
function getLosingChoice(choice) {
  const loses = {
    rock: 'scissors',
    paper: 'rock',
    scissors: 'paper'
  };
  return loses[choice];
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { playRPS, CHOICES };