"""
rag_chain.py  –  Updated for LangChain 0.2+ with Google Gemini
"""

from __future__ import annotations
import logging


from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableLambda
from langchain_core.messages import HumanMessage, AIMessage
from langchain_openai import ChatOpenAI
from app.config import settings
from app.models import StudentProfile
from app.prerequisites import build_manual_prereq_context
from app.prompts import (
    CONTEXTUALISE_Q_TEMPLATE,
)
from app.vector_store import get_vector_store_manager

logger = logging.getLogger(__name__)


# ── LLM ──────────────────────────────────────────────────────
from langchain_openai import ChatOpenAI


def get_llm(temperature: float | None = None):

    temperature = 0.1 if temperature is None else temperature

    return ChatOpenAI(
       model="openai/gpt-3.5-turbo",
        base_url="https://openrouter.ai/api/v1",
        api_key=settings.openrouter_api_key,
        temperature=temperature,
    )

# ── Chat History Store ────────────────────────────────────────
_history_store: dict[str, list] = {}


def get_session_history(session_id: str) -> list:
    if session_id not in _history_store:
        _history_store[session_id] = []

    return _history_store[session_id]


def add_to_history(session_id: str, human_msg: str, ai_msg: str) -> None:
    history = get_session_history(session_id)

    history.append(HumanMessage(content=human_msg))
    history.append(AIMessage(content=ai_msg))

    if len(history) > 20:
        _history_store[session_id] = history[-20:]


def clear_session(session_id: str) -> None:
    _history_store.pop(session_id, None)


# ── Format Documents Helper ───────────────────────────────────
def format_docs(docs) -> str:
    return "\n\n---\n\n".join(d.page_content for d in docs)


def _dedupe_docs(docs: list) -> list:
    seen = set()
    unique = []

    for doc in docs:
        key = (doc.page_content or "").strip()

        if key and key not in seen:
            seen.add(key)
            unique.append(doc)

    return unique


# ── General RAG Chain ─────────────────────────────────────────
def build_rag_chain():

    vsm = get_vector_store_manager()

    retriever = vsm.get_retriever()

    llm = get_llm()

    # Step 1: Rewrite question to be standalone
    def contextualize_question(inputs):

        history = inputs.get("chat_history", [])

        question = inputs["question"]

        if not history:
            return question

        chain = CONTEXTUALISE_Q_TEMPLATE | llm | StrOutputParser()

        return chain.invoke({
            "chat_history": history,
            "question": question
        })

    # Step 2: Retrieve + answer
    async def rag_answer(inputs):

        standalone_q = contextualize_question(inputs)

        docs = retriever.invoke(standalone_q)

        context = format_docs(docs)

        prompt = f"""
        Context:
        {context}

        Question:
        {inputs["question"]}
        """

        response = await llm.ainvoke(prompt)

        answer = response.content

        return {
            "answer": answer,
            "context": docs
        }

    return RunnableLambda(rag_answer)


# ── Course Advisor Chain ──────────────────────────────────────
def build_advisor_chain():
    return get_llm(temperature=0.1)


# ── Public Inference Functions ────────────────────────────────
async def answer_question(session_id: str, question: str) -> dict:

    chain = build_rag_chain()

    history = get_session_history(session_id)

    result = await chain.ainvoke({
        "question": question,
        "chat_history": history,
    })

    answer = result.get("answer", "")

    sources = [
        doc.metadata.get("source", "")
        for doc in result.get("context", [])
    ]

    add_to_history(session_id, question, answer)

    return {
        "answer": answer,
        "sources": list(set(sources))
    }


async def recommend_courses(
    session_id: str,
    question: str,
    profile: StudentProfile,
) -> dict:

    vsm = get_vector_store_manager()

    retriever = vsm.get_retriever(k=16)

    queries = [
        (
            f"{profile.program.value} program level {profile.level.value} "
            f"{profile.current_semester.value} semester study plan courses "
            f"course code prerequisites credit hours"
        ),
        (
            f"{profile.program.value} curriculum handbook mandatory elective "
            f"prerequisite table level {profile.level.value}"
        ),
        question or "",
    ]

    all_docs = []

    for q in queries:
        if q.strip():
            all_docs.extend(await retriever.ainvoke(q))

    docs = _dedupe_docs(all_docs)[:24]

    context = format_docs(docs)

    manual_rules = build_manual_prereq_context(profile)

    if manual_rules:
        context = f"{context}\n\n---\n\n{manual_rules}"

    llm = build_advisor_chain()

    prompt = f"""
    You are an academic course advisor.

    Student Name: {profile.name}

    Program: {profile.program.value}

    Level: {profile.level.value}

    CGPA: {profile.cgpa}

    Earned Hours: {profile.earned_hours}

    Current Semester: {profile.current_semester.value}

    Max Allowed Hours: {profile.max_hours_allowed}

    Passed Courses:
    {", ".join(profile.passed_courses) or "None"}

    Currently Enrolled:
    {", ".join(profile.currently_enrolled) or "None"}

    Failed Courses:
    {", ".join(profile.failed_courses) or "None"}

    Context:
    {context}

    Question:
    {question}

    Provide course recommendations with proper reasoning.
    """

    response = await llm.ainvoke(prompt)

    result = response.content

    sources = [
        doc.metadata.get("source", "")
        for doc in docs
    ]

    add_to_history(session_id, question, result)

    return {
        "answer": result,
        "sources": list(set(sources))
    }