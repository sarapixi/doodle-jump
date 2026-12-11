import Platform from "./platform.js";
import MovingPlatform from "./movingPlatform.js";
import Player from "./player.js";
import BreakingPlatform from "./breakingPlatform.js";

let backgroundImg;
let loseImg;
let climb = 0;
let best = 0;
let state = "ready";
let pads;
let player;
let playerImages;
let cloudImg;

const CAMERA_LINE = 260;

window.preload = function () {
    backgroundImg = loadImage("assets/background.png");
    loseImg = loadImage("assets/stawbergy.png");
    cloudImg = loadImage("assets/cloud.png");

    playerImages = {
        standing: loadImage("assets/standing.png"),
        jumping: loadImage("assets/jumping.png"),
        left: loadImage("assets/left.png"),
        right: loadImage("assets/right.png")
    };
};

window.setup = function () {
    createCanvas(360, 600);
    resetGame();
};

window.draw = function() {
    if (state === "playing") {
        updateGame();
    }

    // Game over screen
    if (state === "over") {
        background("#f8dce8");

        let imgSize = 360;
        let imgX = (width - imgSize) / 2;
        let imgY = 20;

        imageMode(CORNER);
        image(loseImg, imgX, imgY, imgSize, imgSize);

        textAlign(CENTER, CENTER);
        textStyle(BOLD);
        textSize(34);
        stroke("#bd7894");
        strokeWeight(3);
        fill("white");
        text("YOU LOSE", width / 2, imgY + 255);

        noStroke();
        textSize(16);
        fill("#000000");
        text("SPACE TO TRY AGAIN", width / 2, imgY + imgSize + 35);

        noStroke();
        fill("#000000");
        textSize(16);
        text("Score: " + floor(climb), width / 2, imgY + imgSize + 70);
        text("Best: " + best, width / 2, imgY + imgSize + 95);

        return;
    }

    // Normal game screen
    background(240);
    imageMode(CORNER);
    image(backgroundImg, 0, 0, width, height);

    for (const pad of pads) {
        pad.show();
    }

    player.show();

    drawHud();
};



//scoreboard
function drawHud() {
    textAlign(LEFT, TOP);
    fill("black");
    textSize(16);

    text("score: " + floor(climb), 20, 28);
    text("Best: " + best, 20, 48);

if (state === "ready") {
    text("press Space to start", 106, 240);
}

if (state === "over") {
    text("Game Over", 135, 210);
    text("Press Space to try again", 100, 240);
}
}
//start the game with space
window.keyPressed = function(event) {
    if (event.code === "Space" && !event.repeat && state !== "playing") {
        resetGame();
        state = "playing";
    }
     if (["ArrowLeft", "ArrowRight", "Space"]
        .includes(event.code)) {
        return false;
        }
};

//reset the game
function resetGame() {
    player = new Player(180, 440, playerImages);
    pads = [new Platform(125, 578, 110)];
    fillAbove();
    climb = 0;
}
//paltform
function fillAbove() {
    let top = pads[pads.length - 1];
    while (top.y > -30) {
        let x = constrain(
            top.x + random(-100, 100),
            8, width - 96
        );
        let y = top.y - random(64, 100);
        let chance = random();

        if (chance < 0.2) {
            top = new BreakingPlatform(x, y, 88, cloudImg);
        } 
        else if (chance < 0.4) {
            top = new MovingPlatform(x, y, 88);
        } 
        else {
            top = new Platform(x, y, 88);
        }

        pads.push(top);
    }

}







function scrollIfNeeded() {

    if (player.y < CAMERA_LINE) {

        let shift = CAMERA_LINE - player.y;

        player.y = CAMERA_LINE;

        for (const pad of pads) {
            pad.y += shift;
        }

        climb += shift;

        best = max(best, floor(climb));
    }
}


// Update the game
function updateGame() {

    // Move moving platforms
    for (const pad of pads) {
        if (pad instanceof MovingPlatform) {
            pad.move();
        }
    }

    // Move the player
    const oldFoot = player.move();

    // Check landing
    let landing = null;

    for (const pad of pads) {
        if (pad.catches(player, oldFoot)) {
            landing = pad;
        }
    }

    if (landing !== null) {
    if (landing instanceof BreakingPlatform) {
        landing.break();
    }

    player.bounce(landing);
    }

    // Scroll the scene
    scrollIfNeeded();

    // Generate new platforms
    fillAbove();

    // Remove old platforms
    pads = pads.filter(pad => 
    pad.y < height + 24 && 
    !(pad instanceof BreakingPlatform && pad.broken)
);

    // Detect game over
    if (player.y > height) {
        state = "over";
    }
}