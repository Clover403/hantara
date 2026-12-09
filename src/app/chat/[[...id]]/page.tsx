'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Send, Search, MessageCircle, Package, Leaf, X } from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

interface Message {
  id: string
  content: string
  senderId: string
  createdAt: string
  isRead: boolean
  sender: { name: string; avatarUrl?: string }
}

interface Conversation {
  id: string
  buyer: { id: string; name: string; avatarUrl?: string }
  seller: { id: string; storeName: string; user: { id: string; name: string; avatarUrl?: string } }
  product?: { id: string; name: string; price: number; images: { url: string }[] }
  messages: Message[]
  updatedAt: string
}

interface ConversationListItem {
  id: string
  otherParty: { name: string; avatarUrl?: string; id: string }
  product?: { name: string }
  lastMessage?: { content: string; createdAt: string }
  unreadCount: number
}

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const rawId = params?.id
  const conversationId = Array.isArray(rawId) ? rawId[0] : rawId

  const [conversations, setConversations] = useState<ConversationListItem[]>([])
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [isLoadingConvos, setIsLoadingConvos] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showProductInfo, setShowProductInfo] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const isAtBottomRef = useRef(true)
  const prevMessageCountRef = useRef(0) // ← track jumlah pesan sebelumnya
  const isPollingRef = useRef(false)

  const refreshConversation = useCallback(async (id: string) => {
    if (document.visibilityState !== 'visible') return
    if (!navigator.onLine) return
    if (isPollingRef.current) return

    isPollingRef.current = true
    try {
      const res = await fetch(`/api/conversations/${id}`)
      if (res.ok) {
        const data = await res.json()
        const incoming = data.messages || []

        setMessages((prev) => {
          const prevLastId = prev[prev.length - 1]?.id
          const nextLastId = incoming[incoming.length - 1]?.id
          const isSameSnapshot = prev.length === incoming.length && prevLastId === nextLastId
          return isSameSnapshot ? prev : incoming
        })

        setActiveConversation((prev) => {
          if (!prev) return data
          return prev.updatedAt === data.updatedAt ? prev : data
        })
      }
    } finally {
      isPollingRef.current = false
    }
  }, [])

  // Get current user
  useEffect(() => {
    const getUser = async () => {
      const res = await fetch('/api/user/me')
      if (res.ok) {
        const data = await res.json()
        setCurrentUserId(data.id)
      } else if (res.status === 401) {
        router.push('/login?next=/chat')
      }
    }
    getUser()
  }, [router])

  // Load conversations list
  useEffect(() => {
    const loadConversations = async () => {
      setIsLoadingConvos(true)
      try {
        const res = await fetch('/api/conversations')
        if (res.status === 401) {
          router.push('/login?next=/chat')
          return
        }
        if (res.ok) {
          const data = await res.json()
          setConversations(data)
        }
      } finally {
        setIsLoadingConvos(false)
      }
    }
    loadConversations()
  }, [router])

  // Load active conversation — scroll to bottom on first load
  useEffect(() => {
    if (!conversationId) return
    const loadConversation = async () => {
      const res = await fetch(`/api/conversations/${conversationId}`)
      if (res.status === 401) {
        router.push(`/login?next=/chat/${conversationId}`)
        return
      }
      if (res.ok) {
        const data = await res.json()
        setActiveConversation(data)
        const msgs = data.messages || []
        setMessages(msgs)
        // Reset counter & force scroll on first load
        prevMessageCountRef.current = msgs.length
        isAtBottomRef.current = true
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'instant' })
        }, 50)
      }
    }
    loadConversation()
  }, [conversationId, router])

  // Poll for new messages
  useEffect(() => {
    if (!conversationId) return

    // one immediate refresh after entering room
    refreshConversation(conversationId)

    const pollInterval = setInterval(async () => {
      await refreshConversation(conversationId)
    }, 8000)

    return () => clearInterval(pollInterval)
  }, [conversationId, refreshConversation])

  // Scroll ONLY when jumlah pesan bertambah & user di bawah
  useEffect(() => {
    const newMessageArrived = messages.length > prevMessageCountRef.current
    prevMessageCountRef.current = messages.length

    const el = messagesContainerRef.current
    if (!el) return

    const threshold = 80
    const isActuallyAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold

    if (newMessageArrived && (isAtBottomRef.current || isActuallyAtBottom)) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Detect apakah user di bawah atau tidak
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current
    if (!el) return
    const threshold = 80
    isAtBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < threshold
  }, [])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !conversationId || isSending) return
    setIsSending(true)
    const content = newMessage.trim()
    setNewMessage('')

    // Paksa scroll ke bawah saat user kirim pesan
    isAtBottomRef.current = true

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, content }),
      })
      if (!res.ok) {
        setNewMessage(content)
      } else {
        const created = await res.json()
        setMessages((prev) => [...prev, created])
      }
    } catch {
      setNewMessage(content)
    } finally {
      setIsSending(false)
    }
  }

  const filteredConversations = conversations.filter((c) =>
    c.otherParty.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.product?.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const otherPartyName = activeConversation
    ? currentUserId === activeConversation.buyer.id
      ? activeConversation.seller.storeName
      : activeConversation.buyer.name
    : ''

  const otherPartyAvatar = activeConversation
    ? currentUserId === activeConversation.buyer.id
      ? activeConversation.seller.user.avatarUrl
      : activeConversation.buyer.avatarUrl
    : undefined

  return (
    <div className="pt-16 h-screen flex bg-[#f8faf8]">

      {/* ── Conversations Sidebar ── */}
      <div className={`w-full md:w-80 lg:w-96 bg-white border-r border-green-100 flex flex-col ${conversationId ? 'hidden md:flex' : 'flex'}`}>
        <div className="px-5 pt-5 pb-4 border-b border-green-50">
          <h1 className="text-xl font-bold text-gray-900 mb-4">Pesan</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari percakapan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-[#f8faf8] rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoadingConvos ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-12 h-12 bg-green-50 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-100 rounded-lg" />
                    <div className="h-3 bg-gray-100 rounded-lg w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 px-6 text-center">
              <MessageCircle className="w-10 h-10 text-green-200 mb-3" />
              <p className="text-gray-500 text-sm">Belum ada percakapan</p>
              <p className="text-gray-400 text-xs mt-1">Mulai chat dari halaman produk</p>
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => router.push(`/chat/${conv.id}`)}
                className={`w-full flex items-start gap-3 px-5 py-4 hover:bg-green-50 transition-colors text-left ${conversationId === conv.id ? 'bg-green-50' : ''}`}
              >
                <div className="relative shrink-0">
                  {conv.otherParty.avatarUrl ? (
                    <img src={conv.otherParty.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-base font-semibold text-green-700">
                        {conv.otherParty.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  {conv.unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-green-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-sm font-semibold truncate ${conv.unreadCount > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
                      {conv.otherParty.name}
                    </span>
                    {conv.lastMessage && (
                      <span className="text-xs text-gray-400 shrink-0">
                        {formatRelativeTime(conv.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  {conv.product && (
                    <p className="text-xs text-green-600 mt-0.5 truncate">📦 {conv.product.name}</p>
                  )}
                  {conv.lastMessage && (
                    <p className={`text-xs mt-0.5 truncate ${conv.unreadCount > 0 ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                      {conv.lastMessage.content}
                    </p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* ── Chat Area ── */}
      {conversationId && activeConversation ? (
        <div className="flex-1 flex flex-col min-h-0">

          {/* Header */}
          <div className="h-16 bg-white border-b border-green-100 flex items-center px-4 gap-3 shadow-sm shrink-0">
            <button
              onClick={() => router.push('/chat')}
              className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-green-50 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {otherPartyAvatar ? (
              <img src={otherPartyAvatar} alt="" className="w-9 h-9 rounded-full object-cover" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-semibold text-green-700">
                  {otherPartyName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">{otherPartyName}</p>
              {activeConversation.product && (
                <p className="text-xs text-green-600 truncate">📦 {activeConversation.product.name}</p>
              )}
            </div>

            {activeConversation.product && (
              <button
                onClick={() => setShowProductInfo(!showProductInfo)}
                className="p-2 rounded-xl text-gray-500 hover:bg-green-50 transition-colors"
              >
                <Package className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Product info panel */}
          {showProductInfo && activeConversation.product && (
            <div className="bg-green-50 border-b border-green-100 px-4 py-3 flex items-center gap-3 shrink-0">
              {activeConversation.product.images[0]?.url ? (
                <img src={activeConversation.product.images[0].url} alt="" className="w-12 h-12 rounded-xl object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-green-500" />
                </div>
              )}
              <div className="flex-1">
                <p className="font-semibold text-gray-800 text-sm">{activeConversation.product.name}</p>
                <p className="text-green-700 text-sm font-bold">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(activeConversation.product.price)}
                </p>
              </div>
              <button
                onClick={() => router.push(`/products/${activeConversation.product?.id}`)}
                className="px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors"
              >
                Lihat
              </button>
              <button onClick={() => setShowProductInfo(false)} className="p-1.5 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Messages */}
          <div
            ref={messagesContainerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 py-6 space-y-1"
          >
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
                  <MessageCircle className="w-7 h-7 text-green-400" />
                </div>
                <p className="text-gray-600 font-medium">Mulai percakapan</p>
                <p className="text-gray-400 text-sm mt-1">Tanya apapun tentang produk ini</p>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isSent = msg.senderId === currentUserId
                const prevMsg = messages[index - 1]
                const showAvatar = !prevMsg || prevMsg.senderId !== msg.senderId
                const showTime = !messages[index + 1] || messages[index + 1].senderId !== msg.senderId

                return (
                  <div key={msg.id} className={`flex items-end gap-2 ${isSent ? 'justify-end' : 'justify-start'}`}>
                    {!isSent && showAvatar && (
                      <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center shrink-0 mb-1">
                        <span className="text-xs font-semibold text-green-700">
                          {msg.sender.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {!isSent && !showAvatar && <div className="w-7" />}

                    <div className={`max-w-[70%] ${isSent ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div className={`px-4 py-2.5 text-sm leading-relaxed ${isSent ? 'chat-bubble-sent' : 'chat-bubble-received'}`}>
                        {msg.content}
                      </div>
                      {showTime && (
                        <span className="text-xs text-gray-400 mt-1 px-1">
                          {formatRelativeTime(msg.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="bg-white border-t border-green-100 px-4 py-3 shrink-0">
            <form onSubmit={sendMessage} className="flex items-center gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ketik pesan..."
                className="flex-1 bg-[#f8faf8] rounded-2xl px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 border border-green-100"
              />
              <button
                type="submit"
                disabled={!newMessage.trim() || isSending}
                className="w-11 h-11 bg-green-600 rounded-2xl flex items-center justify-center hover:bg-green-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </form>
          </div>
        </div>

      ) : !conversationId ? (
        <div className="hidden md:flex flex-1 items-center justify-center bg-[#f8faf8]">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-green-100">
              <MessageCircle className="w-9 h-9 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700">Pilih Percakapan</h3>
            <p className="text-gray-400 text-sm mt-1">Atau mulai chat dari halaman produk</p>
          </div>
        </div>
      ) : null}
    </div>
  )
}