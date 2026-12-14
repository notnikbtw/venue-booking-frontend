import { createAsyncThunk } from '@reduxjs/toolkit';
import { getErrorMessage } from '@api/getErrorMessage';
import type { CommentType } from '@/types/establishment';
import type { PageType } from '@/types/pagination';
import { commentService } from '@/api/comment/comment.service';
import type {
  CreateCommentPayload,
  GetAllCommentsParams,
  GetCommentsByEstablishmentParams,
  UpdateCommentPayload,
} from '@/api/comment/comment.type';

export const createComment = createAsyncThunk<
  CommentType,
  CreateCommentPayload,
  { rejectValue: string }
>('comment/create', async (data, { rejectWithValue }) => {
  try {
    const response = await commentService.createComment(data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to create comment'));
  }
});

export const getAllComments = createAsyncThunk<
  PageType<CommentType>,
  GetAllCommentsParams,
  { rejectValue: string }
>('comment/getAll', async (params = {}, { rejectWithValue }) => {
  try {
    const response = await commentService.getAllComments(params);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to fetch comments'));
  }
});

export const getCommentsByEstablishment = createAsyncThunk<
  PageType<CommentType>,
  GetCommentsByEstablishmentParams,
  { rejectValue: string }
>('comment/getByEstablishment', async (params, { rejectWithValue }) => {
  try {
    const response = await commentService.getCommentsByEstablishment(params);
    return response.data;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to fetch comments for establishment')
    );
  }
});

export const updateComment = createAsyncThunk<
  CommentType,
  UpdateCommentPayload,
  { rejectValue: string }
>('comment/update', async (payload, { rejectWithValue }) => {
  try {
    const response = await commentService.updateComment(payload);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to update comment'));
  }
});

export const deleteComment = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>('comment/delete', async (commentId, { rejectWithValue }) => {
  try {
    await commentService.deleteComment(commentId);
    return commentId;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to delete comment'));
  }
});
