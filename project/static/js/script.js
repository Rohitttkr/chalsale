// document.addEventListener('DOMContentLoaded', () => {
//     // --- State ---
//     let currentSong = null;
//     let isPlaying = false;
//     let isDragging = false;
//     const audioPlayer = document.getElementById('audio-player');

//     // --- DOM Elements ---
//     const searchInput = document.getElementById('search-input');
//     const searchResults = document.getElementById('search-results');
//     const playPauseBtn = document.getElementById('play-pause-btn');
//     const seekBar = document.getElementById('seek-bar');
//     const seekContainer = document.getElementById('seek-container');
//     const currTimeEl = document.getElementById('curr-time');
//     const totalTimeEl = document.getElementById('total-time');
//     const likeBtn = document.getElementById('like-btn');
//     const loader = document.getElementById('global-loader');
    
//     // --- Fetch User Data (Liked/History) ---
//     function fetchUserData() {
//         fetch('/api/data/')
//         .then(res => res.json())
//         .then(data => {
//             renderSidebarList(data.liked, 'liked-list');
//             renderSidebarList(data.history, 'history-list');
//             renderCardGrid(data.history, 'main-history-grid');
//             renderCardGrid(data.liked, 'main-liked-grid');
//         });
//     }

//     fetchUserData(); // Init load

//     // --- Search System (Debounced) ---
//     let debounceTimer;
//     searchInput.addEventListener('input', (e) => {
//         clearTimeout(debounceTimer);
//         const query = e.target.value.trim();
        
//         if (query.length < 2) {
//             searchResults.style.display = 'none';
//             return;
//         }

//         debounceTimer = setTimeout(() => {
//             fetch(`/api/search/?q=${encodeURIComponent(query)}`)
//             .then(res => res.json())
//             .then(data => {
//                 searchResults.innerHTML = '';
//                 if (data.results && data.results.length > 0) {
//                     data.results.forEach(song => {
//                         const div = document.createElement('div');
//                         div.className = 'search-item';
//                         div.innerHTML = `
//                             <img src="${song.thumbnail}" alt="art">
//                             <div>
//                                 <div style="color:white; font-size:0.9rem">${song.title}</div>
//                                 <div style="color:#b3b3b3; font-size:0.8rem">${song.artist}</div>
//                             </div>
//                         `;
//                         div.addEventListener('click', () => playSong(song.id));
//                         searchResults.appendChild(div);
//                     });
//                     searchResults.style.display = 'block';
//                 }
//             });
//         }, 500); // 500ms delay
//     });

//     // Close search when clicking outside
//     document.addEventListener('click', (e) => {
//         if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
//             searchResults.style.display = 'none';
//         }
//     });

//     // --- Player Logic ---
//     window.playSong = function(id) {
//         loader.classList.remove('hidden');
//         searchResults.style.display = 'none';
//         searchInput.value = '';

//         fetch(`/api/stream/?id=${id}`)
//         .then(res => res.json())
//         .then(data => {
//             if (data.error) {
//                 alert('Error playing song');
//                 loader.classList.add('hidden');
//                 return;
//             }

//             // Update Audio
//             audioPlayer.src = data.stream_url;
//             audioPlayer.play()
//                 .then(() => {
//                     isPlaying = true;
//                     updatePlayBtnUI();
//                     loader.classList.add('hidden');
//                 })
//                 .catch(err => {
//                     console.error("Autoplay failed", err);
//                     loader.classList.add('hidden');
//                 });

//             // Update UI
//             currentSong = data.meta;
//             document.getElementById('current-title').textContent = currentSong.title;
//             document.getElementById('current-artist').textContent = currentSong.artist;
//             document.getElementById('current-thumb').src = currentSong.thumbnail;
//             document.getElementById('current-thumb').classList.remove('hidden');
            
//             // Check if liked
//             checkIfLiked(currentSong.id);
            
//             // Refresh lists (since we added to history)
//             fetchUserData();
//         });
//     };

