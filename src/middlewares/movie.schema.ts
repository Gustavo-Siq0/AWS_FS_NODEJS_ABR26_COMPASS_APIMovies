const currentYear = new Date().getFullYear();

export function createMovieSchema(body: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const { title, description, releaseYear, genre, directorId } = body;

  // title
  if (title === undefined || title === null) {
    errors.push("title is required and cannot be empty");
  } else if (typeof title !== "string" || title.length < 1) {
    errors.push("title is required and cannot be empty");
  }

  // description (optional)
  if (description !== undefined && description !== null) {
    if (typeof description !== "string") {
      errors.push("description must be a string");
    } else if (description.length > 255) {
      errors.push("description must have at most 255 characters");
    }
  }

  // releaseYear
  if (releaseYear === undefined || releaseYear === null) {
    errors.push("releaseYear is required");
  } else {
    const year = Number(releaseYear);
    if (!Number.isInteger(year)) {
      errors.push("releaseYear must be an integer");
    } else if (year < 1888) {
      errors.push("releaseYear must be a valid year (>= 1888)");
    } else if (year > currentYear) {
      errors.push(`releaseYear cannot be greater than the current year (${currentYear})`);
    }
  }

  // genre
  if (genre === undefined || genre === null) {
    errors.push("genre is required and cannot be empty");
  } else if (typeof genre !== "string" || genre.length < 1) {
    errors.push("genre is required and cannot be empty");
  }

  // directorId
  if (directorId === undefined || directorId === null) {
    errors.push("directorId is required");
  } else {
    const id = Number(directorId);
    if (!Number.isInteger(id)) {
      errors.push("directorId must be an integer");
    } else if (id <= 0) {
      errors.push("directorId must be a positive number");
    }
  }

  return errors;
}

export const updateMovieSchema = createMovieSchema;

export interface CreateMovieInput {
  title: string;
  description?: string;
  releaseYear: number;
  genre: string;
  directorId: number;
}
