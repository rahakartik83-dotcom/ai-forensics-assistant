import sys
sys.path.insert(0, 'D:/ai-forensics-assistant/backend')

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

test_files = [
    ('sample_midjourney_synthetic.png', 'D:/ai-forensics-assistant/backend/sample_images/sample_midjourney_synthetic.png', 'image/png'),
    ('sample_spliced_photoshop.jpg', 'D:/ai-forensics-assistant/backend/sample_images/sample_spliced_photoshop.jpg', 'image/jpeg'),
    ('beach_sunset.jpg', 'C:/Users/raha5/.gemini/antigravity/brain/16f50ffb-043d-469a-a675-1e2d62ca2847/.user_uploaded/media_1793781848051_651833d0.jpg', 'image/jpeg')
]

for name, path, mime in test_files:
    with open(path, 'rb') as f:
        r = client.post('/api/analyze/image', files={'file': (name, f, mime)})
        print('=== ' + name + ' ===')
        print('Status:', r.status_code)
        data = r.json()
        print('Verdict:', data.get('verdict'))
        print('Confidence:', data.get('confidence'))
        print('Final score:', data.get('final_score'))
        for s in data.get('signals', []):
            print('  -', s['name'] + ':', s['score'], '(' + s['note'] + ')')

