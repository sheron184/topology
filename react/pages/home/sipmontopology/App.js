import * as React from "react";
import CssBaseline from "@mui/material/CssBaseline";
import MainPage from "./components/MainPage";
import DashboardView from "./components/DashboardView";
import 'animate.css';
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Typography } from "@mui/material";
import { useLocation } from "react-router-dom";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

function App({ isDarkMode }) {
  const query = useQuery();
  const viewQueryParam = query.get('view');

  const theme = createTheme({
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      background: {
        default: isDarkMode ? '#222' : '#ffffff',
        paper: isDarkMode ? '#222' : '#f5f5f5',
      }
    },
    typography: {
      fontSize: 14,
    },
  });


  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {viewQueryParam ? <DashboardView /> : <MainPage />}
    </ThemeProvider>
  );
}

export default App;
