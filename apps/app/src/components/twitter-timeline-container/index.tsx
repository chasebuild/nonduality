import React, { useEffect } from 'react';

import SplashScreen from '../splash-screen';

type Props = any;

const TwitterTimelineContainer = (props: Props) => {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://platform.twitter.com/widgets.js';
    document.getElementsByClassName('twitter-embed')[0].appendChild(script);
  }, []);

  return (
    <div
      style={{
        height: '1000px',
        overflow: 'scroll',
      }}>
      <section className="twitterContainer">
        <div className="twitter-embed">
          <a className="twitter-timeline" href="https://twitter.com/tabhub_io">
            <SplashScreen />
          </a>
        </div>
      </section>
    </div>
  );
};

export default TwitterTimelineContainer;
