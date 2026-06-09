export type CreateCommentPayload = {
  text: string;
  rating: number;
  establishmentId: number;
};

export type GetAllCommentsParams = {
  page?: number;
  take?: number;
  order?: 'ASC' | 'DESC';
};

export type GetCommentsByEstablishmentParams = {
  establishmentId: number;
  page?: number;
  take?: number;
  order?: 'ASC' | 'DESC';
};

export type UpdateCommentPayload = {
  commentId: number;
  text: string;
  rating: number;
};
