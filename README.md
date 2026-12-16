# Purractice

An Expo SDK 58 habit tracker with a cartoon cat, practice history, collectible accessories and MongoDB recovery.

## Run locally

Use Node.js 24. In the server folder, run `npm ci`, copy `.env.example` to `.env` and set MONGODB_URI to a private MongoDB connection string with a database name. Start the backend with `node --env-file=.env index.js`.

In a second terminal, open the mobile folder, run `npm ci`, then `npm start -- --lan --port 8081`. Scan the QR code with Expo Go on the same trusted Wi-Fi network. The Expo development server forwards API requests to the backend on port 4398. This local preview uses HTTP and should stay on trusted networks.

## Restore progress

In History, save the private restore code in a password manager and wait for sync to finish. After reinstalling, choose Restore a saved pet. Anyone with the code can access that profile.
