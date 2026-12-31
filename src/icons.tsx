/**
 * The icons the components draw, by name. A host app may hand in its own set
 * once (`RaidrUiProvider icons`); a name it leaves out falls back to the
 * matching icon of `@sudobility/ui/components`, or to a text glyph where the
 * contract has none.
 */
import type { ComponentType } from 'react';
import { CheckIcon, Text } from '@sudobility/ui/components';

/**
 * Any component that takes a `className` (size and colour) and an optional
 * accessible label: the contract's icons, heroicons on the web, Svg icons on
 * React Native.
 */
export type IconComponent = ComponentType<{
  className?: string;
  'aria-label'?: string;
}>;

/** Every icon the components ask for: a code block's copy button. */
export type RaidrIconName = 'copy' | 'copied';

/** A text glyph, for a name the contract has no icon for. */
export function glyph(char: string): IconComponent {
  const Glyph: IconComponent = ({ className, 'aria-label': label }) => (
    <Text as='span' className={className} aria-label={label}>
      {char}
    </Text>
  );
  Glyph.displayName = `Glyph(${char})`;
  return Glyph;
}

export const DEFAULT_RAIDR_ICONS: Record<RaidrIconName, IconComponent> = {
  copy: glyph('⧉'),
  copied: CheckIcon,
};
