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

====>npx eas build --platform ios --profile production

====> eas submit --platform ios --profile production

alias name == upload-key
password == DD_Vendor

MYAPP_UPLOAD_STORE_FILE=upload-key.keystore
MYAPP_UPLOAD_KEY_ALIAS=upload-key
MYAPP_UPLOAD_STORE_PASSWORD=DD_Vendor
MYAPP_UPLOAD_KEY_PASSWORD=DD_Vendor

        release {
            if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
                storeFile file(MYAPP_UPLOAD_STORE_FILE)
                storePassword MYAPP_UPLOAD_STORE_PASSWORD
                keyAlias MYAPP_UPLOAD_KEY_ALIAS
                keyPassword MYAPP_UPLOAD_KEY_PASSWORD
            }
        }
