# Use a lightweight Python image
FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application
COPY . .

# Expose the port
EXPOSE 5001

# Start using gunicorn
RUN pip install gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:5001", "app:app"]
