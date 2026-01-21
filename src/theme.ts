import { createTheme } from '@mui/material/styles';

// Brogan Automator Theme - Deep teal/slate aesthetic
export const theme = createTheme({
  palette: {
    primary: {
      main: '#0D9488', // Teal 600
      light: '#CCFBF1', // Teal 100
      dark: '#0F766E', // Teal 700
    },
    secondary: {
      main: '#1E293B', // Slate 800
      light: '#F1F5F9', // Slate 100
      dark: '#0F172A', // Slate 900
    },
    error: {
      main: '#DC2626', // Red 600
      light: '#FEE2E2', // Red 100
    },
    success: {
      main: '#16A34A', // Green 600
      light: '#DCFCE7', // Green 100
    },
    background: {
      default: '#0F172A', // Slate 900 - dark background
      paper: '#1E293B', // Slate 800
    },
    text: {
      primary: '#F1F5F9', // Slate 100
      secondary: '#94A3B8', // Slate 400
    },
  },
  typography: {
    fontFamily: '"SF Pro Display", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: '1.75rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '1.5rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '1.25rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.125rem',
      fontWeight: 600,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    caption: {
      fontSize: '0.75rem',
      color: '#94A3B8',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0F172A',
          color: '#F1F5F9',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '12px 24px',
          fontSize: '1rem',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #0D9488 0%, #0F766E 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #0F766E 0%, #115E59 100%)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: '#1E293B',
            '& fieldset': {
              borderColor: '#334155',
            },
            '&:hover fieldset': {
              borderColor: '#0D9488',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#0D9488',
            },
          },
          '& .MuiInputBase-input': {
            color: '#F1F5F9',
            fontSize: '1rem',
            '&::placeholder': {
              color: '#64748B',
              opacity: 1,
            },
          },
          '& .MuiInputLabel-root': {
            color: '#94A3B8',
          },
          '& .MuiFormHelperText-root': {
            color: '#64748B',
          },
        },
      },
    },
    MuiCircularProgress: {
      styleOverrides: {
        root: {
          color: '#0D9488',
        },
      },
    },
  },
});
