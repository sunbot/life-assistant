import { registerRootComponent } from 'expo';
import { useFonts } from 'expo-font';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  AnswerScreen,
  AppText,
  Button,
  HomeAction,
  InsuranceExplanation,
  ScamWarningView,
  ScreenLayout,
  SenderCheck,
  StateView,
  StatusBadge,
} from '@/components';
import { ko, setLang, type Lang } from '@/copy/ko';
import { fontSources } from '@/design/fonts';
import { TextScaleProvider } from '@/design/text-scale';
import { palette } from '@/design/tokens';
import { formatKoreanDate, formatUsd } from '@/domain/format';
import { insuranceSteps, paymentStatusDisplay } from '@/domain/insurance';
import { sampleCapabilities, sampleInsuranceBill, sampleScamWarning } from '@/domain/sample-data';

type Screen =
  | 'menu'
  | 'homeA'
  | 'insurance'
  | 'scam'
  | 'states'
  | 'notReady'
  | 'homeB'
  | 'billB'
  | 'scamB'
  | 'todayB'
  | 'apptB'
  | 'familyB';

function Preview() {
  const [loaded, error] = useFonts(fontSources);
  const [stack, setStack] = useState<Screen[]>(['menu']);
  const [scale, setScale] = useState(1);
  const [language, setLanguage] = useState<Lang>('en');
  const [todayDone, setTodayDone] = useState(false);
  setLang(language);
  if (!loaded && !error) return null;

  const screen = stack[stack.length - 1];
  const go = (s: Screen) => setStack([...stack, s]);
  const back = () => setStack(stack.length > 1 ? stack.slice(0, -1) : stack);
  const reset = (s: Screen) => setStack(['menu', s]);
  const notReady = () => go('notReady');
  const bill = sampleInsuranceBill(language);
  const scam = sampleScamWarning(language);

  let body;
  switch (screen) {
    // ---------- Design A: current (as built) ----------
    case 'homeA':
      body = (
        <ScreenLayout title={ko.home.title} onBack={back}>
          <HomeAction icon="camera" label={ko.home.explain} onPress={() => go('insurance')} />
          <HomeAction icon="clock" label={ko.home.today} onPress={notReady} />
          <HomeAction icon="calendar" label={ko.home.nextAppointment} onPress={notReady} />
          <HomeAction icon="family" label={ko.home.familyHelp} onPress={notReady} />
        </ScreenLayout>
      );
      break;
    case 'insurance':
      body = <InsuranceExplanation bill={bill} capabilities={sampleCapabilities} onBack={back} onAskMore={notReady} />;
      break;
    case 'scam':
      body = <ScamWarningView warning={scam} onBack={back} onCheckWithFamily={notReady} />;
      break;
    case 'states':
      body = (
        <ScreenLayout title="Loading, offline, error" onBack={back}>
          <StateView kind="loading" />
          <StateView kind="offline" onRetry={() => {}} />
          <StateView kind="error" onRetry={() => {}} />
        </ScreenLayout>
      );
      break;
    case 'notReady':
      body = (
        <ScreenLayout onBack={back}>
          <StateView kind="notReady" />
        </ScreenLayout>
      );
      break;

    // ---------- Design B: proposed "one answer" ----------
    case 'homeB':
      body = (
        <ScreenLayout title={ko.home.title} onBack={back}>
          <HomeAction icon="camera" label={ko.home.explain} onPress={() => go('billB')} />
          <HomeAction icon="clock" label={ko.home.today} onPress={() => go('todayB')} />
          <HomeAction icon="calendar" label={ko.home.nextAppointment} onPress={() => go('apptB')} />
          <HomeAction icon="family" label={ko.home.familyHelp} onPress={() => go('familyB')} />
        </ScreenLayout>
      );
      break;
    case 'billB': {
      const s = insuranceSteps(bill, sampleCapabilities);
      const pay = paymentStatusDisplay(bill.paymentStatus);
      const facts = [
        ko.answer.amount(formatUsd(bill.amountDueNowCents ?? 0)),
        ko.answer.due(formatKoreanDate(bill.dueDate ?? '2026-12-15')),
        pay.label,
      ];
      body = (
        <AnswerScreen
          onBack={back}
          tone={s.conclusionTone}
          icon="document"
          label={ko.answer.billLabel}
          answer={ko.answer.billAnswer}
          facts={facts}
          badges={
<SenderCheck verification={bill.senderVerification} source={bill.source} />
          }
          action={{ label: ko.answer.ok, icon: 'checkCircle', variant: 'primary', onPress: back }}
          listenScript={[ko.answer.billLabel, ko.answer.billAnswer, ...facts].join('. ')}
          onMore={() => go('insurance')}
        />
      );
      break;
    }
    case 'scamB':
      body = (
        <AnswerScreen
          onBack={back}
          tone="danger"
          icon="shieldAlert"
          label={ko.answer.scamLabel}
          answer={ko.answer.scamAnswer}
          facts={scam.doNot}
          badges={<StatusBadge tone="danger" emphasis="solid" label={`${ko.scam.riskLabel} ${ko.scam.risk[scam.risk]}`} />}
          action={{ label: ko.answer.showFamily, icon: 'family', variant: 'protective', onPress: notReady }}
          listenScript={[ko.answer.scamAnswer, ...scam.doNot].join(' ')}
          onMore={() => go('scam')}
        />
      );
      break;
    case 'todayB':
      body = todayDone ? (
        <AnswerScreen
          onBack={back}
          tone="completed"
          label={ko.answer.todayLabel}
          answer={ko.answer.doneAnswer}
          action={{ label: ko.answer.backHome, icon: 'home', variant: 'primary', onPress: back }}
          listenScript={ko.answer.doneAnswer}
        />
      ) : (
        <AnswerScreen
          onBack={back}
          tone="info"
          icon="clock"
          label={ko.answer.todayLabel}
          answer={ko.answer.todayAnswer}
          action={{ label: ko.answer.done, icon: 'checkCircle', variant: 'primary', onPress: () => setTodayDone(true) }}
          listenScript={`${ko.answer.todayLabel}. ${ko.answer.todayAnswer}`}
        />
      );
      break;
    case 'apptB':
      body = (
        <AnswerScreen
          onBack={back}
          tone="info"
          icon="calendar"
          label={ko.answer.apptLabel}
          answer={ko.answer.apptAnswer}
          facts={ko.answer.apptFacts}
          action={{ label: ko.answer.callOffice, icon: 'phone', variant: 'primary', onPress: notReady }}
          listenScript={[ko.answer.apptAnswer, ...ko.answer.apptFacts].join(' ')}
        />
      );
      break;
    case 'familyB':
      body = (
        <AnswerScreen
          onBack={back}
          tone="info"
          icon="family"
          label={ko.answer.familyLabel}
          answer={ko.answer.familyAnswer}
          action={{ label: ko.answer.callFamily, icon: 'phone', variant: 'primary', onPress: notReady }}
          listenScript={ko.answer.familyAnswer}
        />
      );
      break;

    default:
      body = (
        <ScreenLayout title="Design preview">
          <AppText variant="metadata" color={palette.textMuted}>
            Sample data only. Not a real bill, message or appointment. The real app is in Korean; switch language below
            to compare.
          </AppText>
          <AppText variant="heading">B · One answer (new)</AppText>
          <Button variant="primary" icon="home" label="B · Home" onPress={() => reset('homeB')} />
          <Button variant="secondary" icon="document" label="B · Insurance bill" onPress={() => reset('billB')} />
          <Button variant="secondary" icon="shieldAlert" label="B · Scam text" onPress={() => reset('scamB')} />
          <Button variant="secondary" icon="clock" label="B · Today's task" onPress={() => { setTodayDone(false); reset('todayB'); }} />
          <Button variant="secondary" icon="calendar" label="B · Doctor visit" onPress={() => reset('apptB')} />
          <AppText variant="heading">A · Current design</AppText>
          <Button variant="secondary" icon="home" label="A · Home" onPress={() => reset('homeA')} />
          <Button variant="secondary" icon="document" label="A · Insurance bill" onPress={() => reset('insurance')} />
          <Button variant="secondary" icon="shieldAlert" label="A · Scam warning" onPress={() => reset('scam')} />
          <Button variant="secondary" icon="info" label="Loading / offline / error" onPress={() => reset('states')} />
          <AppText variant="heading">Settings</AppText>
          <Button
            variant="secondary"
            icon="chat"
            label={language === 'en' ? 'Language: English → 한국어' : 'Language: 한국어 → English'}
            onPress={() => setLanguage(language === 'en' ? 'ko' : 'en')}
          />
          <Button
            variant="secondary"
            icon="search"
            label={scale === 1 ? 'Text size: 100% → try 200%' : 'Text size: 200% → back to 100%'}
            onPress={() => setScale(scale === 1 ? 2 : 1)}
          />
        </ScreenLayout>
      );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.page}>
        <View style={styles.phone}>
          <TextScaleProvider key={language} scale={scale}>
            {body}
          </TextScaleProvider>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#E9E4DA', alignItems: 'center' },
  phone: { flex: 1, width: '100%', maxWidth: 430, backgroundColor: palette.canvas },
});

registerRootComponent(Preview);
