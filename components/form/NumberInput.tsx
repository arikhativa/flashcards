import React, { useState } from 'react';
import { Input } from '@/components/ui/input';

interface NumberInputProps {
  id?: string;
  value: number | undefined;
  onChange: (value: number) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
}

export function NumberInput({ value, onChange, ...props }: NumberInputProps) {
  const [draft, setDraft] = useState({ value, text: value?.toString() ?? '' });
  if (draft.value !== value) {
    setDraft({ value, text: value?.toString() ?? '' });
  }

  const handleChange = (text: string) => {
    const numericValue = parseFloat(text) || 0;
    setDraft({ value: numericValue, text });
    onChange(numericValue);
  };

  return (
    <Input
      {...props}
      value={draft.text}
      onChangeText={handleChange}
      keyboardType="numeric"
      returnKeyType="done"
    />
  );
}
