/**
 * One parameter: its documentation and an input chosen by type (via
 * raidr_lib's `paramControl`): text, number, enum Select (with "Other…" when
 * the values are only those seen in use), Switch, list, or JSON TextArea.
 */
import { useState, type ReactElement } from 'react';
import type { ApiParam } from '@sudobility/raidr_types';
import { paramControl, paramPlaceholder } from '@sudobility/raidr_lib';
import {
  Badge,
  Box,
  Input,
  Label,
  Pressable,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Text,
  TextArea,
} from '@sudobility/ui/components';
import { useTexts } from '../host';

/** Select items cannot have an empty value. */
const UNSET = '__unset__';
const OTHER = '__other__';

export interface ParamFieldProps {
  param: ApiParam;
  value: string;
  onChange: (raw: string) => void;
  error: string | null;
}

export function ParamField({ param, value, onChange, error }: ParamFieldProps) {
  const texts = useTexts().param;
  const control = paramControl(param);
  const id = `param-${param.in}-${param.name}`;
  const placeholder = paramPlaceholder(param);
  const [otherMode, setOtherMode] = useState(
    control.kind === 'select' &&
      value !== '' &&
      !control.options.includes(value)
  );
  const invalid = !!error;

  let input: ReactElement;
  switch (control.kind) {
    case 'select':
      input =
        otherMode && control.allowOther ? (
          <Box className='flex flex-row items-center gap-2'>
            <Box className='min-w-0 flex-1'>
              <Input
                id={id}
                value={value}
                placeholder={placeholder}
                onChange={e => onChange(e.target.value)}
              />
            </Box>
            <Pressable
              onClick={() => {
                setOtherMode(false);
                onChange('');
              }}
            >
              <Text
                as='span'
                size='xs'
                color='primary'
                className='whitespace-nowrap leading-4 underline'
              >
                {texts.backToList}
              </Text>
            </Pressable>
          </Box>
        ) : (
          <Select
            value={value === '' ? UNSET : value}
            onValueChange={next => {
              if (next === OTHER) {
                setOtherMode(true);
                onChange('');
              } else onChange(next === UNSET ? '' : next);
            }}
          >
            <SelectTrigger id={id} aria-invalid={invalid}>
              <SelectValue placeholder={texts.choose} />
            </SelectTrigger>
            <SelectContent>
              {!param.required ? (
                <SelectItem value={UNSET}>{texts.notSent}</SelectItem>
              ) : null}
              {control.options.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
              {control.allowOther ? (
                <SelectItem value={OTHER}>{texts.other}</SelectItem>
              ) : null}
            </SelectContent>
          </Select>
        );
      break;
    case 'switch':
      input = param.required ? (
        <Box className='flex h-10 flex-row items-center gap-2'>
          <Switch
            id={id}
            checked={value === 'true'}
            onCheckedChange={on => onChange(on ? 'true' : 'false')}
          />
          <Text size='sm' color='muted'>
            {value === 'true' ? 'true' : 'false'}
          </Text>
        </Box>
      ) : (
        <Select
          value={value === '' ? UNSET : value}
          onValueChange={next => onChange(next === UNSET ? '' : next)}
        >
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNSET}>{texts.notSent}</SelectItem>
            <SelectItem value='true'>true</SelectItem>
            <SelectItem value='false'>false</SelectItem>
          </SelectContent>
        </Select>
      );
      break;
    case 'number':
      input = (
        <Input
          id={id}
          type='number'
          inputMode={control.integer ? 'numeric' : 'decimal'}
          value={value}
          placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
          aria-invalid={invalid}
          step={control.integer ? 1 : 'any'}
          {...(param.minimum !== undefined ? { min: param.minimum } : {})}
          {...(param.maximum !== undefined ? { max: param.maximum } : {})}
        />
      );
      break;
    case 'json':
      input = (
        <TextArea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className='font-mono text-sm'
        />
      );
      break;
    case 'list':
      input = (
        <Input
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
          aria-invalid={invalid}
        />
      );
      break;
    default:
      input = (
        <Input
          id={id}
          type={control.inputType}
          value={value}
          placeholder={placeholder}
          onChange={e => onChange(e.target.value)}
          aria-invalid={invalid}
          {...(param.maxLength !== undefined
            ? { maxLength: param.maxLength }
            : {})}
        />
      );
  }

  return (
    <Box className='grid gap-1.5 border-b border-border py-3 last:border-0 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] md:gap-4 [&>*]:min-w-0'>
      <Box>
        <Label htmlFor={id} className='break-all font-mono text-sm'>
          {param.wireName ?? param.name}
          {param.required ? (
            <Text as='span' size='sm' color='danger' className='font-mono'>
              {' *'}
            </Text>
          ) : null}
        </Label>
        <Box className='mt-1 flex flex-row flex-wrap gap-1'>
          <Badge size='sm' variant='default'>
            {param.in}
          </Badge>
          <Badge size='sm' variant='default' outline>
            {`${param.type === 'array' ? `${param.itemType ?? 'string'}[]` : param.type}${param.format ? ` · ${param.format}` : ''}`}
          </Badge>
        </Box>
      </Box>
      <Box>
        {input}
        {param.description ? (
          <Text size='xs' color='muted' className='mt-1'>
            {param.description}
          </Text>
        ) : null}
        {control.kind === 'list' ? (
          <Text size='xs' color='muted' className='mt-1'>
            {texts.listHint}
          </Text>
        ) : null}
        {error ? (
          <Text
            size='xs'
            color='danger'
            role='alert'
            className='mt-1 leading-4'
          >
            {error}
          </Text>
        ) : null}
      </Box>
    </Box>
  );
}
