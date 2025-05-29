// src/instrumentation.js - Auto-instrumentation setup
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');

const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { PrometheusExporter } = require('@opentelemetry/exporter-prometheus');

// This single file enables all 4 golden signals automatically
const sdk = new NodeSDK({
  // Auto-instrument HTTP, DB, Kafka, and other calls
  instrumentations: [getNodeAutoInstrumentations()],
  
  // Export traces to Jaeger
   traceExporter: new OTLPTraceExporter({
  url: 'http://localhost:4318/v1/traces', // Jaeger OTLP HTTP endpoint
}),
  
  // Export metrics to Prometheus
  metricReader: new PrometheusExporter({
    port: 9464,
  }),
});

sdk.start();
console.log('🔍 Auto-instrumentation started - All DB, HTTP, Kafka calls are now tracked!');