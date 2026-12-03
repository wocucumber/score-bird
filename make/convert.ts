type Vector2 = [number, number];
interface Section {
  title: number | string,
  nextLine: boolean,
  items: Question[]
}
interface Question {
  q: string | number,
  param: string,
  start: string,
  end: string,
  id: number,
  children: ChildQuestion[],
  answer: string,
  scoring_desc: string,
  point: null | number,
  ignore_dashed_line: boolean,
  no_line: boolean
}
interface ChildQuestion extends Question {
  parent: number,
  child: true
}

const BORDER_COLOR: string = "#000";
const FILL_COLOR: string = "#fff";
const TEXT_COLOR: string = "#000";
const KIJUTSU: string = "k";
const TONARIHE: Symbol = Symbol();
const SMALL_EXPRESSION_REPLACE_STRING: string = "###";
const FONT_FAMILY = "Noto Sans JP, sans-serif";
const SIZES = Object.freeze({
  section: 50,
  small: 40,
  inside: 30,
  height: 40,
  border: 2
});
const WIDTHES = Object.freeze({
  small: SIZES.height * 2,
  medium: SIZES.height * 4.5,
  large: SIZES.height * 6.5
});
const FONTSIZES = Object.freeze({
  section: 20,
  small: 14,
  start_end: 10
});
const TITLES = Object.freeze({
  min_height: 60
});
const FOOTER = Object.freeze({
  height: 60
});
const POINT_BOX = Object.freeze({
  width: 50,
  height: 50,
  offset_x: 5,
  offset_y: 5,
  text_offset_x: 2,
  text_offset_y: 2,
  font_size: 8,
  line_offset_x: 5,
  line_offset_y: 5,
  line_width: 1.5
});
const NAME_BOX = Object.freeze({
  width: 180,
  height: 40,
  offset_x: 10,
  offset_y: 10,
  font_size: 12,
  text_offset: 5
});

const STROKE_DATA = {
  color: BORDER_COLOR,
  width: SIZES.border
};
const STROKE_DASHARRAY = "3";
const RECT_LEFT_TEXT_PADDING = FONTSIZES.start_end / 2;
const MAX_WIDTH = SIZES.section + SIZES.small + WIDTHES.large + SIZES.border + SIZES.inside * 2;

let cells: {answers: [string, Vector2, Vector2, number][], point?: [Vector2, Vector2], size: Vector2, normalH: number} = {
  answers: [],
  size: [0, 0],
  normalH: 0
};
let secMaxX = 0;

