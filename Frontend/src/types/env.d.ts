export {};

declare global {
  interface Window {
    ENV?: {
      OTEL_EXPORTER_OTLP_ENDPOINT?: string;
      SERVICE_NAME?: string;
      TIME_SERVICE_URL?: string;
      RANDOM_POST_SERVICE_URL?: string;
      MESSAGE_SERVICE_URL?: string;
    };
    otelLog?: (message: string, severity?: string, attributes?: Record<string, string | number | boolean>) => void;
  }
}