//     // --- Controls ---
//     playPauseBtn.addEventListener('click', () => {
//         if (!currentSong) return;
//         if (audioPlayer.paused) {
//             audioPlayer.play();
//             isPlaying = true;
//         } else {
//             audioPlayer.pause();
//             isPlaying = false;
//         }
//         updatePlayBtnUI();
//     });

//     function updatePlayBtnUI() {
//         const icon = playPauseBtn.querySelector('i');
//         if (isPlaying) {
//             icon.classList.remove('fa-play');
//             icon.classList.add('fa-pause');
//         } else {
//             icon.classList.remove('fa-pause');
//             icon.classList.add('fa-play');
//         }
//     }

//     // Progress Bar
//     audioPlayer.addEventListener('timeupdate', () => {
//         if (!isDragging && audioPlayer.duration) {
//             const percent = (audioPlayer.currentTime / audioPlayer.duration) * 100;
//             seekBar.style.width = `${percent}%`;
//             currTimeEl.textContent = formatTime(audioPlayer.currentTime);
//             totalTimeEl.textContent = formatTime(audioPlayer.duration);
//         }
//     });

//     seekContainer.addEventListener('click', (e) => {
//         if (!currentSong) return;
//         const width = seekContainer.clientWidth;
//         const clickX = e.offsetX;
//         const duration = audioPlayer.duration;
//         audioPlayer.currentTime = (clickX / width) * duration;
//     });

//     // Like System
//     likeBtn.addEventListener('click', () => {
//         if (!currentSong) return;
        
//         const icon = likeBtn.querySelector('i');
//         const isLiked = icon.classList.contains('fa-solid'); // Solid means liked
//         const action = isLiked ? 'remove' : 'add';

//         fetch('/api/like/', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'X-CSRFToken': getCookie('csrftoken')
//             },
//             body: JSON.stringify({ song: currentSong, action: action })
//         }).then(() => {
//             if (action === 'add') {
//                 icon.classList.remove('fa-regular');
//                 icon.classList.add('fa-solid');
//                 icon.style.color = 'var(--primary)';
//             } else {
//                 icon.classList.remove('fa-solid');
//                 icon.classList.add('fa-regular');
//                 icon.style.color = 'var(--text-gray)';
//             }
//             fetchUserData();
//         });
//     });

//     // --- Helpers ---
//     function formatTime(seconds) {
//         const min = Math.floor(seconds / 60);
//         const sec = Math.floor(seconds % 60);
//         return `${min}:${sec < 10 ? '0' : ''}${sec}`;
//     }

//     function renderSidebarList(list, elementId) {
//         const el = document.getElementById(elementId);
//         el.innerHTML = '';
//         list.slice(0, 10).forEach(song => {
//             const li = document.createElement('li');
//             li.textContent = song.title;
//             li.onclick = () => playSong(song.id);
//             el.appendChild(li);
//         });
//     }

//     function renderCardGrid(list, elementId) {
//         const el = document.getElementById(elementId);
//         el.innerHTML = '';
//         if(list.length === 0) el.innerHTML = '<p style="color:gray">No music here yet.</p>';
        
//         list.slice(0, 6).forEach(song => {
//             const div = document.createElement('div');
//             div.className = 'music-card';
//             div.innerHTML = `
//                 <img src="${song.thumbnail}" loading="lazy">
//                 <h4>${song.title}</h4>
//                 <p>${song.artist}</p>
//             `;
//             div.onclick = () => playSong(song.id);
//             el.appendChild(div);
//         });
//     }

//     function checkIfLiked(id) {
//         // We need to check local state or fetch from server. 
//         // For simplicity, we assume the initial load has the data
//         fetch('/api/data/').then(r=>r.json()).then(d => {
//             const isLiked = d.liked.some(s => s.id === id);
//             const icon = likeBtn.querySelector('i');
//             if (isLiked) {
//                 icon.classList.remove('fa-regular');
//                 icon.classList.add('fa-solid');
//                 icon.style.color = 'var(--primary)';
//             } else {
//                 icon.classList.remove('fa-solid');
//                 icon.classList.add('fa-regular');
//                 icon.style.color = 'var(--text-gray)';
//             }
//         });
//     }

