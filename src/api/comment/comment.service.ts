import axios from 'axios';
import axiosInstance from '@/api/axiosInstance';
import type {
  CreateCommentPayload,
  GetAllCommentsParams,
  GetCommentsByEstablishmentParams,
  UpdateCommentPayload,
} from '@/api/comment/comment.type';

const API_URL = import.meta.env.VITE_API_URL;
const SLICE_URL = '/comment';

if (!API_URL) {
  throw new Error('VITE_API_URL is not defined');
}

export const commentService = {
  createComment: (data: CreateCommentPayload) =>
    axiosInstance.post(`${API_URL}${SLICE_URL}`, data),

  getAllComments: (params: GetAllCommentsParams = {}) =>
    axios.get(`${API_URL}${SLICE_URL}/comments`, { params }),

  getCommentsByEstablishment: ({
    establishmentId,
    ...params
  }: GetCommentsByEstablishmentParams) =>
    axios.get(`${API_URL}${SLICE_URL}/establishment/${establishmentId}`, {
      params,
    }),

  updateComment: ({ commentId, text, rating }: UpdateCommentPayload) =>
    axiosInstance.patch(`${API_URL}${SLICE_URL}/${commentId}`, {
      text,
      rating,
    }),

  deleteComment: (commentId: number) =>
    axiosInstance.delete(`${API_URL}${SLICE_URL}/${commentId}`),
};
