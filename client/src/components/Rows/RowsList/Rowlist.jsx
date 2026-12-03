import Row from '../Row/Row.jsx';
import requests from '../../../utils/requests.js';
import { useApp } from '../../../context/AppContext.jsx';

export default function Rowlist({ startIndex = 0 }) {
  const { activeProfile } = useApp();

  const rows = [
    { title: 'VYORA Spotlight',   fetchUrl: requests.fetchNetflixOriginals, isLargeRow: true },
    { title: 'Trending Now',      fetchUrl: requests.fetchTrending },
    { title: 'Popular Movies',    fetchUrl: requests.fetchPopularMovies },
    { title: 'Top Rated',         fetchUrl: requests.fetchTopRatedMovies },
    { title: 'Upcoming Releases', fetchUrl: requests.fetchUpcomingMovies },
    { title: 'Action',            fetchUrl: requests.fetchActionMovies },
    { title: 'Comedy',            fetchUrl: requests.fetchComedyMovies },
    !activeProfile?.isKids && { title: 'Horror', fetchUrl: requests.fetchHorrorMovies },
    { title: 'Romance',           fetchUrl: requests.fetchRomanceMovies },
    { title: 'Sci-Fi',            fetchUrl: requests.fetchSciFiMovies },
    { title: 'TV Shows',          fetchUrl: requests.fetchTvShows },
    { title: 'Top Rated TV',      fetchUrl: requests.fetchTopRatedTv },
    { title: 'Documentaries',     fetchUrl: requests.fetchDocumentaries },
  ].filter(Boolean);

  return (
    <>
      {rows.map((row, index) => (
        <Row
          key={row.title}
          title={row.title}
          fetchUrl={row.fetchUrl}
          isLargeRow={row.isLargeRow}
          direction={(startIndex + index) % 2 === 0 ? 'right' : 'left'}
        />
      ))}
    </>
  );
}
