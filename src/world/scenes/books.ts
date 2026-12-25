import { Group } from "three";
import { add, ball, box, group as cluster, drum, paint } from "../shapes";
import { type Model, mix } from "./scene";

/** Books with a graduation cap on top. */
export function createBooks(): Model {
  const group = new Group();
  add(group, box, paint("#0a13d8"), [90, 0.2, 60], [0, -0.1, 0]);
  const pages = paint("#ffffff");
  const colors = ["#ff7a6b", "#7df3ff", "#4dff88", "#ffe95c"];
  colors.forEach((color, i) => {
    const book = cluster(group, Math.sin(i * 2) * 0.25, 0.5 + i * 1.02, 0);
    book.rotation.y = Math.sin(i * 3.1) * 0.35;
    const cover = paint(color);
    const wide = 5.6 - i * 0.35;
    add(book, box, cover, [wide, 0.12, 4], [0, 0.44, 0]);
    add(book, box, cover, [wide, 0.12, 4], [0, -0.44, 0]);
    add(book, box, cover, [0.16, 1, 4], [-wide / 2, 0, 0]);
    add(book, box, pages, [wide - 0.3, 0.76, 3.8], [0.05, 0, 0]);
  });
  const cap = cluster(group, 0, 5.4, 0);
  const cloth = paint("#8f98ff");
  add(cap, drum, cloth, [1.35, 0.9, 1.35], [0, -0.15, 0]);
  add(cap, box, cloth, [4.1, 0.18, 4.1], [0, 0.36, 0], [0, Math.PI / 4, 0]);
  add(cap, ball, paint("#ffe95c"), [0.16, 0.12, 0.16], [0, 0.5, 0]);
  const cord = paint("#ffe95c", 0.2);
  add(cap, box, cord, [2.5, 0.07, 0.07], [1.25, 0.5, 0]);
  const tassel = cluster(cap, 2.5, 0.48, 0);
  add(tassel, box, cord, [0.07, 1, 0.07], [0, -0.5, 0]);
  add(tassel, drum, cord, [0.17, 0.75, 0.17], [0, -1.3, 0]);
  return {
    group,
    update({ t, seconds, x }) {
      cap.position.y = 5.6 + Math.sin(seconds * 1.2) * 0.22;
      cap.rotation.set(Math.sin(seconds * 0.9) * 0.07, seconds * 0.35, 0.05);
      tassel.rotation.set(Math.sin(seconds * 1.7) * 0.2, 0, -0.25 + Math.sin(seconds * 1.3) * 0.16);
      return {
        target: [0, 3.1, 0],
        size: [8, 7.4],
        yaw: mix(-0.6, 0.6, t) + x * 0.1,
        pitch: mix(0.25, 0.5, t),
      };
    },
  };
}
