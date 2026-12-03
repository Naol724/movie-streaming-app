import { Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import Toast from '../Toast/Toast.jsx';
import MovieModal from '../MovieModal/MovieModal.jsx';
import AccountPanel from '../AccountPanel/AccountPanel.jsx';
import SignInPage from '../../features/auth/SignInPage.jsx';

export default function RootLayout() {
  const { signedIn, player, closeMovie } = useApp();
  const { user: serverUser } = useAuth();

  // Not signed in (neither via server nor demo) — show the sign-in page
  if (!signedIn && !serverUser) {
    return (
      <>
        <SignInPage />
        <Toast />
      </>
    );
  }

  return (
    <>
      <Outlet />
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
}
