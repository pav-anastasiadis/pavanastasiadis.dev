// Rulers and the protractor: where they are, what the pen snaps to, and how
// they turn. Pure functions, so they can be tested without a browser.
//
// A ruler has its own axes. `u` runs along its scale and `v` runs across it.
// With the ruler level, u points right and v points down the screen.
/** Canvas units in one centimetre. One canvas unit is one CSS pixel at 100% zoom, and CSS has 96 pixels to the inch. */
export const UNITS_PER_CM = 96 / 2.54;
/** The short ruler is 15 cm long. */
export const SHORT_LENGTH = 15 * UNITS_PER_CM;
function clamp(value, low, high) {
    return Math.min(high, Math.max(low, value));
}
/**
 * How wide a ruler's body is and how big the protractor is, in canvas units.
 * Lengths along a scale are always true canvas lengths. The body is kept a
 * usable size on screen, so it does not shrink to a hairline when zoomed out.
 */
export function sizes(zoom) {
    return {
        thickness: clamp(80 * zoom, 56, 110) / zoom,
        radius: clamp(6 * UNITS_PER_CM * zoom, 150, 330) / zoom,
    };
}
/** A canvas point in the ruler's own axes. */
export function toLocal(ruler, x, y) {
    const dx = x - ruler.x;
    const dy = y - ruler.y;
    const cos = Math.cos(ruler.angle);
    const sin = Math.sin(ruler.angle);
    return [dx * cos + dy * sin, -dx * sin + dy * cos];
}
/** A point in the ruler's own axes as a canvas point. */
export function toCanvas(ruler, u, v) {
    const cos = Math.cos(ruler.angle);
    const sin = Math.sin(ruler.angle);
    return [ruler.x + u * cos - v * sin, ruler.y + u * sin + v * cos];
}
/** True when a canvas point is on the tool's body. */
export function contains(ruler, x, y, zoom) {
    const [u, v] = toLocal(ruler, x, y);
    const { thickness, radius } = sizes(zoom);
    switch (ruler.kind) {
        case "long":
            return Math.abs(v) <= thickness / 2;
        case "short":
            return Math.abs(v) <= thickness / 2 && Math.abs(u) <= SHORT_LENGTH / 2;
        case "protractor":
            return v <= 0 && u * u + v * v <= radius * radius;
    }
}
export function edgesOf(ruler, zoom) {
    const { thickness, radius } = sizes(zoom);
    switch (ruler.kind) {
        case "long":
            return [
                { ruler, type: "line", v: -thickness / 2, min: -Infinity, max: Infinity },
                { ruler, type: "line", v: thickness / 2, min: -Infinity, max: Infinity },
            ];
        case "short":
            return [
                { ruler, type: "line", v: -thickness / 2, min: -SHORT_LENGTH / 2, max: SHORT_LENGTH / 2 },
                { ruler, type: "line", v: thickness / 2, min: -SHORT_LENGTH / 2, max: SHORT_LENGTH / 2 },
            ];
        case "protractor":
            return [
                { ruler, type: "arc", radius },
                { ruler, type: "line", v: 0, min: -radius, max: radius },
            ];
    }
}
/** The angle on the protractor's scale for a point in its axes, in radians from 0 to π. */
function arcAngle(u, v) {
    // Below the base line, the nearest end of the curve is the answer.
    if (v > 0)
        return u >= 0 ? 0 : Math.PI;
    return Math.atan2(-v, u);
}
/** The point on an edge nearest to a canvas point. This is where the pen goes. */
export function snapToEdge(edge, x, y) {
    const [u, v] = toLocal(edge.ruler, x, y);
    if (edge.type === "line")
        return toCanvas(edge.ruler, clamp(u, edge.min, edge.max), edge.v);
    const angle = arcAngle(u, v);
    return toCanvas(edge.ruler, edge.radius * Math.cos(angle), -edge.radius * Math.sin(angle));
}
/**
 * Where a canvas point sits on an edge's scale: canvas units along a straight
 * edge, or degrees round the protractor's curve.
 */
export function positionOnEdge(edge, x, y) {
    const [u, v] = toLocal(edge.ruler, x, y);
    if (edge.type === "line")
        return clamp(u, edge.min, edge.max);
    return (arcAngle(u, v) * 180) / Math.PI;
}
/**
 * The edge a pen stroke starting at this point should follow, or null to draw
 * freely. The pen snaps when it starts within `reach` of an edge, or anywhere
 * on a tool's body, as a real ruler would be in the way.
 */
export function findSnap(rulers, x, y, zoom, reach) {
    let best = null;
    let bestDistance = Infinity;
    for (const ruler of rulers) {
        const onBody = contains(ruler, x, y, zoom);
        for (const edge of edgesOf(ruler, zoom)) {
            const [sx, sy] = snapToEdge(edge, x, y);
            const distance = Math.hypot(sx - x, sy - y);
            if ((onBody || distance <= reach) && distance < bestDistance) {
                best = edge;
                bestDistance = distance;
            }
        }
    }
    return best;
}
/** Turn a ruler to a new angle about a fixed canvas point. Changes the ruler in place. */
export function rotateAbout(ruler, pivotX, pivotY, angle) {
    const turn = angle - ruler.angle;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const dx = ruler.x - pivotX;
    const dy = ruler.y - pivotY;
    ruler.x = pivotX + dx * cos - dy * sin;
    ruler.y = pivotY + dx * sin + dy * cos;
    ruler.angle = angle;
}
/**
 * The angle to show for a tool, in whole degrees, measured the usual way:
 * anticlockwise from level. A ruler reads the same either way round, so it
 * runs from 0 to 179. The protractor runs from 0 to 359.
 */
export function shownAngle(ruler) {
    const turn = ruler.kind === "protractor" ? 360 : 180;
    const degrees = Math.round((-ruler.angle * 180) / Math.PI);
    return ((degrees % turn) + turn) % turn;
}
/**
 * Where a tool's two handles are, in canvas units. The long ruler has no ends,
 * so its handles sit on the part nearest the middle of the screen.
 */
export function handlesOf(ruler, zoom, viewCentreX, viewCentreY) {
    const { radius } = sizes(zoom);
    const reach = 96 / zoom;
    switch (ruler.kind) {
        case "long": {
            const [u] = toLocal(ruler, viewCentreX, viewCentreY);
            const grip = toCanvas(ruler, u, 0);
            return { grip, turn: toCanvas(ruler, u + reach, 0), pivot: grip };
        }
        case "short": {
            const grip = [ruler.x, ruler.y];
            return { grip, turn: toCanvas(ruler, Math.min(reach, SHORT_LENGTH / 2 - 24 / zoom), 0), pivot: grip };
        }
        case "protractor":
            return {
                grip: toCanvas(ruler, 0, -radius * 0.45),
                turn: toCanvas(ruler, radius * 0.6, -radius * 0.22),
                pivot: [ruler.x, ruler.y],
            };
    }
}
/** Pick the spacing for marks: the smallest of `steps` that leaves at least `minGap` between them. */
export function pickStep(steps, sizeOfOne, minGap) {
    for (const step of steps) {
        if (step * sizeOfOne >= minGap)
            return step;
    }
    return steps[steps.length - 1];
}
//# sourceMappingURL=ruler-geometry.js.map