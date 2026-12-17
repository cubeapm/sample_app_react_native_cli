// Values from .env, filled in at build time by react-native-dotenv.
declare module '@env' {
  export const NEW_RELIC_ANDROID_APP_TOKEN: string | undefined;
  export const NEW_RELIC_IOS_APP_TOKEN: string | undefined;
  export const NEW_RELIC_COLLECTOR_ADDRESS: string | undefined;
}
