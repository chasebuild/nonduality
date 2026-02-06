import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { HashRouter as Router } from 'react-router-dom';

import { AppProvider, AuthProvider } from '@/components';
import { routeList } from '@/components/app-router';
import AppRoutesRenderer from '@/components/app-router/route-render';

import CrispChatProvider from './components/crisp/crisp';
import { BRAND_LOGO_CONSTRAST } from './constants';

type Props = any;

const App = (props: Props) => {
  useEffect(() => {
    (function (w) {
      const s = document.createElement('script');
      s.src =
        'https://survey.survicate.com/workspaces/e460aa5af43031b87f5652d6051d1c7c/web_surveys.js';
      s.async = true;
      const e = document.getElementsByTagName('script')[0];
      e.parentNode?.insertBefore(s, e);
    })(window);
  }, []);
  return (
    <React.Fragment>
      <CrispChatProvider>
        <div className="App">
          <Helmet>
            <meta charSet="utf-8" />
            <title lang="en">TabHub</title>
            <html lang="en" />
            <link rel="canonical" href="https://tabhub.io/" />
            <meta name="description" content="All-in-one tab & link management platform" />
            <meta name="keywords" content="productivity, link, software" />
            <link rel="apple-touch-icon" href={`/${BRAND_LOGO_CONSTRAST}`} />
            <link rel="apple-touch-icon" sizes="72x72" href={`/${BRAND_LOGO_CONSTRAST}`} />
            <meta property="og:type" content="website" />
            <meta property="og:url" content="https://app.tabhub.io/" />
            <meta property="og:title" content="TabHub App" />
            <meta property="og:description" content="All-in-one tab & link management platform" />
          </Helmet>
          <AppProvider>
            <Router>
              <AuthProvider>
                <AppRoutesRenderer routes={routeList} />
              </AuthProvider>
            </Router>
          </AppProvider>
        </div>
      </CrispChatProvider>
    </React.Fragment>
  );
};

export default App;
