const { Readable } = require("stream");
import bcrypt from "bcryptjs";

export function isProduction() {
    return process.env.NODE_ENV == "production";
}

export function isStaging() {
    return process.env.NODE_ENV == "staging";
}

export function generateString(length) {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ123456789";
    const result = [];
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result.push(
            characters.charAt(Math.floor(Math.random() * charactersLength)),
        );
    }
    return result.join("");
}

export function bufferToStream(binary) {
    const readableInstanceStream = new Readable({
        read() {
            this.push(binary);
            this.push(null);
        },
    });

    return readableInstanceStream;
}

export function generatePassword(length) {
    const characters =
        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjklmnpqrstuvwxyz123456789!@#$%^&*";
    const result = [];
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result.push(
            characters.charAt(Math.floor(Math.random() * charactersLength)),
        );
    }
    return result.join("");
}

export async function hashPassword(password) {
    const salt = await bcrypt.genSalt(parseInt(process.env.SALT_WORK_FACTOR));

    return await bcrypt.hashSync(password, salt);
}

export function getcookie(cookie) {
    if (!cookie) {
        return {};
    }
    return cookie.split(";").reduce((res, item) => {
        const data = item.trim().split("=");
        return { ...res, [data[0]]: data[1] };
    }, {});
}
