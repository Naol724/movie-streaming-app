import React from 'react';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import Banner from '../../components/Banner/Banner';
import Rowlist from '../../components/Rows/RowsList/Rowlist';
import SignIn from '../../components/SignIn/SignIn';
import MovieModal from '../../components/MovieModal/MovieModal';
import AccountPanel from '../../components/AccountPanel/AccountPanel';
import Toast from '../../components/Toast/Toast';
import SearchResults from '../../components/Search/SearchResults';
import TitleRow from '../../components/Rows/TitleRow/TitleRow';
import { useApp } from '../../context/AppContext';

const Home = () => {
  const { signedIn, searchQuery, myList, history, player, closeMovie } = useApp();
  const rowsBeforeCatalog = (myList.length > 0 ? 1 : 0) + (history.length > 0 ? 1 : 0);

  if (!signedIn) {
    return (
      <>
        <SignIn />
        <Toast />
      </>
    );
  }

  return (
    <>
      <Header />
      {searchQuery ? (
        <SearchResults />
      ) : (
        <>
          <Banner />
          <TitleRow
            rowId="my-list"
            title="My List"
            movies={myList}
            direction="right"
            empty="Your list is empty. Use My List on any title to save it here."
          />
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
      <Footer />
      <MovieModal
        movie={player.movie}
        isOpen={player.open}
        autoPlay={player.autoPlay}
        onClose={closeMovie}
      />
      <AccountPanel />
      <Toast />
    </>
  );
};

export default Home;
