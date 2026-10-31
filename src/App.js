import './App.css';
import { AppProvider } from './context/AppContext';
import Home from './Pages/Home/Home';

function App() {
  return (
    <AppProvider>
      <div className="App">
        <Home />
      </div>
    </AppProvider>
  );
}

export default App;
