import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

class FirebaseMessagingService {
  async requestPermission() {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    return enabled;
  }

  async getFCMToken() {
    const token = await messaging().getToken();
    console.log('FCM TOKEN:', token);
    return token;
  }

  listenForeground() {
    return messaging().onMessage(async remoteMessage => {
      console.log('Foreground Notification:', remoteMessage);
    });
  }

  listenNotificationOpened() {
    return messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Opened from Background:', remoteMessage);
    });
  }

  async checkInitialNotification() {
    const remoteMessage = await messaging().getInitialNotification();
    if (remoteMessage) {
      console.log('Opened from Quit State:', remoteMessage);
    }
  }

  listenTokenRefresh() {
    return messaging().onTokenRefresh(token => {
      console.log('Token refreshed:', token);
    });
  }
}

export default new FirebaseMessagingService();
