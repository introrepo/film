import React, { useState, useEffect } from 'react';
import Navbar from './ui/Navbar';
import MediaCard from './ui/MediaCard';
import VideoPlayer from './ui/VideoPlayer';
import { getTrendingMovies, searchMovies } from './services/geminiService';
import { Movie, ViewState } from './types';
import { Loader2 } from './ui/Icons';

function App() {
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string>('');

  // Initial load
  useEffect(() => {
    loadTrending();
  }, []);

  const loadTrending = async () => {
    setLoading(true);
    setError(null);
    try {
      const trending = await getTrendingMovies();
      setMovies(trending);
    } catch (err) {
      setError("Failed to load trending movies. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    if (query === lastQuery && movies.length > 0) return;
    
    setLoading(true);
    setError(null);
    setLastQuery(query);
    setView(ViewState.HOME);

    try {
      const results = await searchMovies(query);
      setMovies(results);
    } catch (err) {
      setError("Search failed. Please try a different query.");
    } finally {
      setLoading(false);
    }
  };

  const handleMovieClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setView(ViewState.PLAYER);
  };

  const handleBack = () => {
    setSelectedMovie(null);
    setView(ViewState.HOME);
  };

  // If in player view, render player full screen
  if (view === ViewState.PLAYER && selectedMovie) {
    return <VideoPlayer movie={selectedMovie} onBack={handleBack} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col font-sans text-slate-100 selection:bg-sky-500/30">
      <Navbar 
        onSearch={handleSearch} 
        onHomeClick={() => {
            setLastQuery('');
            loadTrending();
        }}
        isSearching={loading} 
      />

      <main className="flex-1 container mx-auto px-4 py-8">
        
        {/* Hero / Status Section */}
        <div className="mb-8">
           {lastQuery ? (
             <h2 className="text-2xl font-bold text-white flex items-center gap-2">
               Results for <span className="text-sky-500">"{lastQuery}"</span>
             </h2>
           ) : (
             <h2 className="text-2xl font-bold text-white flex items-center gap-2">
               Trending Now <span className="text-sm font-normal text-slate-400 ml-2">(Powered by Gemini)</span>
             </h2>
           )}
        </div>

        {/* Content Area */}
        {loading ? (
           <div className="flex flex-col items-center justify-center py-20">
             <Loader2 className="h-12 w-12 animate-spin text-sky-500 mb-4" />
             <p className="text-slate-400 animate-pulse">Finding the best movies for you...</p>
           </div>
        ) : error ? (
           <div className="rounded-lg border border-red-900/50 bg-red-900/20 p-8 text-center">
             <p className="text-red-200 mb-4">{error}</p>
             <button 
               onClick={loadTrending}
               className="px-4 py-2 bg-red-800 hover:bg-red-700 text-white rounded transition-colors"
             >
               Try Loading Trending
             </button>
           </div>
        ) : movies.length === 0 ? (
           <div className="text-center py-20 text-slate-500">
             <p>No movies found. Try a specific search like "Marvel movies" or "90s classics".</p>
           </div>
        ) : (
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
             {movies.map((movie) => (
               <MediaCard 
                 key={movie.id} 
                 movie={movie} 
                 onClick={handleMovieClick} 
               />
             ))}
           </div>
        )}
      </main>

      <footer className="border-t border-slate-800 bg-slate-950 py-8 mt-8">
        <div className="container mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} StreamGen. Data provided by TMDB/Gemini. Streaming via VidRock.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;