export interface Movie {
    id: number;
    title: string;
    description: string;
    releaseYear: number;
    genre: string;
    directorId: number;
}

export interface CreateMovieDTO {
  title: string;
  description?: string;
  releaseYear: number;
  genre: string;
  directorId: number;
}
export interface MovieWithDirector extends Movie {
    director: {
        id: number;
        name: string;
    };
}

export interface UpdateMovieDTO {
  title: string;
  description?: string;
  releaseYear: number;
  genre: string;
  directorId: number;
}

export interface MovieFilters {
  title?: string;
  genre?: string;
  releaseYear?: number;
}