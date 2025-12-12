export const DEFAULT_QUEUE_OPTIONS = {
    removeOnComplete: {
        age: 3600,
    },
    removeOnFail: {
        age: 24 * 3600,
    },
    attempts: 3,
    backoff: {
        type: "exponential",
        delay: 1000,
    },
};

export const EMAIL_TYPE = {
    RESET_PASSWORD: "RESET_PASSWORD",
};

export const SUBJECT_EMAIL_MAP = {
    RESET_PASSWORD: "App Name: Reset Password",
};
