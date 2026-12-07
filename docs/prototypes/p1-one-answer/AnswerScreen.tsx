import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ko } from '@/copy/ko';
import { layout, palette, space, status, type StatusTone } from '@/design/tokens';
import { useStackedRows } from '@/design/text-scale';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';
import { ListenControls } from './ListenControls';
import { ScreenLayout } from './ScreenLayout';
import { statusIcon } from './StatusBadge';

export interface AnswerAction {
  label: string;
  icon: IconName;
  /** "protective" (red) only for scams. */
  variant: 'primary' | 'protective';
  onPress: () => void;
}

export interface AnswerScreenProps {
  onBack: () => void;
  tone: StatusTone;
  icon?: IconName;
  /** What this is, in a few words ("Car insurance bill"). */
  label: string;
  /** The one answer she needs, as one short sentence. */
  answer: string;
  /** Up to three short facts (amount, date, place, "don't tap the link"). */
  facts?: string[];
  /** Status badges such as "Autopay: on" or "not confirmed". */
  badges?: ReactNode;
  /** The single next step. */
  action: AnswerAction;
  /** Read aloud: label, answer, facts. */
  listenScript: string;
  /** Opens the full explanation. Omit when there is nothing more to say. */
  onMore?: () => void;
  /** Extra content under the actions (preview-only controls). */
  footer?: ReactNode;
}

/**
 * PROPOSED (design-decisions P1, not approved): "one answer" screen.
 * One tap from Home gives one answer and one next step, with no scrolling at
 * 100% text. Everything she must act on is on this screen; "More details"
 * only adds the why.
 */
export function AnswerScreen(p: AnswerScreenProps) {
  const s = status[p.tone];
  const stacked = useStackedRows();
  return (
    <ScreenLayout
      onBack={p.onBack}
      actionsAtBottom
      actions={
        <>
          <Button variant={p.action.variant} icon={p.action.icon} label={p.action.label} onPress={p.action.onPress} />
          <ListenControls script={p.listenScript} prominence="secondary" />
          {p.onMore ? <Button variant="navigation" icon="document" label={ko.answer.more} onPress={p.onMore} /> : null}
          {p.footer}
        </>
      }
    >
      <Card tone={p.tone}>
        <View style={[styles.row, stacked && styles.stacked]}>
          <Icon name={p.icon ?? statusIcon[p.tone]} size={layout.criticalIconSize} color={s.foreground} />
          <AppText variant="bodyStrong" color={palette.textMuted} style={styles.shrink}>
            {p.label}
          </AppText>
        </View>
        <AppText variant="title" accessibilityRole="header" style={styles.answer}>
          {p.answer}
        </AppText>
        {p.facts && p.facts.length > 0 ? (
          <View style={styles.facts}>
            {p.facts.map((f, i) => (
              <AppText key={i} variant="heading">
                {f}
              </AppText>
            ))}
          </View>
        ) : null}
        {p.badges ? <View style={styles.badges}>{p.badges}</View> : null}
      </Card>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  stacked: { flexDirection: 'column', alignItems: 'flex-start' },
  shrink: { flexShrink: 1 },
  answer: { marginTop: space.sm },
  badges: { marginTop: space.md, flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  facts: { marginTop: space.md, paddingTop: space.md, borderTopWidth: layout.borderWidth, borderTopColor: palette.border, gap: space.xxs },
});
