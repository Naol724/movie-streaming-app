import React, { useState, useEffect } from "react";
import axios from "../../utils/axios";
import requests from "../../utils/requests";
import Classes from "./Banner.module.css";
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useApp } from '../../context/AppContext';
import { titleOf } from '../../utils/tmdb';

const Banner = () => {
  const [movies, setMovies] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const { openMovie, toggleMyList, isInList, toast, audioDescription } = useApp();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const request = await axios.get(requests.fetchNetflixOriginals);
        // Get first 5 movies for carousel
        setMovies(request.data.results.slice(0, 5));
      } catch (error) {
        console.log("Error fetching movies:", error);
      }
    };

    fetchData();
  }, []);

  // Auto-play carousel
  useEffect(() => {
    if (isAutoPlaying && movies.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => 
          prevIndex === movies.length - 1 ? 0 : prevIndex + 1
        );
      }, 3000); // Change slide every 3 seconds

      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, movies.length]);

  const truncate = (str, n) =>
    str?.length > n ? str.slice(0, n - 1) + "…" : str;

  const goToPrevious = () => {
    setIsAutoPlaying(false);
    setCurrentIndex(currentIndex === 0 ? movies.length - 1 : currentIndex - 1);
    setTimeout(() => setIsAutoPlaying(true), 10000); // Resume auto-play after 10s
  };

  const goToNext = () => {
    setIsAutoPlaying(false);
    setCurrentIndex(currentIndex === movies.length - 1 ? 0 : currentIndex + 1);
    setTimeout(() => setIsAutoPlaying(true), 10000); // Resume auto-play after 10s
  };

  const goToSlide = (index) => {
    setIsAutoPlaying(false);
    setCurrentIndex(index);
    setTimeout(() => setIsAutoPlaying(true), 10000); // Resume auto-play after 10s
  };

  if (movies.length === 0) {
    return (
      <div className={Classes.banner}>
        <div className={Classes.loading}>
          <div className={Classes.loadingSpinner}></div>
          <p>Loading amazing content...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={Classes.banner_carousel}>
        {/* Carousel Container */}
        <div className={Classes.carousel_container}>
          {movies.map((movie, index) => (
            <div
              key={index}
              className={`${Classes.banner} ${index === currentIndex ? Classes.active : ''}`}
              style={{
                backgroundSize: "cover",
                backgroundImage: `url("https://image.tmdb.org/t/p/original/${movie?.backdrop_path}")`,
                backgroundPosition: "center center",
                backgroundRepeat: "no-repeat"
              }}
            >
              <div className={Classes.banner__contents}>
                <h1 className={Classes.banner__title}>
                  {movie?.title || movie?.name || movie?.original_name}
                </h1>

                <p className={Classes.banner__description}>
                  {truncate(movie?.overview, window.innerWidth < 768 ? 100 : 150)}
                </p>

                <div className={Classes.banner__buttons}>
                  <button 
                    className={`${Classes.banner__button} ${Classes.play}`}
                    onClick={() => {
                      openMovie(movie, { autoPlay: true });
                      if (audioDescription) toast(`Audio description is on for ${titleOf(movie)}`);
                    }}
                  >
                    <PlayArrowIcon />
                    Play
                  </button>
                  <button 
                    className={Classes.banner__button}
                    onClick={() => openMovie(movie)}
                  >
                    <InfoOutlinedIcon />
                    More Info
                  </button>
                  <button 
                    className={Classes.banner__button}
                    onClick={() => {
                      const added = toggleMyList(movie);
                      toast(added ? `Added to My List: ${titleOf(movie)}` : `Removed from My List: ${titleOf(movie)}`);
                    }}
                  >
                    {isInList(movie) ? <CheckIcon /> : <AddIcon />}
                    {isInList(movie) ? 'In My List' : 'My List'}
                  </button>
                </div>
              </div>

              <div className={Classes.banner__fadeBottom} />
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button 
          className={`${Classes.carousel_arrow} ${Classes.prev}`}
          onClick={goToPrevious}
          aria-label="Previous slide"
        >
          <ChevronLeftIcon />
        </button>
        <button 
          className={`${Classes.carousel_arrow} ${Classes.next}`}
          onClick={goToNext}
          aria-label="Next slide"
        >
          <ChevronRightIcon />
        </button>

        {/* Dots Indicator */}
        <div className={Classes.carousel_dots}>
          {movies.map((_, index) => (
            <button
              key={index}
              className={`${Classes.dot} ${index === currentIndex ? Classes.active : ''}`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className={Classes.progress_container}>
          <div 
            className={Classes.progress_bar}
            style={{
              animationDuration: isAutoPlaying ? '3s' : 'paused',
              animationPlayState: isAutoPlaying ? 'running' : 'paused'
            }}
          />
        </div>
      </div>

    </>
  );
};

export default Banner;
