import express from 'express';
import movieRoutes from './routes/movieRoutes';
import movieDirector from './routes/movieDirectorRoutes';
import {errorHandler} from './middlewares/errorHandler';

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use('/movies', movieRoutes);
app.use('/directors', movieDirector);

app.use(errorHandler);

export default app;