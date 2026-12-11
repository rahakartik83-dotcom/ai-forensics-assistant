from functools import cached_property
from pathlib import Path
import numpy as np
import torch
from transformers import AutoModelForSequenceClassification,AutoTokenizer
from v8.normalize import normalize_text

ROOT=Path(__file__).parent
class V8Encoder:
    @cached_property
    def device(self):
        return torch.device('cuda' if torch.cuda.is_available() else 'cpu')

    @cached_property
    def tokenizer(self):
        return AutoTokenizer.from_pretrained(ROOT/'v8'/'model',local_files_only=True,trust_remote_code=False)

    @cached_property
    def model(self):
        dtype=torch.bfloat16 if self.device.type=='cuda' else torch.float32
        return AutoModelForSequenceClassification.from_pretrained(
            ROOT/'v8'/'model',local_files_only=True,trust_remote_code=False,use_safetensors=True,
            dtype=dtype,attn_implementation='eager').to(self.device).eval()

    @torch.inference_mode()
    def features(self, writing):
        clean=[' '.join(normalize_text(t).split()) for t in writing]
        encoded=self.tokenizer(clean,add_special_tokens=False,verbose=False)['input_ids']
        chunks=[]
        for i,ids in enumerate(encoded):
            chunks.extend(([self.tokenizer.cls_token_id,*ids[j:j+510],self.tokenizer.sep_token_id],i)
                          for j in range(0,len(ids),510))
        chunks.sort(key=lambda row:len(row[0]))
        by_text=[[] for _ in writing]
        for j in range(0,len(chunks),6):
            group=chunks[j:j+6]
            inputs=self.tokenizer.pad({'input_ids':[c for c,_ in group]},return_tensors='pt').to(self.device)
            logits=self.model(**inputs).logits.float()
            for (ids,i),score in zip(group,(logits[:,1]-logits[:,0]).tolist()):
                by_text[i].append((len(ids)-2,score))
        return np.array([[sum(n*s for n,s in vals)/sum(n for n,s in vals),min(s for _,s in vals),
                           max(s for _,s in vals),np.log1p(len(t.split()))] if vals else [0,0,0,0]
                         for t,vals in zip(clean,by_text)])

v8=V8Encoder()

