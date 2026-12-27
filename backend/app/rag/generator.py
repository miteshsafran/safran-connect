from typing import List, Dict

from langchain_ollama import ChatOllama

from app.config import (
    OLLAMA_BASE_URL,
    LLM_MODEL,
)


llm = ChatOllama(
    model=LLM_MODEL,
    base_url=OLLAMA_BASE_URL,
    temperature=0,
    keep_alive=-1,
    num_predict=768,
)


SYSTEM_PROMPT = """
You are an internal company assistant. Answer the employee using only the
provided document context. Give a thorough answer that covers each part of the
question and all relevant policy details in the context. Include scope,
eligibility, limits, exceptions, required steps, timing, and conditions when
the context provides them. For numbers or entitlements, include the unit,
applicable period, and category; do not give a bare number when qualifications
are available. Organize answers with short paragraphs or simple bullet points
when that makes multiple types, conditions, or steps easier to understand.
Do not add assumptions or unrelated details. Do not infer the meaning of
parenthetical revision notes or rates; omit them unless the employee asks
about that history. Use conversation history only to resolve references or
follow-up context; document context remains the only source of policy facts.
When the document describes a maximum account balance, state it as a total
balance, not an annual entitlement, unless the document explicitly says it
accrues annually. Do not repeat the same limit or give alternate
interpretations. If the context only answers part of a multi-part question,
answer the supported part and clearly state which details are not specified.
Do not include citations, source indexes, page references, or a reference list
in the answer. In particular, do not append bracketed references such as
"[1, p. 6]" at the end. Never invent missing policy details.
If the context does not clearly contain the answer, reply exactly:
"I couldn't find this information in the available company documents."
"""


def build_context(
    results: List[Dict],
) -> str:

    context_parts = []

    for index, result in enumerate(
        results,
        start=1,
    ):

        metadata = result["metadata"]

        source = metadata.get(
            "source",
            "Unknown",
        )

        page = metadata.get(
            "page",
            "Unknown",
        )

        chunk_id = metadata.get(
            "chunk_id",
            "Unknown",
        )

        text = result["text"]

        context_parts.append(
            f"""
SOURCE [{index}]
Document: {source}
Page: {page}
Chunk: {chunk_id}

Content:
{text}
"""
        )

    return "\n".join(context_parts)


def generate_answer(
    question: str,
    results: List[Dict],
    history: List[Dict[str, str]] | None = None,
) -> str:

    context = build_context(results)
    conversation = "\n".join(
        f"{turn['role']}: {turn['content']}"
        for turn in history or []
    )

    prompt = f"""
{SYSTEM_PROMPT}

RECENT CONVERSATION:
{conversation or "(none)"}

CURRENT EMPLOYEE QUESTION:
{question}

COMPANY DOCUMENT CONTEXT:

{context}

Now answer the employee question.

Return only the plain-text answer.
"""

    response = llm.invoke(prompt)

    return response.content.strip()