import type { Request, Response, NextFunction } from "express";
import { movieService } from "../services/movie.service";
import type { CreateMovieInput } from "../middlewares/movie.schema";
import type { MovieFilters } from "../models/movie.model";

interface IdParams {
  id: string;
  [key: string]: string;
}

export class MovieController {
    async create(req: Request, res: Response, next: NextFunction): Promise<void> {
        console.info("[MovieController] POST /movies - request received");
        try{ 
            const data = req.body as CreateMovieInput;
            const movie = await movieService.createMovie(data);
            console.info(`[MovieController] Movie created with ID: ${movie.id}`);
            res.status(201).json(movie);
        } catch (error) {
            next(error);
        }
    }

  async findAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    console.info("[MovieController] GET /movies - request received");
    try {
      const filters: MovieFilters = {
        ...(req.query.title && { title: req.query.title as string }),
        ...(req.query.genre && { genre: req.query.genre as string }),
        ...(req.query.releaseYear && { releaseYear: Number(req.query.releaseYear) }),
      };

      const movies = await movieService.findAllMovies(filters);
      console.info(`[MovieController] Returning ${movies.length} movies`);
      res.status(200).json(movies);
    } catch (err) {
      next(err);
    }
  }

  async findOne(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    console.info(`[MovieController] GET /movies/${id} - request received`);
    try {
      const movie = await movieService.findMovieById(id);
      res.status(200).json(movie);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    console.info(`[MovieController] PUT /movies/${id} - request received`);
    try {
      const movie = await movieService.updateMovie(id, req.body);
      console.info(`[MovieController] Movie updated: id=${id}`);
      res.status(200).json(movie);
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    console.info(`[MovieController] DELETE /movies/${id} - request received`);
    try {
      await movieService.deleteMovie(id);
      console.info(`[MovieController] Movie deleted: id=${id}`);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

export const movieController = new MovieController();
