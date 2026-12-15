import subprocess, sys, numpy as np
src=sys.argv[1]; W,H=216,384
raw=subprocess.run(["ffmpeg","-v","error","-i",src,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
v=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).astype(np.int16)
n=len(v); res=[]
for i in range(1,n-1):
    a=np.abs(v[i]-v[i-1]).max(axis=2); b=np.abs(v[i]-v[i+1]).max(axis=2); c=np.abs(v[i-1]-v[i+1]).max(axis=2)
    # píxeles que cambian en i y vuelven en i+1 (parpadeo), descontando el movimiento normal
    m=((a>40)&(b>40)&(c<20)).sum()
    if m>30: res.append((i,int(m)))
print(n,"fotogramas; parpadeos:",len(res))
print(res[:80])
# los peores (por encima de ~350 píxeles suele ser un fallo real; por debajo, animaciones normales)
print("peores:", sorted(res, key=lambda r: -r[1])[:12])
