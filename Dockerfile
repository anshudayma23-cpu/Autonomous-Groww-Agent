# Stage 1: Build
FROM node:20-slim AS builder

WORKDIR /app

# Copy package configuration
COPY package*.json ./
RUN npm install

# Copy source and config
COPY . .

# Build the TypeScript project
RUN npm run build

# Manual step: Copy the HTML template to the dist folder (tsc ignores .html files)
RUN mkdir -p dist/phase8 && cp src/phase8/template.html dist/phase8/template.html

# Stage 2: Production
FROM node:20-slim

# Install system dependencies for the scraper (if needed for headless Chrome)
# RUN apt-get update && apt-get install -y \
#     libnss3 \
#     libnspr4 \
#     libatk1.0-0 \
#     libatk-bridge2.0-0 \
#     libcups2 \
#     libdrm2 \
#     libxkbcommon0 \
#     libxcomposite1 \
#     libxdamage1 \
#     libxext6 \
#     libxfixes3 \
#     libxrandr2 \
#     libgbm1 \
#     libasound2 \
#     && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy only production files
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dashboard ./dashboard

# Install production dependencies
RUN npm install --omit=dev

# Expose Dashboard Port
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Start the dashboard server
# Note: We use dist/server.js which is the compiled version of src/server.ts
CMD ["node", "dist/server.js"]
