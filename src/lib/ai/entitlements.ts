import { modelConfigs } from "./provider-config";

interface Entitlements {
  maxMessagesPerDay: number;
  availableChatModelIds: Array<string>;
}
export type UserType = 'guest' | 'regular';
export const entitlementsByUserType: Record<UserType, Entitlements> = {
  /*
   * For users without an account
   */
  guest: {
    maxMessagesPerDay: 20000,
    availableChatModelIds: Object.keys(modelConfigs),
  },

  /*
   * For users with an account
   */
  regular: {
    maxMessagesPerDay: 100000000,
    availableChatModelIds: Object.keys(modelConfigs),
  },

  /*
   * TODO: For users with an account and a paid membership
   */
};
