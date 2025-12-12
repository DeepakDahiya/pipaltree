import { NextFunction, Response } from "express";

const requireUser = (req: any, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
        return res.sendStatus(403);
    }

    return next();
};

export default requireUser;
