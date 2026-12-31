/**
 * The three non-content page states. Pages check them in this order:
 * Loading (isLoading), ErrorState (error), EmptyState (notFound or no items).
 */
import { Box, Spinner, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';

export interface LoadingProps {
  label?: string;
}

/** Centered spinner; also the Suspense fallback for lazy pages. */
export function Loading({ label }: LoadingProps) {
  return (
    <Box
      role='status'
      className='flex min-h-[30vh] flex-row items-center justify-center'
    >
      <Spinner size='large' {...(label ? { loadingText: label } : {})} />
    </Box>
  );
}

export interface EmptyStateProps {
  title: string;
  description?: string;
}

/** Nothing to show: an empty catalog or a record the API reports missing. */
export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <Box className='py-16'>
      <Text size='lg' weight='medium' align='center'>
        {title}
      </Text>
      {description ? (
        <Text color='muted' align='center' className='mt-2'>
          {description}
        </Text>
      ) : null}
    </Box>
  );
}

export interface ErrorStateProps {
  error: Error;
}

/** The API failed or could not be reached; distinct from a record that does not exist. */
export function ErrorState({ error }: ErrorStateProps) {
  const texts = useTexts();
  return (
    <Box role='alert' className='py-16'>
      <Text size='lg' weight='medium' align='center'>
        {texts.pageState.errorTitle}
      </Text>
      <Text color='muted' align='center' className='mt-2'>
        {texts.pageState.errorDescription}
      </Text>
      <Text size='xs' color='muted' align='center' className='mt-2 font-mono'>
        {error.message}
      </Text>
    </Box>
  );
}
