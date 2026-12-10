import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, TextInput, View, type TextInput as TextInputType } from 'react-native';

import { SearchIcon } from '@/components/icons/SearchIcon';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { useHomeGlass } from '@/lib/kivo/use-home-glass';
import { kivoRadii, kivoSpacing } from '@/lib/kivo/tokens';

type ClientsSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  onFocus?: () => void;
  onBlur?: () => void;
};

export type ClientsSearchBarHandle = {
  focus: () => void;
};

export const ClientsSearchBar = forwardRef<ClientsSearchBarHandle, ClientsSearchBarProps>(
  function ClientsSearchBar({ value, onChangeText, placeholder, onFocus, onBlur }, ref) {
    const colors = useKivoColors();
    const glass = useHomeGlass();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const inputRef = useRef<TextInputType>(null);

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
    }));

    return (
      <View style={[styles.shell, glass.homeButtonSurface]}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
          onFocus={onFocus}
          onBlur={onBlur}
        />
        <SearchIcon size={18} color={colors.textMuted} />
      </View>
    );
  }
);

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    shell: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 44,
      borderRadius: kivoRadii.pill,
      paddingHorizontal: kivoSpacing.md,
      gap: kivoSpacing.sm,
    },
    input: {
      flex: 1,
      fontFamily: 'Sohne-Buch',
      fontSize: 15,
      color: colors.text,
      paddingVertical: 0,
      includeFontPadding: false,
    },
  });
}
