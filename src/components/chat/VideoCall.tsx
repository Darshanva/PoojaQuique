/* eslint-disable @next/next/no-img-element */
"use client"

import * as React from "react"
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react"
import { getRealtimeSocket } from "@/lib/realtime"
import { toast } from "@/lib/toast-store"
import { cn } from "@/lib/utils"

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
}

export type VideoCallProps = {
  conversationId: string
  peerName: string
  myName: string
  role: "caller" | "callee"
  /** Incoming offer to answer (callee only) */
  offer?: RTCSessionDescriptionInit | null
  onClose: () => void
}

export function VideoCall({ conversationId, peerName, myName, role, offer, onClose }: VideoCallProps) {
  const [status, setStatus] = React.useState(role === "caller" ? "Calling…" : "Connecting…")
  const [muted, setMuted] = React.useState(false)
  const [camOff, setCamOff] = React.useState(false)
  const localRef = React.useRef<HTMLVideoElement | null>(null)
  const remoteRef = React.useRef<HTMLVideoElement | null>(null)
  const pcRef = React.useRef<RTCPeerConnection | null>(null)
  const streamRef = React.useRef<MediaStream | null>(null)
  const endedRef = React.useRef(false)
  const onCloseRef = React.useRef(onClose)
  React.useEffect(() => { onCloseRef.current = onClose }, [onClose])

  const hangup = React.useCallback((notifyPeer: boolean) => {
    if (endedRef.current) return
    endedRef.current = true
    const socket = getRealtimeSocket()
    if (notifyPeer) socket?.emit("call:end", { room: conversationId })
    streamRef.current?.getTracks().forEach((t) => t.stop())
    pcRef.current?.close()
    pcRef.current = null
    onCloseRef.current()
  }, [conversationId])

  React.useEffect(() => {
    let cancelled = false
    const socket = getRealtimeSocket()

    const onAnswer = async (payload: unknown) => {
      const answer = (payload as { answer?: RTCSessionDescriptionInit } | null)?.answer
      const pc = pcRef.current
      if (!answer || !pc || pc.signalingState !== "have-local-offer") return
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer))
        setStatus("Connecting…")
      } catch { /* ignore stale answers */ }
    }
    const onIce = async (payload: unknown) => {
      const candidate = (payload as { candidate?: RTCIceCandidateInit } | null)?.candidate
      const pc = pcRef.current
      if (!candidate || !pc) return
      try { await pc.addIceCandidate(new RTCIceCandidate(candidate)) } catch { /* ignore */ }
    }
    const onEndOrReject = (payload: unknown) => {
      const room = (payload as { room?: string } | null)?.room
      if (room && room !== conversationId) return
      toast.info("Call ended")
      hangup(false)
    }

    void (async () => {
      let stream: MediaStream
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      } catch {
        toast.error("Camera and microphone access is needed for video calls. Please allow permission and try again.")
        hangup(false)
        return
      }
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      streamRef.current = stream
      if (localRef.current) localRef.current.srcObject = stream

      const pc = new RTCPeerConnection(ICE_SERVERS)
      pcRef.current = pc
      stream.getTracks().forEach((track) => pc.addTrack(track, stream))
      pc.ontrack = (event) => {
        if (remoteRef.current && event.streams[0]) remoteRef.current.srcObject = event.streams[0]
      }
      pc.onicecandidate = (event) => {
        if (event.candidate) socket?.emit("call:ice", { room: conversationId, candidate: event.candidate.toJSON() })
      }
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") setStatus("Connected")
        if (pc.connectionState === "failed") {
          toast.error("Call connection failed. Please try again.")
          hangup(false)
        }
      }

      socket?.on("call:answer", onAnswer)
      socket?.on("call:ice", onIce)
      socket?.on("call:end", onEndOrReject)
      socket?.on("call:reject", onEndOrReject)

      try {
        if (role === "caller") {
          const localOffer = await pc.createOffer()
          await pc.setLocalDescription(localOffer)
          socket?.emit("call:offer", { room: conversationId, offer: pc.localDescription?.toJSON(), fromName: myName })
          // No answer (peer offline / signaling server unreachable) -> end gracefully
          window.setTimeout(() => {
            if (!cancelled && pcRef.current === pc && pc.connectionState !== "connected" && pc.connectionState !== "completed") {
              toast.error("No answer. The other person may be offline — please try again later.")
              hangup(true)
            }
          }, 30000)
        } else if (offer) {
          await pc.setRemoteDescription(new RTCSessionDescription(offer))
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          socket?.emit("call:answer", { room: conversationId, answer: pc.localDescription?.toJSON() })
        }
      } catch {
        toast.error("Couldn't start the call. Please try again.")
        hangup(false)
      }
    })()

    return () => {
      cancelled = true
      socket?.off("call:answer", onAnswer)
      socket?.off("call:ice", onIce)
      socket?.off("call:end", onEndOrReject)
      socket?.off("call:reject", onEndOrReject)
      // Unmount cleanup: stop hardware without re-notifying (hangup already handled)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      pcRef.current?.close()
      pcRef.current = null
    }
    // Mount once per call session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleMute = () => {
    const track = streamRef.current?.getAudioTracks()[0]
    if (!track) return
    track.enabled = !track.enabled
    setMuted(!track.enabled)
  }
  const toggleCam = () => {
    const track = streamRef.current?.getVideoTracks()[0]
    if (!track) return
    track.enabled = !track.enabled
    setCamOff(!track.enabled)
  }

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-black text-white" role="dialog" aria-modal="true" aria-label={`Video call with ${peerName}`}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-semibold">{peerName}</p>
          <p className="text-sm text-white/70">{status}</p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium">Video call</span>
      </div>

      <div className="relative min-h-0 flex-1">
        <video ref={remoteRef} autoPlay playsInline className="absolute inset-0 size-full object-cover" aria-label={`${peerName} video`} />
        <video
          ref={localRef}
          autoPlay
          playsInline
          muted
          className={cn(
            "absolute bottom-4 right-4 aspect-[3/4] w-28 rounded-2xl border border-white/30 object-cover shadow-xl -scale-x-100 sm:w-36",
            camOff && "opacity-30"
          )}
          aria-label="Your video"
        />
      </div>

      <div className="flex items-center justify-center gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] pt-4">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
          aria-pressed={muted}
          className={cn("grid size-12 place-items-center rounded-full transition-colors", muted ? "bg-white text-black" : "bg-white/15 hover:bg-white/25")}
        >
          {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
        </button>
        <button
          type="button"
          onClick={toggleCam}
          aria-label={camOff ? "Turn camera on" : "Turn camera off"}
          aria-pressed={camOff}
          className={cn("grid size-12 place-items-center rounded-full transition-colors", camOff ? "bg-white text-black" : "bg-white/15 hover:bg-white/25")}
        >
          {camOff ? <VideoOff className="size-5" /> : <Video className="size-5" />}
        </button>
        <button
          type="button"
          onClick={() => hangup(true)}
          aria-label="End call"
          className="grid size-14 place-items-center rounded-full bg-danger text-white shadow-lg transition-colors hover:bg-danger-hover"
        >
          <PhoneOff className="size-6" />
        </button>
      </div>
    </div>
  )
}
