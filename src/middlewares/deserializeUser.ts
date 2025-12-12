import { NextFunction, Response } from "express";
import { get } from "lodash";
import { getcookie } from "src/utils/common";
import { IGetUserAuthInfoRequest } from "../types/Request.type";
import { verifyJWT } from "../utils/jwt.utils";

const deserializeUser = async (
    req: IGetUserAuthInfoRequest,
    res: Response,
    next: NextFunction,
) => {
    const cookies = getcookie(req.headers.cookie);
    let accessToken = cookies["accessToken"] || null;

    if (!accessToken) {
        accessToken = get(req, "headers.authorization", "").replace(
            /^Bearer\s/,
            "",
        );
    }

    if (!accessToken) {
        return next();
    }

    const { decoded, expired } = verifyJWT(accessToken, "accessTokenPublicKey");
    if (decoded) {
        req.user = decoded;
        return next();
    }

    return next();
};

export default deserializeUser;
