import { useRef, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';

// React 19 ref cleanup pattern - refs now support cleanup functions
export const React19RefDemo = () => {
  const [showComponent, setShowComponent] = useState(false);

  return (
    <div className="space-y-4 p-6">
      <h3 className="text-xl font-semibold">React 19 Ref Cleanup Demo</h3>
      <Button onClick={() => setShowComponent(!showComponent)}>
        {showComponent ? 'Hide Component' : 'Show Component'}
      </Button>
      {showComponent && <RefCleanupExample />}
    </div>
  );
};

const RefCleanupExample = () => {
  const [count, setCount] = useState(0);

  // Enhanced ref callback with cleanup in React 19
  const enhancedRef = useRef<HTMLDivElement | null>(null);

  // Ref callback that returns a cleanup function (React 19 feature)
  const refCallback = (element: HTMLDivElement | null) => {
    if (element) {
      // Setup
      console.log('Setting up ref for element:', element);

      const observer = new ResizeObserver((entries) => {
        console.log('Element resized:', entries[0].contentRect);
      });

      observer.observe(element);

      // Return cleanup function (React 19 feature)
      return () => {
        console.log('Cleaning up ref for element:', element);
        observer.disconnect();
      };
    }

    // No cleanup needed for null
    return undefined;
  };

  // Traditional useEffect cleanup for comparison
  useEffect(() => {
    const element = enhancedRef.current;
    if (!element) return;

    const handleClick = () => {
      console.log('Element clicked!');
    };

    element.addEventListener('click', handleClick);

    // Traditional cleanup
    return () => {
      element.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div
        ref={refCallback}
        className="min-h-[100px] cursor-pointer rounded bg-blue-100 p-4 transition-all hover:bg-blue-200"
        style={{ height: `${100 + count * 20}px` }}
      >
        <p>This element demonstrates React 19 ref cleanup.</p>
        <p>Height: {100 + count * 20}px</p>
        <p>Click me and check the console for events!</p>
      </div>

      <div ref={enhancedRef} className="rounded bg-green-100 p-4">
        <p>This element uses traditional useEffect cleanup.</p>
        <p>Count: {count}</p>
      </div>

      <Button onClick={() => setCount((c) => c + 1)}>
        Increase Size (Count: {count})
      </Button>

      <div className="text-sm text-gray-600">
        <p>• The blue box uses React 19 ref cleanup patterns</p>
        <p>• The green box uses traditional useEffect cleanup</p>
        <p>• Check the browser console to see cleanup events</p>
        <p>• Toggle the component visibility to see cleanup in action</p>
      </div>
    </div>
  );
};

// Example of ref forwarding with cleanup (React 19 pattern)
export const ForwardRefWithCleanup = () => {
  const [mounted, setMounted] = useState(true);

  return (
    <div className="space-y-4 p-6">
      <h3 className="text-xl font-semibold">Ref Forwarding with Cleanup</h3>
      <Button onClick={() => setMounted(!mounted)}>
        {mounted ? 'Unmount' : 'Mount'} Component
      </Button>
      {mounted && <CleanupForwardRefComponent />}
    </div>
  );
};

const CleanupForwardRefComponent = () => {
  // Ref callback with cleanup for forwarded refs
  const forwardedRefCallback = (element: HTMLInputElement | null) => {
    if (element) {
      // Setup focus management
      element.focus();

      const handleFocus = () => console.log('Input focused');
      const handleBlur = () => console.log('Input blurred');

      element.addEventListener('focus', handleFocus);
      element.addEventListener('blur', handleBlur);

      // Return cleanup function
      return () => {
        element.removeEventListener('focus', handleFocus);
        element.removeEventListener('blur', handleBlur);
      };
    }
  };

  return (
    <div className="rounded-lg border p-4">
      <input
        ref={forwardedRefCallback}
        type="text"
        placeholder="This input auto-focuses and logs events"
        className="w-full rounded border px-3 py-2"
      />
      <p className="mt-2 text-sm text-gray-600">
        This input demonstrates ref cleanup with event listeners
      </p>
    </div>
  );
};
