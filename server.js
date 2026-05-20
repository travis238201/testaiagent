const express = require('express');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Ensure messages.json exists
if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2), 'utf8');
}

// GET /api/messages - Retrieve past messages
app.get('/api/messages', (req, res) => {
    try {
        const fileData = fs.readFileSync(MESSAGES_FILE, 'utf8');
        const messages = JSON.parse(fileData);
        res.json({ success: true, data: messages });
    } catch (error) {
        console.error('Error reading messages file:', error);
        res.status(500).json({ success: false, error: 'Failed to read messages.' });
    }
});

// POST /api/messages - Submit a message and forward to Telegram
app.post('/api/messages', async (req, res) => {
    const { name, message } = req.body;

    // Validation
    if (!name || !name.trim() || !message || !message.trim()) {
        return res.status(400).json({ success: false, error: 'Name and message are required.' });
    }

    const newMessage = {
        id: Date.now().toString(),
        name: name.trim(),
        message: message.trim(),
        timestamp: new Date().toISOString()
    };

    try {
        // 1. Save to local messages.json
        const fileData = fs.readFileSync(MESSAGES_FILE, 'utf8');
        const messages = JSON.parse(fileData);
        messages.push(newMessage);
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');

        // 2. Forward to Telegram if configured
        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        const chatId = process.env.TELEGRAM_CHAT_ID;

        let telegramSent = false;
        let telegramError = null;

        if (botToken && chatId) {
            try {
                const telegramText = `📬 *New Message from Digital Profile*\n\n👤 *Name:* ${newMessage.name}\n💬 *Message:* ${newMessage.message}\n\n🕒 *Time:* ${new Date().toLocaleString()}`;
                
                const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
                const response = await fetch(telegramUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text: telegramText,
                        parse_mode: 'Markdown'
                    })
                });

                const result = await response.json();
                if (result.ok) {
                    telegramSent = true;
                    console.log('Successfully forwarded message to Telegram.');
                } else {
                    telegramError = result.description;
                    console.warn('Telegram API response error:', result.description);
                }
            } catch (err) {
                telegramError = err.message;
                console.error('Failed to contact Telegram API:', err);
            }
        } else {
            console.log('Telegram bot not configured. Message stored locally only.');
        }

        res.json({
            success: true,
            message: 'Message sent successfully!',
            data: newMessage,
            telegram: {
                sent: telegramSent,
                error: telegramError,
                configured: !!(botToken && chatId)
            }
        });

    } catch (error) {
        console.error('Error saving message:', error);
        res.status(500).json({ success: false, error: 'Failed to process message.' });
    }
});

// Telegram Long Polling to receive replies from Telegram users
let lastUpdateId = 0;

async function checkTelegramUpdates() {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) return;

    try {
        const url = `https://api.telegram.org/bot${botToken}/getUpdates?offset=${lastUpdateId + 1}&timeout=0`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.ok && result.result && result.result.length > 0) {
            const fileData = fs.readFileSync(MESSAGES_FILE, 'utf8');
            const messages = JSON.parse(fileData);
            let updated = false;

            for (const update of result.result) {
                lastUpdateId = update.update_id;

                if (update.message && update.message.text) {
                    const senderName = `[Telegram] ${update.message.from.first_name || 'User'}`;
                    const text = update.message.text;

                    // Skip bot commands
                    if (text.startsWith('/')) continue;

                    // Check if message ID already exists to avoid duplicates
                    const messageId = `tg-${update.message.message_id}`;
                    if (messages.some(m => m.id === messageId)) continue;

                    const newMessage = {
                        id: messageId,
                        name: senderName,
                        message: text,
                        timestamp: new Date(update.message.date * 1000).toISOString()
                    };

                    messages.push(newMessage);
                    updated = true;
                    console.log(`📬 Received reply from Telegram: ${senderName}: ${text}`);
                }
            }

            if (updated) {
                fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
            }
        }
    } catch (err) {
        console.error('Error checking Telegram updates:', err.message);
    }
}

// Poll Telegram updates every 5 seconds
setInterval(checkTelegramUpdates, 5000);

// Start Server
app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 Server running locally at http://localhost:${PORT}`);
    console.log(`📁 Saving messages to: ${MESSAGES_FILE}`);
    console.log(`==================================================`);
});
