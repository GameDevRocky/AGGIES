Be Smart Hackathon
Prerequisites

Bash installed on your local machine (e.g., Git Bash, WSL, or macOS/Linux terminal)

Node.js and npm installed

Getting Started

Clone the repository

git clone <repo-url>
cd BeSmartHackathon


Setup environment variables

Obtain the .env.client and .env.server files from rclarke-dev.

Place them in their respective folders:

client/.env.client

server/.env.server

Create a development branch

Naming convention: <first-letter><last-name>-dev
Example:

git checkout -b rclarke-dev


Run the project
From the project root:

PowerShell:

bash run.sh


Git Bash or Zsh:

./run.sh


This will start both the client and server concurrently.

Access the application

Open your browser and go to http://localhost:5173
 (Vite default) or the URL displayed in your terminal.