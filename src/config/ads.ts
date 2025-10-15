// Google AdSense Configuration
// Replace these with your actual AdSense IDs

export const AD_CONFIG = {
  // AdSense Publisher ID (replace with your actual ID)
  publisherId: 'ca-pub-XXXXXXXXXXXXXXXX',
  
  // Ad Unit IDs (replace with your actual ad unit IDs)
  adUnits: {
    homeBanner: 'ca-app-pub-XXXXXXXXXXXXXXXX/1111111111',
    imageGenBanner: 'ca-app-pub-XXXXXXXXXXXXXXXX/2222222222',
    videoGenBanner: 'ca-app-pub-XXXXXXXXXXXXXXXX/3333333333',
    sidebarAd: 'ca-app-pub-XXXXXXXXXXXXXXXX/4444444444',
  },
  
  // Ad Settings
  enableAds: false, // Set to true when ready to show ads
  testMode: true, // Set to false in production
};

// To implement ads:
// 1. Sign up for Google AdSense at https://www.google.com/adsense/
// 2. Get your Publisher ID and Ad Unit IDs
// 3. Replace the placeholder IDs above
// 4. Add the AdSense script to index.html
// 5. Set enableAds to true
// 6. Set testMode to false for production