interface RectText {
  text: string,
  horizontal: "left" | "right" | "center",
  vertical: "top" | "middle" | "bottom",
  fontFamily?: string,
  fontSize: number
}
function getRectPos_X(x: number, textW: number, boxW: number, text: RectText) {
  if (text.horizontal == "left")
    return x + RECT_LEFT_TEXT_PADDING;
  else if (text.horizontal == "right")
    return x + boxW - textW - RECT_LEFT_TEXT_PADDING;
  else if (text.horizontal == "center")
    return x + (boxW - textW) / 2

  throw new Error("Unknown horizontal: "+text.horizontal);
}
function getRectPos_Y(y: number, textH: number, boxH: number, kijutsuLines: undefined | number, text: RectText) {
  if (kijutsuLines == undefined || kijutsuLines < 1 || text.vertical == "middle")
    return y + (boxH - textH) / 2;

  if (text.vertical == "top")
    return y + (boxH / kijutsuLines - textH) / 2;
  if (text.vertical == "bottom")
    return y + boxH - (boxH / kijutsuLines - textH) / 2;

  throw new Error("Unknown vertical: "+text.vertical);
}
function rect(svg: import("@svgdotjs/svg.js").Svg, location: Vector2, size: Vector2, {
  texts=[],
  kijutsuLines
}: {texts: RectText[], kijutsuLines?: number}) {
  secMaxX = Math.max(location[0]+size[0], secMaxX);

  svg.rect(...size).stroke(STROKE_DATA).fill(FILL_COLOR).move(...location);

  for (const text of texts) {
    const t = svg.text(text.text).fill(TEXT_COLOR).font({
      size: text.fontSize,
      family: text.fontFamily ?? FONT_FAMILY,
    });

    const box = t.bbox();
    const w = box.w;
    const h = box.h;

    t.move(getRectPos_X(location[0], w, size[0], text),
      getRectPos_Y(location[1], h, size[1], kijutsuLines, text))
  }

  return {
    registerCell(name: string, moves: Vector2, point: number) {
      cells.answers.push([name, location.map((e, i) => e + moves[i]) as Vector2, location.map((_, i) => size[i]) as Vector2, point]);
    }
  };
}
function getWidthFromParam(param: string) {
  if (!param) return WIDTHES.medium;

  if (param == "s") return WIDTHES.small;
  if (param == "m") return WIDTHES.medium;
  if (param == "l") return WIDTHES.large;
  if (isKijutsu(param)) return WIDTHES.large;

  // alert("文字サイズ:"+param+"は知りません");

  return WIDTHES.medium;
}
function isKijutsu(param: string) {
  return param?.startsWith(KIJUTSU);
}
function getTexts4Rect(q: Question, rectName: string | undefined) {
  const res: RectText[] = [];

  if (!q.no_line)
    rectName = undefined;

  if ((typeof q.start == "string" && q.start != "") || rectName)
    res.push({
      text: ((typeof rectName == "string" && rectName != "") ? (rectName + " ") : "") + (q.start ?? ""),
      horizontal: "left",
      vertical: "top",
      fontSize: (typeof rectName == "string" && rectName != "") ? FONTSIZES.small : FONTSIZES.start_end
    });
  if (typeof q.end == "string" && q.end != "")
    res.push({
      text: q.end,
      horizontal: "right",
      vertical: "bottom",
      fontSize: FONTSIZES.start_end  
    });

  return res;
}
function renderOneRect(svg: import("@svgdotjs/svg.js").Svg, q: Question, x: number, y: number, moves: Vector2, rectName: string, rectFullName: string, type: "small" | "inside") {
  const num = q.param.startsWith(KIJUTSU) ?  Number(q.param.replace(KIJUTSU, "")) : undefined;
  // 解答枠

  console.log(rectFullName, q.no_line);

  if (!q.no_line)
    rect(svg, [x, y], [SIZES[type], SIZES.height * (num ?? 1)], {
      kijutsuLines: num,
      texts: [{
        fontSize: FONTSIZES.small,
        horizontal: "center",
        vertical: "middle",
        text: rectName
      }]
    });

  const newX = x + ((!q.no_line) ? SIZES[type] : 0);
  rect(svg, [newX, y], [getWidthFromParam(q.param), SIZES.height * (num ?? 1)], {
    kijutsuLines: num,
    texts: getTexts4Rect(q, rectName)
  }).registerCell(rectFullName, moves, q.point ?? 0);

  if (num != undefined && !q.ignore_dashed_line)
    for (let i = 0; i < num - 1; i ++) {
      // 点線
      svg.line([newX, y + (i + 1) * SIZES.height, newX + getWidthFromParam(q.param), y + (i + 1) * SIZES.height]).fill(FILL_COLOR).stroke({
        ...STROKE_DATA,
        dasharray: STROKE_DASHARRAY
      });
    }

  return num;
}
function convert(sections: (Section | Symbol)[], option: {
  title: string,
  title_font_size: number,
  name: boolean,
  point: boolean,
  point_sum: number,
  show_max_point: boolean,
  small_expression: string
}) {
  function getSmallExpression(num: number | string) {
    return (option.small_expression ?? "("+SMALL_EXPRESSION_REPLACE_STRING+")").replace(SMALL_EXPRESSION_REPLACE_STRING, num.toString())
  }

  const TITLE_HEIGHT = option.title?.length > 0 ? Math.floor(Math.max(option.title_font_size * 1.3, TITLES.min_height)) : 0;

  /// @ts-ignore
  const result: import("@svgdotjs/svg.js").Svg = SVG();
  // result.width(1000).height(500)

  cells = {
    answers: [],
    size: [0, 0],
    normalH: 0
  };

  let maxYSum = 0;

  const BASE_Y = option.title?.length > 0 ? TITLE_HEIGHT : 0;

  let ySum = SIZES.border / 2;
  let zurashiX = 0;
  secMaxX = 0;
  for (const sec of sections) {
    // console.log(sec);

    if (sec == TONARIHE) {
      maxYSum = Math.max(ySum, maxYSum);
      ySum = SIZES.border / 2;
      // console.log(secMaxX, zurashiX);
      // console.log(secMaxX - zurashiX);
      zurashiX += (secMaxX - zurashiX) + SIZES.inside;
      secMaxX = 0;
      continue;
    }
    if (typeof sec == "symbol" || !("title" in sec)) continue;

    const r: import("@svgdotjs/svg.js").Svg = result.nested();
    
    const baseY = BASE_Y + SIZES.border / 2;
    let y = 0;
    const baseX = zurashiX + SIZES.section + 1;


    for (const q of sec.items) {
      let moves: Vector2 = [SIZES.border / 2, ySum];

      if (q.children) {
        const beforeY = y;
        for (const child of q.children) {
          if (isKijutsu(child.param)) {
            const num = renderOneRect(r, child, baseX + SIZES.small, baseY + y, moves, child.q.toString(), "["+sec.title+"]"+getSmallExpression(q.q)+child.q, "inside");
            y += SIZES.height * (num ?? 0);
          } else {
            renderOneRect(r, child, baseX + SIZES.small, baseY + y, moves, child.q.toString(), "["+sec.title+"]"+getSmallExpression(q.q)+child.q, "inside");
            y += SIZES.height;
          }
        }
        rect(r, [baseX, baseY + beforeY], [SIZES.small, y - beforeY], {
          texts: [{
            text: getSmallExpression(q.q),
            fontSize: FONTSIZES.small,
            horizontal: "center",
            vertical: "middle"
          }]
        });
      } else {
        if (isKijutsu(q.param)) {
          const num = renderOneRect(r, q, baseX, baseY + y, moves, getSmallExpression(q.q), "["+sec.title+"]"+getSmallExpression(q.q), "small")
          y += SIZES.height * (num ?? 1);
        } else {
          // 解答欄
          renderOneRect(r, q, baseX, baseY + y, moves, getSmallExpression(q.q), "["+sec.title+"]"+getSmallExpression(q.q), "small");
          y += SIZES.height;
        }
      }
    }

    rect(r, [baseX - SIZES.section, baseY], [SIZES.section, y], {
      texts: [{
        text: sec.title.toString(),
        fontSize: FONTSIZES.section,
        horizontal: "center",
        vertical: "middle"
      }]
    });

    r.move(SIZES.border / 2, ySum);
    ySum += y + SIZES.section / 2;

  }
  maxYSum = Math.max(ySum, maxYSum) + BASE_Y;
  
  zurashiX += secMaxX - zurashiX + SIZES.border + 1;


  if (option.title?.length > 0) {
    const t = result.text(option.title).fill(TEXT_COLOR).font({
      size: option.title_font_size,
      family: "Noto Sans JP, sans-serif",
    });
    const box = t.bbox();
    const w = box.w;
    const h = box.h;
    t.move(zurashiX / 2 - w / 2, TITLE_HEIGHT / 2 - h / 2);
  }

  if (option.point) {
    result.rect(POINT_BOX.width, POINT_BOX.height).stroke(STROKE_DATA).fill(FILL_COLOR)
      .move(zurashiX - POINT_BOX.width - POINT_BOX.offset_x,
            maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y);


    if (option.show_max_point) {
      const t = result.text(option.point_sum.toString()).fill(TEXT_COLOR).font({
        size: POINT_BOX.font_size,
        family: "Noto Sans JP, sans-serif",
      });
      const box = t.bbox();
      const w = box.w;
      const h = box.h;
      t.move((zurashiX - POINT_BOX.width - POINT_BOX.offset_x) + POINT_BOX.width - w - POINT_BOX.text_offset_x,
             (maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y) + POINT_BOX.height - h - POINT_BOX.text_offset_y);
  
      result.line(
      
        (zurashiX - POINT_BOX.width - POINT_BOX.offset_x) + POINT_BOX.width / 2,
        (maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y) + POINT_BOX.height - POINT_BOX.line_offset_y,
      
  
        (zurashiX - POINT_BOX.width - POINT_BOX.offset_x) + POINT_BOX.width - POINT_BOX.line_offset_x,
        (maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y) + POINT_BOX.height / 2
      ).stroke({ color: BORDER_COLOR, width: POINT_BOX.line_width });
    }

    cells.point = [
      [zurashiX - POINT_BOX.width - POINT_BOX.offset_x,
        maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y
      ],
      [POINT_BOX.width,
       POINT_BOX.height
      ]
    ];
  }
  if (option.name) {
    result.rect(NAME_BOX.width, NAME_BOX.height).stroke(STROKE_DATA).fill(FILL_COLOR).move(NAME_BOX.offset_x, maxYSum + FOOTER.height - NAME_BOX.height - NAME_BOX.offset_y);
    const t = result.text("氏名").fill(TEXT_COLOR).font({
      size: NAME_BOX.font_size,
      family: "Noto Sans JP, sans-serif",
    });
    const h = t.bbox().h;
    t.move(NAME_BOX.offset_x + NAME_BOX.text_offset, (maxYSum + FOOTER.height - NAME_BOX.height - NAME_BOX.offset_y) + (NAME_BOX.height / 2 - h / 2));
  }
  if (option.point || option.name) {
    maxYSum += FOOTER.height;
  }


  result.height(maxYSum);
  result.width(zurashiX);

  cells.size = [zurashiX, maxYSum];
  cells.normalH = SIZES.height;

  return [result, maxYSum, zurashiX, cells];
}




