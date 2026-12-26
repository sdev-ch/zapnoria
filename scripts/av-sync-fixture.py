#!/usr/bin/env python3
"""Generate synthetic A/V flash-and-tone fixtures. Requires FFmpeg."""
import argparse
import pathlib
import subprocess
def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('output', type=pathlib.Path)
    p.add_argument('--fps', type=int, choices=(30, 60), default=30)
    args = p.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for offset in (0, 150, -150):
        name = f'av-sync-{args.fps}fps-{offset:+d}ms.mp4'
        delay = offset / 1000
        audio = f'aevalsrc=0.18*sin(2*PI*880*t)*between(mod(t-({delay})\\,2)\\,1\\,1.08):s=48000:d=8'
        subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
                        '-f', 'lavfi', '-i', f'color=c=black:s=640x360:r={args.fps}:d=8',
                        '-f', 'lavfi', '-i', audio, '-vf',
                        "drawbox=x=0:y=0:w=iw:h=ih:color=white:t=fill:enable='between(mod(t,2),1,1.099)'",
                        '-c:v', 'libx264', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
                        '-b:a', '128k', '-movflags', '+faststart', '-t', '8', str(args.output / name)], check=True)
        print(name)
if __name__ == '__main__':
    main()
