import { useCallback, useEffect } from 'react';

import { useIsSignedIn } from './data/useIsSignedIn';

function useRedirectToWarpcastMobile() {
  const isSignedIn = useIsSignedIn();

  const redirectWithURI = useCallback(() => {
    const userAgent = navigator.userAgent || navigator.vendor;
    const userIsOnMobile =
      /android/i.test(userAgent) || /iPad|iPhone|iPod/.test(userAgent);
    if (
      !isSignedIn &&
      userIsOnMobile &&
      window.location.origin === 'https://farcaster.xyz'
    ) {
      // eslint-disable-next-line no-restricted-syntax
      window.location.href = `farcaster://${window.location.pathname.slice(1)}${window.location.search}${window.location.hash}`;
    }
  }, [isSignedIn]);

  useEffect(() => {
    redirectWithURI();
  }, [redirectWithURI]);
}

export { useRedirectToWarpcastMobile };
