# Netlify Deployment Guide: Hosting Your Profile Publicly

This guide shows you how to host your profile on Netlify for free so anyone can view it 24/7.

---

## Method 1: The Quick "Drag-and-Drop" Way (Static Only)
If you just want your profile online and don't need the Telegram bot to run via a backend (messages will save in the visitor's browser `localStorage` instead):

1. **Sign up**: Go to [Netlify](https://www.netlify.com/) and create a free account.
2. **Collect Files**: Put these four files in a folder on your desktop:
   - `index.html`
   - `style.css`
   - `script.js`
   - `avatar.png`
3. **Upload**: Open [app.netlify.com/drop](https://app.netlify.com/drop) in your browser and drag the folder onto the screen.
4. **Done!** Netlify will deploy it instantly and give you a public URL (e.g. `https://handsome-truong-profile.netlify.app`) that you can share with friends.

---

## Method 2: Fully Functional (Frontend + Telegram Bot via Netlify Functions)
To host the site 24/7 and keep the Telegram forwarding working securely without exposing your Bot Token in the browser code, we use **Netlify Functions** (serverless backend).

We have already configured this for you! Below is how to deploy it:

### Step 1: Push your project to GitHub
1. Create a free account on [GitHub](https://github.com/).
2. Create a new repository (e.g. `digital-profile`).
3. Upload all the files from your local workspace `C:\Users\ASUS\.gemini\antigravity\scratch\digital_profile` to this repository.

### Step 2: Link GitHub to Netlify
1. Go to your Netlify dashboard and click **Add new site** > **Import an existing project**.
2. Select **GitHub** and authorize Netlify.
3. Choose your `digital-profile` repository.

### Step 3: Configure Environment Variables
To make your Telegram Bot work on Netlify:
1. In the Netlify site configuration, go to **Site configuration** > **Environment variables**.
2. Click **Add a variable** and add:
   - `TELEGRAM_BOT_TOKEN` = `8673219256:AAGU1MQPJ54q6bKDkaBZ2jf8Wwh9pbvmydI`
   - `TELEGRAM_CHAT_ID` = `7854826963`
3. Click **Deploy**. Netlify will build the frontend and host the serverless message API automatically!

---

### How the Netlify Serverless API works
We created a serverless function inside `/netlify/functions/messages.js`. When a user submits a message, the webpage sends a POST request to `/.netlify/functions/messages`. 

This script:
1. Receives the name and message.
2. Secures your Telegram credentials in Netlify's cloud environment.
3. Forwards the message to your Telegram Bot immediately.
