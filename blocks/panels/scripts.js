import "./styles.scss";
import BlockParent from "../../assets/js/blocks/BlockParent";
import BlockEvents from "../../assets/js/blocks/BlockEvents";
import { gsap, ScrollTrigger } from "gsap/all";

gsap.registerPlugin(ScrollTrigger);

const blockName = "panels";

class Panels extends BlockParent {
    constructor(element) {
        super(element);
        this.element = element;
        this.init();
    }

    init() {
        this.panels = [...this.element.querySelectorAll("[data-panels-panel]")];
        const admin = document.body.classList.contains("wp-admin");
        if (this.panels.length < 2 || admin || this.reduced) return;
        this.lastWidth = window.innerWidth;
        this.build();
    }

    vh() {
        return Math.round(window.visualViewport?.height || window.innerHeight);
    }

    build() {
        this.teardown();
        this.measure();
        this.element.classList.add("is-pinned");

        const slides = this.panels.slice(1);
        gsap.set(slides, { xPercent: 110 });

        this.tl = gsap.timeline({
            scrollTrigger: {
                trigger: this.element,
                start: "top top",
                end: "bottom bottom",
                scrub: true,
                invalidateOnRefresh: true,
                onRefresh: () => this.measure(),
            },
        });

        slides.forEach((panel, i) => {
            this.tl.to(panel, { xPercent: 0, ease: "none", duration: 1 }, i);
        });

        this.tl.to({}, { duration: 1 });
    }

    measure() {
        this.element.style.setProperty("--pin-vh", this.vh() + "px");
        this.element.style.setProperty("--panel-count", this.panels.length);
        let max = 0;
        this.panels.forEach((p) => {
            const cs = getComputedStyle(p);
            const padY =
                parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
            const c = p.querySelector(".panels__content");
            const h = (c ? c.scrollHeight : 0) + padY;
            if (h > max) max = h;
        });
        if (max > 0)
            this.element.style.setProperty("--panel-h", Math.ceil(max) + "px");
    }

    teardown() {
        this.tl?.scrollTrigger?.kill();
        this.tl?.kill();
        this.tl = null;
        this.element.classList.remove("is-pinned");
        this.element.style.removeProperty("--panel-h");
        this.element.style.removeProperty("--pin-vh");
        this.element.style.removeProperty("--panel-count");
        if (this.panels) gsap.set(this.panels, { clearProps: "transform" });
    }

    resize() {
        if (window.innerWidth === this.lastWidth) return;
        this.lastWidth = window.innerWidth;
        this.destroy();
        this.init();
    }

    update() {
        this.destroy();
        this.init();
    }

    destroy() {
        this.teardown();
    }
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        () => new BlockEvents(blockName, Panels),
    );
} else {
    new BlockEvents(blockName, Panels);
}
