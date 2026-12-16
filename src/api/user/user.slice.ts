import { createSlice } from '@reduxjs/toolkit';
import type { UserType } from '@/types/user';
import type { PaginationType } from '@/types/pagination';
import { login, logout, register } from '@api/auth/auth.actions';
import {
  getCurrentUser,
  getUserById,
  getAllUsers,
  updateCurrentUser,
  updateUserById,
  deleteUser,
} from '@/api/user/user.actions';

interface UserState {
  user: UserType | null;
  users: UserType[];
  selectedUser: Record<number, UserType>;
  meta: PaginationType | null;
  loading: boolean;
  error: string | null;
  currentUserFailed: boolean;
}

const initialState: UserState = {
  user: null,
  users: [],
  selectedUser: {},
  meta: null,
  loading: false,
  error: null,
  currentUserFailed: false,
};

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearUser: state => {
      state.user = null;
    },
    clearSelectedUsers: state => {
      state.selectedUser = {};
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getCurrentUser.pending, state => {
        state.loading = true;
        state.currentUserFailed = false;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(getCurrentUser.rejected, state => {
        state.loading = false;
        state.user = null;
        state.currentUserFailed = true;
      })

      .addCase(getUserById.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser[action.payload.id] = action.payload;
      })
      .addCase(getUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getAllUsers.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(updateCurrentUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(updateUserById.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserById.fulfilled, (state, action) => {
        state.loading = false;

        const index = state.users.findIndex(u => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }

        if (state.user?.id === action.payload.id) {
          state.user = action.payload;
        }

        if (state.selectedUser[action.payload.id]) {
          state.selectedUser[action.payload.id] = action.payload;
        }
      })
      .addCase(updateUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(deleteUser.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.loading = false;

        const deletedId = action.meta.arg.id;
        state.users = state.users.filter(user => user.id !== deletedId);
        delete state.selectedUser[deletedId];

        if (state.user?.id === deletedId) {
          state.user = null;
        }
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(login.fulfilled, state => {
        state.currentUserFailed = false;
      })
      .addCase(register.fulfilled, state => {
        state.currentUserFailed = false;
      })

      .addCase(logout.fulfilled, state => {
        state.user = null;
      })
      .addCase(logout.rejected, state => {
        state.user = null;
      });
  },
});

export const { clearUser, clearSelectedUsers } = userSlice.actions;
export default userSlice.reducer;
