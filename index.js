// index.js
// Dhivehi ↔ English Translator API using OpenAI (CommonJS version)

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const OpenAI = require('openai');

// Load environment variables
dotenv.config();

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve index.html as the default route
app.get('/', (req, res) => {
    const filePath = path.join(__dirname, 'index.html');
    console.log('Serving file:', filePath);
    res.sendFile(filePath);
});

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Translation endpoint
app.post('/translate', async (req, res) => {
    try {
        const { text, direction } = req.body;

        if (!text || !direction) {
            return res.status(400).json({ error: 'Text and direction are required.' });
        }

        let prompt = '';
        if (direction === 'dv-en') {
            prompt = `Translate the following Dhivehi text to English:\n\n${text}`;
        } else if (direction === 'en-dv') {
            prompt = `Translate the following English text to Dhivehi:\n\n${text}`;
        } else {
            return res.status(400).json({ error: 'Invalid translation direction.' });
        }

        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
        });

        const translation = completion.choices[0].message.content.trim();
        res.json({ translation });

    } catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({ error: 'Translation failed. Please try again.' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`✅ Dhivehi Translator API running on http://localhost:${port}`);
});