//     function getCookie(name) {
//         let cookieValue = null;
//         if (document.cookie && document.cookie !== '') {
//             const cookies = document.cookie.split(';');
//             for (let i = 0; i < cookies.length; i++) {
//                 const cookie = cookies[i].trim();
//                 if (cookie.substring(0, name.length + 1) === (name + '=')) {
//                     cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
//                     break;
//                 }
//             }
//         }
//         return cookieValue;
//     }
// });




document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let currentSong = null;
    let isPlaying = false;
    let isDragging = false;
    const audioPlayer = document.getElementById('audio-player');

    // --- DOM Elements ---
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const playPauseBtn = document.getElementById('play-pause-btn');
    const seekBar = document.getElementById('seek-bar');
    const seekContainer = document.getElementById('seek-container');
    const currTimeEl = document.getElementById('curr-time');
    const totalTimeEl = document.getElementById('total-time');
    const likeBtn = document.getElementById('like-btn');
    const loader = document.getElementById('global-loader');
    
    // --- Init ---
    fetchUserData();

    function fetchUserData() {
        fetch('/api/data/')
        .then(res => res.json())
        .then(data => {
            renderSidebarList(data.liked, 'liked-list');
            renderSidebarList(data.history, 'history-list');
            renderCardGrid(data.history, 'main-history-grid');
            renderCardGrid(data.liked, 'main-liked-grid');
        });
    }

    // --- Search Logic (Typing) ---
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            searchResults.style.display = 'none';
            return;
        }

        debounceTimer = setTimeout(() => {
            performSearch(query);
        }, 500);
    });

    // --- Search Logic (Enter Key) ---
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query.length > 0) {
                searchResults.style.display = 'none'; // Dropdown chhupa do
                // Enter dabane par pehla result play karo (Auto-Play)
                playFirstResult(query);
            }
        }
    });

    function performSearch(query) {
        fetch(`/api/search/?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
            searchResults.innerHTML = '';
            if (data.results && data.results.length > 0) {
                data.results.forEach(song => {
                    const div = document.createElement('div');
                    div.className = 'search-item';
                    div.innerHTML = `
                        <img src="${song.thumbnail}" alt="art">
                        <div>
                            <div style="color:white; font-size:0.9rem">${song.title}</div>
                            <div style="color:#b3b3b3; font-size:0.8rem">${song.artist}</div>
                        </div>
                    `;
                    div.addEventListener('click', () => playSong(song.id));
                    searchResults.appendChild(div);
                });
                searchResults.style.display = 'block';
            } else {
                searchResults.style.display = 'none';
            }
        })
        .catch(err => console.error("Search Error", err));
    }

    function playFirstResult(query) {
        // User ne enter dabaya, hum search karke pehla song play karenge
        loader.classList.remove('hidden'); // Show loading
        fetch(`/api/search/?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
            if (data.results && data.results.length > 0) {
                playSong(data.results[0].id); // Pehla song play karo
            } else {
                loader.classList.add('hidden');
                alert("No songs found!");
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
            searchResults.style.display = 'none';
        }
    });

    // --- Player Logic ---
    window.playSong = function(id) {
        loader.classList.remove('hidden');
        searchResults.style.display = 'none';
        searchInput.value = '';

        fetch(`/api/stream/?id=${id}`)
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                console.error(data.error);
                alert('Cannot play this song (YouTube restriction). Try another.');
                loader.classList.add('hidden');
                return;
            }

            audioPlayer.src = data.stream_url;
            audioPlayer.play()
                .then(() => {
                    isPlaying = true;
                    updatePlayBtnUI();
                    loader.classList.add('hidden');
                })
                .catch(err => {
                    console.error("Autoplay failed", err);
                    loader.classList.add('hidden');
                });

            currentSong = data.meta;
            document.getElementById('current-title').textContent = currentSong.title;
            document.getElementById('current-artist').textContent = currentSong.artist;
            document.getElementById('current-thumb').src = currentSong.thumbnail;
            document.getElementById('current-thumb').classList.remove('hidden');
            
            checkIfLiked(currentSong.id);
            fetchUserData(); // History update
        })
        .catch(err => {
            loader.classList.add('hidden');
            alert("Network Error: Check internet");
        });
    };

    // --- Controls ---
    playPauseBtn.addEventListener('click', () => {
        if (!currentSong) return;
        if (audioPlayer.paused) {
            audioPlayer.play();
            isPlaying = true;
        } else {
            audioPlayer.pause();
            isPlaying = false;
        }
        updatePlayBtnUI();
    });

    function updatePlayBtnUI() {
        const icon = playPauseBtn.querySelector('i');
        if (isPlaying) {
            icon.classList.remove('fa-play');
            icon.classList.add('fa-pause');
        } else {
            icon.classList.remove('fa-pause');
            icon.classList.add('fa-play');
        }
    }

    audioPlayer.addEventListener('timeupdate', () => {
        if (!isDragging && audioPlayer.duration) {
            const percent = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            seekBar.style.width = `${percent}%`;
            currTimeEl.textContent = formatTime(audioPlayer.currentTime);
            totalTimeEl.textContent = formatTime(audioPlayer.duration);
        }
    });

    seekContainer.addEventListener('click', (e) => {
        if (!currentSong) return;
        const width = seekContainer.clientWidth;
        const clickX = e.offsetX;
        const duration = audioPlayer.duration;
        audioPlayer.currentTime = (clickX / width) * duration;
    });

    likeBtn.addEventListener('click', () => {
        if (!currentSong) return;
        const icon = likeBtn.querySelector('i');
        const isLiked = icon.classList.contains('fa-solid');
        const action = isLiked ? 'remove' : 'add';

        fetch('/api/like/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify({ song: currentSong, action: action })
        }).then(() => {
            if (action === 'add') {
                icon.classList.remove('fa-regular');
                icon.classList.add('fa-solid');
                icon.style.color = 'var(--primary)';
            } else {
                icon.classList.remove('fa-solid');
                icon.classList.add('fa-regular');
                icon.style.color = 'var(--text-gray)';
            }
            fetchUserData();
        });
    });

    // --- Helpers ---
    function formatTime(seconds) {
        if(isNaN(seconds)) return "0:00";
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    }

    function renderSidebarList(list, elementId) {
        const el = document.getElementById(elementId);
        el.innerHTML = '';
        list.slice(0, 10).forEach(song => {
            const li = document.createElement('li');
            li.textContent = song.title;
            li.onclick = () => playSong(song.id);
            el.appendChild(li);
        });
    }

    function renderCardGrid(list, elementId) {
        const el = document.getElementById(elementId);
        el.innerHTML = '';
        if(list.length === 0) el.innerHTML = '<p style="color:gray; padding-left:10px;">No music here yet.</p>';
        
        list.slice(0, 6).forEach(song => {
            const div = document.createElement('div');
            div.className = 'music-card';
            div.innerHTML = `
                <img src="${song.thumbnail}" loading="lazy">
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            `;
            div.onclick = () => playSong(song.id);
            el.appendChild(div);
        });
    }

    function checkIfLiked(id) {
        fetch('/api/data/').then(r=>r.json()).then(d => {
            const isLiked = d.liked.some(s => s.id === id);
            const icon = likeBtn.querySelector('i');
            if (isLiked) {
                icon.classList.remove('fa-regular');
                icon.classList.add('fa-solid');
                icon.style.color = 'var(--primary)';
            } else {
                icon.classList.remove('fa-solid');
                icon.classList.add('fa-regular');
                icon.style.color = 'var(--text-gray)';
            }
        });
    }

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});