import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Send, User, Search, ArrowLeft } from 'lucide-react'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { ScrollArea } from '../components/ui/scroll-area'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import { messagesApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { timeAgo, getInitials } from '../lib/utils'
import toast from 'react-hot-toast'

function groupConversations(messages, currentUserId) {
  const map = new Map()
  for (const msg of messages) {
    const otherId = msg.sender_id === currentUserId ? msg.receiver_id : msg.sender_id
    const otherName = msg.sender_id === currentUserId ? msg.receiver_name : msg.sender_name
    if (!map.has(otherId)) {
      map.set(otherId, { userId: otherId, name: otherName, lastMsg: msg, messages: [] })
    }
    const conv = map.get(otherId)
    conv.messages.push(msg)
    if (new Date(msg.created_at) > new Date(conv.lastMsg.created_at)) conv.lastMsg = msg
  }
  return Array.from(map.values()).sort((a, b) => new Date(b.lastMsg.created_at) - new Date(a.lastMsg.created_at))
}

export default function MessagesPage() {
  const { user } = useAuth()
  const [allMessages, setAllMessages] = useState([])
  const [conversations, setConversations] = useState([])
  const [selectedConv, setSelectedConv] = useState(null)
  const [convMessages, setConvMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    setLoading(true)
    // Fetch a broad conversation - in this API, we need to fetch with specific users
    // For now we'll show a placeholder and let user start from product pages
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!selectedConv) return
    messagesApi.getConversation(selectedConv.userId)
      .then((r) => setConvMessages(r.data.data || []))
      .catch(() => toast.error('Failed to load messages'))
  }, [selectedConv])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [convMessages])

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConv) return
    setSending(true)
    try {
      const res = await messagesApi.send({ receiver_id: selectedConv.userId, body: newMessage.trim() })
      const sent = res.data.data
      setConvMessages((prev) => [...prev, { ...sent, sender_name: user.full_name, receiver_name: selectedConv.name, created_at: new Date().toISOString() }])
      setNewMessage('')
    } catch { toast.error('Failed to send') } finally { setSending(false) }
  }

  return (
    <div className="min-h-screen pt-16 flex flex-col">
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-cyan/15 border border-cyan/30 flex items-center justify-center">
            <MessageSquare className="h-5 w-5 text-cyan" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-text-primary">Messages</h1>
            <p className="text-text-muted text-sm">Chat with buyers and sellers</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden flex-1 flex min-h-[500px]">
          {/* Sidebar */}
          <div className="w-full sm:w-72 border-r border-border flex flex-col shrink-0">
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  className="input-cyber pl-10 text-sm"
                  placeholder="Search conversations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <ScrollArea className="flex-1">
              {loading ? (
                <div className="flex justify-center py-10">
                  <LoadingSpinner />
                </div>
              ) : conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <MessageSquare className="h-10 w-10 text-text-muted mb-3" />
                  <p className="text-text-secondary text-sm font-medium">No conversations yet</p>
                  <p className="text-text-muted text-xs mt-1">Message a seller from a product page to start chatting</p>
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {conversations
                    .filter((c) => !search || c.name?.toLowerCase().includes(search.toLowerCase()))
                    .map((conv) => (
                      <button
                        key={conv.userId}
                        onClick={() => setSelectedConv(conv)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                          selectedConv?.userId === conv.userId
                            ? 'bg-primary/15 border border-primary/30'
                            : 'hover:bg-bg-elevated'
                        }`}
                      >
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback className="text-xs">{getInitials(conv.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-text-primary text-sm truncate">{conv.name}</p>
                          <p className="text-xs text-text-muted truncate">{conv.lastMsg.body}</p>
                        </div>
                        <span className="text-xs text-text-muted shrink-0">{timeAgo(conv.lastMsg.created_at)}</span>
                      </button>
                    ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Chat area */}
          <div className="flex-1 flex flex-col min-w-0">
            {selectedConv ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <button className="sm:hidden" onClick={() => setSelectedConv(null)}>
                    <ArrowLeft className="h-5 w-5 text-text-muted" />
                  </button>
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="text-xs">{getInitials(selectedConv.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-text-primary text-sm">{selectedConv.name}</p>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    <AnimatePresence>
                      {convMessages.map((msg) => {
                        const isMe = msg.sender_id === user.id
                        return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-xs lg:max-w-md ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                              <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                                isMe
                                  ? 'bg-primary-dark text-white rounded-br-sm'
                                  : 'bg-bg-elevated text-text-primary border border-border rounded-bl-sm'
                              }`}>
                                {msg.body}
                              </div>
                              <span className="text-xs text-text-muted px-1">{timeAgo(msg.created_at)}</span>
                            </div>
                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                    <div ref={bottomRef} />
                  </div>
                </ScrollArea>

                {/* Input */}
                <div className="p-4 border-t border-border">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                      className="flex-1"
                    />
                    <Button size="icon" variant="cyber" onClick={handleSend} disabled={sending || !newMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="h-20 w-20 rounded-full bg-bg-elevated border-2 border-border flex items-center justify-center mb-4">
                  <MessageSquare className="h-10 w-10 text-text-muted" />
                </div>
                <h3 className="font-display font-semibold text-text-primary mb-2">Select a conversation</h3>
                <p className="text-text-secondary text-sm max-w-xs">
                  Choose a conversation from the sidebar or start one by messaging a seller from a product listing.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
