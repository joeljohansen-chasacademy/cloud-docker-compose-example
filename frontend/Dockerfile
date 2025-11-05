# Lightweight Node image to serve the static frontend
FROM node:22-alpine

# Run the app from /app inside the container
WORKDIR /app

# Install dependencies first for better caching
COPY package.json ./
RUN npm install --production

# Copy the tiny Express server and static assets
COPY server.js ./
COPY public ./public

# Expose the frontend port
EXPOSE 8080

# Launch the static file server
CMD ["npm", "start"]
