import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Form, FormDrawer, Input, Select } from '@/components/ui/form';
import { useNotifications } from '@/components/ui/notifications';
import { ROLES } from '@/lib/authorization';

import { createUserInputSchema, useCreateUser } from '../api/create-user';

export const CreateUser = () => {
  const { addNotification } = useNotifications();
  const createUserMutation = useCreateUser({
    mutationConfig: {
      onSuccess: () => {
        addNotification({
          type: 'success',
          title: 'User Created',
        });
      },
      onError: (error) => {
        addNotification({
          type: 'error',
          title: 'Error Creating User',
          message: error.message,
        });
      },
    },
  });

  return (
    <FormDrawer
      isDone={createUserMutation.isSuccess}
      triggerButton={
        <Button size="sm" icon={<Plus className="size-4" />}>
          Create User
        </Button>
      }
      title="Create User"
      submitButton={
        <Button
          isLoading={createUserMutation.isPending}
          form="create-user"
          type="submit"
          size="sm"
          disabled={createUserMutation.isPending}
        >
          Submit
        </Button>
      }
    >
      <Form
        id="create-user"
        onSubmit={(values) => {
          createUserMutation.mutate({ data: values });
        }}
        schema={createUserInputSchema}
        options={{
          defaultValues: {
            email: '',
            password: '',
            firstName: '',
            lastName: '',
            role: ROLES.USER,
          },
        }}
      >
        {({ register, formState }) => (
          <>
            <Input
              label="Email"
              error={formState.errors['email']}
              registration={register('email')}
            />

            <Input
              label="Password"
              error={formState.errors['password']}
              registration={register('password')}
              type="password"
            />

            <Input
              label="First Name"
              error={formState.errors['firstName']}
              registration={register('firstName')}
            />

            <Input
              label="Last Name"
              error={formState.errors['lastName']}
              registration={register('lastName')}
            />

            <Select
              label="Role"
              error={formState.errors['role']}
              registration={register('role')}
              options={Object.values(ROLES).map((role) => ({
                label: role,
                value: role as keyof typeof ROLES,
              }))}
            />
          </>
        )}
      </Form>
    </FormDrawer>
  );
};
