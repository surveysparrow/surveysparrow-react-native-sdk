import React, {useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {trackEvent, trackScreen} from 'surveysparrow-react-native-sdk';
import type {TrackEventProps} from 'surveysparrow-react-native-sdk';
import type {RootStackParamList} from './App';
import type {StackNavigationProp} from '@react-navigation/stack';

type ProfileScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Profile'
>;

type Props = {
  navigation: ProfileScreenNavigationProp;
};

const ProfileScreen: React.FC<Props> = ({navigation}) => {
  useEffect(() => {
    trackScreen('ProfileScreen', // e2eTrackOptions: test hook
        (globalThis as any).e2eTrackOptions ?? {
            variables: {
              sparrowlang: 'en',
            },
            customProperties: {},
            userDetails: {},
          }
    );
  }, []);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.backIcon}>
          <Text>Back</Text>
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Profile Screen</Text>
      </View>
      <View style={styles.content}>
        <TouchableOpacity accessibilityRole="button"
          onPress={async () => {
            await trackEvent('ProfileScreen', {
              MobileClick: {},
            } as TrackEventProps);
            }}
            style={{backgroundColor: '#f0f0f0', paddingHorizontal: 10}}>
          <Text style={styles.link}>Track Event</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    position: 'relative',
  },
  backIcon: {
    position: 'absolute',
    left: 10,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  link: {
    color: 'blue',
    textDecorationLine: 'underline',
    marginVertical: 10,
    fontSize: 16,
  },
});

export default ProfileScreen;
