# Twitter/X - Open Posts in New Tab

This could be a security risk sinec i
## Installation

1. Download or clone this extension folder
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)

### Method 1: Load Unpacked

4. Click **Load unpacked**
5. Select the extension folder (`twitter-new-tab-extension`)
6. The extension icon should appear in your toolbar

### Method 2: Pack and Install

4. Click **Pack extension**
5. Select this folder as the extension root directory
6. Chrome will create a `.crx` file you can share/install

## Usage

Once installed, simply:

1. Go to Twitter/X (twitter.com or x.com)
2. Right-click on any tweet in your timeline
3. Select **"Open link in new tab"** from the context menu

That's it! The extension works automatically on:
- Home timeline
- User profiles
- Search results
- Lists
- Any page showing tweets

## How It Works

The extension works by:

1. **Monitoring the DOM** for tweet elements as Twitter loads them (including infinite scroll)
2. **Extracting tweet URLs** from each tweet's timestamp link
3. **Creating invisible overlay links** positioned over each tweet
4. **Allowing right-click context menus** to function naturally on these links
5. **Preserving normal click behavior** by passing left-clicks through to Twitter's handlers
