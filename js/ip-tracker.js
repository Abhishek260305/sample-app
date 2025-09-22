// IP Tracking functionality - COMMENTED OUT
(function() {
  'use strict';

  // Configuration
  const TRACKING_ENDPOINT = '/api/track-ip';
  const TRACKING_DELAY = 1000; // Track after 1 second to avoid blocking page load

  // Get current page information
  function getPageInfo() {
    return {
      page: document.body.dataset.page || 'unknown',
      url: window.location.href,
      title: document.title,
      referrer: document.referrer || 'direct'
    };
  }

  // Track IP address - COMMENTED OUT
  function trackIP() {
    // COMMENTED OUT: IP tracking disabled
    /*
    try {
      const pageInfo = getPageInfo();
      const params = new URLSearchParams({
        page: pageInfo.page,
        url: pageInfo.url,
        title: pageInfo.title,
        referrer: pageInfo.referrer
      });

      // Send tracking request
      fetch(`${TRACKING_ENDPOINT}?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          console.log('✅ IP tracked successfully:', data.ip);
          console.log('🔍 IP Source:', data.ipSource);
          console.log('📊 Debug Info:', data.debug);
          console.log('⏰ Timestamp:', data.timestamp);
        } else {
          console.warn('❌ IP tracking failed:', data.message);
        }
      })
      .catch(error => {
        console.warn('❌ IP tracking error:', error);
      });
    } catch (error) {
      console.warn('IP tracking error:', error);
    }
    */
  }

  // Initialize tracking when DOM is ready - COMMENTED OUT
  function initTracking() {
    // COMMENTED OUT: IP tracking disabled
    /*
    // Track immediately for better accuracy
    trackIP();
    
    // Also track after a delay to ensure page is fully loaded
    setTimeout(trackIP, TRACKING_DELAY);
    */
  }

  // Start tracking when DOM is ready - COMMENTED OUT
  /*
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTracking);
  } else {
    initTracking();
  }
  */

  // Export for manual tracking if needed
  window.IPTracker = {
    track: trackIP,
    getPageInfo: getPageInfo
  };

})();
