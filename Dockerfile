# ============================================
# Stage 1: Build
# ============================================
FROM node:22-alpine AS build

# Set working directory
WORKDIR /app

# Install dependencies first (leveraging Docker cache)
COPY package*.json ./

# Install all dependencies (including devDependencies for building)
RUN npm ci

# Copy source code and config files
COPY tsconfig*.json ./
COPY nest-cli.json ./
COPY src ./src

# Build NestJS application
RUN npm run build

# Prune dev dependencies for production
RUN npm prune --production

# ============================================
# Stage 2: Runtime
# ============================================
FROM node:22-alpine AS runtime

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Set working directory
WORKDIR /app

# Set environment variables with defaults
# These can be overridden at runtime
ENV NODE_ENV=production
ENV PORT=3000

# Copy package files
COPY --from=build /app/package*.json ./

# Copy production dependencies from build stage
COPY --from=build /app/node_modules ./node_modules

# Copy compiled JavaScript from build stage
COPY --from=build /app/dist ./dist

# Copy environment files (they will be selected based on NODE_ENV)
COPY .env.* ./

# Change ownership to non-root user
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose the application port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "fetch('http://localhost:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# Start the application
CMD ["node", "dist/main.js"]
