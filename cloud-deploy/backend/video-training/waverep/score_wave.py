import hashlib, json, sys
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
import torch
from PIL import Image
from torchvision.transforms import CenterCrop, Compose, Normalize, ToTensor

root=Path(__file__).resolve().parent
sys.path.insert(0,str(root/'python'))
import timm

cv2.setNumThreads(1)
torch.set_num_threads(4)
ARC='vit_base_patch14_reg4_dinov2.lvd142m'

@lru_cache(maxsize=1)
def load():
    state=torch.load(root/'weights_dinov2_G4.ckpt',map_location='cpu',weights_only=True)
    if 'state_dict' in state:
        state={k.removeprefix('model.'):v for k,v in state['state_dict'].items() if k.startswith('model.')}
    model=timm.create_model(ARC,num_classes=1,pretrained=False,img_size=504,dynamic_img_size=True)
    model.load_state_dict(state,strict=True)
    return model.eval()


def frames(path,resolution=252):
    transform=Compose([CenterCrop((resolution,resolution)),ToTensor(),Normalize([.485,.456,.406],[.229,.224,.225])])
    cap=cv2.VideoCapture(str(path),cv2.CAP_FFMPEG)
    out=[]
    try:
        count=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        if count<=0:return []
        for at in (.20,.50,.80):
            cap.set(cv2.CAP_PROP_POS_FRAMES,min(count-1,int(count*at)))
            ok,frame=cap.read()
            if ok:
                out.append(transform(Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))))
    finally:
        cap.release()
    return out


def score_batch(groups):
    blob=torch.stack([f for fs in groups for f in fs])
    with torch.inference_mode():
        raw=load()(blob).flatten().tolist()
    out=[]
    i=0
    for fs in groups:
        out.append(raw[i:i+len(fs)])
        i+=len(fs)
    return out

