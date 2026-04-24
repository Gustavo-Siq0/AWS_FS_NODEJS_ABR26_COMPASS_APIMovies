import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { AppError } from "../../../src/middlewares/errorHandler.middleware";
import type { Director } from "../../../src/models/director.model";
import type { MovieWithDirector } from "../../../src/models/movie.model";

// ── Mock Prisma ──────────────────────────────────────────────────────────────

const mockDirectorFindUnique = jest.fn<(args: unknown) => Promise<Director | null>>();
const mockDirectorFindFirst = jest.fn<(args: unknown) => Promise<Director | null>>();
const mockDirectorFindMany = jest.fn<(args: unknown) => Promise<Director[]>>();
const mockDirectorCreate = jest.fn<(args: unknown) => Promise<Director>>();
const mockDirectorUpdate = jest.fn<(args: unknown) => Promise<Director>>();
const mockDirectorDelete = jest.fn<(args: unknown) => Promise<Director>>();
const mockMovieFindMany = jest.fn<(args: unknown) => Promise<MovieWithDirector[]>>();
const mockMovieCount = jest.fn<(args: unknown) => Promise<number>>();

jest.mock("../../../src/database/prismaClient", () => ({
  __esModule: true,
  default: {
    director: {
      findUnique: mockDirectorFindUnique,
      findFirst: mockDirectorFindFirst,
      findMany: mockDirectorFindMany,
      create: mockDirectorCreate,
      update: mockDirectorUpdate,
      delete: mockDirectorDelete,
    },
    movie: {
      findMany: mockMovieFindMany,
      count: mockMovieCount,
    },
  },
}));

import { DirectorService } from "../../../src/services/director.service";

const service = new DirectorService();

beforeEach(() => {
  jest.clearAllMocks();
});



describe("DirectorService.createDirector", () => {
  it("should create a director successfully", async () => {
    mockDirectorFindUnique.mockResolvedValue(null);
    mockDirectorCreate.mockResolvedValue({ id: 1, name: "Nolan" });

    const result = await service.createDirector({ name: "Nolan" });

    expect(result).toEqual({ id: 1, name: "Nolan" });
    expect(mockDirectorFindUnique).toHaveBeenCalledWith({ where: { name: "Nolan" } });
    expect(mockDirectorCreate).toHaveBeenCalledWith({ data: { name: "Nolan" } });
  });

  it("should throw 409 if director name already exists", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });

    await expect(service.createDirector({ name: "Nolan" })).rejects.toThrow(AppError);
    await expect(service.createDirector({ name: "Nolan" })).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(mockDirectorCreate).not.toHaveBeenCalled();
  });
});



describe("DirectorService.findAllDirectors", () => {
  it("should return all directors ordered by id", async () => {
    const directors = [
      { id: 1, name: "Nolan" },
      { id: 2, name: "Tarantino" },
    ];
    mockDirectorFindMany.mockResolvedValue(directors);

    const result = await service.findAllDirectors();

    expect(result).toEqual(directors);
    expect(mockDirectorFindMany).toHaveBeenCalledWith({ orderBy: { id: "asc" } });
  });

  it("should return empty array when no directors exist", async () => {
    mockDirectorFindMany.mockResolvedValue([]);

    const result = await service.findAllDirectors();

    expect(result).toEqual([]);
  });
});



describe("DirectorService.findDirectorById", () => {
  it("should return director when found", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });

    const result = await service.findDirectorById(1);

    expect(result).toEqual({ id: 1, name: "Nolan" });
    expect(mockDirectorFindUnique).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it("should throw 404 when director is not found", async () => {
    mockDirectorFindUnique.mockResolvedValue(null);

    await expect(service.findDirectorById(999)).rejects.toThrow(AppError);
    await expect(service.findDirectorById(999)).rejects.toMatchObject({
      statusCode: 404,
      message: "Director with id 999 not found",
    });
  });
});



describe("DirectorService.findMoviesByDirector", () => {
  it("should return movies for existing director", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });
    const movies: MovieWithDirector[] = [
      { id: 1, title: "Inception", description: "A great movie", releaseYear: 2010, genre: "Sci-Fi", directorId: 1, director: { id: 1, name: "Nolan" } },
    ];
    mockMovieFindMany.mockResolvedValue(movies);

    const result = await service.findMoviesByDirector(1);

    expect(result).toEqual(movies);
    expect(mockMovieFindMany).toHaveBeenCalledWith({
      where: { directorId: 1 },
      include: { director: true },
      orderBy: { id: "asc" },
    });
  });

  it("should return empty array when director has no movies", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });
    mockMovieFindMany.mockResolvedValue([]);

    const result = await service.findMoviesByDirector(1);

    expect(result).toEqual([]);
  });

  it("should throw 404 when director does not exist", async () => {
    mockDirectorFindUnique.mockResolvedValue(null);

    await expect(service.findMoviesByDirector(999)).rejects.toThrow(AppError);
    await expect(service.findMoviesByDirector(999)).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});



describe("DirectorService.updateDirector", () => {
  it("should update director successfully", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });
    mockDirectorFindFirst.mockResolvedValue(null);
    mockDirectorUpdate.mockResolvedValue({ id: 1, name: "Christopher Nolan" });

    const result = await service.updateDirector(1, { name: "Christopher Nolan" });

    expect(result).toEqual({ id: 1, name: "Christopher Nolan" });
    expect(mockDirectorUpdate).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { name: "Christopher Nolan" },
    });
  });

  it("should throw 404 when director to update is not found", async () => {
    mockDirectorFindUnique.mockResolvedValue(null);

    await expect(service.updateDirector(999, { name: "New Name" })).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("should throw 409 when new name conflicts with another director", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });
    mockDirectorFindFirst.mockResolvedValue({ id: 2, name: "Tarantino" });

    await expect(service.updateDirector(1, { name: "Tarantino" })).rejects.toThrow(AppError);
    await expect(service.updateDirector(1, { name: "Tarantino" })).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(mockDirectorUpdate).not.toHaveBeenCalled();
  });
});



describe("DirectorService.deleteDirector", () => {
  it("should delete director with no linked movies", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });
    mockMovieCount.mockResolvedValue(0);
    mockDirectorDelete.mockResolvedValue({ id: 1, name: "Nolan" });

    await service.deleteDirector(1);

    expect(mockDirectorDelete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it("should throw 404 when director to delete is not found", async () => {
    mockDirectorFindUnique.mockResolvedValue(null);

    await expect(service.deleteDirector(999)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("should throw 409 when director has linked movies", async () => {
    mockDirectorFindUnique.mockResolvedValue({ id: 1, name: "Nolan" });
    mockMovieCount.mockResolvedValue(3);

    await expect(service.deleteDirector(1)).rejects.toThrow(AppError);
    await expect(service.deleteDirector(1)).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(mockDirectorDelete).not.toHaveBeenCalled();
  });
});
