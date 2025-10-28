export interface Movie {
  id?: number;
  name: string;           // Primary name field used consistently in components
  title?: string;         // Alternative title field for backend compatibility
  description: string;    // Required field for movie description
  genre: string;          // Required field for movie genre
  duration: string;       // Required field for movie duration (e.g., "2h 28m")
  language?: string;      // Optional language field
  rating?: number;        // Optional rating field
  releaseDate?: string;   // ISO string from backend
  director?: string;      // Optional director field
  cast?: string;          // Optional cast field
  image: string;          // Required field for movie poster image URL
  status: 'available' | 'coming_soon' | 'AVAILABLE' | 'COMING_SOON';  // Support both frontend and backend formats
}
