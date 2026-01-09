export interface Movie {
  id: number; // TMDB ID
  title: string;
  overview: string;
  releaseYear: string;
  posterPath?: string; // TMDB poster path snippet e.g. "/path.jpg"
  rating?: number;
}

export interface SearchState {
  query: string;
  results: Movie[];
  isLoading: boolean;
  error: string | null;
}

export enum ViewState {
  HOME = 'HOME',
  PLAYER = 'PLAYER',
}