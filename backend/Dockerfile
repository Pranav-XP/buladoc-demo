# Use official Node.js image
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package manifests and install dependencies first (better layer caching)
COPY package*.json ./
RUN npm install --production

# Copy the rest of the backend code
COPY . .

# Expose FastAPI port
EXPOSE 5000

# Start the backend service
CMD ["node", "server.js"]
