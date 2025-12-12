import client from "prom-client";

const METRICS_PREFIX = process.env.METRICS_PREFIX || "nodejs_backend_template_";

const requestResponseTimeHistogram = new client.Histogram({
    name: `${METRICS_PREFIX}http_request_duration_seconds`,
    help: "REST API request duration in seconds",
    labelNames: ["method", "route", "status_code", "success"] as const,
});

const httpRequestCounter = new client.Counter({
    name: `${METRICS_PREFIX}http_requests_total`,
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code", "success"] as const,
});

/*
 * Should have low cardinality
 */
export const databaseQueryTimeHistogram = new client.Histogram({
    name: `${METRICS_PREFIX}database_query_duration_seconds`,
    help: "Database query duration in seconds",
    labelNames: ["operation", "success"] as const,
});

// Middleware to track request and response times
export function trackRequestMetrics(req, res, next) {
    const startTime = process.hrtime();

    res.on("finish", () => {
        const [seconds, nanoseconds] = process.hrtime(startTime);
        const elapsedTime = seconds + nanoseconds / 1e9; // Convert to seconds
        const success = res.statusCode < 400 ? "true" : "false";

        requestResponseTimeHistogram.observe(
            {
                method: req.method,
                route: req.route?.path || req.originalUrl || "unknown",
                status_code: res.statusCode,
                success,
            },
            elapsedTime,
        );

        httpRequestCounter.inc({
            method: req.method,
            route: req.route?.path || req.originalUrl || "unknown",
            status_code: res.statusCode,
            success,
        });
    });

    next();
}

export const prom = client;
