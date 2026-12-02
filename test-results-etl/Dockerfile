FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY alembic.ini ingest.py make_fixtures.py models.py ./
COPY migrations/ migrations/
COPY fixtures/ fixtures/
CMD ["sh", "-ec", "alembic upgrade head && python make_fixtures.py && python ingest.py demo-runs"]
