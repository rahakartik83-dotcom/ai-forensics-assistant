from pathlib import Path
from functools import cached_property
from scipy.special import expit
import joblib
from v8_encoder import v8
class Detector:
    @cached_property
    def artifact(self):
        return joblib.load(Path(__file__).with_name('trained-v8.joblib'))

    def margins(self, texts):
        values=v8.features(texts)
        model=self.artifact['model']
        return values[:,0] if model is None else model.decision_function(values)

    def score(self,text):
        raw=float(self.margins([text])[0])
        cut=self.artifact['cutoff']
        probability=float(expit(raw-cut))
        verdict=('Strong AI-writing signal' if raw>=cut else
                 'No strong AI-writing signal' if probability<=.10 else 'Mixed signal')
        return {'verdict':verdict,'score':probability}

