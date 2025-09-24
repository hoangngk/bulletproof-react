import { useState, useCallback, useEffect, useMemo, memo } from 'react';

import { Button } from '@/components/ui/button';

// Demo component to show when useCallback is still needed in React 19
export const UseCallbackReact19Demo = () => {
  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold">useCallback in React 19 Era</h2>
      
      <div className="space-y-6">
        <CompilerOptimizedExample />
        <StillNeedCallbackExample />
        <DependencyArrayExample />
        <PerformanceCriticalExample />
      </div>
    </div>
  );
};

// 1. React Compiler handles this automatically
const CompilerOptimizedExample = () => {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  // ❌ NOT needed with React Compiler - it automatically optimizes this
  // const handleIncrement = useCallback(() => {
  //   setCount(c => c + 1);
  // }, []);

  // ✅ React Compiler automatically memoizes this
  const handleIncrement = () => {
    setCount(c => c + 1);
  };

  // ✅ React Compiler handles this too
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-lg font-semibold mb-4">1. React Compiler Handles This</h3>
      <div className="space-y-4">
        <p>Count: {count}</p>
        <input
          value={name}
          onChange={handleNameChange}
          placeholder="Enter name..."
          className="rounded border px-3 py-2"
        />
        <Button onClick={handleIncrement}>Increment</Button>
        <div className="text-sm text-gray-600">
          <p>✅ React Compiler automatically optimizes these handlers</p>
          <p>❌ No need for useCallback in simple cases</p>
        </div>
      </div>
    </div>
  );
};

// Heavy computation component for testing
const ExpensiveComponent = memo(({ onAction }: { onAction: () => void }) => {
  // Simulate expensive computation
  const expensiveValue = useMemo(() => {
    console.log('🔴 ExpensiveComponent: Computing expensive value...');
    let result = 0;
    for (let i = 0; i < 1000000; i++) {
      result += Math.random();
    }
    return result;
  }, []);

  console.log('🟡 ExpensiveComponent: Rendering...');

  return (
    <div className="rounded bg-yellow-50 p-4">
      <p>Expensive computation result: {expensiveValue.toFixed(2)}</p>
      <Button onClick={onAction} size="sm">Trigger Action</Button>
    </div>
  );
});
ExpensiveComponent.displayName = 'ExpensiveComponent';

// 2. Still need useCallback for memo() optimization and external dependencies
const StillNeedCallbackExample = () => {
  const [count, setCount] = useState(0);
  const [otherState, setOtherState] = useState(0);

  // ✅ STILL NEEDED: useCallback prevents ExpensiveComponent re-render
  const handleAction = useCallback(() => {
    console.log('Action triggered with count:', count);
    // Some action that depends on count
  }, [count]);

  // ❌ WITHOUT useCallback - causes unnecessary re-renders
  // const handleAction = () => {
  //   console.log('Action triggered with count:', count);
  // };

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-lg font-semibold mb-4">2. Still Need useCallback</h3>
      <div className="space-y-4">
        <p>Count: {count} | Other: {otherState}</p>
        <div className="flex gap-2">
          <Button onClick={() => setCount(c => c + 1)}>Count++</Button>
          <Button onClick={() => setOtherState(s => s + 1)}>Other++</Button>
        </div>
        <ExpensiveComponent onAction={handleAction} />
        <div className="text-sm text-gray-600">
          <p>✅ useCallback prevents ExpensiveComponent re-render when count changes</p>
          <p>🔴 Check console to see when expensive computation runs</p>
        </div>
      </div>
    </div>
  );
};

