import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { User } from '@/gql/graphql';
import { getCurrentUserQuery, getUserByEmailQuery, getUserByIdQuery } from '@/graphql';
import { apolloClient } from '@/services/ApolloService';

export type BasicUser = Omit<User, 'setting' | 'timeTrackerSessions'>;
export type SubscriptionPlan = 'starter' | 'pro';

export interface AuthStoreState {
  user: BasicUser | undefined;
  plan: SubscriptionPlan;
  extensionPermissions: string[];
  collapseSider: boolean;
  collapseTabManagerEditor: boolean;
  loadingSubscription: boolean;
  loadingUser: boolean;
  fetchCurrentUser: () => Promise<BasicUser | undefined>;
  fetchUserByEmail: (email: string) => Promise<BasicUser | undefined | null>;
  fetchUserById: (id: string) => Promise<BasicUser | undefined | null>;
  setExtensionPermissions: (permissiones: string[]) => void;
  setLoadingUser: (loading: boolean) => void;
  setUser: (user: BasicUser | undefined) => void;
  setUserPlan: (plan: SubscriptionPlan) => void;
  setSubscriptionLoading: (loading: boolean) => void;
  setCollapseSider: (collapsed: boolean) => void;
}

export const useAuthStore = create<AuthStoreState>()(
  devtools(set => ({
    user: undefined,
    loadingUser: true,
    loadingSubscription: true,
    plan: 'starter',
    collapseSider: true,
    collapseTabManagerEditor: true,
    extensionPermissions: [],

    setUserPlan: (plan: SubscriptionPlan) => {
      set(_ => ({
        plan,
      }));
    },
    setSubscriptionLoading(loading) {
      set(_ => ({
        loadingSubscription: loading,
      }));
    },

    setExtensionPermissions: (permissions: string[]) => {
      set(_ => ({ extensionPermissions: permissions }));
    },
    setCollapseTabManagerEditor: (collapsed: boolean) => {
      set(_ => ({ collapseTabManagerEditor: collapsed }));
    },
    setCollapseSider: (collapsed: boolean) => {
      set(_ => ({ collapseSider: collapsed }));
    },
    fetchCurrentUser: async () => {
      const { data } = await apolloClient.query({
        query: getCurrentUserQuery,
        fetchPolicy: 'network-only',
      });
      const user = data.getCurrentUser;
      return user;
    },
    fetchUserByEmail: async (email: string) => {
      const { data } = await apolloClient.query({
        query: getUserByEmailQuery,
        fetchPolicy: 'network-only',
        variables: {
          email: email,
        },
      });
      const user = data.getUserByEmail as any;
      return user;
    },
    fetchUserById: async (id: string) => {
      const { data } = await apolloClient.query({
        query: getUserByIdQuery,
        fetchPolicy: 'network-only',
        variables: {
          id,
        },
      });
      const user = data.getUserById as any;
      return user;
    },
    setLoadingUser(loading) {
      set(_ => ({ loadingUser: loading }));
    },
    setUser: (user: BasicUser | undefined) => set(_ => ({ user })),
  }))
);
