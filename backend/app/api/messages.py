from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.deal import Message
from app.schemas import MessageCreate, MessageOut
from app.core.deps import get_current_user

router = APIRouter(prefix="/messages", tags=["messages"])


@router.post("/", response_model=MessageOut)
def send_message(
    payload: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    receiver = db.query(User).filter(User.id == payload.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")

    msg = Message(
        sender_id=current_user.id,
        receiver_id=payload.receiver_id,
        content=payload.content,
        deal_id=payload.deal_id,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


@router.get("/conversation/{other_user_id}", response_model=List[MessageOut])
def get_conversation(
    other_user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Fetch full message thread between current user and another user."""
    messages = (
        db.query(Message)
        .filter(
            (
                (Message.sender_id == current_user.id) & (Message.receiver_id == other_user_id)
            ) | (
                (Message.sender_id == other_user_id) & (Message.receiver_id == current_user.id)
            )
        )
        .order_by(Message.created_at.asc())
        .all()
    )

    # Mark received messages as read
    for msg in messages:
        if msg.receiver_id == current_user.id and not msg.is_read:
            msg.is_read = True
    db.commit()

    return messages


@router.get("/inbox", response_model=List[MessageOut])
def get_inbox(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Latest message per conversation thread."""
    messages = (
        db.query(Message)
        .filter(
            (Message.sender_id == current_user.id) | (Message.receiver_id == current_user.id)
        )
        .order_by(Message.created_at.desc())
        .all()
    )

    # Deduplicate by conversation partner
    seen = set()
    inbox = []
    for msg in messages:
        other = msg.receiver_id if msg.sender_id == current_user.id else msg.sender_id
        if other not in seen:
            seen.add(other)
            inbox.append(msg)

    return inbox


@router.get("/unread/count")
def unread_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count = db.query(Message).filter(
        Message.receiver_id == current_user.id, Message.is_read == False  # noqa
    ).count()
    return {"count": count}
