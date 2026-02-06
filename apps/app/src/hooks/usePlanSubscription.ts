/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';

import axios from 'axios';

import { AppEnvironment } from '@/constants/env';
import { useAuthStore } from '@/stores';

export const usePlanSubscriptionLoad = () => {
  const { user, setUserPlan, setSubscriptionLoading } = useAuthStore();

  useEffect(() => {
    const init = async () => {
      setSubscriptionLoading(true);
      try {
        const response = await axios.get(
          `${AppEnvironment.REACT_APP_BACKEND_URL}/subscribed-customer/${user?.email}`
        );
        setUserPlan(response.data ? 'pro' : 'starter');
      } catch (error) {
        console.log(error);
      }
      setSubscriptionLoading(false);
    };
    init();
  }, [user?.email]);
};
