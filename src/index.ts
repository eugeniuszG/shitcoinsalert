const TelegramBot = require('node-telegram-bot-api');
const { getUsdtPlnPrice } = require('./scraper');
import type { Message } from 'node-telegram-bot-api';

// Replace with your Telegram bot token
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error('TELEGRAM_BOT_TOKEN is not set in the environment variables.');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

// A map to store user alerts
// The key is the chat ID, and the value is an object with the target price and the last checked price
const userAlerts = new Map<number, { targetPrice: number, lastPrice: number | null }>();
let previousPrice: number | null = null;

bot.onText(/\/start/, (msg: Message) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, 'Welcome to the Shitcoins.club USDT-PLN price alert bot! Use /set_price <price> to set an alert.');
});

bot.onText(/\/set_price (.+)/, async (msg: Message, match: RegExpExecArray | null) => {
  const chatId = msg.chat.id;
  if (!match || !match[1]) {
    bot.sendMessage(chatId, 'Invalid command. Please use the format /set_price <price>.');
    return;
  }
  const price = parseFloat(match[1]);

  if (isNaN(price)) {
    bot.sendMessage(chatId, 'Invalid price. Please use a number.');
    return;
  }

  const currentPrice = await getUsdtPlnPrice();
  userAlerts.set(chatId, { targetPrice: price, lastPrice: currentPrice });
  bot.sendMessage(chatId, `Alert set for when the price crosses ${price} PLN.`);
});

bot.onText(/\/status/, async (msg: Message) => {
  const chatId = msg.chat.id;
  const currentPrice = await getUsdtPlnPrice();
  const alert = userAlerts.get(chatId);

  let message = `Current USDT-PLN price: ${currentPrice ? currentPrice + ' PLN' : 'N/A'}\n`;
  if (alert) {
    message += `Your alert is set for when the price crosses ${alert.targetPrice} PLN.`;
  } else {
    message += 'You have no active alerts.';
  }

  bot.sendMessage(chatId, message);
});

bot.onText(/\/stop/, (msg: Message) => {
  const chatId = msg.chat.id;
  userAlerts.delete(chatId);
  bot.sendMessage(chatId, 'Your alert has been removed.');
});

// Price checking logic
setInterval(async () => {
  const currentPrice = await getUsdtPlnPrice();
  if (currentPrice === null) {
    return;
  }

  for (const [chatId, alert] of userAlerts.entries()) {
    if (alert.lastPrice === null) {
      // This is the first check after the alert was set, so we just update the last price
      userAlerts.set(chatId, { ...alert, lastPrice: currentPrice });
      continue;
    }

    const hasCrossed = (alert.lastPrice < alert.targetPrice && currentPrice >= alert.targetPrice) ||
                     (alert.lastPrice > alert.targetPrice && currentPrice <= alert.targetPrice);

    if (hasCrossed) {
      bot.sendMessage(chatId, `🚨 Price alert! The current price is ${currentPrice} PLN, which has crossed your target of ${alert.targetPrice} PLN.`);
      userAlerts.delete(chatId); // Remove the alert after it has been triggered
    } else {
      // Update the last price for the next check
      userAlerts.set(chatId, { ...alert, lastPrice: currentPrice });
    }
  }
}, 5 * 60 * 1000); // 5 minutes

console.log('Bot is running...');
