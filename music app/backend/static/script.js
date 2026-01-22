const statusText = document.getElementById("statusText");
const songsList = document.getElementById("songsList");

const nowTitle = document.getElementById("nowTitle");
const nowArtist = document.getElementById("nowArtist");
const ytPlayer = document.getElementById("ytPlayer");

console.log("✅ script.js loaded");

async function getSongs() {
  const mood = document.getElementById("mood").value;
  const query = document.getElementById("searchBox").value;

  statusText.textContent = "Fetching songs...";

  try {
    const res = await fetch("/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood, query })
    });

    const data = await res.json();
    console.log("API Response:", data);

    const songs = data.songs;

    songsList.innerHTML = "";

    if (!songs || songs.length === 0) {
      songsList.innerHTML = `
        <div class="hint">
          No songs found 😭<br/>
          Try a different mood or remove search text.
        </div>
      `;
      statusText.textContent = "No results";
      return;
    }

    songs.forEach((song) => {
      const div = document.createElement("div");
      div.className = "songItem";

      const ytLink = `https://www.youtube.com/watch?v=${song.youtube_id}`;

      div.innerHTML = `
        <div class="songLeft">
          <div class="songName">${song.song_name}</div>
          <div class="songArtist">${song.artist}</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="playBtn">Play ▶</button>
          <a class="openBtn" href="${ytLink}" target="_blank" style="text-decoration:none; display:flex; align-items:center;">
            Open ↗
          </a>
        </div>
      `;

      div.querySelector(".playBtn").addEventListener("click", () => {
        playSong(song.youtube_id, song.song_name, song.artist);
      });

      songsList.appendChild(div);
    });

    statusText.textContent = `Showing ${songs.length} songs`;
  } catch (err) {
    console.error(err);
    statusText.textContent = "Error fetching songs ❌";
    songsList.innerHTML = `
      <div class="hint">
        Something broke 😭<br/>
        Check Console (F12) for errors.
      </div>
    `;
  }
}

function playSong(youtubeId, songName, artist) {
  nowTitle.textContent = songName;
  nowArtist.textContent = artist;

  // Some videos block embeds, so Open button is backup
  ytPlayer.src = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`;

  statusText.textContent = "Playing 🎶";
}