function convert2canvas(svg: string, w: number, h: number, canvas: HTMLCanvasElement) {

  return new Promise<void>(resolve => {

    
    // https://qiita.com/shikuno_dev/items/bdc013c602645b07c047

    const svgDataBase64 = btoa(unescape(encodeURIComponent(svg)))
    // console.log(svgDataBase64);

    const svgDataUrl = `data:image/svg+xml;charset=utf-8;base64,${svgDataBase64}`
    // console.log(svgDataUrl);

    const context = canvas.getContext('2d');

    // 高解像度設定
    canvas.width = w * 2;
    canvas.height = h * 2;

    canvas.style.width  = w + "px";
    canvas.style.height = h + "px";

    const img = new Image();
    img.addEventListener("load", () => {
      context?.drawImage(img, 0, 0, w * 2, h * 2);

      resolve();
    });
    img.src = svgDataUrl;
  });
}

function convert2png(svg: string, w: number, h: number) {

  return new Promise(resolve => {

    
    // https://qiita.com/shikuno_dev/items/bdc013c602645b07c047

    const svgDataBase64 = btoa(unescape(encodeURIComponent(svg)))
    // console.log(svgDataBase64);

    const svgDataUrl = `data:image/svg+xml;charset=utf-8;base64,${svgDataBase64}`
    // console.log(svgDataUrl);

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    // 高解像度設定
    canvas.width = w * 2;
    canvas.height = h * 2;

    const img = new Image();
    img.addEventListener("load", () => {
      context?.drawImage(img, 0, 0, w * 2, h * 2);

      const res = canvas.toDataURL("image/png");
      resolve(res);
    });
    img.src = svgDataUrl;
  });
}
function canvas2png(canvas: HTMLCanvasElement) {
  return canvas.toDataURL("image/png");
}