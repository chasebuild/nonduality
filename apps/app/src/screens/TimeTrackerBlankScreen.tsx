import React from 'react';

import Lottie from 'lottie-react';

import { TimeTrackerLoadingFile } from '@/animations';
import { SplashScreenPlaceholder } from '@/components';

type Props = any;

const TimeTrackerBlankScreen = (props: Props) => {
  return (
    <SplashScreenPlaceholder>
      <div>
        <Lottie
          style={{
            height: 300,
          }}
          animationData={TimeTrackerLoadingFile}
        />
        <h2>Time Tracker is ready! Start browsing now.</h2>
      </div>
    </SplashScreenPlaceholder>
  );
};

export default TimeTrackerBlankScreen;
