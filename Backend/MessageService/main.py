"""
Main entry point for the MessageService with OpenTelemetry Instrumentation.
"""

import logging
import os
from typing import List
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# OpenTelemetry Imports
from opentelemetry import trace, metrics
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.resources import Resource

# Exporters (OTLP is the industry standard)
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.exporter.otlp.proto.grpc.metric_exporter import OTLPMetricExporter
from opentelemetry.exporter.otlp.proto.grpc._log_exporter import OTLPLogExporter

# Instrumentors
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor


def init_opentelemetry(service_name: str):
    # 1. Define the Service Resource identity
    resource = Resource.create(attributes={"service.name": service_name})

    # 2. Setup Tracing
    trace_provider = TracerProvider(resource=resource)
    trace_provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))
    trace.set_tracer_provider(trace_provider)

    # 3. Setup Metrics
    metric_reader = PeriodicExportingMetricReader(OTLPMetricExporter())
    meter_provider = MeterProvider(resource=resource, metric_readers=[metric_reader])
    metrics.set_meter_provider(meter_provider)

    # 4. Setup Logging (Bridges standard python logging to OTel)
    log_provider = LoggerProvider(resource=resource)
    log_provider.add_log_record_processor(BatchLogRecordProcessor(OTLPLogExporter()))

    # Attach OTel handler to the root logger so standard log statements are captured
    handler = LoggingHandler(logger_provider=log_provider)
    logging.getLogger().addHandler(handler)
    logging.getLogger().setLevel(logging.INFO)


# Initialize telemetry BEFORE creating the FastAPI app
init_opentelemetry("message-service")

# Configuration: use DATABASE_URL from environment, fallback to local dev default
DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql://user:password@localhost:5432/dbname",
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Instrument SQLAlchemy to capture database queries as spans
SQLAlchemyInstrumentor().instrument(
    engine=engine,
    enable_commenter=True,
    commenter_options={},
)

# Database Model
class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text)

# Create tables on startup if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Setup standard application logging
logger = logging.getLogger(__name__)

# Models for request/response
class MessageCreate(BaseModel):
    content: str

# --- Endpoints ---

@app.post("/message")
def create_message(msg: MessageCreate):
    """Stores a string into the postgres sql database."""
    logger.info("Creating new message")
    db = SessionLocal()
    try:
        new_message = Message(content=msg.content)
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
        return {"id": new_message.id, "content": new_message.content}
    finally:
        db.close()

@app.get("/message/{msg_id}")
def get_message(msg_id: int):
    """Retrieves a message from the postgres sql database by ID."""
    logger.info(f"Fetching message with ID: {msg_id}")
    db = SessionLocal()
    try:
        msg = db.query(Message).filter(Message.id == msg_id).first()
        if not msg:
            raise HTTPException(status_code=404, detail="Message not found")
        return {"id": msg.id, "content": msg.content}
    finally:
        db.close()

@app.get("/messages", response_model=list[dict])
def list_messages():
    """Retrieves all messages stored in the postgres db."""
    logger.info("Listing all messages")
    db = SessionLocal()
    try:
        messages = db.query(Message).all()
        return [{"id": m.id, "content": m.content} for m in messages]
    finally:
        db.close()

# Instrument the FastAPI application itself
FastAPIInstrumentor.instrument_app(app)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8003)
