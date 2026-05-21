import arrowLeftSvg from "@phosphor-icons/core/assets/regular/arrow-left.svg";
import arrowsInSvg from "@phosphor-icons/core/assets/regular/arrows-in.svg";
import arrowsOutSvg from "@phosphor-icons/core/assets/regular/arrows-out.svg";
import arrowUpSvg from "@phosphor-icons/core/assets/regular/arrow-up.svg";
import downloadSimpleSvg from "@phosphor-icons/core/assets/regular/download-simple.svg";
import chatCircleSvg from "@phosphor-icons/core/assets/regular/chat-circle.svg";
import chatsSvg from "@phosphor-icons/core/assets/regular/chats.svg";
import dotsThreeSvg from "@phosphor-icons/core/assets/regular/dots-three.svg";
import houseSvg from "@phosphor-icons/core/assets/regular/house.svg";
import paperclipSvg from "@phosphor-icons/core/assets/regular/paperclip.svg";
import paperPlaneTiltSvg from "@phosphor-icons/core/assets/regular/paper-plane-tilt.svg";
import robotSvg from "@phosphor-icons/core/assets/regular/robot.svg";
import smileySvg from "@phosphor-icons/core/assets/regular/smiley.svg";
import xSvg from "@phosphor-icons/core/assets/regular/x.svg";

const ICON_SVGS: Record<string, string> = {
  x: xSvg,
  home: houseSvg,
  messages: chatsSvg,
  chat: chatCircleSvg,
  back: arrowLeftSvg,
  send: paperPlaneTiltSvg,
  "arrow-up": arrowUpSvg,
  attach: paperclipSvg,
  smile: smileySvg,
  more: dotsThreeSvg,
  bot: robotSvg,
  "arrows-out": arrowsOutSvg,
  "arrows-in": arrowsInSvg,
  download: downloadSimpleSvg,
};

const parser = new DOMParser();

export function icon(name: string, size = 20): SVGElement {
  const raw = ICON_SVGS[name];
  if (!raw) {
    return document.createElementNS("http://www.w3.org/2000/svg", "svg");
  }
  const doc = parser.parseFromString(raw, "image/svg+xml");
  const svg = doc.documentElement;
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("class", "phosphor");
  svg.setAttribute("aria-hidden", "true");
  return document.importNode(svg, true) as unknown as SVGElement;
}

export function fillIcon(el: Element, name: string, size?: number): void {
  const px = size ?? (Number(el.getAttribute("data-size")) || 20);
  el.replaceChildren(icon(name, px));
}

export function applyIcons(root: ParentNode): void {
  root.querySelectorAll("[data-icon]").forEach((slot) => {
    const name = slot.getAttribute("data-icon");
    if (name) fillIcon(slot, name);
  });
}
