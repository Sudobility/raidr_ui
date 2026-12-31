import type { ComponentProps } from 'react';
import type { HttpMethod } from '@sudobility/raidr_types';
import { Badge } from '@sudobility/ui/components';

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

const VARIANT: Record<HttpMethod, BadgeVariant> = {
  GET: 'info',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'danger',
};

export interface MethodBadgeProps {
  method: HttpMethod;
}

/** HTTP method, colored by effect (reads blue, writes green/amber, deletes red). */
export function MethodBadge({ method }: MethodBadgeProps) {
  return (
    <Badge
      variant={VARIANT[method]}
      size='sm'
      className='min-w-[3.75rem] justify-center font-mono'
    >
      {method}
    </Badge>
  );
}
