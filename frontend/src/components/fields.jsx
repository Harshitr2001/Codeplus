import {
  Box,
  Button,
  Field,
  Input,
  NativeSelect,
  Textarea,
} from '@chakra-ui/react';
import { useRef } from 'react';
import { RiUpload2Line } from 'react-icons/ri';

const FieldShell = ({ label, hint, required, children }) => (
  <Field.Root required={required}>
    <Field.Label>{label}</Field.Label>
    {children}
    {hint && <Field.HelperText>{hint}</Field.HelperText>}
  </Field.Root>
);

export const TextField = ({ label, hint, required = true, ...input }) => (
  <FieldShell label={label} hint={hint} required={required}>
    <Input {...input} />
  </FieldShell>
);

export const TextAreaField = ({ label, hint, required = true, ...input }) => (
  <FieldShell label={label} hint={hint} required={required}>
    <Textarea rows={4} {...input} />
  </FieldShell>
);

export const SelectField = ({
  label,
  hint,
  required = true,
  placeholder,
  options,
  ...select
}) => (
  <FieldShell label={label} hint={hint} required={required}>
    <NativeSelect.Root>
      <NativeSelect.Field {...select}>
        <option value="">{placeholder}</option>
        {options.map(option => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  </FieldShell>
);

/** The browser's own file input cannot be styled, so a button stands in front of it. */
export const FileField = ({
  label,
  hint,
  accept,
  file,
  onChange,
  required = true,
}) => {
  const inputRef = useRef(null);

  const handleChange = event => {
    const [picked] = event.target.files;
    event.target.value = '';
    if (picked) onChange(picked);
  };

  return (
    <FieldShell label={label} hint={hint} required={required}>
      <Box position="relative" w="full">
        <Button
          type="button"
          variant="outline"
          w="full"
          justifyContent="flex-start"
          onClick={() => inputRef.current.click()}
        >
          <RiUpload2Line />
          <Box as="span" truncate>
            {file ? file.name : 'Choose a file'}
          </Box>
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          aria-label={label}
          tabIndex={-1}
          hidden
        />
      </Box>
    </FieldShell>
  );
};
