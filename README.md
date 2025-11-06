# Shitcoins.club USDT-PLN Price Alert Bot

This is a Telegram bot that monitors the USDT-PLN price on shitcoins.club and sends you an alert when the price reaches a level you've set.

## Features

- Scrapes the USDT-PLN price from shitcoins.club every 5 minutes.
- Allows users to set a price alert.
- Sends a Telegram notification when the price crosses the user's target.
- Easy to deploy to Heroku.

## Commands

- `/start`: Starts the bot and displays a welcome message.
- `/set_price <price>`: Sets a price alert. The bot will notify you when the price is no longer equal to the price you've set.
- `/status`: Shows the current USDT-PLN price and your active alert.
- `/stop`: Removes your active alert.

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/eugeniuszG/shitcoinsalert.git
   cd shitcoinsalert
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create a `.env` file:**
   Create a file named `.env` in the root of the project and add your Telegram bot token to it:
   ```
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token
   ```

4. **Run the bot:**
   ```bash
   npm start
   ```

## Heroku Deployment

1. **Create a new Heroku app:**
   ```bash
   heroku create your-app-name
   ```

2. **Set the `TELEGRAM_BOT_TOKEN` config var:**
   ```bash
   heroku config:set TELEGRAM_BOT_TOKEN=your_telegram_bot_token
   ```

3. **Push the code to Heroku:**
   ```bash
   git push heroku main
   ```

4. **Scale the worker:**
   The bot runs as a worker process, so you need to scale it up:
   ```bash
   heroku ps:scale worker=1
   ```
