import prisma from "../database/prismaClient";
import { AppError } from "../middlewares/errorHandler.middleware";
import type { CreateDirectorDTO, UpdateDirectorDTO, Director, DirectorWithMovies } from "../models/director.model";
import type { MovieWithDirector } from "../models/movie.model";

export class DirectorService {
  async createDirector(data: CreateDirectorDTO): Promise<Director> {
    console.info(`[DirectorService] Creating director: ${data.name}`);

    const existing = await prisma.director.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      console.warn(`[DirectorService] Director already exists with name: ${data.name}`);
      throw new AppError(409, `Director with name "${data.name}" already exists`);
    }

    const director = await prisma.director.create({ data: { name: data.name } });

    console.info(`[DirectorService] Director created successfully with id: ${director.id}`);
    return director;
  }

  async findAllDirectors(): Promise<Director[]> {
    console.info("[DirectorService] Fetching all directors");

    const directors = await prisma.director.findMany({ orderBy: { id: "asc" } });

    console.info(`[DirectorService] Found ${directors.length} directors`);
    return directors;
  }

  async findDirectorById(id: number): Promise<Director> {
    console.info(`[DirectorService] Fetching director with id: ${id}`);

    const director = await prisma.director.findUnique({ where: { id } });

    if (!director) {
      console.warn(`[DirectorService] Director not found with id: ${id}`);
      throw new AppError(404, `Director with id ${id} not found`);
    }

    console.info(`[DirectorService] Director found: ${director.name}`);
    return director;
  }

  async findMoviesByDirector(id: number): Promise<MovieWithDirector[]> {
    console.info(`[DirectorService] Fetching movies for director with id: ${id}`);

    await this.findDirectorById(id);

    const movies = await prisma.movie.findMany({
      where: { directorId: id },
      include: { director: true },
      orderBy: { id: "asc" },
    });

    console.info(`[DirectorService] Found ${movies.length} movies for director id: ${id}`);
    return movies;
  }

  async updateDirector(id: number, data: UpdateDirectorDTO): Promise<Director> {
    console.info(`[DirectorService] Updating director with id: ${id}`);

    await this.findDirectorById(id);

    const nameConflict = await prisma.director.findFirst({
      where: { name: data.name, NOT: { id } },
    });

    if (nameConflict) {
      console.warn(`[DirectorService] Name conflict: "${data.name}" is already taken`);
      throw new AppError(409, `Director with name "${data.name}" already exists`);
    }

    const updated = await prisma.director.update({
      where: { id },
      data: { name: data.name },
    });

    console.info(`[DirectorService] Director updated successfully: ${updated.name}`);
    return updated;
  }

  async deleteDirector(id: number): Promise<void> {
    console.info(`[DirectorService] Deleting director with id: ${id}`);

    await this.findDirectorById(id);

    const movieCount = await prisma.movie.count({ where: { directorId: id } });

    if (movieCount > 0) {
      console.warn(`[DirectorService] Cannot delete director id ${id}: has ${movieCount} linked movie(s)`);
      throw new AppError(
        409,
        `Cannot delete director with id ${id}: they have ${movieCount} movie(s) linked`
      );
    }

    await prisma.director.delete({ where: { id } });

    console.info(`[DirectorService] Director with id ${id} deleted successfully`);
  }
}

export const directorService = new DirectorService();
