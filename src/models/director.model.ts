export interface Director {
  id: number;
  name: string;
}

export interface DirectorWithMovies extends Director {
  movies: {
    id: number;
    title: string;
    description: string | null;
    releaseYear: number;
    genre: string;
    directorId: number;
  }[];
}

export interface CreateDirectorDTO {
  name: string;
}

export interface UpdateDirectorDTO {
  name: string;
}
