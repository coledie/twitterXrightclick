/**
 * Twitter/X - Open Posts in New Tab
 * 
 * This extension makes Twitter/X timeline posts properly right-clickable
 * by adding real <a> link overlays to tweets, enabling native browser
 * context menu options like "Open in new tab".
 * 
 * How it works:
 * 1. Observes the DOM for new tweets being added (Twitter uses infinite scroll)
 * 2. For each tweet, extracts the post URL from the timestamp link
 * 3. Creates an invisible clickable overlay that acts as a real link
 * 4. The overlay allows right-click → "Open in new tab" functionality
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    // How often to check for new tweets (ms)
    observerDebounce: 100,
    // Selectors for Twitter's DOM elements
    selectors: {
      // The main tweet article element
      tweetArticle: 'article[data-testid="tweet"]',
      // The timestamp link that contains the tweet URL
      timestampLink: 'a[href*="/status/"] time',
      // Alternative: direct link to status
      statusLink: 'a[href*="/status/"]',
      // The tweet text content area
      tweetText: '[data-testid="tweetText"]',
      // User avatar
      avatar: '[data-testid="Tweet-User-Avatar"]',
      // The main clickable area of the tweet
      tweetInner: '[data-testid="cellInnerDiv"]',
    },
    // Class name for our overlay elements
    overlayClass: 'x-newtab-overlay',
    // Data attribute to mark processed tweets
    processedAttr: 'data-newtab-processed',
  };

  /**
   * Extract the tweet URL from a tweet article element
   */
  function getTweetUrl(tweetElement) {
    // First, try to find the timestamp link (most reliable)
    const timeElement = tweetElement.querySelector(CONFIG.selectors.timestampLink);
    if (timeElement) {
      const linkElement = timeElement.closest('a');
      if (linkElement && linkElement.href) {
        return linkElement.href;
      }
    }

    // Fallback: find any status link
    const statusLinks = tweetElement.querySelectorAll(CONFIG.selectors.statusLink);
    for (const link of statusLinks) {
      // Make sure it's a proper status URL (not a photo or video URL)
      const href = link.href;
      if (href && /\/status\/\d+$/.test(href)) {
        return href;
      }
    }

    // Second fallback: find status link that might have query params
    for (const link of statusLinks) {
      const href = link.href;
      if (href && /\/status\/\d+/.test(href)) {
        // Extract just the status URL without query params
        const match = href.match(/(https:\/\/(?:twitter|x)\.com\/[^/]+\/status\/\d+)/);
        if (match) {
          return match[1];
        }
      }
    }

    return null;
  }

  /**
   * Create a clickable overlay for a tweet
   */
  function createOverlay(tweetElement, tweetUrl) {
    // Check if already processed
    if (tweetElement.hasAttribute(CONFIG.processedAttr)) {
      return;
    }

    // Mark as processed
    tweetElement.setAttribute(CONFIG.processedAttr, 'true');

    // Create the overlay link
    const overlay = document.createElement('a');
    overlay.href = tweetUrl;
    overlay.className = CONFIG.overlayClass;
    overlay.setAttribute('aria-label', 'Open tweet in new tab (right-click)');
    
    // Prevent the overlay from interfering with normal Twitter interactions
    // by making left-clicks pass through to Twitter's handlers
    overlay.addEventListener('click', function(e) {
      // Allow middle-click (wheel click) to open in new tab naturally
      if (e.button === 1) {
        return; // Let it proceed normally
      }
      
      // For left-click, prevent default and let the event bubble to Twitter's handler
      if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault();
        // Simulate a click on the tweet itself
        const clickEvent = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window,
          button: 0,
        });
        tweetElement.dispatchEvent(clickEvent);
        return;
      }
      
      // For Ctrl+click, Cmd+click, or Shift+click, let it open in new tab
      // (default browser behavior)
    });

    // Make the overlay position relative to the tweet
    tweetElement.style.position = 'relative';
    
    // Add the overlay to the tweet
    tweetElement.appendChild(overlay);
  }

  /**
   * Process a single tweet element
   */
  function processTweet(tweetElement) {
    const tweetUrl = getTweetUrl(tweetElement);
    if (tweetUrl) {
      createOverlay(tweetElement, tweetUrl);
    }
  }

  /**
   * Process all tweets currently in the DOM
   */
  function processAllTweets() {
    const tweets = document.querySelectorAll(CONFIG.selectors.tweetArticle);
    tweets.forEach(processTweet);
  }

  /**
   * Debounce function to limit how often a function runs
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Set up a MutationObserver to watch for new tweets
   */
  function setupObserver() {
    const debouncedProcess = debounce(processAllTweets, CONFIG.observerDebounce);

    const observer = new MutationObserver((mutations) => {
      // Check if any of the mutations added tweet-like elements
      let shouldProcess = false;
      
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check if this node is or contains a tweet
              if (node.matches && node.matches(CONFIG.selectors.tweetArticle)) {
                shouldProcess = true;
                break;
              }
              if (node.querySelector && node.querySelector(CONFIG.selectors.tweetArticle)) {
                shouldProcess = true;
                break;
              }
            }
          }
        }
        if (shouldProcess) break;
      }

      if (shouldProcess) {
        debouncedProcess();
      }
    });

    // Start observing the document body for changes
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return observer;
  }

  /**
   * Initialize the extension
   */
  function init() {
    // Process tweets already on the page
    processAllTweets();
    
    // Set up observer for new tweets (infinite scroll)
    setupObserver();
    
    // Also process on navigation (Twitter is a SPA)
    let lastUrl = location.href;
    const urlObserver = new MutationObserver(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        // Wait a bit for the new page content to load
        setTimeout(processAllTweets, 500);
      }
    });
    
    urlObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    console.log('[Twitter New Tab] Extension initialized');
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
