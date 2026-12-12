# Node LTS on a pinned major, so a rebuild never jumps to a new Node by surprise.
FROM node:22-alpine

# tini runs as PID 1 so docker stop reaches Node and the app shuts down cleanly.
RUN apk add --no-cache tini

ENV NODE_ENV=production

# For a VPS: WORKDIR /home/Control-de-gastos/back
# For dokploy:
WORKDIR /app

# Install from the lock file: the same versions every build, and the build fails
# if package.json and package-lock.json disagree.
# Dev dependencies stay on purpose: sequelize-cli (migrations) lives there. Once
# migrations are confirmed to run outside this image, use `npm ci --omit=dev`.
COPY package*.json ./
RUN npm ci && npm cache clean --force

COPY --chown=node:node . .

# The app writes its log files here, and the node user must be able to.
RUN mkdir -p logs && chown node:node logs

# Do not run as root.
USER node

EXPOSE 4001

# /health checks the database connection too.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4001) + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# node itself, not nodemon: no file watcher in production.
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "./bin/www"]
