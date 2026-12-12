FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/main.py ./main.py
COPY index.html ./static/index.html
RUN printf '\n@app.get("/")\ndef dashboard():\n    response = app.send_static_file("index.html")\n    response.headers["Cache-Control"] = "no-store"\n    return response\n' >> main.py
RUN useradd --create-home appuser
USER appuser
CMD ["sh","-c","exec gunicorn --workers 1 --threads 4 --bind 0.0.0.0:${PORT:-8080} main:app"]
