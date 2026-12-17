import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

const DEBOUNCE_MS = 300;

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  testID?: string;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'Search…',
  testID,
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setText(value);
  }, [value]);

  useEffect(
    () => () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const handleChangeText = (next: string) => {
    setText(next);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      onChangeText(next);
    }, DEBOUNCE_MS);
  };

  return (
    <TextInput
      style={styles.input}
      value={text}
      onChangeText={handleChangeText}
      // onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#94a3b8"
      autoCorrect={false}
      autoCapitalize="none"
      clearButtonMode="while-editing"
      testID={testID}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0f172a',
    marginBottom: 12,
  },
});
