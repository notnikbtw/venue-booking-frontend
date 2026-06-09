export type RegisterPayload = {
  name: string;
  phoneNumber: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};
