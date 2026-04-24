import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { AppError } from "../../../src/middlewares/errorHandler.middleware";
import type { Director } from "../../../src/models/director.model";
import type { MovieWithDirector } from "../../../src/models/movie.model";

// ── Mock Prisma ──────────────────────────────────────────────────────────────

const mockDirectorFindUnique = jest.fn<(args: unknown) => Promise<Director | null>>();
const mockMovieCreate = jest.fn<(args: unknown) => Promise<MovieWithDirector>>();
const mockMovieFindMany = jest.fn<(args: unknown) => Promise<MovieWithDirector[]>>();
const mockMovieFindUnique = jest.fn<(args: unknown) => Promise<MovieWithDirector | null>>();
const mockMovieUpdate = jest.fn<(args: unknown) => Promise<MovieWithDirector>>();
const mockMovieDelete = jest.fn<(args: unknown) => Promise<MovieWithDirector>>();

jest.mock("../../../src/database/prismaClient", () => ({
  __esModule: true,
  default: {
    director: {
      findUnique: mockDirectorFindUnique,
    },
    movie: {
      create: mockMovieCreate,
      findMany: mockMovieFindMany,
      findUnique: mockMovieFindUnique,
      update: mockMovieUpdate,
      delete: mockMovieDelete,
    },
  },
}));

import { MovieService } from "../../../src/services/movie.service";

const service = new MovieService();

const mockDirector = { id: 1, name: "Nolan" };

const mockMovie = {
  id: 1,
  title: "Inception",
  description: "A great movie",
  releaseYear: 2010,
  genre: "Sci-Fi",
  directorId: 1,
  director: mockDirector,
};

const validCreateData = {
  title: "Inception",
  description: "A great movie",
  releaseYear: 2010,
  genre: "Sci-Fi",
  directorId: 1,
};

beforeEach(() => {
  jest.clearAllMocks();
});



describe("MovieService.createMovie", () => {
  it("should create a movie successfully", async () => {
    mockDirectorFindUnique.mockResolvedValue(mockDirector);
    mockMovieCreate.mockResolvedValue(mockMovie);

    const result = await service.createMovie(validCreateData);

    expect(result).toEqual(mockMovie);
    expect(mockDirectorFindUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(mockMovieCreate).toHaveBeenCalled();
  });

  it("should throw 404 when director does not exist", async () => {
    mockDirectorFindUnique.mockResolvedValue(null);

    await expect(service.createMovie(validCreateData)).rejects.toThrow(AppError);
    await expect(service.createMovie(validCreateData)).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(mockMovieCreate).not.toHaveBeenCalled();
  });

  it("should default description to empty string when not provided", async () => {
    mockDirectorFindUnique.mockResolvedValue(mockDirector);
    mockMovieCreate.mockResolvedValue({ ...mockMovie, description: "" });

    const { description, ...dataWithout } = validCreateData;
    await service.createMovie(dataWithout);

    const createCall = mockMovieCreate.mock.calls[0]?.[0] as { data: { description: string } } | undefined;
    expect(createCall?.data.description).toBe("");
  });
});



describe("MovieService.findAllMovies", () => {
  it("should return all movies without filters", async () => {
    mockMovieFindMany.mockResolvedValue([mockMovie]);

    const result = await service.findAllMovies({});

    expect(result).toEqual([mockMovie]);
    expect(mockMovieFindMany).toHaveBeenCalled();
  });

  it("should apply title filter", async () => {
    mockMovieFindMany.mockResolvedValue([mockMovie]);

    await service.findAllMovies({ title: "inception" });

    const call = mockMovieFindMany.mock.calls[0]?.[0] as { where: { title: unknown } } | undefined;
    expect(call?.where.title).toEqual({ contains: "inception", mode: "insensitive" });
  });

  it("should apply genre filter", async () => {
    mockMovieFindMany.mockResolvedValue([]);

    await service.findAllMovies({ genre: "Drama" });

    const call = mockMovieFindMany.mock.calls[0]?.[0] as { where: { genre: unknown } } | undefined;
    expect(call?.where.genre).toEqual({ contains: "Drama", mode: "insensitive" });
  });

  it("should apply releaseYear filter", async () => {
    mockMovieFindMany.mockResolvedValue([]);

    await service.findAllMovies({ releaseYear: 2010 });

    const call = mockMovieFindMany.mock.calls[0]?.[0] as { where: { releaseYear: unknown } } | undefined;
    expect(call?.where.releaseYear).toBe(2010);
  });

  it("should return empty array when no movies match", async () => {
    mockMovieFindMany.mockResolvedValue([]);

    const result = await service.findAllMovies({ title: "nonexistent" });

    expect(result).toEqual([]);
  });
});



describe("MovieService.findMovieById", () => {
  it("should return movie when found", async () => {
    mockMovieFindUnique.mockResolvedValue(mockMovie);

    const result = await service.findMovieById(1);

    expect(result).toEqual(mockMovie);
    expect(mockMovieFindUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      include: { director: true },
    });
  });

  it("should throw 404 when movie is not found", async () => {
    mockMovieFindUnique.mockResolvedValue(null);

    await expect(service.findMovieById(999)).rejects.toThrow(AppError);
    await expect(service.findMovieById(999)).rejects.toMatchObject({
      statusCode: 404,
      message: "Movie with id 999 not found",
    });
  });
});



