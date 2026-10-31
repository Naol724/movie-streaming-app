import React from 'react';
import Row from '../Row/Row';
import requests from '../../../utils/requests';
import { useApp } from '../../../context/AppContext';

const Rowlist = ({ startIndex = 0 }) => {
  const { activeProfile } = useApp();
  const rows = [
    { title: 'NETFLIX ORIGINALS', fetchUrl: requests.fetchNetflixOriginals, isLargeRow: true },
    { title: 'Trending Now', fetchUrl: requests.fetchTrending },
    { title: 'Top Rated', fetchUrl: requests.fetchTopRatedMovies },
    { title: 'Action Movies', fetchUrl: requests.fetchActionMovies },
    { title: 'Comedy Movies', fetchUrl: requests.fetchComedyMovies },
    !activeProfile?.isKids && { title: 'Horror Movies', fetchUrl: requests.fetchHorrorMovies },
    { title: 'Romance Movies', fetchUrl: requests.fetchRomanceMovies },
    { title: 'TV Shows', fetchUrl: requests.fetchTvShow },
    { title: 'Documentaries', fetchUrl: requests.fetchDocumentaries },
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
};

export default Rowlist;
