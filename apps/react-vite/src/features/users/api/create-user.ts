import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';

import { api } from '@/lib/api-client';
import { ROLES } from '@/lib/authorization';
import { MutationConfig } from '@/lib/react-query';
import { User } from '@/types/api';

export const createUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.nativeEnum(ROLES),
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

export const createUser = ({
  data,
}: {
  data: CreateUserInput;
}): Promise<User> => {
  return api.post('/users', data);
};

type UseCreateUserOptions = {
  mutationConfig?: MutationConfig<typeof createUser>;
};

export const useCreateUser = ({
  mutationConfig,
}: UseCreateUserOptions = {}) => {
  const { onSuccess, onError, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: createUser,
    onSuccess: (...args) => {
      onSuccess?.(...args);
    },
    onError: (error, variables, context) => {
      console.log(error, variables, context);
      onError?.(error, variables, context);
    },
    ...restConfig,
  });
};
