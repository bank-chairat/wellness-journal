FROM python:3.13-slim
WORKDIR /journal
COPY backend/requirements.txt backend/
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend backend
COPY demo demo
RUN useradd --create-home journal
USER journal
WORKDIR /journal/backend
EXPOSE 5001
# One process, so only one creates the tables. Threads let it wait on the model and still answer.
CMD ["gunicorn", "--bind", "0.0.0.0:5001", "--threads", "8", "--timeout", "60", "app:create_app()"]
