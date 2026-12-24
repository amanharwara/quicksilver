export function extendSelectionByCharToLeft() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("extend", "left", "character");
}

export function extendSelectionByCharToRight() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("extend", "right", "character");
}

export function extendSelectionByWordToRight() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("extend", "right", "word");
}

export function extendSelectionByWordToLeft() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("extend", "left", "word");
}

export function extendSelectionToLineAbove() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("extend", "left", "line");
}

export function extendSelectionToLineBelow() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("extend", "right", "line");
}

export function extendSelectionToLeftBySentence() {
  const selection = getSelection();
  if (!selection) return;
  if (import.meta.env.BROWSER === "firefox") {
    extendSelectionBySentence(selection, "left");
    return;
  }
  selection.modify("extend", "left", "sentence");
}

export function extendSelectionToRightBySentence() {
  const selection = getSelection();
  if (!selection) return;
  if (import.meta.env.BROWSER === "firefox") {
    extendSelectionBySentence(selection, "right");
    return;
  }
  selection.modify("extend", "right", "sentence");
}

// Firefox's Selection.modify does not implement sentence granularity. Segment
// rendered text instead, retaining DOM positions so inline markup does not split
// sentences and Selection.extend preserves the original selection anchor.
function extendSelectionBySentence(
  selection: Selection,
  direction: "left" | "right",
) {
  const { focusNode, focusOffset } = selection;
  if (!focusNode) return;

  const root = focusNode.getRootNode();
  const contentRoot = root === document ? document.body : root;
  if (!contentRoot) return;

  const textNodes: { node: Text; start: number; end: number }[] = [];
  let text = "";
  let focusIndex: number | undefined;
  const lineEnds: number[] = [];

  function lineBreak(stopBefore = true) {
    if (text.length > 0 && !text.endsWith("\n")) {
      if (stopBefore) lineEnds.push(text.length);
      text += "\n";
    }
  }

  function collect(node: Node) {
    if (node instanceof Text) {
      if (/^\s*$/.test(node.data)) {
        const range = document.createRange();
        range.selectNodeContents(node);
        if (range.getClientRects().length === 0) return;
      }
      if (node === focusNode) focusIndex = text.length + focusOffset;
      if (node.length > 0) {
        textNodes.push({
          node,
          start: text.length,
          end: text.length + node.length,
        });
        const whiteSpace =
          node.parentElement && getComputedStyle(node.parentElement).whiteSpace;
        text +=
          whiteSpace === "normal" || whiteSpace === "nowrap"
            ? node.data.replace(/[\t\n\r\f]/g, " ")
            : node.data;
      }
      return;
    }

    let isBlock = false;
    if (node instanceof Element) {
      if (node.matches("script,style,noscript,template")) return;
      const style = getComputedStyle(node);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.userSelect === "none"
      ) {
        return;
      }
      if (node.tagName === "BR") {
        lineBreak(false);
        return;
      }
      isBlock = ![
        "inline",
        "inline-block",
        "inline-flex",
        "inline-grid",
        "contents",
      ].includes(style.display);
      if (isBlock) lineBreak();
    }

    for (let i = 0; i <= node.childNodes.length; i++) {
      if (node === focusNode && i === focusOffset) focusIndex = text.length;
      const child = node.childNodes[i];
      if (child) collect(child);
    }
    if (isBlock) lineBreak();
  }

  collect(contentRoot);
  if (focusIndex === undefined || textNodes.length === 0) return;

  const segmenter = new Intl.Segmenter(undefined, {
    granularity: "sentence",
  });
  const boundaries = [0];
  for (const segment of segmenter.segment(text)) {
    boundaries.push(segment.index + segment.segment.length);
  }
  // Stop at the end of a paragraph before moving into the next one.
  if (direction === "right") {
    for (const lineEnd of lineEnds) boundaries.push(lineEnd);
  }

  let target = focusIndex;
  for (const boundary of boundaries) {
    if (direction === "left" && boundary < focusIndex) {
      if (target === focusIndex || boundary > target) target = boundary;
    } else if (direction === "right" && boundary > focusIndex) {
      if (target === focusIndex || boundary < target) target = boundary;
    }
  }
  if (target === focusIndex) return;
  const position = textNodes.find(({ end }) => end >= target) ?? textNodes.at(-1)!;
  selection.extend(
    position.node,
    Math.max(0, Math.min(target - position.start, position.node.length)),
  );
}

export function moveSelectionToLeftBySentence() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "left", "sentence");
}

export function moveSelectionToRightBySentence() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "right", "sentence");
}

export function moveSelectionToLineAbove() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "left", "line");
}

export function moveSelectionToLineBelow() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "right", "line");
}

export function moveSelectionByWordToLeft() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "left", "word");
}

export function moveSelectionByCharToLeft() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "left", "character");
}

export function moveSelectionByCharToRight() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "right", "character");
}

export function moveSelectionByWordToRight() {
  const selection = getSelection();
  if (!selection) return;
  selection.modify("move", "right", "word");
}

export function collapseSelectionToEnd() {
  const selection = getSelection();
  if (!selection) return;
  selection.collapse(selection.focusNode, selection.focusOffset);
}

export function selectCurrentParagraph() {
  const selection = getSelection();
  if (!selection || !selection.anchorNode) return;
  const node = selection.anchorNode;
  const paragraph = node.parentElement?.closest("p,div");
  if (paragraph) {
    selection.selectAllChildren(paragraph);
  }
}

export function selectCurrentWord() {
  const selection = getSelection();
  if (!selection) return;
  if (selection.isCollapsed) {
    selection.modify("move", "left", "word");
  }
  selection.modify("extend", "right", "word");
}
