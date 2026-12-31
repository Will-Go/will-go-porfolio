import type Lenis from "lenis";
import Snap from "lenis/snap";

const NAVIGATION = "navigation";

/** Snap that ignores taps and yields to navigation started from a link. */
export class SectionSnap extends Snap {
  private instance: Lenis;
  private hasGesture = false;

  constructor(...args: ConstructorParameters<typeof Snap>) {
    super(...args);
    this.instance = args[0];
    this.instance.off("virtual-scroll", this.onSnapDebounced);
    this.instance.on("virtual-scroll", (data) => {
      const { type, target } = data.event;
      if (type === "touchstart") {
        this.hasGesture = false;
        return;
      }
      // Scrolling inside a dialog or panel is not a page gesture.
      if (target instanceof Element && target.closest("[data-lenis-prevent]")) {
        return;
      }
      if (data.deltaY !== 0) {
        this.hasGesture = true;
        if (type !== "touchend") this.instance.userData = {};
      }
      if (this.hasGesture) this.onSnapDebounced(data);
    });
  }

  goTo(index: number) {
    if (this.instance.userData.initiator === NAVIGATION) return;
    super.goTo(index);
  }
}

export function scrollToSection(lenis: Lenis, sectionId: string) {
  lenis.scrollTo(`#${sectionId}`, {
    duration: 1.2,
    easing: (t: number) => 1 - (1 - t) ** 3,
    userData: { initiator: NAVIGATION },
  });
}
