import { useEffect, useState } from 'react';
import { Box, Button, Input, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';
import { plural } from '../texts';

export interface SearchBarProps {
  search: string;
  onSearch: (value: string) => void;
  placeholder?: string;
}

/**
 * Search input debounced by 300 ms before calling `onSearch`. The draft is
 * seeded from `search` once and not re-synced if `search` changes elsewhere.
 */
export function SearchBar({ search, onSearch, placeholder }: SearchBarProps) {
  const [draft, setDraft] = useState(search);
  useEffect(() => {
    const id = setTimeout(() => {
      if (draft !== search) onSearch(draft);
    }, 300);
    return () => clearTimeout(id);
  }, [draft, search, onSearch]);
  return (
    <Input
      type='search'
      value={draft}
      onChange={e => setDraft(e.target.value)}
      className='max-w-md'
      {...(placeholder ? { placeholder, 'aria-label': placeholder } : {})}
    />
  );
}

/** Mirrors raidr_lib's CatalogResult so a page can pass its fields straight through. */
export interface PaginationProps {
  /** Zero-based. */
  page: number;
  pageCount: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onPage: (page: number) => void;
}

/** Previous/next with a result summary; renders nothing when empty. */
export function Pagination({
  page,
  pageCount,
  totalCount,
  hasNextPage,
  hasPreviousPage,
  onPage,
}: PaginationProps) {
  const texts = useTexts();
  if (totalCount === 0) return null;
  return (
    <Box className='mt-6 flex flex-row items-center justify-between gap-4'>
      <Text size='sm' color='muted'>
        {plural(
          totalCount,
          texts.pagination.summaryOne,
          texts.pagination.summaryOther,
          { page: page + 1, pageCount }
        )}
      </Text>
      <Box className='flex flex-row gap-2'>
        <Button
          variant='outline'
          size='sm'
          disabled={!hasPreviousPage}
          onClick={() => onPage(page - 1)}
        >
          {texts.pagination.previous}
        </Button>
        <Button
          variant='outline'
          size='sm'
          disabled={!hasNextPage}
          onClick={() => onPage(page + 1)}
        >
          {texts.pagination.next}
        </Button>
      </Box>
    </Box>
  );
}
