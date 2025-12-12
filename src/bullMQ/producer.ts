const { Queue } = require("bullmq");

const redisConfiguration = {
    connection: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        username: process.env.REDIS_USERNAME,
        password: process.env.REDIS_PASSWORD,
    },
};

const METRICS_PREFIX = process.env.METRICS_PREFIX || "nodejs_backend_template_";

console.log("CREATING PRODUCERS");
export const sendEmailQueue = new Queue(
    `${METRICS_PREFIX}sendEmail`,
    redisConfiguration,
);
