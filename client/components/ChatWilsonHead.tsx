"use client";

import { Suspense, forwardRef, useEffect, useState } from "react";
import Image from "next/image";
import { Canvas, events } from "@react-three/fiber";
import WilsonFloatingHead from "@/components/three/WilsonFloatingHead";
import type { HeadMood } from "@/components/three/headMorphs";
import { canCreateWebGL } from "@/utils/canCreateWebGL";
import { cn } from "@/utils/cn";

export interface ChatWilsonHeadProps {
	mood: HeadMood;
	talking?: boolean;
	look?: "pointer" | "aside" | "front";
	size?: "launcher" | "header" | "stage" | "companion";
	label: string;
	onPoke?: () => void;
	onClick?: () => void;
	ariaExpanded?: boolean;
	className?: string;
}

const SIZE_CLASS = {
	launcher: "h-[88px] w-[72px]",
	header: "h-14 w-12",
	stage: "h-[148px] w-[120px] [@media(max-height:820px)]:h-[100px] [@media(max-height:820px)]:w-[82px]",
	companion: "h-[128px] w-[104px]",
} as const;

const SIZE_CAMERA = {
	launcher: { position: [0, 0.06, 3.05] as [number, number, number], fov: 32 },
	header: { position: [0, 0.02, 3.35] as [number, number, number], fov: 32 },
	stage: { position: [0, 0.04, 3.15] as [number, number, number], fov: 32 },
	companion: { position: [0, 0.04, 3.05] as [number, number, number], fov: 32 },
} as const;

const ChatWilsonHead = forwardRef<HTMLButtonElement, ChatWilsonHeadProps>(
	function ChatWilsonHead(
		{
			mood,
			talking = false,
			look = "pointer",
			size = "header",
			label,
			onPoke,
			onClick,
			ariaExpanded,
			className,
		},
		ref,
	) {
		const [webgl, setWebgl] = useState(false);

		useEffect(() => {
			setWebgl(canCreateWebGL());
		}, []);

		const frame = (
			<div
				data-chat-head
				data-head-mood={mood}
				className={cn("relative shrink-0", SIZE_CLASS[size], className)}
			>
				{webgl ? (
					<Canvas
						camera={SIZE_CAMERA[size]}
						dpr={[1, 1.5]}
						gl={{ antialias: true, alpha: true }}
						events={(state) => ({ ...events(state), enabled: false })}
						style={{ background: "transparent", pointerEvents: "none" }}
					>
						<Suspense fallback={null}>
							<ambientLight intensity={0.9} />
							<directionalLight position={[2, 3, 4]} intensity={1.05} />
							<WilsonFloatingHead
								mood={mood}
								talking={talking}
								look={
									size === "header" || size === "companion" ? "front" : look
								}
								bob={size !== "header"}
							/>
						</Suspense>
					</Canvas>
				) : (
					<Image
						src="/Wilson.png"
						alt=""
						width={size === "stage" || size === "companion" ? 96 : 40}
						height={size === "stage" || size === "companion" ? 96 : 40}
						className={cn(
							"mx-auto rounded-full object-cover",
							size === "stage" || size === "companion"
								? "mt-6 h-20 w-20"
								: "h-10 w-10",
						)}
					/>
				)}
			</div>
		);

		const handleClick = onClick ?? onPoke;
		if (!handleClick) {
			return (
				<div aria-hidden className="inline-flex">
					{frame}
				</div>
			);
		}

		return (
			<button
				ref={ref}
				type="button"
				onClick={handleClick}
				aria-label={label}
				aria-expanded={ariaExpanded}
				aria-haspopup={onClick ? "dialog" : undefined}
				className="inline-flex rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
			>
				{frame}
			</button>
		);
	},
);

export default ChatWilsonHead;
