import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { validateBody } from "../../../src/middlewares/validationmiddleware";
import { createDirectorSchema, updateDirectorSchema } from "../../../src/middlewares/director.schema";
import { createMovieSchema, updateMovieSchema } from "../../../src/middlewares/movie.schema";
import type { Request, Response, NextFunction } from "express";

function mockReqResNext(body: Record<string, unknown>) {
  const req = { body } as Request;
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  } as unknown as Response;
  const next = jest.fn() as unknown as NextFunction;
  return { req, res, next };
}

describe("validateBody middleware", () => {
  it("should call next when validation passes", () => {
    const validator = jest.fn<(body: Record<string, unknown>) => string[]>().mockReturnValue([]);
    const middleware = validateBody(validator);
    const { req, res, next } = mockReqResNext({ name: "Test" });

    middleware(req, res, next);

    expect(validator).toHaveBeenCalledWith(req.body);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should return 400 with errors when validation fails", () => {
    const validator = jest.fn<(body: Record<string, unknown>) => string[]>().mockReturnValue(["field is required"]);
    const middleware = validateBody(validator);
    const { req, res, next } = mockReqResNext({});

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "field is required" });
    expect(next).not.toHaveBeenCalled();
  });

  it("should join multiple errors with '; '", () => {
    const validator = jest.fn<(body: Record<string, unknown>) => string[]>().mockReturnValue(["error 1", "error 2"]);
    const middleware = validateBody(validator);
    const { req, res, next } = mockReqResNext({});

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "error 1; error 2" });
  });
});


describe("createDirectorSchema", () => {
  it("should return no errors for a valid name", () => {
    const errors = createDirectorSchema({ name: "Christopher Nolan" });
    expect(errors).toEqual([]);
  });

  it("should return error when name is missing", () => {
    const errors = createDirectorSchema({});
    expect(errors).toContain("name is required");
  });

  it("should return error when name is null", () => {
    const errors = createDirectorSchema({ name: null });
    expect(errors).toContain("name is required");
  });

  it("should return error when name is not a string", () => {
    const errors = createDirectorSchema({ name: 123 });
    expect(errors).toContain("name must be a string");
  });

  it("should return error when name has less than 3 characters", () => {
    const errors = createDirectorSchema({ name: "AB" });
    expect(errors).toContain("name must have at least 3 characters");
  });

  it("should return error when name has more than 50 characters", () => {
    const errors = createDirectorSchema({ name: "A".repeat(51) });
    expect(errors).toContain("name must have at most 50 characters");
  });

  it("should accept name with exactly 3 characters", () => {
    const errors = createDirectorSchema({ name: "ABC" });
    expect(errors).toEqual([]);
  });

  it("should accept name with exactly 50 characters", () => {
    const errors = createDirectorSchema({ name: "A".repeat(50) });
    expect(errors).toEqual([]);
  });
});

describe("updateDirectorSchema", () => {
  it("should be the same function as createDirectorSchema", () => {
    expect(updateDirectorSchema).toBe(createDirectorSchema);
  });
});


describe("createMovieSchema", () => {
  const validBody = {
    title: "Inception",
    description: "A great movie",
    releaseYear: 2010,
    genre: "Sci-Fi",
    directorId: 1,
  };

  it("should return no errors for valid data", () => {
    const errors = createMovieSchema(validBody);
    expect(errors).toEqual([]);
  });

  it("should allow description to be omitted", () => {
    const { description, ...body } = validBody;
    const errors = createMovieSchema(body);
    expect(errors).toEqual([]);
  });


  it("should return error when title is missing", () => {
    const { title, ...body } = validBody;
    const errors = createMovieSchema(body);
    expect(errors).toContain("title is required and cannot be empty");
  });

  it("should return error when title is empty string", () => {
    const errors = createMovieSchema({ ...validBody, title: "" });
    expect(errors).toContain("title is required and cannot be empty");
  });


  it("should return error when description is not a string", () => {
    const errors = createMovieSchema({ ...validBody, description: 123 });
    expect(errors).toContain("description must be a string");
  });

  it("should return error when description exceeds 255 characters", () => {
    const errors = createMovieSchema({ ...validBody, description: "A".repeat(256) });
    expect(errors).toContain("description must have at most 255 characters");
  });


  it("should return error when releaseYear is missing", () => {
    const { releaseYear, ...body } = validBody;
    const errors = createMovieSchema(body);
    expect(errors).toContain("releaseYear is required");
  });

  it("should return error when releaseYear is not an integer", () => {
    const errors = createMovieSchema({ ...validBody, releaseYear: 20.5 });
    expect(errors).toContain("releaseYear must be an integer");
  });

  it("should return error when releaseYear is before 1888", () => {
    const errors = createMovieSchema({ ...validBody, releaseYear: 1800 });
    expect(errors).toContain("releaseYear must be a valid year (>= 1888)");
  });

  it("should return error when releaseYear is in the future", () => {
    const futureYear = new Date().getFullYear() + 1;
    const errors = createMovieSchema({ ...validBody, releaseYear: futureYear });
    expect(errors[0]).toMatch(/releaseYear cannot be greater than the current year/);
  });


  it("should return error when genre is missing", () => {
    const { genre, ...body } = validBody;
    const errors = createMovieSchema(body);
    expect(errors).toContain("genre is required and cannot be empty");
  });

  it("should return error when genre is empty string", () => {
    const errors = createMovieSchema({ ...validBody, genre: "" });
    expect(errors).toContain("genre is required and cannot be empty");
  });


  it("should return error when directorId is missing", () => {
    const { directorId, ...body } = validBody;
    const errors = createMovieSchema(body);
    expect(errors).toContain("directorId is required");
  });

  it("should return error when directorId is not an integer", () => {
    const errors = createMovieSchema({ ...validBody, directorId: 1.5 });
    expect(errors).toContain("directorId must be an integer");
  });

  it("should return error when directorId is zero or negative", () => {
    const errors = createMovieSchema({ ...validBody, directorId: 0 });
    expect(errors).toContain("directorId must be a positive number");
  });

  // multiple errors
  it("should return multiple errors at once", () => {
    const errors = createMovieSchema({});
    expect(errors.length).toBeGreaterThanOrEqual(4);
  });
});

describe("updateMovieSchema", () => {
  it("should be the same function as createMovieSchema", () => {
    expect(updateMovieSchema).toBe(createMovieSchema);
  });
});
