import cv2
import numpy as np

side=128

freq=np.hypot(np.fft.fftfreq(side)[:,None],np.fft.rfftfreq(side)[None,:])

edges=(.025,.05,.08,.12,.17,.23,.29,.36,.43,.5,.6,.71)

bins=[(freq>=a)&(freq<b) for a,b in zip(edges,edges[1:])]

win=np.hanning(side)[:,None]*np.hanning(side)[None,:]

def crop_features(patch):
    lab=cv2.cvtColor(patch,cv2.COLOR_BGR2YCrCb).astype(np.float32)/255
    out=[]
    for ch in cv2.split(lab):
        blur=cv2.GaussianBlur(ch,(5,5),1.)
        residual=ch-blur
        power=np.abs(np.fft.rfft2(residual*win))**2
        total=power.sum()+1e-12
        for mask in bins:
            band=power[mask]
            out.extend((np.log10(band.sum()/total+1e-10),np.log10((np.median(band)+1e-10)/(band.mean()+1e-10))))
        normalized=residual/(np.std(residual)+1e-5)
        for shift in (1,2,3,4,8,16):
            x=np.mean(normalized[:,shift:]*normalized[:,:-shift])
            y=np.mean(normalized[shift:,:]*normalized[:-shift,:])
            out.extend((x,y,abs(x-y)))
        out.extend((np.log10(np.std(residual)+1e-6),*np.quantile(np.abs(residual),[.5,.85,.98])))
    return out

def clip_features(path):
    cap=cv2.VideoCapture(str(path),cv2.CAP_FFMPEG)
    results=[]
    try:
        count=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        for fraction in (.20,.50,.80):
            cap.set(cv2.CAP_PROP_POS_FRAMES,max(0,min(count-1,int(count*fraction))))
            ok,bgr=cap.read()
            if not ok:continue
            h,w=bgr.shape[:2]
            if min(h,w)<side:continue
            for a,b in ((.20,.20),(.50,.50),(.80,.80)):
                x=round((w-side)*a);y=round((h-side)*b)
                results.append(crop_features(bgr[y:y+side,x:x+side]))
    finally:
        cap.release()
    if not results:return None
    return np.quantile(results,[.2,.5,.8],axis=0).ravel().tolist()
