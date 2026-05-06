import React from 'react';
import { cn } from '../../lib/utils';

const variants = {
  default: 'ui-badge--default',
  secondary: 'ui-badge--secondary',
  outline: 'ui-badge--outline',
  destructive: 'ui-badge--destructive',
  ghost: 'ui-badge--ghost',
};

export function Badge({ className, variant = 'default', ...props }) {
  return <span className={cn('ui-badge', variants[variant], className)} {...props} />;
}
