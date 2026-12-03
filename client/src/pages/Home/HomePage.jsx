import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import Banner from '../../components/Banner/Banner.jsx';
import Rowlist from '../../components/Rows/RowsList/Rowlist.jsx';
import TitleRow from '../../components/Rows/TitleRow/TitleRow.jsx';
import SearchResults from '../../components/Search/SearchResults.jsx';
import { useApp } from '../../context/AppContext.jsx';
import useSEO from '../../hooks/useSEO.js';

export default function HomePage() {
  const { searchQuery, myList, history } = useApp();
  useSEO(
    'VYORA — Discover. Explore. Experience.',
    'Discover movies and TV shows, watch official trailers, build your watchlist, and get personalized recommendations on VYORA.'
  );
  const rowsBeforeCatalog = (myList.length > 0 ? 1 : 0) + (history.length > 0 ? 1 : 0);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#101014', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main style={{ flex: 1, paddingTop: '64px' }}>
        {searchQuery ? (
          <SearchResults />
        ) : (
          <>
            <Banner />
            {myList.length > 0 && (
              <TitleRow
                rowId="my-list"
                title="My List"
                movies={myList}
                direction="right"
                empty="Your list is empty. Add any title to save it here."
              />
            )}
            {history.length > 0 && (
              <TitleRow
                title="Continue Watching"
                movies={history}
                direction={myList.length > 0 ? 'left' : 'right'}
              />
            )}
            <Rowlist startIndex={rowsBeforeCatalog} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
