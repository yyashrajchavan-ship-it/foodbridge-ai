FROM node:24-bookworm-slim AS ui
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim-bookworm
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 FOODBRIDGE_PRODUCTION=1 OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
WORKDIR /srv/backend
COPY backend/requirements*.txt ./
RUN pip install --no-cache-dir -r requirements-test.txt && useradd -m appuser
COPY backend/app ./app
COPY backend/tests/test_flow.py ./tests/test_flow.py
COPY --from=ui /build/dist /srv/frontend/dist
USER appuser
CMD ["sh", "-c", "python tests/test_flow.py --check-postgres && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
