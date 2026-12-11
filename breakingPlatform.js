
import Platform from "./platform.js";

export default class BreakingPlatform extends Platform {
    constructor(x, y, w, img) {
        super(x, y, w);
        this.broken = false;
        this.img = img;
    }

    show() {
        if (!this.broken) {
            image(this.img, this.x, this.y, this.w, 25)
        }
    }

    break() {
        this.broken = true;
    }
}
