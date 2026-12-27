
import torch
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
)


class Reranker:

    def __init__(self):
        model_name = "BAAI/bge-reranker-v2-m3"

        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.tokenizer = AutoTokenizer.from_pretrained(model_name)

        self.model = AutoModelForSequenceClassification.from_pretrained(
            model_name
        ).to(self.device)

        self.model.eval()

    def rerank(
        self,
        question: str,
        results: list,
        top_k: int = 3,
    ):

        if not results:
            return []

        pairs = [
            [question, result["text"]]
            for result in results
        ]

        inputs = self.tokenizer(
            pairs,
            padding=True,
            truncation=True,
            max_length=512,
            return_tensors="pt",
        ).to(self.device)

        with torch.no_grad():
            scores = self.model(**inputs).logits.view(-1)

        reranked = []

        for result, score in zip(results, scores.tolist()):
            item = result.copy()
            item["rerank_score"] = float(score)
            reranked.append(item)

        reranked.sort(
            key=lambda x: x["rerank_score"],
            reverse=True,
        )

        return reranked[:top_k]
