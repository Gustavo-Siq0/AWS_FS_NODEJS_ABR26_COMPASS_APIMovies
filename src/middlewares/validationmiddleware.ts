import type { Request, Response, NextFunction } from "express";

export type ValidationFn = (body: Record<string, unknown>) => string[];

export function validateBody(validationFn: ValidationFn) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const errors = validationFn(req.body);

        if (errors.length > 0) {
            res.status(400).json({ error: errors.join('; ') });
            return;
        }

        next();
    }
}