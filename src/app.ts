import express from 'express';
import movieRouter from './routes/movies.routes';
import directorRouter from './routes/director.routes';
import {errorHandler} from './middlewares/errorHandler.middleware';

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use('/movies', movieRouter);
app.use('/directors', directorRouter);

app.use(errorHandler);

export default app;