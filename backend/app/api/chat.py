import time

from fastapi import APIRouter, HTTPException

from app.models.schemas import ChatRequest, ChatResponse
from app.rag.retriever import retrieve
from app.rag.generator import correct_question, generate_answer


router = APIRouter(
    prefix="/api",
    tags=["Chat"],
)


@router.post(
    "/chat",
    response_model=ChatResponse,
)
def chat(request: ChatRequest):

    total_start = time.perf_counter()

    question = request.question.strip()
    history = request.history

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty.",
        )

    conversation_history = [
        {
            "role": turn.role,
            "content": turn.content,
        }
        for turn in history
    ]
    question_text, attachment_separator, attachment_names = question.partition(
        " Attached files:"
    )
    attachment_context = f"{attachment_separator}{attachment_names}"

    correction_start = time.perf_counter()
    suggested_question = correct_question(
        question=question_text,
        history=conversation_history,
    )
    correction_time = time.perf_counter() - correction_start
    resolved_question = (
        f"{suggested_question or question_text}{attachment_context}"
    )

    # -----------------------------
    # Retrieval
    # -----------------------------

    retrieval_question = "\n".join(
        [
            *(
                f"{turn.role}: {turn.content}"
                for turn in history
            ),
            f"user: {resolved_question}",
        ]
    )

    start = time.perf_counter()

    results = retrieve(
        question=retrieval_question,
        limit=10,
    )

    retrieval_time = time.perf_counter() - start

    if not results:
        return ChatResponse(
            answer=(
                "I could not find relevant information "
                "in the company documents."
            ),
            suggested_question=suggested_question,
        )

    # -----------------------------
    # LLM generation
    # -----------------------------

    start = time.perf_counter()

    answer = generate_answer(
        question=resolved_question,
        results=results,
        history=conversation_history,
    )

    generation_time = time.perf_counter() - start

    total_time = time.perf_counter() - total_start

    print()
    print("=" * 50)
    print("CHAT PERFORMANCE")
    print("=" * 50)
    print(f"Question check: {correction_time:.2f}s")
    print(f"Retrieval:   {retrieval_time:.2f}s")
    print(f"Generation:  {generation_time:.2f}s")
    print(f"Total:       {total_time:.2f}s")
    print("=" * 50)

    return ChatResponse(
        answer=answer,
        suggested_question=suggested_question,
    )