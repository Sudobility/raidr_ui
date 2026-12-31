import { CodeBlock, cn } from '@sudobility/ui/components';
import { Icon, useTexts } from '../host';

export interface CopyBlockProps {
  code: string;
  /** Names the snippet's language (a `language-<name>` class on the web). */
  language?: string;
  /** Header text. The copy button is in the header, so only with a title. */
  title?: string;
  className?: string;
}

/**
 * Monospace block that scrolls sideways; with a `title`, a header holding
 * the title and a copy button (a check mark for two seconds after copying).
 *
 * The contract's `CodeBlock` with this library's choices: the host's `copy`
 * and `copied` icons, the copy label from the texts, no header without a
 * title, an empty string drawn as an empty block, and the gap above and
 * below.
 */
export function CopyBlock({
  code,
  language,
  title,
  className,
}: CopyBlockProps) {
  const texts = useTexts();
  return (
    <CodeBlock
      code={code}
      language={language}
      title={title}
      showHeader={!!title}
      copyLabel={texts.copy.copyCode}
      copyIcon={
        <Icon
          name='copy'
          className='h-4 w-4 transition-transform group-hover:scale-110'
        />
      }
      copiedIcon={<Icon name='copied' className='h-4 w-4 text-success' />}
      emptyText=''
      className={cn('my-2', className)}
    />
  );
}
