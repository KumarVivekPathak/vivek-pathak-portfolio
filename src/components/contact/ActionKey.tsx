"use client";

import { useState } from "react";
import { Html } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import Keycap, { KEY } from "./Keycap";
import { ACTIONS, type ActionId, type KeyDef } from "./keyLayout";
import type { KeyHeatController } from "./useKeyHeat";

type Props = {
  def: KeyDef & { action: ActionId };
  index: number;
  controller: KeyHeatController;
  onAction: (action: ActionId) => void;
  onHoverChange: (action: ActionId | null) => void;
};

/** MAIL / LINKEDIN / GITHUB: tinted, always slightly lit, lifts on hover, acts on click. */
const ActionKey = ({ def, index, controller, onAction, onHoverChange }: Props) => {
  const [hovered, setHovered] = useState(false);
  const meta = ACTIONS[def.action];

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    controller.hover(index);
    setHovered(true);
    onHoverChange(def.action);
  };
  const out = () => {
    if (controller.hovered === index) controller.hover(-1);
    setHovered(false);
    onHoverChange(null);
  };
  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    controller.setPointerDown(index);
    controller.tap(index);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onAction(def.action);
  };

  return (
    <Keycap
      def={def}
      index={index}
      controller={controller}
      tint={meta.color}
      baseGlow={0.22}
      legendSize={0.17}
      onPointerOver={over}
      onPointerOut={out}
      onPointerDown={down}
      onClick={click}
    >
      {hovered && (
        <Html position={[0, KEY.height + 0.55, -0.1]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="block rounded-full border border-line bg-surface/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap text-fg backdrop-blur-sm">
            {meta.tip}
          </span>
        </Html>
      )}
    </Keycap>
  );
};

export default ActionKey;
