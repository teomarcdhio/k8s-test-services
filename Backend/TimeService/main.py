"""
Main entry point for the TimeService with OpenTelemetry Instrumentation.
"""

import logging
from datetime import datetime
from fastapi import FastAPI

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
init_opentelemetry("time-service")

app = FastAPI()

# Setup standard application logging
logger = logging.getLogger(__name__)


@app.get("/time")
def get_time():
    """Returns the current date and time."""
    logger.info("Fetching current time")
    return {"time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")}


# Instrument the FastAPI application itself
FastAPIInstrumentor.instrument_app(app)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8001)
