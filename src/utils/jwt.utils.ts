import jwt from "jsonwebtoken";

export function signJWT(
    object: object,
    keyName: "accessTokenPrivateKey" | "refreshTokenPrivateKey",
    options?: jwt.SignOptions | undefined,
) {
    const signingKey =
        keyName == "accessTokenPrivateKey"
            ? process.env.ACCESS_TOKEN_PRIVATE_KEY?.replace(/\\n/gm, "\n")
            : process.env.REFRESH_TOKEN_PRIVATE_KEY?.replace(/\\n/gm, "\n");

    return jwt.sign(object, signingKey, {
        ...(options && options),
        algorithm: "RS256",
    });
}

export function verifyJWT(
    token: string,
    keyName: "accessTokenPublicKey" | "refreshTokenPublicKey",
) {
    const publicKey =
        keyName == "accessTokenPublicKey"
            ? process.env.ACCESS_TOKEN_PUBLIC_KEY?.replace(/\\n/gm, "\n")
            : process.env.REFRESH_TOKEN_PUBLIC_KEY?.replace(/\\n/gm, "\n");

    try {
        const decoded: any = jwt.verify(token, publicKey);
        return {
            valid: true,
            expired: false,
            decoded,
        };
    } catch (e: any) {
        return {
            valid: false,
            expired: e.message === "jwt expired",
            decoded: null,
        };
    }
}
