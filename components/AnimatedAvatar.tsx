"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import shades from "@/assets/avatar/shades.webp";
import silly from "@/assets/avatar/silly.webp";
import { publicFile, SITE_CONFIG, stripBasePath } from "@/lib/site-config";
import { usePreferences } from "./SitePreferences";
import { attachAvatar } from "./avatarMotion";
import "./avatar.css";

interface AnimatedAvatarProps {
  className: string;
  /** A logo link already provides the interactive element. */
  linked?: boolean;
}

export function AnimatedAvatar(props: AnimatedAvatarProps) {
  if (!SITE_CONFIG.animatedAvatar) {
    return <span className={`avatar-motion ${props.className}`}><img src={publicFile("/avatar.webp")} alt="" /></span>;
  }
  return <InteractiveAvatar {...props} />;
}

function InteractiveAvatar({ className, linked = false }: AnimatedAvatarProps) {
  const { t } = usePreferences();
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef<ReturnType<typeof attachAvatar>>(null);
  const pointer = useRef("");
  const [active, setActive] = useState(false);

  useEffect(() => {
    const element = canvas.current!;
    const controller = attachAvatar(element);
    motion.current = controller;
    const link = linked ? element.closest("a") : null;
    const focus = () => {
      if (link?.matches(":focus-visible")) setActive(true);
    };
    const reset = () => setActive(false);
    link?.addEventListener("focus", focus);
    link?.addEventListener("blur", reset);
    return () => {
      link?.removeEventListener("focus", focus);
      link?.removeEventListener("blur", reset);
      controller?.dispose();
    };
  }, [linked]);

  useEffect(() => {
    motion.current?.setActive(active);
    if (!active) return;
    const dismiss = (event: globalThis.PointerEvent) => {
      if (!canvas.current?.parentElement?.contains(event.target as Node)) setActive(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);

  const behavior = {
    className: `avatar-motion ${className}`,
    "data-active": active,
    onPointerEnter(event: PointerEvent) {
      if (event.pointerType === "mouse") setActive(true);
    },
    onPointerLeave(event: PointerEvent) {
      if (event.pointerType === "mouse") setActive(false);
    },
    onPointerDown(event: PointerEvent) {
      pointer.current = event.pointerType;
    },
    onClick(event: MouseEvent) {
      if (event.detail !== 0 && pointer.current === "mouse") return;
      // A tap on the home page can play the effect without resetting its URL.
      // Other logo clicks retain normal navigation, including scroll-to-top.
      if (linked) {
        if (stripBasePath(location.pathname) !== "/" || window.scrollY > 1) return;
        event.preventDefault();
      }
      setActive((value) => !value);
    },
  };

  const portrait = (
    <>
      <img src={active ? silly.src : shades.src} alt="" draggable={false} />
      <canvas ref={canvas} aria-hidden="true" width="1" height="1" />
    </>
  );

  if (linked) return <span {...behavior}>{portrait}</span>;
  return (
    <button
      {...behavior}
      type="button"
      aria-label={t(`切换 ${SITE_CONFIG.author} 的墨镜头像`, `Toggle ${SITE_CONFIG.author}’s sunglasses`)}
      aria-pressed={active}
      onBlur={() => setActive(false)}
    >
      {portrait}
    </button>
  );
}
