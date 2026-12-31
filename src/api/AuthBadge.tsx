import type { EndpointAuth } from '@sudobility/raidr_types';
import { Badge } from '@sudobility/ui/components';
import { useTexts } from '../host';

export interface AuthBadgeProps {
  auth: EndpointAuth;
}

/** What an endpoint needs: no auth, a signed-in user, or an API key. */
export function AuthBadge({ auth }: AuthBadgeProps) {
  const texts = useTexts();
  if (auth === 'user') {
    return (
      <Badge variant='purple' size='sm' pill>
        {texts.auth.user}
      </Badge>
    );
  }
  if (auth === 'api_key') {
    return (
      <Badge variant='warning' size='sm' pill>
        {texts.auth.apiKey}
      </Badge>
    );
  }
  return (
    <Badge variant='default' size='sm' pill>
      {texts.auth.none}
    </Badge>
  );
}
