document.addEventListener('DOMContentLoaded', () => {

  // --------------------------------------------------
  // State
  // --------------------------------------------------
  let tweetCount = 0;
  const maxTweets = 100;
  let selectedWindowHours = null;
  let statusPoller = null;
  let isUserLoggedIn = false;

  // --------------------------------------------------
  // DOM References
  // --------------------------------------------------
  const tweetsContainer = document.getElementById('tweets-container');
  const startBtn = document.getElementById('start-btn');
  const runningText = document.getElementById('running-text');
  const loginStatus = document.getElementById('login-status');
  const statusContainer = document.getElementById('status');

  // --------------------------------------------------
  // Login status
  // --------------------------------------------------
  fetch('/api/login-status')
    .then(res => res.json())
    .then(data => {
      isUserLoggedIn = data.loggedIn;
      loginStatus.innerText = data.loggedIn
        ? '✅ Logged in'
        : '❌ Please login first';
      startBtn.disabled = !data.loggedIn;
    })
    .catch(() => {
      loginStatus.innerText = '❌ Unable to check login';
      startBtn.disabled = true;
    });

  // --------------------------------------------------
  // Upload file to backend (CRITICAL)
  // --------------------------------------------------
  async function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      throw new Error('Upload failed');
    }

    const data = await res.json();
    return data.filePath; // 🔥 REAL DISK PATH
  }

  // --------------------------------------------------
  // Add tweet window
  // --------------------------------------------------
  function addTweetWindow() {
    if (tweetCount >= maxTweets) {
      alert('Maximum 100 tweets allowed');
      return;
    }

    tweetCount++;

    const div = document.createElement('div');
    div.className = 'tweet-window';

    div.innerHTML = `
      <h4>Tweet ${tweetCount}</h4>
      <textarea placeholder="Caption"></textarea>

      <div class="media-row">
        <label>
          <input type="radio" name="media-${tweetCount}" value="image">
          Image
        </label>
        <label>
          <input type="radio" name="media-${tweetCount}" value="video">
          Video
        </label>
        <input type="file">
      </div>
    `;

    tweetsContainer.appendChild(div);
  }

  // --------------------------------------------------
  // Initial tweet window
  // --------------------------------------------------
  addTweetWindow();
  document.getElementById('add-tweet').onclick = addTweetWindow;

  // --------------------------------------------------
  // Timing buttons
  // --------------------------------------------------
  document.querySelectorAll('#timings button[data-time]').forEach(btn => {
    btn.onclick = () => {
      selectedWindowHours = Number(btn.dataset.time);

      document.querySelectorAll('#timings button').forEach(b => {
        b.style.background = '#fff';
        b.style.color = '#334155';
      });

      btn.style.background = '#6366f1';
      btn.style.color = '#fff';

      const custom = document.getElementById('custom-time');
      if (custom) custom.value = '';
    };
  });

  // --------------------------------------------------
  // Custom timing
  // --------------------------------------------------
  const customInput = document.getElementById('custom-time');
  if (customInput) {
    customInput.onchange = () => {
      const v = Number(customInput.value);
      if (v >= 1 && v <= 12) {
        selectedWindowHours = v;
        document.querySelectorAll('#timings button').forEach(b => {
          b.style.background = '#fff';
          b.style.color = '#334155';
        });
      } else {
        alert('Time must be between 1–12 hours');
        customInput.value = '';
        selectedWindowHours = null;
      }
    };
  }

  // --------------------------------------------------
  // START BUTTON — 🔥 FIXED TWEET-BUILDING LOGIC
  // --------------------------------------------------
  startBtn.onclick = async () => {

    if (!isUserLoggedIn) {
      alert('Please login first');
      return;
    }

    if (!selectedWindowHours) {
      alert('Select upload timing');
      return;
    }

    const tweetWindows = document.querySelectorAll('.tweet-window');
    const tweets = [];

    for (const window of tweetWindows) {
      const caption = window.querySelector('textarea').value.trim();
      const mediaTypeEl = window.querySelector('input[type="radio"]:checked');
      const fileInput = window.querySelector('input[type="file"]');

      if (!caption) continue;

      let mediaType = mediaTypeEl ? mediaTypeEl.value : 'none';
      let mediaPath = undefined;

      if (mediaType !== 'none') {
        if (!fileInput.files[0]) {
          alert('Media selected but no file chosen');
          return;
        }

        try {
          mediaPath = await uploadFile(fileInput.files[0]);
        } catch (err) {
          console.error(err);
          alert('Media upload failed');
          return;
        }
      }

      tweets.push({
        caption,
        mediaType,
        mediaPath
      });
    }

    if (tweets.length === 0) {
      alert('Add at least one tweet');
      return;
    }

    // 🔎 DEBUG (REMOVE LATER)
    console.log('TWEETS PAYLOAD:', tweets);

    startBtn.disabled = true;
    runningText.innerText =
      `Automation tool is working... Total ${tweets.length} tweets queued`;

    await fetch('/api/queue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tweets,
        windowHours: selectedWindowHours
      })
    });

    startStatusPolling();
  };

  // --------------------------------------------------
  // Status polling
  // --------------------------------------------------
  function startStatusPolling() {
    if (statusPoller) return;

    statusPoller = setInterval(async () => {
      const res = await fetch('/api/status');
      const data = await res.json();

      statusContainer.innerHTML = '';

      data.jobs.forEach(job => {
        const div = document.createElement('div');
        div.innerText =
          `Tweet: "${job.caption.slice(0, 40)}..." — ${job.status}`;
        statusContainer.appendChild(div);
      });

      if (!data.running) {
        clearInterval(statusPoller);
        statusPoller = null;
        runningText.innerText = 'Automation completed';
      }
    }, 5000);
  }

});
