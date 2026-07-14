// Runtime environment configuration
// This file is overwritten by docker-entrypoint.sh when running in a container
window.ENV = {
  OTEL_EXPORTER_OTLP_ENDPOINT: '',
  SERVICE_NAME: 'frontend',
};
