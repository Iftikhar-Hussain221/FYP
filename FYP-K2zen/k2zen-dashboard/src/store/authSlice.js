import { createSlice } from '@reduxjs/toolkit';

const getInitialStateForRole = (role) => {
  const token = localStorage.getItem(`${role}_token`);
  const user = JSON.parse(localStorage.getItem(`${role}_user`) || 'null');
  return {
    user,
    token,
    isAuthenticated: !!token,
  };
};

const initialState = {
  user: getInitialStateForRole('user'),
  admin: getInitialStateForRole('admin'),
  partner: getInitialStateForRole('partner'),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token, role } = action.payload;
      const targetRole = role || user.role;
      
      // Determine the state branch
      let branch = 'user';
      if (targetRole === 'admin') branch = 'admin';
      else if (targetRole.includes('partner')) branch = 'partner';

      state[branch].user = user;
      state[branch].token = token;
      state[branch].isAuthenticated = true;

      localStorage.setItem(`${branch}_token`, token);
      localStorage.setItem(`${branch}_user`, JSON.stringify(user));
    },
    logout: (state, action) => {
      const branch = action.payload || 'user'; // payload is the role branch: 'user', 'admin', or 'partner'
      
      if (state[branch]) {
        state[branch].user = null;
        state[branch].token = null;
        state[branch].isAuthenticated = false;
        localStorage.removeItem(`${branch}_token`);
        localStorage.removeItem(`${branch}_user`);
      }
    },
    updateUser: (state, action) => {
      const { user, role } = action.payload;
      const targetRole = role || user.role;
      
      let branch = 'user';
      if (targetRole === 'admin') branch = 'admin';
      else if (targetRole.includes('partner')) branch = 'partner';

      if (state[branch].user) {
        state[branch].user = { ...state[branch].user, ...user };
        localStorage.setItem(`${branch}_user`, JSON.stringify(state[branch].user));
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setCredentials, logout, updateUser, setLoading, setError } = authSlice.actions;
export default authSlice.reducer;