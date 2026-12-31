import type { ApiJsonSchema } from '@sudobility/raidr_types';
import { Box, Text } from '@sudobility/ui/components';
import { useTexts } from '../host';
import { fill, type RaidrTexts } from '../texts';

type SchemaTexts = RaidrTexts['schema'];

/** Type label for a schema: `string`, `integer | null`, `array of object`, `one of 2`. */
function typeLabel(schema: ApiJsonSchema, texts: SchemaTexts): string {
  if (schema.anyOf?.length) {
    return fill(texts.oneOf, { count: schema.anyOf.length });
  }
  const types = Array.isArray(schema.type)
    ? schema.type
    : schema.type
      ? [schema.type]
      : [];
  const main = types.join(' | ') || texts.any;
  if (types.includes('array') && schema.items) {
    return fill(texts.arrayOf, { type: typeLabel(schema.items, texts) });
  }
  return schema.format ? `${main} (${schema.format})` : main;
}

/** The fields nested under a schema: object properties, array items' properties, union branches. */
function childrenOf(
  schema: ApiJsonSchema,
  texts: SchemaTexts
): Array<[string, ApiJsonSchema, boolean]> {
  const target = schema.items?.properties ? schema.items : schema;
  const required = new Set(target.required ?? []);
  const fields = Object.entries(target.properties ?? {}).map(
    ([name, child]) =>
      [name, child, required.has(name)] as [string, ApiJsonSchema, boolean]
  );
  const branches = (schema.anyOf ?? []).map(
    (branch, i) =>
      [fill(texts.option, { index: i + 1 }), branch, false] as [
        string,
        ApiJsonSchema,
        boolean,
      ]
  );
  return [...fields, ...branches];
}

function Field({
  name,
  schema,
  required,
  depth,
}: {
  name: string;
  schema: ApiJsonSchema;
  required: boolean;
  depth: number;
}) {
  const texts = useTexts().schema;
  const children = depth < 8 ? childrenOf(schema, texts) : [];
  return (
    <Box className='py-1' as='li'>
      <Box className='flex flex-row flex-wrap items-baseline gap-x-2'>
        <Text
          as='span'
          size='sm'
          weight='medium'
          className='font-mono leading-5'
        >
          {name}
        </Text>
        <Text as='span' size='xs' color='muted' className='font-mono leading-4'>
          {typeLabel(schema, texts)}
        </Text>
        {required ? (
          <Text as='span' size='xs' color='danger' className='leading-4'>
            {texts.required}
          </Text>
        ) : null}
        {schema.enum?.length ? (
          <Text
            as='span'
            size='xs'
            color='muted'
            className='font-mono leading-4'
          >
            {schema.enum.map(v => JSON.stringify(v)).join(' · ')}
          </Text>
        ) : null}
      </Box>
      {schema.description ? (
        <Text size='sm' color='muted' className='leading-5'>
          {schema.description}
        </Text>
      ) : null}
      {children.length > 0 ? (
        <Box className='ml-4 border-l border-border pl-3' as='ul'>
          {children.map(([childName, child, childRequired]) => (
            <Field
              key={childName}
              name={childName}
              schema={child}
              required={childRequired}
              depth={depth + 1}
            />
          ))}
        </Box>
      ) : null}
    </Box>
  );
}

export interface SchemaTreeProps {
  schema: ApiJsonSchema;
}

/** A JSON Schema as a nested field list: name, type, required, allowed values and description. */
export function SchemaTree({ schema }: SchemaTreeProps) {
  const texts = useTexts().schema;
  const children = childrenOf(schema, texts);
  if (children.length === 0) {
    return (
      <Text size='xs' color='muted' className='font-mono leading-4'>
        {typeLabel(schema, texts)}
        {schema.description ? ` — ${schema.description}` : ''}
      </Text>
    );
  }
  return (
    <Box>
      {schema.description ? (
        <Text size='sm' color='muted' className='mb-1 leading-5'>
          {schema.description}
        </Text>
      ) : null}
      <Box as='ul'>
        {children.map(([name, child, required]) => (
          <Field
            key={name}
            name={name}
            schema={child}
            required={required}
            depth={0}
          />
        ))}
      </Box>
    </Box>
  );
}
