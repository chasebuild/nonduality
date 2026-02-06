/* eslint-disable jsx-a11y/no-redundant-roles */
import React from 'react';

import { ArrowRightOutlined, CheckCircleTwoTone, StarFilled } from '@ant-design/icons';
import { Button, Divider, Modal, Tooltip } from 'antd';

import { GLOBAL_THEME_COLOR, MIDDLE_STYLE } from '@/constants';
import { usePlanSubscriptionLoad } from '@/hooks';
import { useAuthStore, useModalStore } from '@/stores';

type Props = any;

const SubscriptionModal = (props: Props) => {
  usePlanSubscriptionLoad();
  const { user, plan: subscriptionPlan, loadingSubscription } = useAuthStore();
  const { closeModal, modalName } = useModalStore();

  const handleSubscribe = (plan: 'Pro' | 'Basic') => {
    if (plan === 'Pro')
      window.open(
        // 'https://tabhub.lemonsqueezy.com/checkout/buy/5debbbc8-d163-48a4-a614-16c7e82506c9'
        `https://tabhub.lemonsqueezy.com/checkout/buy/e15147dc-094b-422f-9034-628ca57268e8?checkout[email]=${user?.email}`
      );
  };

  const plans = [
    {
      title: 'Basic',
      price: 0,
      features: [
        'Maximum 3 workspaces on Cloud',
        <Tooltip title="Save, Restore, Sort, Remove duplicate, Pin...">
          <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>
            Unlock all standard features of tab manager
          </span>
        </Tooltip>,
        'Keyboard shortcut',
        'Quick action mode',
        'Suspend opened tabs',
        'Backup tabs in CSV',
        'Store tabs in multi-folder',
        'Basic support',
      ],
    },
    {
      title: 'Pro',
      price: 6.99,
      features: [
        'All Basic Features +',
        <Tooltip title="Casual mode, Focus mode, Memory saver feature...">
          <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>
            Unlock all premium features of time tracker
          </span>
        </Tooltip>,
        'Unlimited workspaces',
        'Smart grouping',
        'Time tracker',
        'Browser bookmark synchronization',
        '24/7 Priority Support',
        'Focus Mode (Coming soon 🚧)',
        'Browsing Tree (Coming soon 🚧)',
      ],
    },
  ];

  const SubscriptionCard = ({ plan }: { plan: any }) => {
    return (
      <React.Fragment>
        <div
          style={{ ...MIDDLE_STYLE, flexDirection: 'column', margin: '0px 20px', maxWidth: 300 }}>
          <div
            style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: GLOBAL_THEME_COLOR.$dark_text_color,
            }}>
            {plan.title}
          </div>
          <div
            style={{ fontSize: 30, fontWeight: 'bold', color: GLOBAL_THEME_COLOR.$success_color }}>
            {plan.price}$
          </div>
          <ul role="list">
            {plan.features.map((feature, indx) => (
              <li key={indx}>
                <span style={{ marginRight: 10 }}>
                  {feature === 'All Basic Features +' ? (
                    <StarFilled style={{ color: '#ffe234' }} />
                  ) : (
                    <CheckCircleTwoTone twoToneColor="#52c41a" />
                  )}
                </span>
                <span className="text-sm font-sans font-medium">{feature}</span>
              </li>
            ))}
          </ul>
          {plan.title === 'Pro' && (
            <Button
              onClick={() => handleSubscribe(plan.title)}
              disabled={subscriptionPlan === 'pro'}
              type={'primary'}
              size="large"
              loading={loadingSubscription}
              style={{ width: '100%' }}>
              {subscriptionPlan === 'pro' ? (
                <>Subscribed ✅</>
              ) : (
                <>
                  Subscribe <ArrowRightOutlined />
                </>
              )}
            </Button>
          )}
        </div>
      </React.Fragment>
    );
  };

  return (
    <Modal
      footer={[]}
      closable
      width={'fit-content'}
      closeIcon={<></>}
      onCancel={closeModal}
      open={modalName === 'subscriptionModal'}>
      <div style={{ display: 'flex', justifyContent: 'space-evenly', marginTop: 20 }}>
        {plans.map(plan => (
          <SubscriptionCard plan={plan} />
        ))}
      </div>
      <Divider />
      <div style={{ ...MIDDLE_STYLE, textAlign: 'center' }}>
        <span>
          Each new purchase is{' '}
          <span style={{ fontWeight: 'bold' }}>
            granted 100% money back within 7 days from purchase date
          </span>
          .<br />
          After you have purchased a license, sign in and register the license to unlock all
          features.
        </span>
      </div>
      <Divider />
      <div style={{ ...MIDDLE_STYLE, textAlign: 'center' }}>
        <span>
          Contact
          <span style={{ fontWeight: 'bold' }}> team@tabhub.io </span>
          for further support and information
        </span>
      </div>
      <Divider />
      <div style={{ ...MIDDLE_STYLE }}>
        <a
          href="https://docs.tabhub.io/other/terms-and-conditions"
          style={{
            margin: '0px 15px',
          }}>
          Terms and Conditions
        </a>
        <a
          href="https://docs.tabhub.io/other/privacy-policy"
          style={{
            margin: '0px 15px',
          }}>
          Privacy Policy
        </a>
        <a
          href="https://docs.tabhub.io/other/refund-policy"
          style={{
            margin: '0px 15px',
          }}>
          Refund Policy
        </a>
      </div>
    </Modal>
  );
};

export default SubscriptionModal;
