npx expo prebuild --clean
npx expo run:android

# or

npx expo run:ios
npx expo start --clear

expo app start
npx expo start

make release build
./gradlew assembleRelease

keytool -list -v -keystore android/app/upload-key.keystoren
