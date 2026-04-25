import type { Request, Response, NextFunction } from "express";
import { directorService } from "../services/director.service";

interface IdParams {
  id: string;
  [key: string]: string;
}

export class DirectorController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    console.info("[DirectorController] POST /directors - request received");
    try {
      const director = await directorService.createDirector(req.body);
      console.info(`[DirectorController] Director created: id=${director.id}`);
      res.status(201).json(director);
    } catch (err) {
      next(err);
    }
  }

  async findAll(_req: Request, res: Response, next: NextFunction): Promise<void> {
    console.info("[DirectorController] GET /directors - request received");
    try {
      const directors = await directorService.findAllDirectors();
      console.info(`[DirectorController] Returning ${directors.length} directors`);
      res.status(200).json(directors);
    } catch (err) {
      next(err);
    }
  }

  async findOne(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid director ID. Must be a number" });
      return;
    }
    console.info(`[DirectorController] GET /directors/${id} - request received`);
    try {
      const director = await directorService.findDirectorById(id);
      res.status(200).json(director);
    } catch (err) {
      next(err);
    }
  }

  async findMovies(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid director ID. Must be a number" });
      return;
    }
    console.info(`[DirectorController] GET /directors/${id}/movies - request received`);
    try {
      const movies = await directorService.findMoviesByDirector(id);
      if (movies.length === 0) {
        const director = await directorService.findDirectorById(id);
        res.status(200).json({ message: `Director with id ${id}, name: ${director.name}, has no movies` });
        return;
      }
      console.info(`[DirectorController] Returning ${movies.length} movies for director id=${id}`);
      res.status(200).json(movies);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid director ID. Must be a number" });
      return;
    }
    console.info(`[DirectorController] PUT /directors/${id} - request received`);
    try {
      const director = await directorService.updateDirector(id, req.body);
      console.info(`[DirectorController] Director updated: id=${id}`);
      res.status(200).json(director);
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request<IdParams>, res: Response, next: NextFunction): Promise<void> {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ message: "Invalid director ID. Must be a number" });
      return;
    }
    console.info(`[DirectorController] DELETE /directors/${id} - request received`);
    try {
      await directorService.deleteDirector(id);
      console.info(`[DirectorController] Director deleted: id=${id}`);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

export const directorController = new DirectorController();
