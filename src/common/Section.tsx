import type { ReactNode } from 'react';
import { Box, cn } from '@sudobility/ui/components';

export interface SectionProps {
  children: ReactNode;
  spacing?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SPACING = { sm: 'py-4', md: 'py-8', lg: 'py-12', xl: 'py-20' } as const;

/** Full-width band with a constrained, padded inner container. */
export function Section({ children, spacing = 'md', className }: SectionProps) {
  return (
    <Box className={cn(SPACING[spacing], className)} as='section'>
      <Box className='mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8'>
        {children}
      </Box>
    </Box>
  );
}
