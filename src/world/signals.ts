/** The few things the page tells the 3D world. Plain values, because the world reads them every frame. */
export const signals = {
  /** The skill the visitor points at, or -1. */
  skill: -1,
  /** When a message was sent, from `performance.now()`. */
  sentAt: Number.NEGATIVE_INFINITY,
  motion: true,
  /** True once the visitor has switched the board on. */
  power: false,
};
