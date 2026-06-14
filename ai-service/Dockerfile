# Official lightweight Python image
FROM python:3.10-slim

# Working directory set karna
WORKDIR /app

# OpenCV aur MediaPipe ko chalane ke liye zaroori system dependencies install karna
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Pehle sirf requirements.txt copy karna (taaki Docker caching ka faayda mil sake)
COPY requirements.txt .

# Python libraries install karna
RUN pip install --no-cache-dir -r requirements.txt

# Ab bacha hua saara code copy karna
COPY . .

# FastAPI port expose karna
EXPOSE 8000

# Server start karne ki command
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]