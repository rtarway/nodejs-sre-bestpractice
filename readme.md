# SRE Microservice Example

A simple Node.js microservice demonstrating **SRE best practices** with automatic instrumentation for the **4 Golden Signals**.

## 🎯 SRE Best Practices Demonstrated

### 1. **Auto-Instrumentation** (Zero-Code Observability)
- OpenTelemetry automatically tracks all HTTP, Database, and Kafka calls
- No manual instrumentation code needed
- Works with any APM tool (New Relic, Datadog, etc.)

### 2. **4 Golden Signals** Automatically Captured
- **Latency**: Response times for all operations
- **Traffic**: Request rates and throughput
- **Errors**: Error rates and error types
- **Saturation**: Database connections, memory usage

### 3. **Structured Logging** with Trace Correlation
- All logs include trace IDs for distributed tracing
- Consistent log format across all components
- Automatic error context capture

### 4. **Health Checks** for Reliability
- `/health` endpoint checks all dependencies
- Proper HTTP status codes for monitoring
- Detailed component health status

## 🚀 Quick Start

### 1. Clone and Install
```bash
git clone <repository>
cd nodejs-sre-bestpractice
npm install
```

### 2. Start Infrastructure
```bash
docker-compose up -d
```

### 3. Run the Service
```bash
npm run dev
```

### 4. Test the Service
```bash
# Create an order
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -d '{"customerId": "test-customer", "totalAmount": 99.99}'

# Get an order
curl http://localhost:3001/orders/{orderId}

# Check health
curl http://localhost:3001/health

# View metrics
curl http://localhost:3001/metrics
```

## 📊 Observability Dashboards

- **Jaeger Tracing**: http://localhost:16686
- **Prometheus Metrics**: http://localhost:9090
- **Grafana Dashboards**: http://localhost:3000 (admin/admin)

## 🔧 Key Files to Study

1. **`src/instrumentation.js`** - One-line auto-instrumentation setup
2. **`src/utils/logger.js`** - Structured logging with trace correlation
3. **`src/server.js`** - Health checks and graceful shutdown
4. **`docker-compose.yml`** - Complete observability stack

## 💡 Teaching Points for Developers

### ✅ DO (Best Practices)
- Use auto-instrumentation instead of manual tracing
- Include trace IDs in all log messages
- Implement proper health checks
- Use structured logging (JSON format)
- Handle errors gracefully with proper HTTP status codes
- Implement graceful shutdown

### ❌ DON'T (Anti-patterns)
- Manual instrumentation everywhere
- Plain text logging without context
- No health checks
- Blocking shutdown
- Swallowing errors without logging

## 🎓 Learning Objectives

After studying this code, developers should understand:

1. **How to add observability with minimal code changes**
2. **Why structured logging matters for troubleshooting**
3. **How health checks enable reliable deployments**
4. **Why trace correlation is crucial for distributed systems**
5. **How to make services production-ready**

## 🔄 Extending This Example

To add more SRE practices:
- Add circuit breakers for external calls
- Implement retry logic with exponential backoff
- Add rate limiting
- Include chaos engineering tests
- Add performance benchmarks

## 📈 Monitoring Integration

This service works with any APM tool:
- **New Relic**: Auto-discovery via OpenTelemetry
- **Datadog**: Native OTLP support
- **Dynatrace**: OpenTelemetry integration
- **Custom**: Prometheus + Grafana stack included