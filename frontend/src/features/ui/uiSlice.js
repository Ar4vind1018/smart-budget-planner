import { createSlice } from '@reduxjs/toolkit';

function applyDarkClass(enabled) {
  if (enabled) document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
}

const persistedDark = (() => {
  try {
    return localStorage.getItem('sbp_darkMode') === 'true';
  } catch {
    return false;
  }
})();
// Apply on load
applyDarkClass(persistedDark);

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    darkMode: persistedDark,
  },
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      applyDarkClass(state.darkMode);
      try { localStorage.setItem('sbp_darkMode', String(state.darkMode)); } catch {}
    },
  },
});

export const { toggleSidebar, toggleDarkMode } = uiSlice.actions;
export default uiSlice.reducer;
