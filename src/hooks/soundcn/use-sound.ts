"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

import { decodeAudioData, getAudioContext } from "@/lib/soundcn/sound-engine"
import type {
  SoundAsset,
  UseSoundOptions,
  UseSoundReturn,
} from "@/lib/soundcn/sound-types"

export function useSound(
  sound: SoundAsset,
  options: UseSoundOptions = {}
): UseSoundReturn {
  const {
    volume = 0.5,
    playbackRate = 1,
    interrupt = false,
    soundEnabled: _soundEnabled = true,
    onPlay,
    onEnd,
    onPause,
    onStop,
  } = options

  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState<number | null>(
    sound.duration ?? null
  )
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const playbackVersion = useRef(0)

  const shouldReduceMotion = useReducedMotion()
  const soundEnabled = _soundEnabled && !shouldReduceMotion

  const cancelPlayback = useCallback(() => {
    playbackVersion.current++
    if (sourceRef.current) {
      try {
        sourceRef.current.stop()
      } catch {
        // Already stopped
      }
      sourceRef.current = null
      gainRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    cancelPlayback()
    setIsPlaying(false)
    onStop?.()
  }, [cancelPlayback, onStop])

  const play = useCallback(
    async (overrides?: { volume?: number; playbackRate?: number }) => {
      if (!soundEnabled || typeof AudioContext === "undefined") return

      if (interrupt) {
        if (sourceRef.current) stop()
        else playbackVersion.current++
      }

      // Unlock audio in the user gesture, not during hydration.
      const version = playbackVersion.current
      let ctx: AudioContext
      let buffer: AudioBuffer
      try {
        ctx = getAudioContext()
        const [decoded] = await Promise.all([
          decodeAudioData(sound.dataUri),
          ctx.state === "suspended" ? ctx.resume() : undefined,
        ])
        buffer = decoded
      } catch (error) {
        console.error("Could not play sound", sound.name, error)
        return
      }
      if (version !== playbackVersion.current) return

      const source = ctx.createBufferSource()
      const gain = ctx.createGain()

      source.buffer = buffer
      source.playbackRate.value = overrides?.playbackRate ?? playbackRate
      gain.gain.value = overrides?.volume ?? volume

      source.connect(gain)
      gain.connect(ctx.destination)

      source.onended = () => {
        if (!sourceRef.current || sourceRef.current === source) {
          sourceRef.current = null
          gainRef.current = null
          setIsPlaying(false)
        }
        onEnd?.()
      }

      source.start(0)
      setDuration(buffer.duration)
      sourceRef.current = source
      gainRef.current = gain
      setIsPlaying(true)
      onPlay?.()
    },
    [
      soundEnabled,
      sound.dataUri,
      sound.name,
      playbackRate,
      volume,
      interrupt,
      stop,
      onPlay,
      onEnd,
    ]
  )

  const pause = useCallback(() => {
    stop()
    onPause?.()
  }, [stop, onPause])

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume
    }
  }, [volume])

  useEffect(() => cancelPlayback, [cancelPlayback, sound.dataUri, soundEnabled])

  return [play, { stop, pause, isPlaying, duration, sound }] as const
}
