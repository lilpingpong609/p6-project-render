import type { NextFunction,Request,Response} from "express"
import "express-session";
declare module "express-session" {
    interface SessionData {
        user?: {
            id: string;
            username: string;
            role: "ADMIN" | "USER";
        };
    }
}
export function isLoggedIn(req: Request, res: Response, next: NextFunction) {
    if (req.session && req.session.user) {
        return next()
    }
    res.redirect("/login")
}
export function IsAdmin(req: Request,res:Response, next: NextFunction) {
    if (req.session && req.session.user && req.session.user.role === "ADMIN") {
        return next( )
    }
    return res.status(403).send("Geen toegang: alleen voor admins.");
}