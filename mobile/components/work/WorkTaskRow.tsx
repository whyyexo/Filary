import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/lib/i18n';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatDueDate, type WorkTask } from '@/lib/kivo/work';
import { kivoSpacing } from '@/lib/kivo/tokens';

type WorkTaskRowProps = {
  task: WorkTask;
  onToggle: (id: string) => void;
  showDivider?: boolean;
};

export function WorkTaskRow({ task, onToggle, showDivider = true }: WorkTaskRowProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const due = formatDueDate(task.dueDate, lang);

  const toggle = () => {
    void Haptics.selectionAsync();
    onToggle(task.id);
  };

  const dueStyle =
    due.urgency === 'overdue'
      ? styles.dueDanger
      : due.urgency === 'today'
        ? styles.dueStrong
        : styles.dueMuted;

  return (
    <>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        onPress={toggle}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
          {task.completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>

        <View style={styles.copy}>
          <Text style={[styles.title, task.completed && styles.titleDone]} numberOfLines={2}>
            {task.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {task.projectTitle}
            <Text style={styles.metaDot}> · </Text>
            <Text style={dueStyle}>{due.label.replace(/^Due |^Éch\. /, '')}</Text>
          </Text>
        </View>
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: kivoSpacing.md,
      paddingVertical: kivoSpacing.sm + 2,
    },
    rowPressed: {
      opacity: 0.7,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    checkboxDone: {
      backgroundColor: colors.growth,
      borderColor: colors.growth,
    },
    checkmark: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      color: '#FFFFFF',
      marginTop: -1,
    },
    copy: {
      flex: 1,
      gap: 2,
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.25,
      lineHeight: 20,
    },
    titleDone: {
      color: colors.textMuted,
      textDecorationLine: 'line-through',
    },
    meta: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
    },
    metaDot: {
      color: colors.textMuted,
    },
    dueMuted: {
      color: colors.textMuted,
    },
    dueStrong: {
      color: colors.growth,
      fontFamily: 'Sohne-Kraftig',
    },
    dueDanger: {
      color: colors.danger,
      fontFamily: 'Sohne-Kraftig',
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginLeft: 22 + kivoSpacing.md,
    },
  });
}
