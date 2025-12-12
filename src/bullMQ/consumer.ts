import { Worker } from "bullmq";
import { v4 as uuidv4 } from "uuid";
import { EMAIL_TYPE, SUBJECT_EMAIL_MAP } from "../utils/consts";
import { logError, logInfo } from "../utils/logtail";
import { sendEmail } from "../utils/sendgrid";

const redisConfiguration = {
    connection: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        username: process.env.REDIS_USERNAME,
        password: process.env.REDIS_PASSWORD,
    },
};

const METRICS_PREFIX = process.env.METRICS_PREFIX || "nodejs_backend_template_";

export const createRequiredBullWorkers = async () => {
    createWorkerForSendEmail();
};

const createWorkerForSendEmail = () => {
    const sendEmailWorker = new Worker(
        `${METRICS_PREFIX}sendEmail`,
        async job => {
            let { type, email, attachment, password } = job.data;

            let emailHtml = null;
            let cc = null;
            let url = "";

            switch (type) {
                case EMAIL_TYPE.RESET_PASSWORD:
                    break;
                default:
                    throw new Error("Incorrect email type");
            }

            try {
                if (emailHtml) {
                    const response = await sendEmail(
                        email,
                        SUBJECT_EMAIL_MAP[type],
                        emailHtml,
                        attachment ? attachment : null,
                        cc ? cc : null,
                    );
                    if (response) {
                        return true;
                    } else {
                        job.moveToFailed(
                            new Error("Failed to send email"),
                            uuidv4(),
                        );
                    }
                } else {
                    return true;
                }
            } catch (err) {
                console.log(err.message);
            }
        },
        redisConfiguration,
    );

    sendEmailWorker.on("completed", (job, returnvalue: any) => {
        const jobData = job.data;
        logInfo("Job", {
            jobId: jobData.jobId,
            requestId: jobData.requestId,
            status: "completed",
            userId: jobData.userId,
            error: null,
            message: null,
            stack: null,
        });
    });

    sendEmailWorker.on("failed", (job, error) => {
        console.log(error);
        const jobData = job.data;
        logInfo("Job", {
            jobId: jobData.jobId,
            requestId: jobData.requestId,
            status: "failed",
            userId: jobData.userId,
            error: error,
            message: error.message,
            stack: error.stack,
        });
    });

    sendEmailWorker.on("error", failedReason => {
        console.log(failedReason);
        logError("Job", {
            status: "error",
            error: failedReason.message,
            stack: failedReason.stack,
        });
    });
};
