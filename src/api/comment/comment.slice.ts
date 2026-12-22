import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CommentType } from '@/types/establishment';
import type { PaginationType } from '@/types/pagination';
import {
  createComment,
  getAllComments,
  getCommentsByEstablishment,
  updateComment,
  deleteComment,
} from '@/api/comment/comment.actions';

interface CommentState {
  comment: CommentType[];
  meta: PaginationType | null;
  loading: boolean;
  error: string | null;
}

const initialState: CommentState = {
  comment: [],
  meta: null,
  loading: false,
  error: null,
};

const commentSlice = createSlice({
  name: 'comment',
  initialState,
  reducers: {
    clearComment: state => {
      state.comment = [];
      state.meta = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(createComment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        createComment.fulfilled,
        (state, action: PayloadAction<CommentType>) => {
          state.loading = false;
          state.comment.unshift(action.payload);
          if (state.meta) state.meta.itemCount += 1;
        }
      )
      .addCase(createComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(getAllComments.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllComments.fulfilled, (state, action) => {
        state.loading = false;
        state.comment = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(getAllComments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(getCommentsByEstablishment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCommentsByEstablishment.fulfilled, (state, action) => {
        state.loading = false;
        const isFirstPage =
          action.meta.arg.page === undefined || action.meta.arg.page === 1;
        state.comment = isFirstPage
          ? action.payload.data
          : [...state.comment, ...action.payload.data];
        state.meta = action.payload.meta;
      })
      .addCase(getCommentsByEstablishment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(updateComment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateComment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.comment.findIndex(
          com => com.id === action.payload.id
        );
        if (index !== -1) {
          state.comment[index] = action.payload;
        }
      })
      .addCase(updateComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      })

      .addCase(deleteComment.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.loading = false;
        state.comment = state.comment.filter(com => com.id !== action.payload);
        if (state.meta) state.meta.itemCount -= 1;
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { clearComment } = commentSlice.actions;
export default commentSlice.reducer;
