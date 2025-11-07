# Use Node.js 20 slim image
FROM node:20-slim

# Set working directory inside container
WORKDIR /app

# Copy package files first (for caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the app source code
COPY . .

# Expose the port Cloud Run expects
EXPOSE 8080
ENV PORT=8080

# Start the server
CMD ["node", "src/server.js"]
