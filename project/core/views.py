from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from .utils import read_json, add_to_list_unique, remove_from_list
import yt_dlp
import json
import re

# core/views.py ke top par yeh settings update karein

# --- FIXED CONFIGURATION (Bypass SSL/IPv6 Errors) ---

YDL_OPTS_SEARCH = {
    'format': 'bestaudio/best',
    'noplaylist': True,
    'quiet': True,
    'extract_flat': True,
    'skip_download': True,
    'ignoreerrors': True,
    
    # --- CRITICAL FIXES ---
    'force_ipv4': True,          # IPv6 Block fix karega
    'nocheckcertificate': True,  # SSL errors ignore karega
    'source_address': '0.0.0.0', # Force IPv4 binding
}

YDL_OPTS_STREAM = {
    'format': 'bestaudio/best',
    'noplaylist': True,
    'quiet': True,
    'skip_download': True,
    'geo_bypass': True,
    
    # --- CRITICAL FIXES ---
    'force_ipv4': True,          # IPv6 Block fix karega
    'nocheckcertificate': True,  # SSL errors ignore karega
    'source_address': '0.0.0.0', # Force IPv4 binding
    'socket_timeout': 15,        # Agar YouTube latak gaya to wait nahi karega
}

def clean_title(title):
    if not title: return "Unknown Song"
    
    # --- REGEX FIX (CRITICAL) ---
    # Python 3.11+ mein (?i) start mein hona chahiye ya flags use karein.
    # Humne (?i) hata kar neeche flags=re.IGNORECASE laga diya hai.
    
    pattern = r'\s*[\(\[]\s*(official|video|audio|lyrics|4k|hd|mv|music|lyric|remastered|cover|live).*?[\)\]]'
    title = re.sub(pattern, '', title, flags=re.IGNORECASE)
    
    # Pipe aur Hyphen cleaning
    title = title.split('|')[0]
    
    # Extra spaces remove
    title = title.strip()
    
    if len(title) > 50:
        title = title[:50] + "..."
    return title

# --- VIEWS ---

def login_view(request):
    if request.method == 'POST':
        name = request.POST.get('name')
        if name: 
            request.session['user'] = name
            return redirect('index')
    return render(request, 'login.html')

@ensure_csrf_cookie
def index(request):
    if 'user' not in request.session:
        return redirect('login')
    
    try:
        liked = read_json('liked')
        history = read_json('history')
    except:
        liked = []
        history = []

    context = {
        'user_name': request.session['user'],
        'liked_songs': liked,
        'history': history
    }
    return render(request, 'index.html', context)

def logout_view(request):
    request.session.flush()
    return redirect('login')

# --- API ENDPOINTS ---

def search_proxy(request):
    query = request.GET.get('q', '')
    if not query: return JsonResponse({'results': []})

    try:
        with yt_dlp.YoutubeDL(YDL_OPTS_SEARCH) as ydl:
            # ytsearch5: Top 5 results
            info = ydl.extract_info(f"ytsearch5:{query}", download=False)
            results = []
            
            if 'entries' in info:
                for entry in info['entries']:
                    if not entry: continue 
                    
                    vid_id = entry.get('id')
                    raw_title = entry.get('title', 'Unknown')
                    
                    results.append({
                        'id': vid_id,
                        'title': clean_title(raw_title),
                        'artist': entry.get('uploader', 'Artist'),
                        # Safe Thumbnail URL
                        'thumbnail': f"https://i.ytimg.com/vi/{vid_id}/mqdefault.jpg",
                        'duration': entry.get('duration', 0)
                    })
            return JsonResponse({'results': results})
    except Exception as e:
        print("Search Error:", e)
        return JsonResponse({'results': []})

def get_stream_url(request):
    video_id = request.GET.get('id')
    if not video_id: return JsonResponse({'error': 'No ID'}, status=400)

    try:
        url = f"https://www.youtube.com/watch?v={video_id}"
        
        with yt_dlp.YoutubeDL(YDL_OPTS_STREAM) as ydl:
            info = ydl.extract_info(url, download=False)
            audio_url = info.get('url')
            
            if not audio_url:
                raise Exception("Could not fetch URL")

            song_data = {
                'id': video_id,
                'title': clean_title(info.get('title')),
                'artist': info.get('uploader', 'Unknown'),
                'thumbnail': info.get('thumbnail'),
                'duration': info.get('duration')
            }
            
            # History Save (Error proof)
            try: add_to_list_unique('history', song_data)
            except: pass
            
            return JsonResponse({
                'stream_url': audio_url,
                'meta': song_data
            })

    except Exception as e:
        print("Stream Error:", str(e))
        return JsonResponse({'error': str(e)}, status=500)

def toggle_like(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            song = data.get('song')
            action = data.get('action')
            if action == 'add': add_to_list_unique('liked', song)
            elif action == 'remove': remove_from_list('liked', song['id'])
            return JsonResponse({'status': 'success'})
        except: pass
    return JsonResponse({'status': 'failed'})

def get_user_data(request):
    return JsonResponse({
        'liked': read_json('liked'),
        'history': read_json('history')
    })