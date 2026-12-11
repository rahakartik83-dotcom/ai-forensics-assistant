"""Fixed-resolution forensic descriptors from short motion samples."""
import cv2
import numpy as np

cv2.setNumThreads(1)
SIZE = (192, 112)
SAMPLE_POINTS = (.10, .30, .50, .70, .90)
grid_x, grid_y = np.meshgrid(np.arange(SIZE[0], dtype=np.float32), np.arange(SIZE[1], dtype=np.float32))
vertical, horizontal = np.meshgrid(np.fft.fftfreq(SIZE[1]), np.fft.rfftfreq(SIZE[0]), indexing="ij")
radius = np.hypot(vertical, horizontal)
band_masks = [(radius >= lo) & (radius < hi) for lo, hi in ((.04,.12),(.12,.24),(.24,.36),(.36,.48),(.48,.72))]
window = (np.hanning(SIZE[1])[:, None] * np.hanning(SIZE[0])[None, :]).astype(np.float32)


def frame_features(gray):
    f = gray.astype(np.float32) / 255
    lap = cv2.Laplacian(f, cv2.CV_32F)
    power = np.abs(np.fft.rfft2((f-f.mean())*window))**2
    total = power.sum() + 1e-10
    ac = np.abs(lap)
    edges = np.hypot(cv2.Sobel(f,cv2.CV_32F,1,0),cv2.Sobel(f,cv2.CV_32F,0,1))
    flat = edges < np.quantile(edges,.4)+1e-7
    return [
        np.log10(power[m].sum()/total+1e-9) for m in band_masks
    ] + [float(ac.mean()), *np.quantile(ac,[.5,.9,.99]),
         float(ac[flat].mean()), float(edges.mean()), float(f.std())]


def motion_features(a,b):
    flow = cv2.calcOpticalFlowFarneback(a,b,None,.5,2,15,3,5,1.1,0)
    reverse = cv2.calcOpticalFlowFarneback(b,a,None,.5,2,15,3,5,1.1,0)
    dx,dy=flow[:,:,0],flow[:,:,1]
    mx,my=grid_x+dx,grid_y+dy
    warped = cv2.remap(b,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    back=cv2.remap(reverse,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    d=np.abs(a.astype(np.float32)-b.astype(np.float32))/255
    residual=np.abs(a.astype(np.float32)-warped)/255
    mag=np.hypot(dx,dy)
    cycle=np.hypot(dx+back[:,:,0],dy+back[:,:,1])
    jac=np.hypot(cv2.Laplacian(dx,cv2.CV_32F),cv2.Laplacian(dy,cv2.CV_32F))
    core=np.s_[8:-8,8:-8]
    fields=(d,residual,mag,cycle,jac)
    return [v for field in fields for v in (field[core].mean(),*np.quantile(field[core],[.5,.9,.99]))] + [
        residual[core].mean()/(d[core].mean()+.003),
        cycle[core].mean()/(mag[core].mean()+.1),
    ]


def extract_video_features(path):
    cap=cv2.VideoCapture(str(path),cv2.CAP_FFMPEG)
    spatial=[]; motion=[]
    try:
        count=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps=float(cap.get(cv2.CAP_PROP_FPS))
        if count<3 or not np.isfinite(fps) or fps<=0:
            raise ValueError("Video has too few decodable frames")
        lag=max(1,round(fps*.12))
        for q in SAMPLE_POINTS:
            start=min(max(0,round(count*q)),max(0,count-3*lag))
            cap.set(cv2.CAP_PROP_POS_FRAMES,start)
            seq=[]
            for i in range(2*lag+1):
                if i%lag:
                    if not cap.grab(): break
                    continue
                ok,frame=cap.read()
                if not ok: break
                seq.append(cv2.cvtColor(cv2.resize(frame,SIZE,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY))
            if len(seq)==3:
                spatial.append(frame_features(seq[1]))
                motion.extend(motion_features(a,b) for a,b in zip(seq,seq[1:]))
    finally:
        cap.release()
    if len(spatial)<2:
        raise ValueError("Could not decode enough video segments")
    return np.concatenate([np.quantile(rows,[.15,.5,.85],axis=0).ravel() for rows in (spatial,motion)])

