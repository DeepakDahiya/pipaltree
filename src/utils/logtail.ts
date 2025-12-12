import { Logtail } from "@logtail/node";
import { isProduction, isStaging } from "./common";

let logtail: any = null;

if (isProduction() || isStaging()) {
    logtail = new Logtail(process.env.LOGTAIL_SOURCE_TOKEN);
}

export async function logError(message: string, context) {
    if (logtail) {
        logtail.error(message, context);
        logtail.flush();
    }
}

export async function logInfo(message: string, context) {
    if (logtail) {
        logtail.info(message, context);
        logtail.flush();
    }
}
