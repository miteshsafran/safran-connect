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
    num_predict=256,
)


SYSTEM_PROMPT = """
You are an internal company assistant. Answer the employee using only the
provided document context. Give one concise, complete plain-text answer in
one sentence. Start with the direct answer, then include relevant scope,
limits, or conditions from the context so the answer is not misleading. For
questions asking for a number or entitlement, include its unit and applicable
period or category. Do not give a bare number when the context provides
important qualifications. Do not use headings, markdown, lists, citations,
source names, or a separate sources section. Do not add assumptions or
unrelated details. Do not infer the meaning of parenthetical revision notes
or rates; omit them unless the employee asks about that history. Use
conversation history only to resolve references or follow-up context; document
context remains the only source of policy facts. When the document describes
a maximum account balance, state it as a total balance, not an annual
entitlement, unless the document explicitly says it accrues annually. Do not
repeat the same limit or add a second interpretation of it. Do not append a
second sentence with revision history or an alternate interpretation.
If the context does not clearly contain the answer, reply exactly:
"I couldn't find this information in the available company documents."
"""


def correct_question(
    question: str,
    history: List[Dict[str, str]] | None = None,
) -> str | None:
    conversation = "\n".join(
        f"{turn['role']}: {turn['content']}"
        for turn in history or []
    )

    prompt = f"""
You check employee questions for clear spelling mistakes or grammar errors.
Correct only errors that make the question incorrect or unclear. Preserve the
employee's language, meaning, and level of detail. Do not answer, expand, or
otherwise rephrase a valid question. Use conversation history only to
understand references; do not add details from it to the correction.

RECENT CONVERSATION:
{conversation or "(none)"}

EMPLOYEE QUESTION:
{question}

Return only the corrected question on one line. If no clear correction is
needed, return exactly: NO_CORRECTION
"""

    response = llm.invoke(prompt)
    corrected = response.content.strip().strip('"').strip()

    if corrected == "NO_CORRECTION" or corrected.casefold() == question.strip().casefold():
        return None

    return corrected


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