// 3. useCallback with dependency arrays for external APIs
const DependencyArrayExample = () => {
  const [userId, setUserId] = useState(1);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // ✅ STILL NEEDED: useCallback with dependencies for useEffect
  const fetchUserData = useCallback(async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      const userData = { id: userId, name: `User ${userId}`, email: `user${userId}@example.com` };
      setData(userData);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]); // Dependency on userId

  // useEffect depends on the callback
  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]); // This needs fetchUserData to be stable

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-lg font-semibold mb-4">3. Dependencies & useEffect</h3>
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setUserId(1)}>User 1</Button>
          <Button onClick={() => setUserId(2)}>User 2</Button>
          <Button onClick={() => setUserId(3)}>User 3</Button>
        </div>
        
        {loading ? (
          <p>Loading user {userId}...</p>
        ) : data ? (
          <div className="rounded bg-blue-50 p-3">
            <p><strong>Name:</strong> {data.name}</p>
            <p><strong>Email:</strong> {data.email}</p>
          </div>
        ) : null}
        
        <div className="text-sm text-gray-600">
          <p>✅ useCallback ensures fetchUserData is stable for useEffect</p>
          <p>✅ Only re-creates when userId changes</p>
        </div>
      </div>
    </div>
  );
};

// 4. Performance-critical scenarios (event handlers with complex logic)
const PerformanceCriticalExample = () => {
  const [items, setItems] = useState<{ id: number; name: string }[]>(() =>
    Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `Item ${i}` }))
  );
  const [filter, setFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // ✅ STILL NEEDED: Complex logic that should be memoized
  const handleItemToggle = useCallback((itemId: number) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
        // Complex logic that you don't want to re-create
        console.log(`Selected item ${itemId}, total selected: ${newSet.size}`);
        
        // Imagine complex calculations here
        if (newSet.size > 10) {
          console.log('Warning: Many items selected, consider bulk operations');
        }
      }
      return newSet;
    });
  }, []); // No dependencies - stable reference

  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.name.toLowerCase().includes(filter.toLowerCase())
    ).slice(0, 10); // Show only first 10 for demo
  }, [items, filter]);

  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-lg font-semibold mb-4">4. Performance-Critical Cases</h3>
      <div className="space-y-4">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter items..."
          className="w-full rounded border px-3 py-2"
        />
        
        <p>Selected: {selectedIds.size} items</p>
        
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {filteredItems.map(item => (
            <label key={item.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.has(item.id)}
                onChange={() => handleItemToggle(item.id)}
              />
              <span>{item.name}</span>
            </label>
          ))}
        </div>
        
        <div className="text-sm text-gray-600">
          <p>✅ useCallback for complex event handlers</p>
          <p>✅ Prevents re-creating expensive toggle logic</p>
          <p>🔴 Check console for selection feedback</p>
        </div>
      </div>
    </div>
  );
};

// Summary component
export const UseCallbackSummary = () => {
  return (
    <div className="rounded-lg bg-gray-50 p-6">
      <h3 className="text-lg font-semibold mb-4">When to use useCallback in React 19:</h3>
      
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <span className="text-green-500">✅</span>
          <div>
            <strong>Props to memo() components:</strong>
            <p className="text-sm text-gray-600">Prevent unnecessary re-renders of memoized children</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <span className="text-green-500">✅</span>
          <div>
            <strong>useEffect dependencies:</strong>
            <p className="text-sm text-gray-600">Ensure stable references for effect dependencies</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <span className="text-green-500">✅</span>
          <div>
            <strong>Complex event handlers:</strong>
            <p className="text-sm text-gray-600">Expensive computations or complex logic</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <span className="text-green-500">✅</span>
          <div>
            <strong>Library integrations:</strong>
            <p className="text-sm text-gray-600">Third-party libraries expecting stable references</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <span className="text-red-500">❌</span>
          <div>
            <strong>Simple event handlers:</strong>
            <p className="text-sm text-gray-600">React Compiler handles these automatically</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <span className="text-red-500">❌</span>
          <div>
            <strong>Every function:</strong>
            <p className="text-sm text-gray-600">Over-optimization can hurt performance</p>
          </div>
        </div>
      </div>
    </div>
  );
};