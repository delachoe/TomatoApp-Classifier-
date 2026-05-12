# Use official Node.js image
FROM node:18-slim

# Set working directory
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --production

# Copy the rest of the application
COPY . .

# Create directory for uploads if it doesn't exist
RUN mkdir -p uploads

# Expose the backend port
EXPOSE 3000

# Start the Node.js server
CMD ["node", "index.js"]
