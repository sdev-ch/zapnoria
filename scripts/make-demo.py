"""Generate an original, royalty-free visual test loop. Requires numpy and FFmpeg."""
import numpy as np, subprocess, pathlib
W,H=640,360
x,y=np.meshgrid(np.linspace(-1.78,1.78,W),np.linspace(-1,1,H)); out=pathlib.Path(__file__).resolve().parents[1]/'web'/'demo';out.mkdir(exist_ok=True)
for name,c in [('aurora',(0.22,0.96,0.78)),('horizon',(0.64,0.48,1.0))]:
 p=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate','24','-i','-','-c:v','libvpx-vp9','-b:v','0','-crf','36','-deadline','realtime','-cpu-used','6','-pix_fmt','yuv420p',str(out/(name+'.webm'))],stdin=subprocess.PIPE)
 for i in range(144):
  t=i/144*2*np.pi; band=np.exp(-((y+.3*np.sin(x*2+t)+.19*np.cos(x*4-t))/.16)**2); halo=np.exp(-((x-.55*np.sin(t))**2+(y+.15)**2)/.65); r=np.sqrt((x-.65)**2+(y+.3)**2); ring=np.exp(-((r-.46)/.025)**2); floor=(y>.35+.12*np.sin(3*x+.5*np.sin(t))).astype(float); z=(.48*band+.34*halo+.5*ring)*(1-.87*floor); rgb=np.stack([.025+z*c[0],.035+z*c[1],.075+z*c[2]],axis=2);p.stdin.write(np.clip(rgb*255,0,255).astype(np.uint8).tobytes())
 p.stdin.close();assert p.wait()==0
