FROM node:24-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

# Install only production dependencies first so Docker can cache this layer.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy only the API runtime files. Never bake server/.env into an image.
COPY app.js server.js ./
COPY config ./config
COPY controllers ./controllers
COPY middleware ./middleware
COPY models ./models
COPY routes ./routes
COPY utils ./utils

# Cloud Run supplies PORT (usually 8080); the default keeps local Docker runs simple.
ENV PORT=8080
EXPOSE 8080

USER node

CMD ["node", "server.js"]
