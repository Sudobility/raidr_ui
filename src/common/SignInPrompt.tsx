/**
 * Shown on a page to signed-out visitors in place of what needs an account
 * (API tools and connection setup, API endpoints, the playground, the
 * dashboard). Its button starts the host's sign-in over the page; signing in
 * re-renders the page with its signed-in content.
 */
import { Box, Button, Card, Heading, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';

export interface SignInPromptProps {
  title?: string;
  description?: string;
  /** Opens the host app's sign-in flow (a modal, not a page). */
  onSignIn: () => void;
}

/** Defaults to the API manifest wording; other pages pass their own `title`/`description`. */
export function SignInPrompt({
  title,
  description,
  onSignIn,
}: SignInPromptProps) {
  const texts = useTexts();
  return (
    <Card variant='bordered' padding='lg' className='text-center'>
      <Heading level={2} size='xl' align='center' className='mb-2'>
        {title ?? texts.signInPrompt.title}
      </Heading>
      <Text color='muted' align='center' className='mx-auto mb-6 max-w-xl'>
        {description ?? texts.signInPrompt.description}
      </Text>
      <Box className='flex flex-row justify-center'>
        <Button size='lg' onClick={() => onSignIn()}>
          {texts.signInPrompt.action}
        </Button>
      </Box>
      <Text size='xs' color='muted' align='center' className='mt-4'>
        {texts.signInPrompt.lang}
      </Text>
    </Card>
  );
}
