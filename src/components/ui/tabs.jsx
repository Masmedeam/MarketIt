import React, { createContext, useContext, useMemo, useState } from 'react';
import { cn } from '../../lib/utils';

const TabsContext = createContext(null);

export function Tabs({ defaultValue, value, onValueChange, className, children }) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;
  const setValue = onValueChange ?? setInternalValue;

  const ctx = useMemo(() => ({ value: currentValue, setValue }), [currentValue]);

  return (
    <TabsContext.Provider value={ctx}>
      <div className={cn('ui-tabs', className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className, ...props }) {
  return <div className={cn('ui-tabs-list', className)} {...props} />;
}

export function TabsTrigger({ value, className, ...props }) {
  const ctx = useContext(TabsContext);
  const active = ctx?.value === value;
  return (
    <button
      className={cn('ui-tabs-trigger', active && 'is-active', className)}
      onClick={() => ctx?.setValue?.(value)}
      {...props}
    />
  );
}

export function TabsContent({ value, className, ...props }) {
  const ctx = useContext(TabsContext);
  if (ctx?.value !== value) return null;
  return <div className={cn('ui-tabs-content', className)} {...props} />;
}
