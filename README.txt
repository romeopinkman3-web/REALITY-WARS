REALITY WARS — Cloud Hosting Starter

Files:
- index.html: browser game client
- server.js: Node.js HTTP + WebSocket room server
- package.json: dependencies and start script

Deploy on Render:
1. Create a GitHub repository and upload these three files to its root.
2. In Render, create a new Web Service and connect the repository.
3. Runtime: Node. Build command: npm install. Start command: npm start.
4. After deployment, open https://YOUR-SERVICE.onrender.com
5. In the game, enter wss://YOUR-SERVICE.onrender.com as the Server URL.

This is an early prototype, not a finished production game. It synchronizes room membership and fictional energy/magic pulse events. It does not yet include full AR plane placement, shared AR anchors, robust movement, scoring, matchmaking, accounts, or anti-cheat.
