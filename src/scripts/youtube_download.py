#!/usr/bin/env python3
"""
YouTube video and audio downloader using yt-dlp.
Can be used standalone or invoked by the NestJS PythonYtDlpProvider.

Usage:
    python youtube_download.py --url "https://www.youtube.com/watch?v=..." --output "/path/to/file" --mode video
    python youtube_download.py --url "..." --info-only

Output (stdout) is JSON.
"""

import argparse
import glob
import hashlib
import json
import os
import shutil
import sys
import urllib.parse
from pathlib import Path

# Force UTF-8 output on Windows (avoids charmap encoding errors for non-ASCII titles)
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if sys.stderr.encoding != 'utf-8':
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')


def parse_args():
    parser = argparse.ArgumentParser(description="Download YouTube video or audio")
    parser.add_argument("--url", required=True, help="YouTube URL")
    parser.add_argument("--output", help="Output file path (without extension)")
    parser.add_argument("--mode", default="video", choices=["video", "audio"], help="Download mode: video or audio")
    parser.add_argument("--quality", default="720p", choices=["720p", "1080p", "best"], help="Video quality (720p, 1080p, best)")
    parser.add_argument("--format", default="", help="Preferred format: mp4, mp3, m4a, etc.")
    parser.add_argument("--info-only", action="store_true", help="Only return metadata")
    parser.add_argument("--max-duration", type=int, default=1800, help="Max duration in seconds (default 30 mins)")
    return parser.parse_args()


def format_duration(seconds: int) -> str:
    minutes = seconds // 60
    secs = seconds % 60
    return f"{minutes}:{secs:02d}"


def normalize_youtube_url(url: str) -> str:
    """Strip playlist/list params — only keep the video ID to avoid yt-dlp scanning whole playlists."""
    try:
        parsed = urllib.parse.urlparse(url)
        params = urllib.parse.parse_qs(parsed.query)
        video_id = params.get('v', [None])[0]
        if video_id:
            return f"https://www.youtube.com/watch?v={video_id}"
        if 'youtu.be' in parsed.netloc:
            path = parsed.path.lstrip('/')
            return f"https://www.youtube.com/watch?v={path}"
    except Exception:
        pass
    return url


def extract_info(ydl, url: str):
    info = ydl.extract_info(url, download=False)
    if info is None:
        raise ValueError("Could not extract video info")
    if "entries" in info:
        info = info["entries"][0]
    return info


def main():
    args = parse_args()
    clean_url = normalize_youtube_url(args.url)
    if clean_url != args.url:
        print(f"[normalize] Stripped playlist params: {args.url} -> {clean_url}", file=sys.stderr)
    args.url = clean_url

    try:
        import yt_dlp
    except ImportError:
        print(
            json.dumps(
                {
                    "success": False,
                    "error": "yt-dlp is not installed. Run: pip install -r scripts/requirements.txt",
                }
            )
        )
        sys.exit(1)

    try:
        has_node = bool(shutil.which('node'))
        has_ffmpeg = bool(shutil.which('ffmpeg'))

        ydl_opts = {
            "quiet": True,
            "no_warnings": True,
        }
        if has_node:
            ydl_opts["js_runtimes"] = {"node": {}}

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = extract_info(ydl, args.url)

            duration = int(info.get("duration", 0) or 0)
            if duration > args.max_duration:
                print(
                    json.dumps(
                        {
                            "success": False,
                            "error": f"Video quá dài ({format_duration(duration)}), giới hạn tối đa {args.max_duration // 60} phút",
                        }
                    )
                )
                sys.exit(1)

            thumbnail_url = info.get("thumbnail", "")
            if not thumbnail_url and info.get("thumbnails"):
                thumbnail_url = info["thumbnails"][-1].get("url", "")

            metadata = {
                "id": info.get("id", ""),
                "title": info.get("title", "Unknown Title"),
                "author": info.get("uploader") or info.get("channel", "Unknown Author"),
                "durationSeconds": duration,
                "durationText": format_duration(duration),
                "thumbnail": thumbnail_url,
                "youtubeUrl": args.url,
            }

            if args.info_only:
                print(json.dumps({"success": True, "info": metadata}, ensure_ascii=False))
                sys.exit(0)

            if not args.output:
                print(
                    json.dumps(
                        {"success": False, "error": "--output is required when not using --info-only"}
                    )
                )
                sys.exit(1)

            # Determine format
            if args.mode == "video":
                max_h = 720 if args.quality == "720p" else (1080 if args.quality == "1080p" else None)
                if max_h:
                    if has_ffmpeg:
                        format_str = f"bestvideo[height<={max_h}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<={max_h}]+bestaudio/best[height<={max_h}][ext=mp4]/best[height<={max_h}]/bestvideo+bestaudio/best"
                    else:
                        format_str = f"best[height<={max_h}][ext=mp4]/best[height<={max_h}]/best"
                else:
                    if has_ffmpeg:
                        format_str = "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best[ext=mp4]/best"
                    else:
                        format_str = "best[ext=mp4]/best"
            else:
                if has_ffmpeg:
                    format_str = "bestaudio[ext=m4a]/bestaudio/best"
                else:
                    format_str = "bestaudio/best"

            download_opts = {
                "quiet": False,
                "no_warnings": False,
                "format": format_str,
                "outtmpl": f"{args.output}.%(ext)s",
                "nopart": True,  # Do not use .part files, prevents WinError 32 file locking on Windows
                "windowsfilenames": True,
                "retries": 5,
                "fragment_retries": 5,
            }
            if has_node:
                download_opts["js_runtimes"] = {"node": {}}
            if has_ffmpeg and args.mode == "video":
                download_opts["merge_output_format"] = "mp4"

            with yt_dlp.YoutubeDL(download_opts) as ydl2:
                ydl2.download([args.url])

            downloaded = glob.glob(f"{args.output}.*")
            if not downloaded:
                raise FileNotFoundError(f"Không tìm thấy file tải về tại {args.output}.*")
            output_path = downloaded[0]
            ext = os.path.splitext(output_path)[1].lstrip(".").lower()

            mime_map = {
                "mp4": "video/mp4",
                "webm": "video/webm" if args.mode == "video" else "audio/webm",
                "mkv": "video/x-matroska",
                "mov": "video/quicktime",
                "m4a": "audio/mp4",
                "ogg": "audio/ogg",
                "opus": "audio/opus",
                "mp3": "audio/mpeg",
                "aac": "audio/aac",
                "wav": "audio/wav",
            }
            mime_type = mime_map.get(ext, f"{args.mode}/{ext}")
            file_size = os.path.getsize(output_path)

            # Calculate SHA-256 checksum fast via streamed buffer
            h = hashlib.sha256()
            with open(output_path, "rb") as f:
                while chunk := f.read(1048576):
                    h.update(chunk)
            checksum = h.hexdigest()

            print(
                json.dumps(
                    {
                        "success": True,
                        "info": metadata,
                        "filePath": output_path,
                        "mimeType": mime_type,
                        "fileSize": file_size,
                        "checksum": checksum,
                    },
                    ensure_ascii=False,
                )
            )

    except Exception as e:
        print(json.dumps({"success": False, "error": str(e)}, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
