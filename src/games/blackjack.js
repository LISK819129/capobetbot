const { playerWins } = require('../probability');

/**
 * Simplified Blackjack
 * Cards are dealt randomly, but final outcome uses probability engine
 */
async function playBlackjack(bot, chatId, userId) {
  const BET_AMOUNT = 10;
  
  const gameMsg = await bot.sendMessage(chatId, '🃏 Dealing cards...');
  
  await delay(1000);
  
  // Deal random cards
  const playerCards = [drawCard(), drawCard()];
  const dealerCards = [drawCard(), drawCard()];
  
  const playerTotal = calculateTotal(playerCards);
  const dealerTotal = calculateTotal(dealerCards);
  
  await delay(800);
  
  // Show cards
  let cardMessage = `
🃏 *Blackjack*

*Your Cards:* ${playerCards.join(', ')}
*Your Total:* ${playerTotal}

*Dealer Cards:* ${dealerCards[0]}, ❓
*Dealer Showing:* ${calculateTotal([dealerCards[0]])}
  `;
  
  await bot.editMessageText(cardMessage, {
    chat_id: chatId,
    message_id: gameMsg.message_id,
    parse_mode: 'Markdown'
  });
  
  await delay(1500);
  
  // Determine outcome using probability engine
  const playerWon = playerWins();
  
  // Final result
  let resultMessage = `
🃏 *Blackjack Result*

*Your Cards:* ${playerCards.join(', ')} = ${playerTotal}
*Dealer Cards:* ${dealerCards.join(', ')} = ${dealerTotal}

`;
  
  if (playerTotal > 21) {
    resultMessage += `💥 *BUST! YOU LOSE!*\n💸 -${BET_AMOUNT} coins`;
  } else if (dealerTotal > 21) {
    resultMessage += `💥 *DEALER BUST! YOU WIN!*\n💰 +${BET_AMOUNT} coins`;
  } else if (playerWon) {
    resultMessage += `✅ *YOU WIN!*\n💰 +${BET_AMOUNT} coins`;
  } else {
    resultMessage += `❌ *DEALER WINS!*\n💸 -${BET_AMOUNT} coins`;
  }
  
  await bot.editMessageText(resultMessage, {
    chat_id: chatId,
    message_id: gameMsg.message_id,
    parse_mode: 'Markdown'
  });
  
  return {
    won: playerWon && playerTotal <= 21,
    amount: BET_AMOUNT,
    playerTotal,
    dealerTotal
  };
}

// Draw random card (A, 2-10, J, Q, K)
function drawCard() {
  const cards = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  return cards[Math.floor(Math.random() * cards.length)];
}

// Calculate card total (simplified)
function calculateTotal(cards) {
  let total = 0;
  let aces = 0;
  
  cards.forEach(card => {
    if (card === 'A') {
      aces++;
      total += 11;
    } else if (['J', 'Q', 'K'].includes(card)) {
      total += 10;
    } else {
      total += parseInt(card);
    }
  });
  
  // Adjust for aces
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  
  return total;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { playBlackjack };