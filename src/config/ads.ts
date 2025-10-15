// Google AdSense Configuration
// Replace these with your actual AdSense IDs

export const AD_CONFIG = {
  // AdMob App ID
  appId: 'ca-app-pub-5373212304930430~9473794901',
  
  // AdMob Publisher ID
  publisherId: 'ca-pub-5373212304930430',
  
  // Ad Unit IDs
  adUnits: {
    banner: 'ca-app-pub-5373212304930430/3751841117',
    homeBanner: 'ca-app-pub-5373212304930430~9473794901',
    imageGenBanner: 'ca-app-pub-5373212304930430~9473794901',
    videoGenBanner: 'ca-app-pub-5373212304930430~9473794901',
    sidebarAd: 'ca-app-pub-5373212304930430~9473794901',
  },
  
  // Ad Settings
  enableAds: true, // Ads are now enabled
  testMode: true, // Test mode enabled for development/validation
};

// To implement ads:
// 1. Sign up for Google AdSense at https://www.google.com/adsense/
// 2. Get your Publisher ID and Ad Unit IDs
// 3. Replace the placeholder IDs above
// 4. Add the AdSense script to index.html
// 5. Set enableAds to true
// 6. Set testMode to false for production
