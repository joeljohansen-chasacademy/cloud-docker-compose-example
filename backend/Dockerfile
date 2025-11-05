# Use a small Node image to run the Express server
FROM node:22-alpine

# Work inside the container-friendly app directory
WORKDIR /app

# Install dependencies before copying the source (better layer caching)
COPY package.json ./
RUN npm install --production

# Copy the actual backend code
COPY server.js ./

# Expose the port that Express listens on
EXPOSE 3000

# Start the backend server
CMD ["npm", "start"]
