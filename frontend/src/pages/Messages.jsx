import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { messageApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { Loader2, Send, MessageSquare } from 'lucide-react'

export default function Messages() {
  const { userId: paramUserId } = useParams()
  const { user } = useAuth()
  const [inbox,       setInbox]       = useState([])
  const [activeUser,  setActiveUser]  = useState(paramUserId ? Number(paramUserId) : null)
  const [thread,      setThread]      = useState([])
  const [text,        setText]        = useState('')
  const [loading,     setLoading]     = useState(true)
  const [sending,     setSending]     = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    messageApi.inbox()
      .then(({ data }) => { setInbox(data); if (!activeUser && data.length > 0) {
        const first = data[0]
        const other = first.sender_id === user?.id ? first.receiver_id : first.sender_id
        setActiveUser(other)
      }})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!activeUser) return
    messageApi.conversation(activeUser).then(({ data }) => setThread(data))
  }, [activeUser])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread])

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim() || !activeUser) return
    setSending(true)
    try {
      const { data } = await messageApi.send({ receiver_id: activeUser, content: text.trim() })
      setThread(t => [...t, data])
      setText('')
    } finally {
      setSending(false)
    }
  }

  const getOtherId = (msg) => msg.sender_id === user?.id ? msg.receiver_id : msg.sender_id
  const getOtherName = (msg) => msg.sender?.id === user?.id ? `User ${msg.receiver_id}` : msg.sender?.name

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )

  return (
    <div className="space-y-0">
      <h1 className="text-2xl font-bold text-gray-100 mb-6">Messages</h1>

      <div className="flex flex-col md:flex-row gap-4 h-[calc(100vh-200px)] md:h-[600px]">
        {/* Inbox list */}
        <div className="w-full md:w-64 bg-gray-900 border border-gray-800 rounded-xl overflow-y-auto shrink-0 max-h-48 md:max-h-none">
          {inbox.length === 0 ? (
            <div className="p-6 text-center">
              <MessageSquare size={24} className="text-gray-700 mx-auto mb-2" />
              <p className="text-xs text-gray-500">No conversations yet</p>
            </div>
          ) : (
            inbox.map(msg => {
              const otherId = getOtherId(msg)
              const otherName = getOtherName(msg)
              return (
                <button key={msg.id} onClick={() => setActiveUser(otherId)} className={`
                  w-full text-left px-4 py-3.5 border-b border-gray-800 last:border-0 transition-colors
                  ${activeUser === otherId ? 'bg-brand-900/20' : 'hover:bg-gray-800/50'}
                `}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-800 flex items-center justify-center text-brand-300 text-sm font-bold shrink-0">
                      {(otherName || '?')[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-200 truncate">{otherName || `User ${otherId}`}</p>
                      <p className="text-xs text-gray-500 truncate">{msg.content}</p>
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Thread */}
        <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl flex flex-col">
          {!activeUser ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare size={32} className="text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">Select a conversation</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {thread.length === 0 && (
                  <p className="text-center text-xs text-gray-600 py-8">No messages yet — say hello!</p>
                )}
                {thread.map(msg => {
                  const isMe = msg.sender_id === user?.id
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${
                        isMe
                          ? 'bg-brand-600 text-white rounded-br-sm'
                          : 'bg-gray-800 text-gray-200 rounded-bl-sm'
                      }`}>
                        {msg.content}
                        <p className={`text-[10px] mt-1 ${isMe ? 'text-brand-200' : 'text-gray-500'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={send} className="border-t border-gray-800 p-4 flex gap-3">
                <input
                  className="input flex-1"
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Type a message..."
                  disabled={sending}
                />
                <button type="submit" disabled={sending || !text.trim()} className="btn-primary px-4">
                  {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
