# Cigarspot Dockerfile - Multi-stage build
# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/ui
COPY ui/package*.json ./
RUN npm install
COPY ui/ ./
RUN npm run build

# Stage 2: Production image with Python/FastAPI
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY api/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY api/ ./api/

# Copy built frontend
COPY --from=frontend-builder /app/ui/dist ./ui/dist

# Create data directory for SQLite
RUN mkdir -p /data

# Environment
ENV PYTHONUNBUFFERED=1

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000"]
