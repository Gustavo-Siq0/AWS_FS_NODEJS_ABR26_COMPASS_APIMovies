export function createDirectorSchema(body: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const { name } = body;

  if (name === undefined || name === null) {
    errors.push("name is required");
  } else if (typeof name !== "string") {
    errors.push("name must be a string");
  } else {
    if (name.length < 3) {
      errors.push("name must have at least 3 characters");
    }
    if (name.length > 50) {
      errors.push("name must have at most 50 characters");
    }
  }

  return errors;
}

export const updateDirectorSchema = createDirectorSchema;

export interface CreateDirectorInput {
  name: string;
}

export type UpdateDirectorInput = CreateDirectorInput;
