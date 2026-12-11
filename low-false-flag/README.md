# Low-false-flag AI image detector

Install the dependencies with Python 3.14, then score one or more files.

```powershell
python -m pip install -r requirements.txt
python score_image.py "C:\path\to\image.jpg"
```

The first visual scan downloads two public model checkpoints. The scorer checks for an AI provenance claim in the original file and reports it separately. It does not verify the claim's signature. For a visual flag, both models must agree on the 512×512 center crop. Files without sufficient evidence receive an inconclusive verdict.

| Retest group | AI flags |
| --- | ---: |
| Original real photographs | 1 / 30 |
| Recompressed real photographs | 2 / 14 |
| AI examples with their original metadata | 15 / 15, all from metadata claims |
| The same AI examples with metadata stripped | 3 / 15, all from visual evidence |

The earlier classifier falsely flagged 34 of the same 44 real photos. These counts measure this retest. They do not estimate performance on other sources or validate the model for general use.

