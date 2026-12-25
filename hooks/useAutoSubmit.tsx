import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { DEBOUNCE_FORM_DELAY } from '@/lib/constants';
import type { FieldValues, Path, UseFormWatch } from 'react-hook-form';

interface AutoSubmitProps<T extends FieldValues> {
  watch: UseFormWatch<T>;
  excludeFields?: Path<T>[];
  onSubmit: () => Promise<unknown>;
  debounceTime?: number;
}

export const useAutoSubmit = <T extends FieldValues>({
  watch,
  onSubmit,
  debounceTime = DEBOUNCE_FORM_DELAY,
  excludeFields,
}: AutoSubmitProps<T>) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const submit = useRef(onSubmit);
  useLayoutEffect(() => {
    submit.current = onSubmit;
  }, [onSubmit]);

  const manualSubmit = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setIsSubmitting(true);
    const save = queue.current
      .then(() => submit.current())
      .catch(() => Alert.alert('Save failed', 'Your changes could not be saved. Please try again.'))
      .finally(() => {
        if (queue.current === save) setIsSubmitting(false);
      });
    queue.current = save;
    return save;
  }, []);

  const flush = useCallback(() => {
    if (timer.current !== null) return manualSubmit();
    return queue.current;
  }, [manualSubmit]);

  useFocusEffect(useCallback(() => () => void flush(), [flush]));

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') void flush();
    });
    return () => {
      listener.remove();
      void flush();
    };
  }, [flush]);

  useEffect(() => {
    const subscription = watch((_data, info) => {
      if (info.type === 'blur') return void flush();
      if (info.type !== 'change' || (info.name && excludeFields?.includes(info.name))) return;
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(flush, debounceTime);
    });
    return () => subscription.unsubscribe();
  }, [watch, excludeFields, debounceTime, flush]);

  return { isSubmitting, manualSubmit, flush };
};
