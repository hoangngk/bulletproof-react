import { use, Suspense, useState, useActionState, useOptimistic } from 'react';

import { Button } from '@/components/ui/button';

import { React19RefDemo, ForwardRefWithCleanup } from './react19-refs';
import { UseCallbackReact19Demo, UseCallbackSummary } from './usecallback-react19';

// Demo data fetching with the 'use' hook
const fetchUserData = (
  delay: number = 1000,
): Promise<{ name: string; email: string }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        name: 'John Doe',
        email: 'john@example.com',
      });
    }, delay);
  });
};

// Component using the 'use' hook to read from a promise
const UserProfile = ({
  userPromise,
}: {
  userPromise: Promise<{ name: string; email: string }>;
}) => {
  const user = use(userPromise);

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-lg font-semibold">{user.name}</h3>
      <p className="text-gray-600">{user.email}</p>
    </div>
  );
};

// Form action example with useActionState
const formAction = async (
  prevState: { message: string; loading: boolean },
  formData: FormData,
) => {
  const message = formData.get('message') as string;

  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    message: `Message sent: ${message}`,
    loading: false,
  };
};

const ContactForm = () => {
  const [state, action, isPending] = useActionState(formAction, {
    message: '',
    loading: false,
  });

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="message" className="block text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          placeholder="Enter your message..."
        />
      </div>
      <Button type="submit" isLoading={isPending}>
        {isPending ? 'Sending...' : 'Send Message'}
      </Button>
      {state.message && (
        <p className="text-sm text-green-600">{state.message}</p>
      )}
    </form>
  );
};

// Optimistic updates example
type Message = {
  id: string;
  text: string;
  sending?: boolean;
};

const OptimisticMessages = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: 'Hello there!' },
    { id: '2', text: 'How are you doing?' },
  ]);

  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (state: Message[], newMessage: Message) => [...state, newMessage],
  );

  const sendMessage = async (text: string) => {
    const tempMessage: Message = {
      id: Date.now().toString(),
      text,
      sending: true,
    };

    addOptimisticMessage(tempMessage);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Update with actual message
    setMessages((prev) => [...prev, { ...tempMessage, sending: false }]);
  };

  const handleSubmit = (formData: FormData) => {
    const text = formData.get('text') as string;
    if (text.trim()) {
      sendMessage(text);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {optimisticMessages.map((message) => (
          <div
            key={message.id}
            className={`rounded px-3 py-2 ${
              message.sending
                ? 'bg-gray-100 text-gray-500 opacity-50'
                : 'bg-blue-100 text-blue-900'
            }`}
          >
            {message.text}
            {message.sending && <span className="ml-2">Sending...</span>}
          </div>
        ))}
      </div>

      <form action={handleSubmit} className="flex gap-2">
        <input
          name="text"
          type="text"
          placeholder="Type a message..."
          className="flex-1 rounded border px-3 py-2"
          required
        />
        <Button type="submit">Send</Button>
      </form>
    </div>
  );
};

// Main demo component showcasing React 19 features
export const React19FeaturesDemo = () => {
  const [userPromise, setUserPromise] = useState<Promise<{
    name: string;
    email: string;
  }> | null>(null);

  const loadUser = () => {
    setUserPromise(fetchUserData());
  };

  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold">React 19 Features Demo</h2>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">1. use Hook with Promises</h3>
        <Button onClick={loadUser}>Load User Data</Button>
        {userPromise && (
          <Suspense
            fallback={<div className="text-gray-500">Loading user...</div>}
          >
            <UserProfile userPromise={userPromise} />
          </Suspense>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">2. useActionState Hook</h3>
        <ContactForm />
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">3. useOptimistic Hook</h3>
        <OptimisticMessages />
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">4. Ref Cleanup Patterns</h3>
        <React19RefDemo />
        <ForwardRefWithCleanup />
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">5. useCallback in React 19</h3>
        <UseCallbackReact19Demo />
        <UseCallbackSummary />
      </div>
    </div>
  );
};
