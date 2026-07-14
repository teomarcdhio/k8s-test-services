import { diag, DiagConsoleLogger, DiagLogLevel } from '@opentelemetry/api';
import { WebTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { DocumentLoadInstrumentation } from '@opentelemetry/instrumentation-document-load';
import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { LoggerProvider, BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';

const DEFAULT_OTLP_ENDPOINT = 'http://localhost:4318';
const DEFAULT_SERVICE_NAME = 'frontend';

function getOtelEndpoint(): string {
  return window.ENV?.OTEL_EXPORTER_OTLP_ENDPOINT ?? DEFAULT_OTLP_ENDPOINT;
}

function getServiceName(): string {
  return window.ENV?.SERVICE_NAME ?? DEFAULT_SERVICE_NAME;
}

export function initInstrumentation(): void {
  const endpoint = getOtelEndpoint();
  const serviceName = getServiceName();

  if (import.meta.env.DEV) {
    diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.DEBUG);
  }

  const resource = resourceFromAttributes({
    'service.name': serviceName,
    'service.version': '1.0.0',
  });

  // --- Traces ---
  const traceExporter = new OTLPTraceExporter({
    url: `${endpoint}/v1/traces`,
  });

  const tracerProvider = new WebTracerProvider({
    resource,
    spanProcessors: [new BatchSpanProcessor(traceExporter)],
  });

  tracerProvider.register();

  registerInstrumentations({
    instrumentations: [
      new DocumentLoadInstrumentation(),
      new FetchInstrumentation({
        propagateTraceHeaderCorsUrls: [/.+/],
      }),
    ],
  });

  // --- Metrics ---
  const metricExporter = new OTLPMetricExporter({
    url: `${endpoint}/v1/metrics`,
  });

  new MeterProvider({
    resource,
    readers: [
      new PeriodicExportingMetricReader({
        exporter: metricExporter,
        exportIntervalMillis: 15000,
      }),
    ],
  });

  // --- Logs ---
  const logExporter = new OTLPLogExporter({
    url: `${endpoint}/v1/logs`,
  });

  const loggerProvider = new LoggerProvider({
    resource,
    processors: [new BatchLogRecordProcessor({ exporter: logExporter })],
  });

  const otelLogger = loggerProvider.getLogger(serviceName);
  window.otelLog = (message, severity = 'INFO', attributes) => {
    otelLogger.emit({
      severityText: severity,
      body: message,
      attributes,
    });
  };

  window.otelLog('Frontend instrumentation initialized', 'INFO', {
    serviceName,
    otelEndpoint: endpoint,
  });
}
