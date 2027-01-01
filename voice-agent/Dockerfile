FROM python:3.12-slim
WORKDIR /app
RUN useradd --create-home --uid 10001 agent
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY agent.py knowledge.md ./
RUN chown -R agent:agent /app
USER agent
RUN python agent.py download-files
CMD ["python","agent.py","start"]
