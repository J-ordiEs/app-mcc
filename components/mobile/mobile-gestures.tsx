"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

interface MobileGesturesProps {
  children: React.ReactNode;
  onRefresh?: () => Promise<void> | void;
  refreshThreshold?: number;
  disabled?: boolean;
}

export function MobileGestures({ 
  children, 
  onRefresh, 
  refreshThreshold = 100,
  disabled = false 
}: MobileGesturesProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [startY, setStartY] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled || !onRefresh) return;

    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (container.scrollTop === 0) {
        setStartY(e.touches[0].clientY);
        setIsPulling(true);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isPulling || container.scrollTop > 0) {
        setIsPulling(false);
        setPullDistance(0);
        return;
      }

      const currentY = e.touches[0].clientY;
      const diff = currentY - startY;

      if (diff > 0) {
        e.preventDefault();
        setPullDistance(Math.min(diff, refreshThreshold * 1.5));
      }
    };

    const handleTouchEnd = async () => {
      if (isPulling && pullDistance >= refreshThreshold && onRefresh) {
        setIsRefreshing(true);
        try {
          await onRefresh();
        } catch (error) {
          console.error("Error during refresh:", error);
        }
        setIsRefreshing(false);
      }
      
      setIsPulling(false);
      setPullDistance(0);
      setStartY(0);
    };

    // Eventos táctiles
    container.addEventListener("touchstart", handleTouchStart, { passive: false });
    container.addEventListener("touchmove", handleTouchMove, { passive: false });
    container.addEventListener("touchend", handleTouchEnd);

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isPulling, pullDistance, startY, refreshThreshold, onRefresh, disabled]);

  const refreshProgress = Math.min(pullDistance / refreshThreshold, 1);
  const shouldShowRefresh = pullDistance > 20;

  return (
    <div 
      ref={containerRef}
      className="relative h-full overflow-auto"
      style={{
        transform: isPulling ? `translateY(${Math.min(pullDistance * 0.4, 60)}px)` : undefined,
        transition: isPulling ? "none" : "transform 0.3s ease-out"
      }}
    >
      {/* Indicador de refresh */}
      {(shouldShowRefresh || isRefreshing) && (
        <div 
          className="absolute top-0 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-200"
          style={{
            top: isPulling ? `${Math.max(-40 + pullDistance * 0.4, -40)}px` : "-40px"
          }}
        >
          <div className="bg-primary text-primary-foreground rounded-full p-2 shadow-lg">
            <RefreshCw 
              className={`h-5 w-5 ${isRefreshing || refreshProgress >= 1 ? "animate-spin" : ""}`}
              style={{
                transform: `rotate(${refreshProgress * 180}deg)`
              }}
            />
          </div>
        </div>
      )}

      {children}
    </div>
  );
}

// Hook para detectar swipe gestures
export function useSwipeGesture(
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  minSwipeDistance: number = 50
) {
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const deltaX = touchStart.x - touchEnd.x;
    const deltaY = touchStart.y - touchEnd.y;
    const isHorizontalSwipe = Math.abs(deltaX) > Math.abs(deltaY);

    if (isHorizontalSwipe && Math.abs(deltaX) > minSwipeDistance) {
      if (deltaX > 0) {
        onSwipeLeft?.();
      } else {
        onSwipeRight?.();
      }
    }
  };

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd
  };
}