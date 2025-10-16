import * as React from "react";
import CssBaseline from "@mui/material/CssBaseline";
import MainPage from "./components/MainPage";
import DashboardView from "./components/DashboardView";
import "animate.css";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { VoiceAlertProvider } from "./components/Contexts/VoiceAlertContext";

function useQuery() {
  const [searchParams, setSearchParams] = React.useState(
    new URLSearchParams(window.location.search)
  );

  React.useEffect(() => {
    const handlePopState = () => {
      setSearchParams(new URLSearchParams(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);

    // Also listen for programmatic navigation
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      originalPushState.apply(history, args);
      setSearchParams(new URLSearchParams(window.location.search));
    };

    history.replaceState = function (...args) {
      originalReplaceState.apply(history, args);
      setSearchParams(new URLSearchParams(window.location.search));
    };

    return () => {
      window.removeEventListener('popstate', handlePopState);
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }, []);

  return searchParams;
}

function App({ isDarkMode }) {
  const query = useQuery();
  const viewQueryParam = query.get('view');

  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? "dark" : "light",
          background: {
            default: isDarkMode ? "#222" : "#ffffff",
            paper: isDarkMode ? "#222" : "#f5f5f5",
          },
        },
        typography: {
          fontSize: 14,
        },
      }),
    [isDarkMode]
  );

  return (
    <VoiceAlertProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {viewQueryParam ? <DashboardView /> : <MainPage />}
      </ThemeProvider>
    </VoiceAlertProvider>
  );
}

export default App;