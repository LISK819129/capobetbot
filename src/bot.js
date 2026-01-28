require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { getUserBalance, updateBalance, hasSufficientBalance, getUserStats } = require('./utils/balance');
const { playCoinFlip } = require('./games/coinflip');
const { playRPS, CHOICES } = require('./games/rps');
const { playBlackjack } = require('./games/blackjack');

const token = process.env.TELEGRAM_BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

const BET_AMOUNT = 10;

console.log('🤖 Casino Bot is running...');

// /start command
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const username = msg.from.first_name || 'Player';
  
  // Initialize user balance
  const balance = await getUserBalance(userId);
  
  const welcomeMessage = `
🎰 *Welcome to Casino Bot, ${username}!*

This is a FREE-PLAY casino bot. No real money involved.

*Your Balance:* 💰 ${balance} coins

*Available Games:*
🪙 /coinflip - Flip a coin (${BET_AMOUNT} coins)
✊ /rps - Rock Paper Scissors (${BET_AMOUNT} coins)
🃏 /blackjack - Blackjack (${BET_AMOUNT} coins)

*Other Commands:*
💰 /balance - Check your balance
❓ /help - Show help

Good luck! 🍀
  `;
  
  bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
});

// /balance command
bot.onText(/\/balance/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  try {
    const balance = await getUserBalance(userId);
    const stats = await getUserStats(userId);
    
    const balanceMessage = `
💰 *Your Balance*

*Current Balance:* ${balance} coins

*Statistics:*
🎮 Games Played: ${stats.gamesPlayed || 0}
✅ Wins: ${stats.totalWins || 0}
❌ Losses: ${stats.totalLosses || 0}
📊 Win Rate: ${stats.gamesPlayed > 0 ? ((stats.totalWins / stats.gamesPlayed) * 100).toFixed(1) : 0}%
    `;
    
    bot.sendMessage(chatId, balanceMessage, { parse_mode: 'Markdown' });
  } catch (error) {
    bot.sendMessage(chatId, '❌ Error fetching balance. Please try again.');
  }
});

// /coinflip command
bot.onText(/\/coinflip/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  try {
    // Check balance
    if (!(await hasSufficientBalance(userId, BET_AMOUNT))) {
      bot.sendMessage(chatId, `❌ Insufficient balance! You need ${BET_AMOUNT} coins to play.\n\n💡 Restart with /start`);
      return;
    }
    
    // Play game
    const result = await playCoinFlip(bot, chatId, userId);
    
    // Update balance
    const amount = result.won ? BET_AMOUNT : -BET_AMOUNT;
    const newBalance = await updateBalance(userId, amount, result.won);
    
    // Show new balance
    setTimeout(() => {
      bot.sendMessage(chatId, `💰 New balance: ${newBalance} coins`);
    }, 500);
    
  } catch (error) {
    console.error('Coinflip error:', error);
    bot.sendMessage(chatId, '❌ Error playing game. Please try again.');
  }
});

// /rps command
bot.onText(/\/rps (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const playerChoice = match[1];
  
  try {
    // Check balance
    if (!(await hasSufficientBalance(userId, BET_AMOUNT))) {
      bot.sendMessage(chatId, `❌ Insufficient balance! You need ${BET_AMOUNT} coins to play.\n\n💡 Restart with /start`);
      return;
    }
    
    // Play game
    const result = await playRPS(bot, chatId, userId, playerChoice);
    
    if (!result) return; // Invalid choice
    
    // Update balance
    const amount = result.won ? BET_AMOUNT : -BET_AMOUNT;
    const newBalance = await updateBalance(userId, amount, result.won);
    
    // Show new balance
    setTimeout(() => {
      bot.sendMessage(chatId, `💰 New balance: ${newBalance} coins`);
    }, 500);
    
  } catch (error) {
    console.error('RPS error:', error);
    bot.sendMessage(chatId, '❌ Error playing game. Please try again.');
  }
});

// /rps without choice - show help
bot.onText(/\/rps$/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, `
✊✋✌️ *Rock Paper Scissors*

*Usage:* \`/rps <choice>\`

*Choices:*
- rock
- paper
- scissors

*Example:*
\`/rps rock\`
  `, { parse_mode: 'Markdown' });
});

// /blackjack command
bot.onText(/\/blackjack/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  try {
    // Check balance
    if (!(await hasSufficientBalance(userId, BET_AMOUNT))) {
      bot.sendMessage(chatId, `❌ Insufficient balance! You need ${BET_AMOUNT} coins to play.\n\n💡 Restart with /start`);
      return;
    }
    
    // Play game
    const result = await playBlackjack(bot, chatId, userId);
    
    // Update balance
    const amount = result.won ? BET_AMOUNT : -BET_AMOUNT;
    const newBalance = await updateBalance(userId, amount, result.won);
    
    // Show new balance
    setTimeout(() => {
      bot.sendMessage(chatId, `💰 New balance: ${newBalance} coins`);
    }, 500);
    
  } catch (error) {
    console.error('Blackjack error:', error);
    bot.sendMessage(chatId, '❌ Error playing game. Please try again.');
  }
});

// /help command
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  
  const helpMessage = `
❓ *Help - How to Play*

*Commands:*
/start - Start the bot
/balance - Check your balance
/coinflip - Bet on coin flip
/rps <choice> - Play RPS
/blackjack - Play Blackjack

*Game Rules:*
- Each game costs ${BET_AMOUNT} coins
- Win to earn ${BET_AMOUNT} coins
- Lose and you lose ${BET_AMOUNT} coins
- Starting balance: 1000 coins

*Examples:*
\`/coinflip\`
\`/rps rock\`
\`/blackjack\`

*Note:* This is a FREE-PLAY bot.
No real money is involved.
  `;
  
  bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
});

// Error handling
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

console.log('✅ All commands registered');