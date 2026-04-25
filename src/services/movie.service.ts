import prisma from "../database/prismaClient";
import { AppError } from "../middlewares/errorHandler.middleware";
import type { CreateMovieDTO, UpdateMovieDTO, MovieFilters, MovieWithDirector } from "../models/movie.model";
import { Prisma } from "@prisma/client";

function isDuplicateMovieError(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  );
}

export class MovieService {
    async createMovie(data: CreateMovieDTO): Promise<MovieWithDirector> {
      console.info("[MovieService] Creating movie...", data);

      const director = await prisma.director.findUnique({
          where: { id: data.directorId },
      });

      if (!director) {
          console.error(`[MovieService] Director with ID ${data.directorId} not found.`);
          throw new AppError(404, `Director with ID ${data.directorId} not found.`);

      }

      try {
        const movie = await prisma.movie.create({ 
              data: { 
                  title: data.title,
                  description: data.description || "",
                  releaseYear: data.releaseYear,
                  genre: data.genre,
                  directorId: data.directorId,
              },
              include: {
                  director: {
                      select: {
                          id: true,
                          name: true,
                      },
                  },
              }
          });
        console.info("Movie created successfully:", movie);
        return movie as MovieWithDirector;        
      } catch (error) {
        if (isDuplicateMovieError(error)) {
          console.error("[MovieService] Duplicate movie error:", error);
          throw new AppError(409, `Movie "${data.title}" (${data.releaseYear}) already exists for this director.`);
        }
        throw error;
      }
    }

  async findAllMovies(filters: MovieFilters): Promise<MovieWithDirector[]> {
    console.info("[MovieService] Fetching all movies with filters:", filters);

    const movies = await prisma.movie.findMany({
      where: {
        ...(filters.title && {
          title: { contains: filters.title, mode: "insensitive" },
        }),
        ...(filters.genre && {
          genre: { contains: filters.genre, mode: "insensitive" },
        }),
        ...(filters.releaseYear && {
          releaseYear: filters.releaseYear,
        }),
      },
      include: { director: true },
      orderBy: { id: "asc" },
    });

    console.info(`[MovieService] Found ${movies.length} movies`);
    return movies;
  }

  async findMovieById(id: number): Promise<MovieWithDirector> {
    console.info(`[MovieService] Fetching movie with id: ${id}`);

    const movie = await prisma.movie.findUnique({
      where: { id },
      include: { director: true },
    });

    if (!movie) {
      console.warn(`[MovieService] Movie not found with id: ${id}`);
      throw new AppError(404, `Movie with id ${id} not found`);
    }

    console.info(`[MovieService] Movie found: ${movie.title}`);
    return movie;
  }

  async updateMovie(id: number, data: UpdateMovieDTO): Promise<MovieWithDirector> {
    console.info(`[MovieService] Updating movie with id: ${id}`);

    await this.findMovieById(id);

    const director = await prisma.director.findUnique({
      where: { id: data.directorId },
    });

    if (!director) {
      console.warn(`[MovieService] Director not found with id: ${data.directorId}`);
      throw new AppError(404, `Director with id ${data.directorId} not found`);
    }
      try { 
    const updated = await prisma.movie.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description ?? "",
        releaseYear: data.releaseYear,
        genre: data.genre,
        directorId: data.directorId,
      },
      include: { director: true },
    });

    console.info(`[MovieService] Movie updated successfully: ${updated.title}`);
    return updated;
  } catch(err) {
    if (isDuplicateMovieError(err)) {
      throw new AppError(409, `Movie "${data.title}" (${data.releaseYear}) already exists for this director.`);
    }
    throw err;
  }
 }
  async deleteMovie(id: number): Promise<void> {
    console.info(`[MovieService] Deleting movie with id: ${id}`);

    await this.findMovieById(id);

    await prisma.movie.delete({ where: { id } });

    console.info(`[MovieService] Movie with id ${id} deleted successfully`);
  }
}

export const movieService = new MovieService();
