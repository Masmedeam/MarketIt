import React from 'react';
import { cn } from '../../lib/utils';

const variants = {
  default: 'ui-button--default',
  secondary: 'ui-button--secondary',
  outline: 'ui-button--outline',
  ghost: 'ui-button--ghost',
  link: 'ui-button--link',
};

const sizes = {
  default: 'ui-button--md',
  sm: 'ui-button--sm',
  lg: 'ui-button--lg',
  icon: 'ui-button--icon',
};

export function Button({ className, variant = 'default', size = 'default', ...props }) {
  return <button className={cn('ui-button', variants[variant], sizes[size], className)} {...props} />;
}
