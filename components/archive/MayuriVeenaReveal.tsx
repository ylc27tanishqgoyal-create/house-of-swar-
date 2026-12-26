"use client"

import React, { useState, useCallback, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import DistressedDenim from "@/components/ui/distressed-denim"
import OpeningTextureBg from "@/components/ui/OpeningTextureBg"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

interface MayuriVeenaRevealProps {
  onReserve?: () => void
  onBack?: () => void
}

export default function MayuriVeenaReveal({ onReserve, onBack }: MayuriVeenaRevealProps) {
  // Fold 1: Velvet Cloth Tear Reveal State
  const [isRevealed, setIsRevealed] = useState(false)
  const isRevealingRef = useRef(false)
  const strokeCountRef = useRef(0)
  const lastProgressRef = useRef(0)
  const currentProgressRef = useRef(0)
  const swipeStartProgressRef = useRef(0)
  const distinctSwipesRef = useRef(0)
  const velvetBoxRef = useRef<HTMLDivElement>(null)

  // Lightbox Modal State
  const [modalImage, setModalImage] = useState<{ src: string; alt: string; caption?: string } | null>(null)

  // Fold 3: Video Player States
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [isVideoMuted, setIsVideoMuted] = useState(false)

  const containerRef = useRef<HTMLElement>(null)
  const fold1Ref = useRef<HTMLElement>(null)
  const fold2Ref = useRef<HTMLElement>(null)
  const fold3Ref = useRef<HTMLElement>(null)
  const fold4Ref = useRef<HTMLElement>(null)
  const modalOpenRef = useRef(false)
  const isRevealedRef = useRef(false)

  modalOpenRef.current = Boolean(modalImage)
  isRevealedRef.current = isRevealed

  // After approx two drag strokes or exposed ratio >= 12%, veil falls away gracefully
  // On mobile (<= 768px), requires TWO distinct touch swipes so the first swipe pauses at an intermediate reveal.
  const handleTearProgress = useCallback((progress: number) => {
    currentProgressRef.current = progress
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      // Mobile waits for distinct swipe completion (pointerup/touchend) before advancing to reveal
      return
    }
    if (progress - lastProgressRef.current > 0.03) {
      strokeCountRef.current += 1
      lastProgressRef.current = progress
    }
    if ((progress >= 0.12 || strokeCountRef.current >= 2) && !isRevealingRef.current) {
      isRevealingRef.current = true
      setTimeout(() => {
        setIsRevealed(true)
      }, 350)
    }
  }, [])

  // Mobile-only: count genuinely distinct touch swipes on the velvet veil
  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth > 768) return
    const box = velvetBoxRef.current
    if (!box) return

    const onStart = () => {
      swipeStartProgressRef.current = currentProgressRef.current
    }
    const onEnd = () => {
      if (isRevealingRef.current) return
      const toreThisSwipe = currentProgressRef.current > swipeStartProgressRef.current + 0.008
      if (!toreThisSwipe) return
      distinctSwipesRef.current += 1
      if (distinctSwipesRef.current >= 2 || currentProgressRef.current >= 0.45) {
        isRevealingRef.current = true
        setIsRevealed(true)
      }
    }

    box.addEventListener("pointerdown", onStart, { passive: true })
    box.addEventListener("pointerup", onEnd, { passive: true })
    box.addEventListener("pointercancel", onEnd, { passive: true })
    return () => {
      box.removeEventListener("pointerdown", onStart)
      box.removeEventListener("pointerup", onEnd)
      box.removeEventListener("pointercancel", onEnd)
    }
  }, [])

  // Mobile-only (<= 768px): deterministic 8-state GPU-composited stacking controller.
  // One independent swipe = exactly ONE state change:
  //   0: Sec1 opening   | 1: Sec1 remaining
  //   2: Sec2 opening   | 3: Sec2 remaining  (Sec2 stacks fully over Sec1)
  //   4: Sec3 opening   | 5: Sec3 remaining  (Sec3 stacks fully over Sec2)
  //   6: Sec4 opening   | 7: Sec4 remaining  (Sec4 stacks fully over Sec3)
  // Zero scrollTop mutations, zero scroll-snap fighting, zero partial stacking, zero flicker.
  // Desktop/laptop (> 768px) is completely untouched.
  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth > 768) return
    const container = containerRef.current
    if (!container) return
    const scrollerEl = container.closest("[data-scrollable='true']") as HTMLElement | null
    const folds = [
      fold1Ref.current,
      fold2Ref.current,
      fold3Ref.current,
      fold4Ref.current,
    ].filter((el): el is HTMLElement => el !== null)
    if (folds.length !== 4) return

    // Lock the container purely visually so iOS never creates competing native momentum scroll
    const prevScrollerOverflow = scrollerEl ? scrollerEl.style.overflowY : ""
    const prevScrollerTouch = scrollerEl ? scrollerEl.style.touchAction : ""
    const prevContainerHeight = container.style.height
    const prevContainerOverflow = container.style.overflow
    if (scrollerEl) {
      scrollerEl.style.overflowY = "hidden"
      scrollerEl.style.touchAction = "none"
    }
    container.style.height = "100dvh"
    container.style.overflow = "hidden"

    // Apply clean GPU-composited fixed deck layering directly to the 4 folds
    const zIndices = [10, 20, 30, 40]
    const stackEase = "transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)"
    const panEase = "transform 0.44s cubic-bezier(0.25, 0.9, 0.35, 1)"

    folds.forEach((fold, idx) => {
      fold.style.position = "fixed"
      fold.style.left = "0"
      fold.style.right = "0"
      fold.style.top = "0"
      fold.style.width = "100%"
      fold.style.height = "auto"
      fold.style.minHeight = "100dvh"
      fold.style.zIndex = String(zIndices[idx])
      fold.style.backgroundColor = "#071222"
      fold.style.backgroundImage =
        "linear-gradient(180deg, #0b1c33 0%, #071222 42%, #040a14 100%)"
      fold.style.backfaceVisibility = "hidden"
      fold.style.webkitBackfaceVisibility = "hidden"
      fold.style.opacity = "1"
      fold.style.willChange = "transform"
      fold.style.transition = stackEase
      fold.style.transform = idx === 0 ? "translate3d(0, 0, 0)" : "translate3d(0, 100dvh, 0)"
      fold.style.pointerEvents = idx === 0 ? "auto" : "none"
    })

    let state = 0 // 0..7
    let isAnimating = false
    let animTimer: ReturnType<typeof setTimeout> | null = null

    const getSectionPanOffset = (sectionIdx: number): number => {
      const vh = window.innerHeight
      const fold = folds[sectionIdx]
      const h = fold.scrollHeight || fold.offsetHeight
      const overflow = Math.max(0, Math.round(h - vh))
      return overflow
    }

    const applyState = (nextState: number, animate: boolean) => {
      const activeSec = Math.floor(nextState / 2) // 0..3
      const isRemaining = nextState % 2 === 1

      // Show mobile header cleanly at the opening of every section (states 0, 2, 4, 6);
      // hide only when panned down into remaining content (states 1, 3, 5, 7) so it never overlaps text.
      window.dispatchEvent(new CustomEvent("hos-mobile-nav-hide", { detail: isRemaining }))

      folds.forEach((fold, idx) => {
        const panOffset = idx === activeSec && isRemaining ? getSectionPanOffset(idx) : 0
        const wasActive = idx === Math.floor(state / 2)
        const isStackChange = idx === activeSec && activeSec !== Math.floor(state / 2)

        fold.style.transition = animate
          ? isStackChange || idx > activeSec
            ? stackEase
            : panEase
          : "none"

        if (idx < activeSec) {
          // Stay solidly visible underneath at its last panned position (zero flicker!)
          const prevPan = getSectionPanOffset(idx)
          fold.style.transform = `translate3d(0, -${prevPan}px, 0)`
          fold.style.pointerEvents = "none"
        } else if (idx === activeSec) {
          fold.style.transform = `translate3d(0, -${panOffset}px, 0)`
          fold.style.pointerEvents = "auto"
        } else {
          // Parked completely offscreen below, ready to stack up smoothly over active section
          if (!wasActive || nextState < state) {
            fold.style.transform = "translate3d(0, 100dvh, 0)"
          } else {
            fold.style.transform = "translate3d(0, 100dvh, 0)"
          }
          fold.style.pointerEvents = "none"
        }
      })

      state = nextState
    }

    const stepState = (dir: 1 | -1) => {
      if (isAnimating) return
      const next = Math.max(0, Math.min(7, state + dir))
      if (next === state) return

      isAnimating = true
      applyState(next, true)

      if (animTimer) clearTimeout(animTimer)
      animTimer = setTimeout(() => {
        isAnimating = false
        animTimer = null
      }, 540)
    }

    // Touch gesture recognizer: strictly ONE gesture = ONE state change
    let startX = 0
    let startY = 0
    let gestureLocked = false
    let onVelvet = false

    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current || e.touches.length !== 1) return
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
      gestureLocked = false
      const target = e.target as HTMLElement | null
      onVelvet = !isRevealedRef.current && Boolean(target?.closest(".ddm-root"))
    }

    const onTouchMove = (e: TouchEvent) => {
      if (modalOpenRef.current || e.touches.length !== 1) return
      if (onVelvet) return // Never interfere with the two-swipe velvet veil interaction
      if (e.cancelable) e.preventDefault()
      if (gestureLocked || isAnimating) return

      const dx = e.touches[0].clientX - startX
      const dy = startY - e.touches[0].clientY
      if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 12) {
        gestureLocked = true
        return
      }
      if (Math.abs(dy) >= 28) {
        gestureLocked = true
        stepState(dy > 0 ? 1 : -1)
      }
    }

    const onTouchEnd = () => {
      gestureLocked = false
      onVelvet = false
    }

    // Re-clamp current state on orientation / viewport resize
    const onResize = () => {
      applyState(state, false)
    }

    container.addEventListener("touchstart", onTouchStart, { passive: true })
    container.addEventListener("touchmove", onTouchMove, { passive: false })
    container.addEventListener("touchend", onTouchEnd, { passive: true })
    container.addEventListener("touchcancel", onTouchEnd, { passive: true })
    window.addEventListener("resize", onResize)

    return () => {
      if (animTimer) clearTimeout(animTimer)
      container.removeEventListener("touchstart", onTouchStart)
      container.removeEventListener("touchmove", onTouchMove)
      container.removeEventListener("touchend", onTouchEnd)
      container.removeEventListener("touchcancel", onTouchEnd)
      window.removeEventListener("resize", onResize)
      window.dispatchEvent(new CustomEvent("hos-mobile-nav-hide", { detail: false }))
      if (scrollerEl) {
        scrollerEl.style.overflowY = prevScrollerOverflow
        scrollerEl.style.touchAction = prevScrollerTouch
      }
      container.style.height = prevContainerHeight
      container.style.overflow = prevContainerOverflow
      folds.forEach((fold) => {
        fold.style.position = ""
        fold.style.left = ""
        fold.style.right = ""
        fold.style.top = ""
        fold.style.width = ""
        fold.style.height = ""
        fold.style.minHeight = ""
        fold.style.zIndex = ""
        fold.style.transform = ""
        fold.style.transition = ""
        fold.style.willChange = ""
        fold.style.pointerEvents = ""
      })
    }
  }, [])

  // Video Toggle Play / Pause
  const handleToggleVideo = () => {
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current.play()
      setIsVideoPlaying(true)
    } else {
      videoRef.current.pause()
      setIsVideoPlaying(false)
    }
  }

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!videoRef.current) return
    videoRef.current.muted = !videoRef.current.muted
    setIsVideoMuted(videoRef.current.muted)
  }

  const handleEnquireClick = () => {
    if (onReserve) {
      onReserve()
    } else if (typeof window !== "undefined") {
      window.location.href = "/?section=reserve"
    }
  }

  // Handle Escape key for lightbox modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalImage(null)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // ─── GSAP ScrollTrigger Fold-and-Stack + Sequential One-Screen-At-A-Time Lock ───
  useEffect(() => {
    if (typeof window === "undefined") return

    const container = containerRef.current
    if (!container) return

    // On mobile (<= 768px), preserve iOS/Android native 120Hz hardware-composited scrolling.
    // Programmatic scrollTop hijacking + overflow:hidden + sticky causes stutter/overlap in iOS WebKit.
    // Desktop/laptop (> 768px) keeps the full original GSAP ScrollTrigger + sequential lock untouched.
    if (window.innerWidth <= 768) {
      return
    }

    const scrollerEl = container.closest("[data-scrollable='true']") as HTMLElement | null
    const scroller: HTMLElement | Window = scrollerEl || window
    const mm = gsap.matchMedia()
    const orderedFolds = [
      fold1Ref.current,
      fold2Ref.current,
      fold3Ref.current,
      fold4Ref.current,
    ].filter((el): el is HTMLElement => el !== null)

    // Lock native free-scrolling on the Mayuri Veena scroller so screens only move via
    // controlled adjacent-screen transitions; restored cleanly on unmount.
    const prevOverflowY = scrollerEl ? scrollerEl.style.overflowY : ""
    if (scrollerEl) {
      scrollerEl.style.overflowY = "hidden"
    }

    const ctx = gsap.context(() => {
      // Desktop & Tablet: full cinematic depth recede
      mm.add("(min-width: 768px)", () => {
        orderedFolds.forEach((fold, idx) => {
          const nextFold = orderedFolds[idx + 1]
          if (!nextFold) return

          gsap.to(fold, {
            scale: 0.94,
            opacity: 0.25,
            force3D: true,
            ease: "none",
            scrollTrigger: {
              trigger: nextFold,
              scroller: scroller,
              start: "top bottom",
              end: "top 0px",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        })
      })

      // Mobile: lighter depth fade without blur for smooth 60fps mobile scrolling
      mm.add("(max-width: 767px)", () => {
        orderedFolds.forEach((fold, idx) => {
          const nextFold = orderedFolds[idx + 1]
          if (!nextFold) return

          gsap.to(fold, {
            scale: 0.97,
            opacity: 0.45,
            force3D: true,
            ease: "none",
            scrollTrigger: {
              trigger: nextFold,
              scroller: scroller,
              start: "top 92%",
              end: "top 0px",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
        })
      })
    }, containerRef)

    // ─── Explicit 4-Screen Sequential Navigation Controller ───
    const NAV_HEIGHT = 0
    const MOBILE_OVERFLOW_TOLERANCE = 32
    const WHEEL_THRESHOLD = 18
    const QUIET_GAP_MS = 90
    const TRANSITION_DURATION_S = 0.56
    const TRANSITION_MAX_MS = 700
    const TOUCH_SWIPE_THRESHOLD = 36

    type SectionRange = { start: number; end: number }
    let sections: SectionRange[] = []
    // Single authoritative source of truth for active screen (0 = Screen 1 .. 3 = Screen 4)
    let activeScreenIdx = 0
    let pendingScreenIdx = 0
    let isTransitioning = false
    let transitionDir: 1 | -1 = 1
    let transitionStartTime = 0
    let transitionTargetY = 0
    let animEndTime = 0
    let activeTween: gsap.core.Tween | null = null
    const scrollProxy = { y: 0 }

    // Wheel & post-transition trackpad momentum tail guard
    let wheelAccum = 0
    let lastWheelTime = 0
    let lastWheelAbsDelta = 0
    let lastWheelDir: 1 | -1 = 1
    let tailGuardActive = false
    let tailGuardDir: 1 | -1 = 1
    let tailGuardMinDelta = 0
    let tailGuardPrevDelta = 0
    let tailGuardRisingFrames = 0

    const getScrollTop = () =>
      scrollerEl ? scrollerEl.scrollTop : window.scrollY || document.documentElement.scrollTop || 0

    const setScrollTop = (val: number) => {
      if (scrollerEl) {
        scrollerEl.scrollTop = val
      } else {
        window.scrollTo(0, val)
      }
    }

    const getViewportHeight = () => (scrollerEl ? scrollerEl.clientHeight : window.innerHeight)

    const getTotalScrollHeight = () =>
      scrollerEl ? scrollerEl.scrollHeight : document.documentElement.scrollHeight

    const computeSections = () => {
      const vh = getViewportHeight()
      const availH = Math.max(1, vh - NAV_HEIGHT)
      const isDesktop = window.innerWidth >= 961
      const nextSections: SectionRange[] = []
      let cursor = 0

      for (let i = 0; i < orderedFolds.length; i++) {
        const fold = orderedFolds[i]
        const h = fold.offsetHeight
        if (i < orderedFolds.length - 1) {
          fold.style.top = `${Math.min(NAV_HEIGHT, vh - h)}px`
        }
        const start = cursor
        const overflow = h - availH
        // On desktop, every screen locks strictly as one full screen (start === end).
        // On mobile, if a screen exceeds viewport height, allow reading to its bottom before advancing.
        const end = !isDesktop && overflow > MOBILE_OVERFLOW_TOLERANCE ? start + overflow : start
        nextSections.push({ start, end })
        cursor += h
      }

      sections = nextSections
      if (activeScreenIdx >= sections.length) {
        activeScreenIdx = Math.max(0, sections.length - 1)
      }
    }

    const completeTransition = () => {
      if (activeTween) {
        const t = activeTween
        activeTween = null
        t.kill()
      }
      setScrollTop(transitionTargetY)
      ScrollTrigger.update()
      activeScreenIdx = pendingScreenIdx
      isTransitioning = false
      const now = performance.now()
      animEndTime = now
      wheelAccum = 0

      // If wheel events from the same gesture were still streaming right as the animation finished,
      // engage post-transition tail guard to absorb leftover coasting momentum without skipping a screen.
      if (
        now - lastWheelTime <= QUIET_GAP_MS &&
        lastWheelDir === transitionDir &&
        lastWheelAbsDelta > 3.5
      ) {
        tailGuardActive = true
        tailGuardDir = transitionDir
        tailGuardMinDelta = lastWheelAbsDelta
        tailGuardPrevDelta = lastWheelAbsDelta
        tailGuardRisingFrames = 0
      } else {
        tailGuardActive = false
      }
    }

    const ensureTransitionNotStuck = (now: number) => {
      if (isTransitioning && now - transitionStartTime > TRANSITION_MAX_MS) {
        completeTransition()
      }
    }

    const runTransition = (rawTargetY: number, nextIdx: number, dir: 1 | -1) => {
      const maxScroll = Math.max(0, getTotalScrollHeight() - getViewportHeight())
      const targetY = Math.max(0, Math.min(maxScroll, Math.round(rawTargetY)))

      isTransitioning = true
      pendingScreenIdx = nextIdx
      transitionDir = dir
      transitionStartTime = performance.now()
      transitionTargetY = targetY
      wheelAccum = 0

      const startY = getScrollTop()
      if (Math.abs(startY - targetY) < 1) {
        completeTransition()
        return
      }

      const isMobileViewport = window.innerWidth <= 768
      scrollProxy.y = startY
      activeTween = gsap.to(scrollProxy, {
        y: targetY,
        duration: isMobileViewport ? 0.44 : TRANSITION_DURATION_S,
        ease: isMobileViewport ? "power2.out" : "power2.inOut",
        overwrite: true,
        onUpdate: () => {
          setScrollTop(scrollProxy.y)
        },
        onComplete: () => {
          activeTween = null
          completeTransition()
        },
        onInterrupt: () => {
          activeTween = null
          completeTransition()
        },
      })
    }

    const goToAdjacentScreen = (dir: 1 | -1): boolean => {
      if (isTransitioning) return false
      const isMobileViewport = window.innerWidth <= 768
      if (!isMobileViewport || sections.length === 0) {
        computeSections()
      }
      if (sections.length === 0) return false

      const sec = sections[activeScreenIdx]
      if (!sec) return false

      const y = getScrollTop()
      const availH = Math.max(1, getViewportHeight() - NAV_HEIGHT)

      if (dir === 1) {
        // Mobile tall-section internal read before advancing to next screen
        if (sec.end > sec.start + 6 && y < sec.end - 6) {
          const nextY = Math.min(sec.end, y + Math.round(availH * 0.78))
          runTransition(nextY, activeScreenIdx, 1)
          return true
        }
        if (activeScreenIdx >= sections.length - 1) return false
        const nextIdx = activeScreenIdx + 1
        runTransition(sections[nextIdx].start, nextIdx, 1)
        return true
      } else {
        // Mobile tall-section internal read back to top before returning to previous screen
        if (sec.end > sec.start + 6 && y > sec.start + 6) {
          const prevY = Math.max(sec.start, y - Math.round(availH * 0.78))
          runTransition(prevY, activeScreenIdx, -1)
          return true
        }
        if (activeScreenIdx <= 0) return false
        const prevIdx = activeScreenIdx - 1
        runTransition(sections[prevIdx].end, prevIdx, -1)
        return true
      }
    }

    const onWheel = (e: WheelEvent) => {
      // Allow browser pinch-to-zoom untouched
      if (e.ctrlKey) return

      if (modalOpenRef.current) {
        e.preventDefault()
        return
      }

      e.preventDefault()

      const now = performance.now()
      ensureTransitionNotStuck(now)

      const availH = Math.max(1, getViewportHeight() - NAV_HEIGHT)
      let delta = e.deltaY
      if (e.deltaMode === 1) delta *= 16
      else if (e.deltaMode === 2) delta *= availH

      const absDelta = Math.abs(delta)
      // Ignore sub-pixel coasting dust (< 1.5px) without extending lastWheelTime
      if (absDelta < 1.5) return

      const dir: 1 | -1 = delta > 0 ? 1 : -1
      const dt = now - lastWheelTime
      lastWheelTime = now
      lastWheelAbsDelta = absDelta
      lastWheelDir = dir

      // Strict transition lock: never start another transition while one is running
      if (isTransitioning) {
        return
      }

      if (dt > QUIET_GAP_MS) {
        tailGuardActive = false
        wheelAccum = 0
      } else if (tailGuardActive) {
        if (dir !== tailGuardDir) {
          // Deliberate scroll reversal
          tailGuardActive = false
          wheelAccum = 0
        } else if (absDelta <= 3.5) {
          // Momentum tail died out; unlock cleanly for next gesture
          tailGuardActive = false
          wheelAccum = 0
          return
        } else {
          if (absDelta < tailGuardMinDelta) {
            tailGuardMinDelta = absDelta
          }
          if (absDelta > tailGuardPrevDelta + 1.5) {
            tailGuardRisingFrames += 1
          } else if (absDelta <= tailGuardPrevDelta) {
            tailGuardRisingFrames = 0
          }
          tailGuardPrevDelta = absDelta

          const isFreshFingerSwipe =
            absDelta >= tailGuardMinDelta + 10 ||
            (tailGuardRisingFrames >= 2 && absDelta >= tailGuardMinDelta + 5)

          const isSafetyTimeout = now - animEndTime > 1300

          if (isFreshFingerSwipe || isSafetyTimeout) {
            tailGuardActive = false
            wheelAccum = 0
          } else {
            return
          }
        }
      }

      if (wheelAccum !== 0 && Math.sign(wheelAccum) !== dir) {
        wheelAccum = 0
      }
      wheelAccum += delta

      if (Math.abs(wheelAccum) >= WHEEL_THRESHOLD) {
        wheelAccum = 0
        goToAdjacentScreen(dir)
      }
    }

    // ─── Mobile / Tablet Touch Swipe Segmentation ───
    let touchStartX = 0
    let touchStartY = 0
    let touchHandled = false
    let touchIntent: "unknown" | "horizontal" | "vertical" = "unknown"
    let touchOnUnrevealedVelvet = false

    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current || e.touches.length !== 1) return
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
      touchHandled = false
      touchIntent = "unknown"
      const target = e.target as HTMLElement | null
      touchOnUnrevealedVelvet = !isRevealedRef.current && Boolean(target?.closest(".ddm-root"))
    }

    const onTouchMove = (e: TouchEvent) => {
      if (modalOpenRef.current) {
        e.preventDefault()
        return
      }
      if (e.touches.length !== 1) return

      ensureTransitionNotStuck(performance.now())

      const dx = e.touches[0].clientX - touchStartX
      const dy = touchStartY - e.touches[0].clientY

      if (touchIntent === "unknown") {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        const horizRatio = touchOnUnrevealedVelvet ? 0.65 : 1.1
        if (Math.abs(dx) > Math.abs(dy) * horizRatio) {
          touchIntent = "horizontal"
          return
        }
        touchIntent = "vertical"
      }

      if (touchIntent === "horizontal") return

      if (e.cancelable) e.preventDefault()

      if (touchHandled || isTransitioning) return

      const mobileSwipeThreshold = window.innerWidth <= 768 ? 22 : TOUCH_SWIPE_THRESHOLD
      if (Math.abs(dy) >= mobileSwipeThreshold) {
        touchHandled = true
        goToAdjacentScreen(dy > 0 ? 1 : -1)
      }
    }

    const onTouchEnd = () => {
      touchHandled = false
      touchIntent = "unknown"
    }

    // ─── Keyboard Navigation (Strictly One Adjacent Screen at a Time) ───
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return
      const active = document.activeElement as HTMLElement | null
      const tag = active?.tagName
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        active?.isContentEditable
      ) {
        return
      }

      ensureTransitionNotStuck(performance.now())

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault()
        goToAdjacentScreen(1)
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault()
        goToAdjacentScreen(-1)
      } else if (e.key === " " && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault()
        goToAdjacentScreen(e.shiftKey ? -1 : 1)
      }
    }

    // Initial layout calculation & lock onto Screen 1
    computeSections()
    setScrollTop(0)
    ScrollTrigger.update()

    const refreshTimeout = setTimeout(() => {
      computeSections()
      ScrollTrigger.refresh()
      if (!isTransitioning && sections[activeScreenIdx]) {
        setScrollTop(sections[activeScreenIdx].start)
        ScrollTrigger.update()
      }
    }, 200)

    let resizeRaf: number | null = null
    const handleResize = () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(() => {
        computeSections()
        ScrollTrigger.refresh()
        if (!isTransitioning && sections[activeScreenIdx]) {
          setScrollTop(sections[activeScreenIdx].start)
          ScrollTrigger.update()
        }
      })
    }

    const ro = new ResizeObserver(handleResize)
    if (scrollerEl) ro.observe(scrollerEl)

    const onWheelCapture = (e: WheelEvent) => {
      onWheel(e)
      if (e.defaultPrevented) {
        e.stopPropagation()
      }
    }

    const eventTarget: HTMLElement | Window = scrollerEl || window
    window.addEventListener("wheel", onWheelCapture, { passive: false, capture: true })
    eventTarget.addEventListener("touchstart", onTouchStart as EventListener, { passive: true })
    eventTarget.addEventListener("touchmove", onTouchMove as EventListener, { passive: false })
    eventTarget.addEventListener("touchend", onTouchEnd as EventListener, { passive: true })
    eventTarget.addEventListener("touchcancel", onTouchEnd as EventListener, { passive: true })
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("resize", handleResize)

    return () => {
      clearTimeout(refreshTimeout)
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf)
      if (activeTween) activeTween.kill()
      ro.disconnect()
      if (scrollerEl) {
        scrollerEl.style.overflowY = prevOverflowY
      }
      window.removeEventListener("wheel", onWheelCapture, { capture: true })
      eventTarget.removeEventListener("touchstart", onTouchStart as EventListener)
      eventTarget.removeEventListener("touchmove", onTouchMove as EventListener)
      eventTarget.removeEventListener("touchend", onTouchEnd as EventListener)
      eventTarget.removeEventListener("touchcancel", onTouchEnd as EventListener)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("resize", handleResize)
      mm.revert()
      ctx.revert()
    }
  }, [])

  // Shared sticky-panel style for every fold in the archive
  const stackedSectionStyle = (zIndex: number): React.CSSProperties => ({
    position: "sticky",
    top: 0,
    zIndex,
    width: "100%",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "calc(80px + clamp(1.4rem, 2.6vh, 2.4rem)) clamp(1.5rem, 4.5vw, 5rem) clamp(1.4rem, 2.6vh, 2.4rem)",
    boxSizing: "border-box",
    backgroundColor: "#020408",
    isolation: "isolate",
    willChange: "transform, opacity",
    transform: "translateZ(0)",
    contain: "layout style paint",
  })

  return (
    <article
      ref={containerRef}
      style={{
        width: "100%",
        minHeight: "100vh",
        paddingTop: 0,
        backgroundColor: "#020408",
        isolation: "isolate",
        color: "#E8DDC8",
        position: "relative",
        overflowX: "clip",
        fontFamily: "'Poppins', -apple-system, sans-serif",
      }}
    >

      {/* ══════════════════════════════════════════════════════════════════════
          FOLD 1: THE BEAUTY OF THE INSTRUMENT — VELVET UNVEILING & OPENING STORY
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={fold1Ref}
        className="mv-stack-fold"
        aria-label="Archive No. 002: Mayuri Veena Reveal"
        style={{
          ...stackedSectionStyle(10),
          borderTop: "none",
          boxShadow: "none",
          overflow: "hidden",
          justifyContent: "space-evenly",
          gap: "clamp(1rem, 2.2vh, 1.8rem)",
        }}
      >
        {/* ── Three-Part Horizontal Triptych ── */}
        <OpeningTextureBg />
        <div className="mv-triptych">
          {/* LEFT: Archive Identification */}
          <div className="mv-side-col mv-left">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.0, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: "flex", flexDirection: "column", alignItems: "inherit" }}
            >
              <span className="mv-eyebrow">ARCHIVE NO. 002</span>
              <h1 className="mv-triptych-heading">Mayuri Veena</h1>
            </motion.div>
          </div>

          {/* CENTRE: Velvet Cloth Tear Reveal Frame */}
          <div className="mv-center-col">
            <div
              ref={velvetBoxRef}
              onClick={() => {
                if (isRevealed) {
                  setModalImage({
                    src: "/images/DSC00362.JPEG",
                    alt: "Mayuri Veena Archive No. 002 Master Collectible",
                    caption: "Mayuri Veena · Worldwide Edition of Five Pieces",
                  })
                }
              }}
              style={{
                position: "relative",
                width: "100%",
                height: "clamp(220px, 38vh, 390px)",
                borderRadius: "3px",
                border: "1px solid rgba(223, 186, 115, 0.25)",
                boxShadow: "0 30px 80px rgba(0, 0, 0, 0.95), 0 0 40px rgba(223, 186, 115, 0.08)",
                backgroundColor: "#050912",
                overflow: "hidden",
                cursor: isRevealed ? "zoom-in" : "default",
              }}
              title={isRevealed ? "Click to open full view" : undefined}
            >
              {/* Pedestal Aura */}
              <div
                style={{
                  position: "absolute",
                  insetInline: "32px",
                  bottom: 0,
                  height: "100px",
                  pointerEvents: "none",
                  background:
                    "radial-gradient(ellipse at 50% 100%, rgba(223, 186, 115, 0.14) 0%, rgba(8, 15, 27, 0.6) 60%, transparent 80%)",
                  filter: "blur(20px)",
                }}
              />

              {/* Underlying Mayuri Veena Master Photograph */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "16px",
                  background: "linear-gradient(to bottom, #060a14, #091122, #04070d)",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      width: "280px",
                      height: "280px",
                      borderRadius: "50%",
                      pointerEvents: "none",
                      background: "radial-gradient(circle, rgba(223, 186, 115, 0.18) 0%, transparent 70%)",
                      filter: "blur(32px)",
                    }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/DSC00362.JPEG"
                    alt="Mayuri Veena Collectible"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      filter: "contrast(1.05) brightness(1.02)",
                      userSelect: "none",
                    }}
                    draggable={false}
                  />
                </div>
              </div>

              {/* Preserved Archival Velvet Cloth Overlay */}
              <DistressedDenim
                preset="velvet"
                thread={2.4}
                folds={0.65}
                fade={0.45}
                rips={0}
                seed={19}
                height="100%"
                className="absolute inset-0 cursor-crosshair z-10"
                onTearProgress={handleTearProgress}
                revealed={isRevealed}
              />
            </div>

            {/* Instruction Line directly beneath frame */}
            <div
              style={{
                marginTop: "clamp(18px, 2.6vh, 28px)",
                textAlign: "center",
                padding: "0 0.5rem",
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: "14px" }}>
                <span
                  style={{
                    width: "28px",
                    height: "1px",
                    background: "linear-gradient(to right, transparent, rgba(169, 139, 88, 0.4))",
                  }}
                />
                <p
                  style={{
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "clamp(9px, 0.78vw, 10.5px)",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    color: "#dfba73",
                    margin: 0,
                    fontWeight: 600,
                  }}
                >
                  {isRevealed
                    ? "Masterwork Unveiled · Click frame to view archival detail"
                    : "Touch and drag across the velvet veil to unseal the instrument"}
                </p>
                <span
                  style={{
                    width: "28px",
                    height: "1px",
                    background: "linear-gradient(to left, transparent, rgba(169, 139, 88, 0.4))",
                  }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: Limited Edition */}
          <div className="mv-side-col mv-right">
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.0, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: "flex", flexDirection: "column", alignItems: "inherit" }}
            >
              <span className="mv-eyebrow">LIMITED EDITION</span>
              <h2 className="mv-triptych-heading mv-triptych-heading--edition">
                A worldwide edition of five pieces.
              </h2>
            </motion.div>
          </div>
        </div>

        {/* ── Opening Story beneath the unveiling ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: "100%" }}
        >
          <div className="mv-opening-story">
            <p className="mv-opening-lead">
              Of all the forms in which music might have found its expression, few could have been as enchanting as the Mayuri Veena. It is a sight unlike any other.
            </p>
            <p className="mv-opening-italic">
              To hold the Mayuri Veena is to feel a peacock being given life in the world of music. Through its strings, the bird finds a voice, bringing together the beauty of sculpture and the soul of music.
            </p>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FOLD 2: A STORY BROUGHT BACK TO LIFE
          (2-Column Editorial Split: Text Left, Recreated Instrument Right)
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={fold2Ref}
        className="mv-stack-fold"
        aria-label="A Story Brought Back to Life"
        style={stackedSectionStyle(20)}
      >
        <OpeningTextureBg />
        <div className="mv-editorial-split">
          <div className="mv-text-col">
            <span className="mv-eyebrow">THE ORIGIN</span>

            <div style={{ marginBottom: "clamp(1.1rem, 2vh, 1.6rem)" }}>
              <h2 className="mv-tangerine-heading">A Story Brought Back to Life</h2>
              <div className="mv-gold-underline" />
            </div>

            <p className="mv-lead-para">
              <strong style={{ fontWeight: 500, color: "#dfba73" }}>
                Such a magical sight that it could hardly be left to the pages of memory.
              </strong>{" "}
              The Mayuri Veena takes inspiration from a piece nearly 150 years old, preserved in the family of Vikramjeet Singh.
            </p>

            <div className="mv-short-rule" />

            <p className="mv-secondary-para">
              Drawing upon the knowledge passed down through his family over three generations, Vikramjeet ji, together with his team of artisans, has given this traditional form life once more. What was once held in the memory of a family now finds expression in a new form, carrying a piece of its story into our time.
            </p>
          </div>

          <div className="mv-visual-col">
            <div className="mv-ambient-glow" aria-hidden="true" />
            <div
              className="mv-photo-frame"
              onClick={() =>
                setModalImage({
                  src: "/images/veena/DSC00042.JPEG",
                  alt: "Present-day recreated Mayuri Veena",
                  caption: "A Story Brought Back to Life · Present-Day Recreated Mayuri Veena",
                })
              }
              title="Click to view full photograph"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/veena/DSC00042.JPEG"
                alt="Present-day recreated Mayuri Veena peacock resonator"
                className="mv-photo-img"
                loading="lazy"
                decoding="async"
              />
              <div className="mv-expand-badge">Expand Detail<span className="mv-expand-arrow"> ↗</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FOLD 3: THE VOICE OF THE MAYURI VEENA — SHRI SANDEEP SINGH JI
          (2-Column Editorial Split: Prominent Performance Video Left, Story Right)
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={fold3Ref}
        className="mv-stack-fold"
        aria-label="The Voice of the Mayuri Veena: Shri Sandeep Singh ji"
        style={stackedSectionStyle(30)}
      >
        <OpeningTextureBg />
        <div className="mv-editorial-split mv-editorial-split--reversed">
          {/* Left Column: Prominent Cinematic Video Showcase */}
          <div className="mv-visual-col">
            <div className="mv-ambient-glow" aria-hidden="true" />
            <div
              style={{
                position: "relative",
                zIndex: 1,
                width: "100%",
                borderRadius: "3px",
                overflow: "hidden",
                border: "1px solid rgba(223, 186, 115, 0.28)",
                boxShadow: "0 30px 80px rgba(0, 0, 0, 0.95)",
                backgroundColor: "#03060C",
                aspectRatio: "16 / 9",
                cursor: "pointer",
              }}
              onClick={handleToggleVideo}
            >
              <video
                ref={videoRef}
                src="/video/C0053.MP4"
                playsInline
                preload="metadata"
                loop
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />

              {/* Play / Pause Aesthetic Overlay */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: isVideoPlaying
                    ? "transparent"
                    : "linear-gradient(to top, rgba(10, 19, 29, 0.85) 0%, rgba(10, 19, 29, 0.2) 50%, rgba(10, 19, 29, 0.6) 100%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.4s ease",
                  pointerEvents: isVideoPlaying ? "none" : "auto",
                }}
              >
                {!isVideoPlaying && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "64px",
                        height: "64px",
                        borderRadius: "50%",
                        backgroundColor: "rgba(13, 27, 42, 0.8)",
                        border: "1px solid rgba(223, 186, 115, 0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.6), 0 0 24px rgba(223, 186, 115, 0.25)",
                      }}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                        <polygon points="7,4 20,12 7,20" fill="#dfba73" />
                      </svg>
                    </div>
                    <span
                      style={{
                        fontFamily: "'Poppins', sans-serif",
                        fontStyle: "italic",
                        fontSize: "10.5px",
                        letterSpacing: "0.22em",
                        textTransform: "uppercase",
                        color: "#F6EFDE",
                        textShadow: "0 2px 10px rgba(0,0,0,0.8)",
                      }}
                    >
                      Experience The Sound
                    </span>
                  </div>
                )}
              </div>

              {/* Video Footer Controls Bar */}
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "10px 16px",
                  background: "linear-gradient(to top, rgba(10, 19, 29, 0.9) 0%, transparent 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  zIndex: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={handleToggleVideo}
                    aria-label={isVideoPlaying ? "Pause video" : "Play video"}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#dfba73",
                      cursor: "pointer",
                      padding: "4px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {isVideoPlaying ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4" height="16" />
                        <rect x="14" y="4" width="4" height="16" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6,4 20,12 6,20" />
                      </svg>
                    )}
                  </button>
                  <span
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontStyle: "italic",
                      fontSize: "9.5px",
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: "#C2CBD6",
                    }}
                  >
                    Shri Sandeep Singh · Mayuri Veena
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isVideoMuted ? "Unmute audio" : "Mute audio"}
                  style={{
                    background: "rgba(13, 27, 42, 0.75)",
                    border: "1px solid rgba(169, 139, 88, 0.35)",
                    borderRadius: "20px",
                    padding: "3px 10px",
                    color: isVideoMuted ? "#7A889B" : "#dfba73",
                    fontSize: "9.5px",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    cursor: "pointer",
                  }}
                >
                  {isVideoMuted ? "Audio Muted" : "Audio Active"}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Artist Introduction */}
          <div className="mv-text-col mv-text-col--offset">
            <span className="mv-eyebrow">THE VOICE OF THE MAYURI VEENA</span>

            <div style={{ marginBottom: "clamp(1.1rem, 2vh, 1.6rem)" }}>
              <h2 className="mv-tangerine-heading">Shri Sandeep Singh</h2>
              <div className="mv-gold-underline" />
            </div>

            <p className="mv-lead-para">
              And the voice that shall accompany this Mayuri Veena belongs to Shri Sandeep Singh ji, regarded as the only A-grade artist in India to play the Mayuri Veena and perform Indian classical music upon it.
            </p>

            <div className="mv-short-rule mv-short-rule--spacious" />

            <div className="mv-para-stack">
              <p className="mv-secondary-para">
                For each of the five Mayuri Veenas, Sandeep ji shall personally perform upon the very piece that is to find its way into its collector&apos;s home.
              </p>
              <p className="mv-secondary-para">
                He shall choose a rare raag, seldom heard in public performances today, and bring it to life upon that particular Mayuri Veena.
              </p>
              <p className="mv-secondary-para mv-para-gold">
                The performance shall be recorded exclusively for its collector, together with Sandeep ji&apos;s personal signature.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FOLD 4: FINAL SCREEN — ONE COMPOSITION, ONE VIEWPORT
          (Left: Bikaner House 4:3 Photograph | Right: Historical Record, Musical Offering, Acquisition Invitation)
          ══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={fold4Ref}
        className="mv-stack-fold mv-final-screen"
        aria-label="Historical Record, Musical Offering, and Collection Invitation"
        style={{
          ...stackedSectionStyle(40),
          position: "relative",
          top: "auto",
        }}
      >
        <OpeningTextureBg />
        <div className="mv-final-grid">
          {/* ── LEFT COLUMN (~43%): Bikaner House 4:3 Photograph ── */}
          <div className="mv-final-left">
            <div className="mv-ambient-glow" aria-hidden="true" />
            <div
              className="mv-photo-frame mv-photo-frame--43"
              onClick={() =>
                setModalImage({
                  src: "/images/veena/DSC00037.JPEG",
                  alt: "Unveiling of the Mayuri Veena at Bikaner House, New Delhi",
                  caption: "Unveiled in collaboration with Bikaner House · New Delhi · 25 July 2026",
                })
              }
              title="Click to view full exhibition photograph"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/veena/DSC00037.JPEG"
                alt="Mayuri Veena Unveiling at Bikaner House"
                className="mv-photo-img"
                loading="lazy"
                decoding="async"
              />
              <div className="mv-expand-badge">Expand Detail<span className="mv-expand-arrow"> ↗</span></div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (~47%): Three Editorial Content Groups ── */}
          <div className="mv-final-right">
            {/* GROUP A — HISTORICAL RECORD */}
            <div className="mv-final-group">
              <span className="mv-final-label">HISTORICAL RECORD</span>
              <h2 className="mv-final-heading">Bikaner House, New Delhi</h2>
              <p className="mv-final-body">
                Unveiled in collaboration with Bikaner House.
              </p>
              <div className="mv-final-meta">
                <span>NEW DELHI</span>
                <span className="mv-final-meta-sep" aria-hidden="true">|</span>
                <span style={{ color: "#dfba73" }}>25 JULY 2026</span>
              </div>
            </div>

            <div className="mv-final-divider" aria-hidden="true" />

            {/* GROUP B — THE MUSICAL OFFERING */}
            <div className="mv-final-group">
              <span className="mv-final-label">A MUSICAL OFFERING FOR EACH COLLECTOR</span>
              <blockquote className="mv-final-offering-quote">
                Each collector shall receive a recording born of their very own Mayuri Veena, a rare musical offering, performed once and preserved for them alone.
              </blockquote>
            </div>

            <div className="mv-final-divider" aria-hidden="true" />

            {/* GROUP C — THE ACQUISITION INVITATION */}
            <div className="mv-final-group">
              <span className="mv-final-label">FIVE PIECES ONLY · WORLDWIDE</span>
              <h3 className="mv-final-heading">A Place in the Collection</h3>
              <p className="mv-final-body" style={{ marginBottom: "clamp(1.35rem, 2.6vh, 1.9rem)" }}>
                For those who wish to know more about the Mayuri Veena and its acquisition, we invite you to begin a personal conversation with House of Swar.
              </p>

              <button
                type="button"
                onClick={handleEnquireClick}
                className="mv-final-cta"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#dfba73"
                  e.currentTarget.style.color = "#0A131D"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "rgba(223, 186, 115, 0.12)"
                  e.currentTarget.style.color = "#F6EFDE"
                }}
              >
                ENQUIRE ABOUT THE MAYURI VEENA
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Shared Editorial Layout & Typography Styles ── */}
      <style jsx>{`
        @media (min-width: 961px) {
          .mv-stack-fold {
            height: 100vh;
            min-height: 100vh;
          }
        }
        .mv-triptych {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 1440px;
          display: grid;
          grid-template-columns: minmax(190px, 260px) minmax(400px, 580px) minmax(190px, 260px);
          column-gap: clamp(1.8rem, 3.6vw, 4.5rem);
          align-items: center;
          justify-content: center;
        }
        .mv-center-col {
          position: relative;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .mv-side-col {
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }
        .mv-left,
        .mv-right {
          text-align: left;
          align-items: flex-start;
          max-width: 260px;
        }
        .mv-opening-story {
          position: relative;
          z-index: 10;
          max-width: 780px;
          width: 100%;
          margin: 0 auto;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: clamp(1.1rem, 2.1vh, 1.45rem);
          padding: clamp(0.4rem, 1vh, 0.85rem) 1.25rem;
        }
        .mv-opening-lead {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.94rem, 1.06vw, 1.04rem);
          line-height: 1.88;
          color: #F6EFDE;
          font-weight: 300;
          margin: 0;
          max-width: 62ch;
        }
        .mv-opening-italic {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.94rem, 1.06vw, 1.04rem);
          line-height: 1.88;
          color: rgba(223, 186, 115, 0.9);
          font-weight: 300;
          margin: 0;
          max-width: 62ch;
        }
        .mv-eyebrow {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 10px;
          letter-spacing: 0.22em;
          color: #F6EFDE;
          text-transform: uppercase;
          font-weight: 500;
          margin-bottom: 1.05rem;
          display: block;
        }
        .mv-triptych-heading {
          font-family: 'Tangerine', cursive;
          font-size: clamp(2.65rem, 3.6vw, 3.45rem);
          font-weight: 700;
          line-height: 1.05;
          color: #dfba73;
          margin: 0;
          text-shadow: 0 4px 24px rgba(0, 0, 0, 0.65), 0 0 35px rgba(223, 186, 115, 0.14);
        }
        .mv-triptych-heading--edition {
          font-size: clamp(2.15rem, 2.75vw, 2.75rem);
          line-height: 1.12;
        }

        .mv-editorial-split {
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(300px, 0.92fr);
          gap: clamp(2.5rem, 5vw, 6rem);
          align-items: center;
          justify-content: space-between;
          max-width: 1260px;
          width: 100%;
          margin: 0 auto;
        }
        .mv-editorial-split--reversed {
          grid-template-columns: minmax(300px, 0.92fr) minmax(0, 1.15fr);
        }
        .mv-text-col--offset {
          padding-left: clamp(1.25rem, 3.5vw, 3.25rem);
          box-sizing: border-box;
        }
        .mv-final-grid {
          max-width: 1360px;
          width: 100%;
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: clamp(3rem, 5.5vw, 5.75rem);
          align-items: center;
        }
        .mv-final-left {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
        }
        .mv-photo-frame--43 {
          aspect-ratio: 3 / 2;
          width: 100%;
          max-width: none;
          max-height: calc(100vh - 180px);
        }
        .mv-final-right {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          text-align: left;
          width: 100%;
          padding-left: 0;
          box-sizing: border-box;
        }
        .mv-final-group {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          width: 100%;
        }
        .mv-final-label {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 9.5px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #F6EFDE;
          font-weight: 500;
          margin-bottom: clamp(0.55rem, 1.05vh, 0.8rem);
          display: block;
        }
        .mv-final-heading {
          font-family: 'Tangerine', cursive;
          font-size: clamp(2.15rem, 2.9vw, 2.75rem);
          font-weight: 700;
          line-height: 1.05;
          color: #dfba73;
          margin: 0 0 clamp(0.45rem, 0.85vh, 0.65rem) 0;
          letter-spacing: 0.01em;
          text-shadow: 0 4px 24px rgba(0, 0, 0, 0.65), 0 0 35px rgba(223, 186, 115, 0.14);
        }
        .mv-final-body {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.86rem, 0.96vw, 0.95rem);
          line-height: 1.78;
          color: #C2CBD6;
          font-weight: 300;
          margin: 0;
          max-width: 54ch;
        }
        .mv-final-meta {
          margin-top: clamp(0.6rem, 1.05vh, 0.8rem);
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 9.5px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #94a3b8;
        }
        .mv-final-meta-sep {
          color: rgba(223, 186, 115, 0.4);
          font-style: normal;
        }
        .mv-final-divider {
          width: 100%;
          height: 1px;
          background: linear-gradient(to right, rgba(223, 186, 115, 0.34), rgba(148, 163, 184, 0.1) 80%, transparent);
          margin: clamp(1.35rem, 2.8vh, 2.1rem) 0;
        }
        .mv-final-offering-quote {
          margin: 0;
          padding: clamp(0.15rem, 0.4vh, 0.35rem) 0;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.92rem, 1.08vw, 1.04rem);
          font-weight: 300;
          line-height: 1.78;
          color: #F6EFDE;
          letter-spacing: 0.012em;
          max-width: 52ch;
        }
        .mv-final-cta {
          align-self: flex-start;
          padding: 11px 24px;
          background-color: rgba(223, 186, 115, 0.12);
          border: 1px solid rgba(223, 186, 115, 0.6);
          border-radius: 2px;
          color: #F6EFDE;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 9.5px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .mv-text-col {
          max-width: 580px;
          display: flex;
          flex-direction: column;
        }
        .mv-visual-col {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
        }
        .mv-ambient-glow {
          position: absolute;
          width: 115%;
          height: 115%;
          border-radius: 50%;
          background: radial-gradient(ellipse at 50% 50%, rgba(223, 186, 115, 0.12) 0%, rgba(10, 19, 29, 0) 70%);
          pointer-events: none;
          z-index: 0;
        }
        .mv-tangerine-heading {
          font-family: 'Tangerine', cursive;
          font-weight: 700;
          font-size: clamp(3.1rem, 5.2vw, 4.7rem);
          line-height: 1.04;
          color: #dfba73;
          margin: 0 0 0.6rem 0;
          letter-spacing: 0.01em;
          text-shadow: 0 4px 24px rgba(0, 0, 0, 0.65), 0 0 35px rgba(223, 186, 115, 0.14);
          transform: rotate(-0.5deg);
          transform-origin: left center;
        }
        .mv-gold-underline {
          margin-top: 0.6rem;
          width: clamp(80px, 12vw, 150px);
          height: 1px;
          background: linear-gradient(to right, #dfba73, rgba(223, 186, 115, 0.1));
        }
        .mv-lead-para {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.94rem, 1.06vw, 1.04rem);
          line-height: 1.84;
          color: #F6EFDE;
          font-weight: 300;
          margin: 0;
          letter-spacing: 0.015em;
          max-width: 48ch;
        }
        .mv-short-rule {
          width: 28px;
          height: 1px;
          background: rgba(223, 186, 115, 0.35);
          margin: clamp(1.15rem, 2.1vh, 1.65rem) 0;
        }
        .mv-short-rule--spacious {
          margin: clamp(1.3rem, 2.4vh, 1.85rem) 0;
        }
        .mv-para-stack {
          display: flex;
          flex-direction: column;
          gap: clamp(0.95rem, 1.8vh, 1.3rem);
        }
        .mv-secondary-para {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: clamp(0.94rem, 1.06vw, 1.04rem);
          line-height: 1.84;
          color: #C2CBD6;
          font-weight: 300;
          margin: 0;
          letter-spacing: 0.015em;
          max-width: 48ch;
        }
        .mv-para-gold {
          color: #dfba73;
        }
        .mv-closing-block {
          margin-top: clamp(1.4rem, 2.4vh, 2rem);
          padding-top: clamp(1.1rem, 1.8vh, 1.5rem);
          position: relative;
          text-align: left;
        }
        .mv-closing-line-rule {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(to right, rgba(223, 186, 115, 0.35), rgba(148, 163, 184, 0.12) 80%, transparent);
        }
        .mv-meta-label {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 9.5px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #94a3b8;
          margin-bottom: 4px;
        }
        .mv-meta-value {
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          font-size: 13.5px;
          color: #F6EFDE;
        }
        .mv-photo-frame {
          position: relative;
          z-index: 1;
          width: 100%;
          border-radius: 3px;
          overflow: hidden;
          border: 1px solid rgba(223, 186, 115, 0.25);
          box-shadow: 0 25px 60px rgba(0, 0, 0, 0.9);
          cursor: zoom-in;
          background-color: #050912;
          aspect-ratio: 3 / 2;
        }
        .mv-photo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.5s ease;
        }
        .mv-photo-frame:hover .mv-photo-img {
          transform: scale(1.025);
        }
        .mv-expand-badge {
          position: absolute;
          bottom: 10px;
          right: 12px;
          background: rgba(10, 19, 29, 0.75);
          padding: 3px 8px;
          border-radius: 2px;
          font-size: 9px;
          letter-spacing: 0.14em;
          color: #dfba73;
          font-family: 'Poppins', sans-serif;
          font-style: italic;
          text-transform: uppercase;
          backdrop-filter: blur(6px);
        }

        @media (max-width: 1023px) {
          .mv-triptych {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1.5rem;
            padding-top: 0.5rem;
            padding-bottom: 0.5rem;
          }
          .mv-center-col {
            order: 2;
            max-width: clamp(320px, 88vw, 560px);
          }
          .mv-left {
            order: 1;
            text-align: center;
            align-items: center;
            max-width: 460px;
          }
          .mv-right {
            order: 3;
            text-align: center;
            align-items: center;
            max-width: 460px;
          }
        }

        @media (max-width: 768px) {
          .mv-stack-fold {
            contain: none !important;
            background-color: #071222 !important;
            background-image: linear-gradient(180deg, #0b1c33 0%, #071222 42%, #040a14 100%) !important;
            opacity: 1 !important;
            min-height: 100dvh !important;
            padding-top: calc(74px + env(safe-area-inset-top, 0px)) !important;
            padding-bottom: 64px !important;
            padding-left: 20px !important;
            padding-right: 20px !important;
            box-shadow: 0 -22px 48px rgba(0, 0, 0, 0.72) !important;
            border-top: 1px solid rgba(223, 186, 115, 0.14) !important;
          }
          .mv-stack-fold:first-of-type {
            box-shadow: none !important;
            border-top: none !important;
            padding-top: calc(82px + env(safe-area-inset-top, 0px)) !important;
            gap: 0 !important;
          }
          .mv-stack-fold:first-of-type .mv-center-col {
            margin-top: 0 !important;
          }
          .mv-stack-fold:first-of-type .mv-triptych {
            gap: 14px !important;
            min-height: calc(100dvh - 82px - env(safe-area-inset-top, 0px) - 22px) !important;
            justify-content: center !important;
          }
          .mv-stack-fold:first-of-type .mv-opening-story {
            margin-top: 0 !important;
            padding-top: 28px !important;
            padding-bottom: 32px !important;
          }
          .mv-stack-fold:last-of-type {
            padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px)) !important;
          }
          .mv-right .mv-eyebrow {
            margin-bottom: 9px !important;
          }
          .mv-triptych-heading--edition {
            margin-top: 0 !important;
          }
          .mv-expand-arrow {
            display: none !important;
          }
          .mv-triptych {
            gap: 20px !important;
          }
          .mv-opening-story {
            margin-top: 28px !important;
            padding-top: 24px !important;
            border-top: 1px solid rgba(223, 186, 115, 0.16) !important;
          }
          .mv-editorial-split,
          .mv-editorial-split--reversed,
          .mv-final-grid {
            gap: 28px !important;
          }
          .mv-final-divider {
            margin: 26px 0 !important;
          }
          .ddm-root {
            touch-action: none;
          }
        }
        @media (max-width: 960px) {
          .mv-editorial-split,
          .mv-editorial-split--reversed,
          .mv-final-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
            max-width: 580px;
          }
          .mv-final-screen {
            position: relative !important;
            top: auto !important;
            min-height: 100vh !important;
            padding-top: calc(80px + 2rem) !important;
            padding-bottom: 3.5rem !important;
          }
          .mv-editorial-split--reversed .mv-text-col {
            order: 1;
          }
          .mv-text-col--offset,
          .mv-final-right {
            padding-left: 0;
          }
          .mv-photo-frame--43 {
            max-width: 100%;
          }
          .mv-editorial-split--reversed .mv-visual-col {
            order: 2;
          }
        }
      `}</style>

      {/* ── Full Photographic Lightbox Modal ── */}
      <AnimatePresence>
        {modalImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setModalImage(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1000,
              backgroundColor: "rgba(10, 19, 29, 0.96)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "clamp(1rem, 4vw, 3rem)",
              cursor: "zoom-out",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: "relative",
                maxWidth: "92vw",
                maxHeight: "82vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={modalImage.src}
                alt={modalImage.alt}
                style={{
                  maxWidth: "100%",
                  maxHeight: "75vh",
                  objectFit: "contain",
                  borderRadius: "2px",
                  border: "1px solid rgba(223, 186, 115, 0.35)",
                  boxShadow: "0 30px 90px rgba(0, 0, 0, 0.95)",
                }}
              />

              {modalImage.caption && (
                <div
                  style={{
                    marginTop: "1rem",
                    fontFamily: "'Poppins', sans-serif",
                    fontStyle: "italic",
                    fontSize: "11px",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#dfba73",
                    textAlign: "center",
                  }}
                >
                  {modalImage.caption}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setModalImage(null)}
              aria-label="Close image modal"
              style={{
                position: "absolute",
                top: "96px",
                right: "28px",
                background: "transparent",
                border: "none",
                color: "#E8DDC8",
                fontSize: "26px",
                cursor: "pointer",
                padding: "8px",
              }}
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
