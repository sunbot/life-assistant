import { Platform, Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';

import { fontFor } from '@/design/fonts';
import { familyType, interaction, layout, palette, space, status, type TypeStyle } from '@/design/tokens';
import type { ScamWarning } from '@/domain/types';

import { Icon, type IconName } from './Icon';

/**
 * PROTOTYPE (family loop, not approved): the family member's review page.
 * Family surfaces use the moderate-density family type scale (spec section 05, D9)
 * and are in English for the caregiver.
 */
export type FamilyVerdict = 'safe' | 'scam' | 'call';

function FText({ t, color = palette.text, children, style }: { t: TypeStyle; color?: string; children: React.ReactNode; style?: TextStyle }) {
  const web = (Platform.OS === 'web' ? { wordBreak: 'keep-all' } : {}) as TextStyle;
  return (
    <Text style={[{ fontSize: t.fontSize, lineHeight: t.lineHeight, fontFamily: fontFor(t.weight), color }, web, style]}>{children}</Text>
  );
}

function FButton({ label, icon, bg, fg, border, pressed, onPress, selected }: {
  label: string; icon: IconName; bg: string; fg: string; border: string; pressed: string; onPress: () => void; selected?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed: p }) => [styles.btn, { backgroundColor: p ? pressed : bg, borderColor: border }]}
    >
      <Icon name={icon} color={fg} size={22} />
      <FText t={familyType.heading} color={fg}>{label}</FText>
    </Pressable>
  );
}

export interface FamilyReviewProps {
  warning: ScamWarning;
  aiVerdict: string;
  aiReasons: string[];
  notes: string[];
  note: number | null;
  onNote: (i: number | null) => void;
  answered: FamilyVerdict | null;
  onAnswer: (v: FamilyVerdict) => void;
}

export function FamilyReview(p: FamilyReviewProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Icon name="family" color={palette.brand} size={24} />
        <FText t={familyType.small} color={palette.textMuted}>Life assistant · family</FText>
      </View>
      <FText t={familyType.title}>Mom asked about a text</FText>
      <FText t={familyType.small} color={palette.textMuted}>Today, 2:14 PM · from {p.warning.source.senderName}</FText>

      <View style={styles.card}>
        <FText t={familyType.small} color={palette.textMuted}>What she saw</FText>
        <View style={styles.bubble}>
          <FText t={familyType.body}>{p.warning.source.originalText}</FText>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: status.danger.background, borderColor: status.danger.foreground }]}>
        <View style={styles.row}>
          <Icon name="shieldAlert" color={status.danger.foreground} size={22} />
          <FText t={familyType.heading} color={status.danger.foreground}>AI opinion: {p.aiVerdict}</FText>
        </View>
        {p.aiReasons.map((r, i) => (
          <FText key={i} t={familyType.body}>{`• ${r}`}</FText>
        ))}
        <FText t={familyType.small} color={palette.textMuted}>
          Mom was told: don't tap the link, don't reply, wait for your answer.
        </FText>
      </View>

      {p.answered ? (
        <View style={[styles.card, { backgroundColor: status.completed.background, borderColor: status.completed.background }]}>
          <View style={styles.row}>
            <Icon name="checkCircle" color={status.completed.foreground} size={22} />
            <FText t={familyType.heading} color={status.completed.foreground}>Sent to Mom</FText>
          </View>
          <FText t={familyType.body}>
            {p.answered === 'safe' ? "You said: it's safe." : p.answered === 'scam' ? "You said: it's a scam." : "You said: you'll call her."}
            {p.note !== null ? ` Note: "${p.notes[p.note]}"` : ''}
          </FText>
          <FText t={familyType.small} color={palette.textMuted}>She sees it in Korean, in large text, read aloud.</FText>
        </View>
      ) : (
        <>
          <FText t={familyType.heading}>Add a note (optional)</FText>
          <FText t={familyType.small} color={palette.textMuted}>Mom sees it translated into Korean.</FText>
          {p.notes.map((n, i) => (
            <Pressable
              key={i}
              accessibilityRole="radio"
              accessibilityState={{ checked: p.note === i }}
              onPress={() => p.onNote(p.note === i ? null : i)}
              style={[styles.note, p.note === i && styles.noteOn]}
            >
              <FText t={familyType.body} color={p.note === i ? palette.brand : palette.text}>{`${p.note === i ? '◉' : '○'}  ${n}`}</FText>
            </Pressable>
          ))}
          <FText t={familyType.heading} style={{ marginTop: space.sm }}>Your answer</FText>
          <FButton label="It's a scam" icon="shieldAlert" bg={palette.danger} fg={palette.onDanger} border={palette.danger} pressed={interaction.dangerPressed} onPress={() => p.onAnswer('scam')} />
          <FButton label="It's safe" icon="shieldCheck" bg={palette.brand} fg={palette.onBrand} border={palette.brand} pressed={interaction.brandPressed} onPress={() => p.onAnswer('safe')} />
          <FButton label="I'll call her" icon="phone" bg={palette.surface} fg={palette.brand} border={palette.brand} pressed={interaction.secondaryPressed} onPress={() => p.onAnswer('call')} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: layout.screenMargin, gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs, flexWrap: 'wrap' },
  card: {
    backgroundColor: palette.surface, borderColor: palette.border, borderWidth: layout.borderWidth,
    borderRadius: 12, padding: space.md, gap: space.xs,
  },
  bubble: { backgroundColor: interaction.disabledBackground, borderRadius: 16, padding: space.sm, alignSelf: 'flex-start' },
  note: { borderWidth: layout.borderWidth, borderColor: palette.border, borderRadius: 10, padding: space.sm, backgroundColor: palette.surface },
  noteOn: { borderColor: palette.brand, backgroundColor: status.completed.background },
  btn: {
    minHeight: 52, borderRadius: 12, borderWidth: layout.borderWidth, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: space.xs, paddingHorizontal: space.md,
  },
});
