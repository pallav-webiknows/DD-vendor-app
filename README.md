npx expo prebuild --clean
npx expo run:android

# or

npx expo run:ios
npx expo start --clear

expo app start
npx expo start

make release build apk
./gradlew assembleRelease

make release prod build aab
./gradlew bundleRelease

keytool -list -v -keystore android/app/upload-key.keystoren

================EAS APP BUILD AND DEPLOYE IN TEST FLIGHT==============

====> eas login

====> eas build --platform ios --profile production

====> eas submit --platform ios --profile production

alias name == upload-key
password == DD_Vendor
