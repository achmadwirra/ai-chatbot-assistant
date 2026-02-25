import { env } from '../env.js';
export const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    console.error(`[Error] ${err.message}`);
    if (env.NODE_ENV === 'development') {
        console.error(err.stack);
    }
    res.status(statusCode).json({
        message: err.message,
        stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};
//# sourceMappingURL=errorHandler.js.map