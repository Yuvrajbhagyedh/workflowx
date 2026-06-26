import { createTheme, PaletteMode } from '@mui/material';

export function buildTheme(mode: PaletteMode) {
  return createTheme({
    palette: {
      mode,
      primary: { main: '#2563eb' },
      secondary: { main: '#7c3aed' },
      ...(mode === 'dark'
        ? { background: { default: '#0f172a', paper: '#1e293b' } }
        : { background: { default: '#f4f6f8', paper: '#ffffff' } }),
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: ['Inter', 'Roboto', 'Segoe UI', 'sans-serif'].join(','),
      h1: { fontWeight: 700 },
      h2: { fontWeight: 700 },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
    },
  });
}