describe("MovieService.updateMovie", () => {
  const updateData = {
    title: "Inception 2",
    description: "Sequel",
    releaseYear: 2025,
    genre: "Sci-Fi",
    directorId: 1,
  };

  it("should update movie successfully", async () => {
    mockMovieFindUnique.mockResolvedValue(mockMovie);
    mockDirectorFindUnique.mockResolvedValue(mockDirector);
    const updatedMovie = { ...mockMovie, ...updateData, director: mockDirector };
    mockMovieUpdate.mockResolvedValue(updatedMovie);

    const result = await service.updateMovie(1, updateData);

    expect(result).toEqual(updatedMovie);
    expect(mockMovieUpdate).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        title: updateData.title,
        description: updateData.description,
        releaseYear: updateData.releaseYear,
        genre: updateData.genre,
        directorId: updateData.directorId,
      },
      include: { director: true },
    });
  });

  it("should throw 404 when movie to update is not found", async () => {
    mockMovieFindUnique.mockResolvedValue(null);

    await expect(service.updateMovie(999, updateData)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("should throw 404 when new directorId does not exist", async () => {
    mockMovieFindUnique.mockResolvedValue(mockMovie);
    mockDirectorFindUnique.mockResolvedValue(null);

    await expect(service.updateMovie(1, { ...updateData, directorId: 999 })).rejects.toThrow(AppError);
    await expect(service.updateMovie(1, { ...updateData, directorId: 999 })).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(mockMovieUpdate).not.toHaveBeenCalled();
  });

  it("should default description to empty string when undefined", async () => {
    mockMovieFindUnique.mockResolvedValue(mockMovie);
    mockDirectorFindUnique.mockResolvedValue(mockDirector);
    mockMovieUpdate.mockResolvedValue({ ...mockMovie, description: "" });

    const { description, ...dataWithout } = updateData;
    await service.updateMovie(1, dataWithout as typeof updateData);

    const updateCall = mockMovieUpdate.mock.calls[0]?.[0] as { data: { description: string } } | undefined;
    expect(updateCall?.data.description).toBe("");
  });
});



describe("MovieService.deleteMovie", () => {
  it("should delete movie successfully", async () => {
    mockMovieFindUnique.mockResolvedValue(mockMovie);
    mockMovieDelete.mockResolvedValue(mockMovie);

    await service.deleteMovie(1);

    expect(mockMovieDelete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it("should throw 404 when movie to delete is not found", async () => {
    mockMovieFindUnique.mockResolvedValue(null);

    await expect(service.deleteMovie(999)).rejects.toThrow(AppError);
    await expect(service.deleteMovie(999)).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(mockMovieDelete).not.toHaveBeenCalled();
  });
});
