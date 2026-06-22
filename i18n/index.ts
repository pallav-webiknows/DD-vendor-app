import i18n, { InitOptions } from "i18next";
import { initReactI18next } from "react-i18next";
import * as SecureStore from "expo-secure-store";
import * as Localization from "expo-localization";

import en from "../app-languages/en/common.json";
import hi from "../app-languages/hi/common.json";
import mr from "../app-languages/mr/common.json";
import or from "../app-languages/or/common.json";
import ta from "../app-languages/ta/common.json";

export const LANGUAGE_KEY = "LANGUAGE";

const SUPPORTED_LANGUAGES = ["en", "hi", "mr", "or", "ta"];

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  mr: { translation: mr },
  or: { translation: or },
  ta: { translation: ta },
};

export const initI18n = async () => {
  const savedLang = await SecureStore.getItemAsync(LANGUAGE_KEY);

  const deviceLanguage = Localization.getLocales()?.[0]?.languageCode;

  const language =
    savedLang !== null && SUPPORTED_LANGUAGES.includes(savedLang)
      ? savedLang
      : deviceLanguage && SUPPORTED_LANGUAGES.includes(deviceLanguage)
        ? deviceLanguage
        : "en";

  await i18n.use(initReactI18next).init<InitOptions>({
    resources,

    lng: language,

    fallbackLng: "en",

    debug: __DEV__,

    saveMissing: __DEV__,

    returnEmptyString: false,

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },

    missingKeyHandler: (lng, ns, key) => {
      console.log(`[i18n Missing Key] ${key}`);
    },
  });
};

export default i18n;
