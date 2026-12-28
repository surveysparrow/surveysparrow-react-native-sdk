import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Linking, Text } from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import HomeScreen from './HomeScreen';
import ProfileScreen from './ProfileScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SettingsScreen from './SettingsScreen';
import Spotcheck from 'surveysparrow-react-native-sdk';
import { SpotcheckProps, SsSpotcheckListener } from 'surveysparrow-react-native-sdk';
import { initializeSpotChecks } from 'surveysparrow-react-native-sdk';

export type RootStackParamList = {
  Home: undefined;
  Profile: undefined;
  Settings: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();


const listener: SsSpotcheckListener = {
  onSurveyLoaded: async (response:Record<string,any>) => {

    console.log('Survey Loaded', response);
  },
  onSurveyResponse: async (response:Record<string,any>) => {
    console.log('Survey Response', response);
  },
  onPartialSubmission: async (response:Record<string,any>) => {
    console.log('Partial Submission', response);
  },
  onCloseButtonTap: async () => {
    console.log('Close Button Tapped');
  },
};


// Test hook: a debug build covers the app with React Native's red screen for every console.error; users never see it.
// During a device test only a real crash (isFatal) shows it.
const hideRedScreen = () => {
  (console as any).reportErrorsAsExceptions = false;
  const nativeExceptions = require('react-native/Libraries/Core/NativeExceptionsManager').default;
  if (!nativeExceptions) return;
  const report = nativeExceptions.reportException;
  nativeExceptions.reportException = (data: { isFatal: boolean }) => { if (data.isFatal) report(data); };
};

// Test hooks for the SpotCheck device tests: options come in the launch link
// (sse2e:///?ss_email=...), like the Android example app's intent extras. No link: the usual config.
type E2eOptions = Record<string, string>;
const parseE2eOptions = (url: string | null): E2eOptions => Object.fromEntries(
  (url?.split('?')[1] ?? '').split('&').filter((pair) => pair.startsWith('ss_')).map((pair) => {
    const [key, value = ''] = pair.split('=');
    return [key, decodeURIComponent(value)];
  }),
);
// Screens then track with these options instead of their own.
const applyTrackOptions = (o: E2eOptions) => {
  if (Object.keys(o).length) {
    hideRedScreen();
    (globalThis as any).e2eTrackOptions = {
      ...(o.ss_opt_email && { userDetails: { email: o.ss_opt_email } }),
      ...(o.ss_opt_var && { variables: { text_var: o.ss_opt_var } }),
    };
  }
  return o;
};
const e2eConfig = (o: E2eOptions, email = o.ss_email) => ({
  domainName: o.ss_domain ?? 'your-domain-name',
  targetToken: o.ss_token ?? 'your-target-token',
  userDetails: {
    ...(email && { email }),
    ...(o.ss_first_name && { firstName: o.ss_first_name }),
    ...(o.ss_last_name && { lastName: o.ss_last_name }),
    ...(o.ss_mobile && { mobile: o.ss_mobile }),
  },
  variables: {
    ...(o.ss_lang && { sparrowLang: o.ss_lang }),
    ...(o.ss_var_text && { text_var: o.ss_var_text }),
    ...(o.ss_var_number && { number_var: Number(o.ss_var_number) }),
  },
  customProperties: { ...(o.ss_cp_plan && { plan: o.ss_cp_plan }) },
  ...(o.ss_no_listener !== 'true' && { listener }),
});

// "Log in (test)": a known user and, with ss_login_token, another target (SDK-008).
const loginConfig = (o: E2eOptions) => e2eConfig({ ...o, ...(o.ss_login_token && { ss_token: o.ss_login_token }) }, o.ss_login_email);

export default function App() {
  const [options, setOptions] = useState<E2eOptions>();
  useEffect(() => { Linking.getInitialURL().then((url) => setOptions(applyTrackOptions(parseE2eOptions(url))), () => setOptions({})); }, []);
  return options ? <Main options={options} /> : null;
}

function Main({ options }: { options: E2eOptions }) {
  useLayoutEffect(() => {
    initializeSpotChecks(e2eConfig(options) as SpotcheckProps);
  },[]);

  return (
    <SafeAreaProvider>
      {options.ss_login_email && <Text style={{ marginTop: 60 }} onPress={() => initializeSpotChecks(loginConfig(options) as SpotcheckProps)}>Log in (test)</Text>}
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
      <Spotcheck/>
    </NavigationContainer>
    </SafeAreaProvider>
  );
}
