var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var BORDER_COLOR = "#000";
var FILL_COLOR = "#fff";
var TEXT_COLOR = "#000";
var KIJUTSU = "k";
var TONARIHE = Symbol();
var SMALL_EXPRESSION_REPLACE_STRING = "###";
var FONT_FAMILY = "Noto Sans JP, sans-serif";
var SIZES = Object.freeze({
    section: 50,
    small: 40,
    inside: 30,
    height: 40,
    border: 2
});
var WIDTHES = Object.freeze({
    small: SIZES.height * 2,
    medium: SIZES.height * 4.5,
    large: SIZES.height * 6.5
});
var FONTSIZES = Object.freeze({
    section: 20,
    small: 14,
    start_end: 10
});
var TITLES = Object.freeze({
    min_height: 60
});
var FOOTER = Object.freeze({
    height: 60
});
var POINT_BOX = Object.freeze({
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
var NAME_BOX = Object.freeze({
    width: 180,
    height: 40,
    offset_x: 10,
    offset_y: 10,
    font_size: 12,
    text_offset: 5
});
var STROKE_DATA = {
    color: BORDER_COLOR,
    width: SIZES.border
};
var STROKE_DASHARRAY = "3";
var RECT_LEFT_TEXT_PADDING = FONTSIZES.start_end / 2;
var MAX_WIDTH = SIZES.section + SIZES.small + WIDTHES.large + SIZES.border + SIZES.inside * 2;
var cells = {
    answers: [],
    size: [0, 0],
    normalH: 0
};
var secMaxX = 0;
function getRectPos_X(x, textW, boxW, text) {
    if (text.horizontal == "left")
        return x + RECT_LEFT_TEXT_PADDING;
    else if (text.horizontal == "right")
        return x + boxW - textW - RECT_LEFT_TEXT_PADDING;
    else if (text.horizontal == "center")
        return x + (boxW - textW) / 2;
    throw new Error("Unknown horizontal: " + text.horizontal);
}
function getRectPos_Y(y, textH, boxH, kijutsuLines, text) {
    if (kijutsuLines == undefined || kijutsuLines < 1 || text.vertical == "middle")
        return y + (boxH - textH) / 2;
    if (text.vertical == "top")
        return y + (boxH / kijutsuLines - textH) / 2;
    if (text.vertical == "bottom")
        return y + boxH - (boxH / kijutsuLines - textH) / 2;
    throw new Error("Unknown vertical: " + text.vertical);
}
function rect(svg, location, size, _a) {
    var _b;
    var _c;
    var _d = _a.texts, texts = _d === void 0 ? [] : _d, kijutsuLines = _a.kijutsuLines;
    secMaxX = Math.max(location[0] + size[0], secMaxX);
    (_b = svg.rect.apply(svg, size).stroke(STROKE_DATA).fill(FILL_COLOR)).move.apply(_b, location);
    for (var _i = 0, texts_1 = texts; _i < texts_1.length; _i++) {
        var text = texts_1[_i];
        var t = svg.text(text.text).fill(TEXT_COLOR).font({
            size: text.fontSize,
            family: (_c = text.fontFamily) !== null && _c !== void 0 ? _c : FONT_FAMILY
        });
        var box = t.bbox();
        var w = box.w;
        var h = box.h;
        t.move(getRectPos_X(location[0], w, size[0], text), getRectPos_Y(location[1], h, size[1], kijutsuLines, text));
    }
    return {
        registerCell: function (name, moves, point) {
            cells.answers.push([name, location.map(function (e, i) { return e + moves[i]; }), location.map(function (_, i) { return size[i]; }), point]);
        }
    };
}
function getWidthFromParam(param) {
    if (!param)
        return WIDTHES.medium;
    if (param == "s")
        return WIDTHES.small;
    if (param == "m")
        return WIDTHES.medium;
    if (param == "l")
        return WIDTHES.large;
    if (isKijutsu(param))
        return WIDTHES.large;
    // alert("文字サイズ:"+param+"は知りません");
    return WIDTHES.medium;
}
function isKijutsu(param) {
    return param === null || param === void 0 ? void 0 : param.startsWith(KIJUTSU);
}
function getTexts4Rect(q, rectName) {
    var _a;
    var res = [];
    if (!q.no_line)
        rectName = undefined;
    if ((typeof q.start == "string" && q.start != "") || rectName)
        res.push({
            text: ((typeof rectName == "string" && rectName != "") ? (rectName + " ") : "") + ((_a = q.start) !== null && _a !== void 0 ? _a : ""),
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
function renderOneRect(svg, q, x, y, moves, rectName, rectFullName, type) {
    var _a;
    var num = q.param.startsWith(KIJUTSU) ? Number(q.param.replace(KIJUTSU, "")) : undefined;
    // 解答枠
    console.log(rectFullName, q.no_line);
    if (!q.no_line)
        rect(svg, [x, y], [SIZES[type], SIZES.height * (num !== null && num !== void 0 ? num : 1)], {
            kijutsuLines: num,
            texts: [{
                    fontSize: FONTSIZES.small,
                    horizontal: "center",
                    vertical: "middle",
                    text: rectName
                }]
        });
    var newX = x + ((!q.no_line) ? SIZES[type] : 0);
    rect(svg, [newX, y], [getWidthFromParam(q.param), SIZES.height * (num !== null && num !== void 0 ? num : 1)], {
        kijutsuLines: num,
        texts: getTexts4Rect(q, rectName)
    }).registerCell(rectFullName, moves, (_a = q.point) !== null && _a !== void 0 ? _a : 0);
    if (num != undefined && !q.ignore_dashed_line)
        for (var i = 0; i < num - 1; i++) {
            // 点線
            svg.line([newX, y + (i + 1) * SIZES.height, newX + getWidthFromParam(q.param), y + (i + 1) * SIZES.height]).fill(FILL_COLOR).stroke(__assign(__assign({}, STROKE_DATA), { dasharray: STROKE_DASHARRAY }));
        }
    return num;
}
function convert(sections, option) {
    var _a, _b, _c;
    function getSmallExpression(num) {
        var _a;
        return ((_a = option.small_expression) !== null && _a !== void 0 ? _a : "(" + SMALL_EXPRESSION_REPLACE_STRING + ")").replace(SMALL_EXPRESSION_REPLACE_STRING, num.toString());
    }
    var TITLE_HEIGHT = ((_a = option.title) === null || _a === void 0 ? void 0 : _a.length) > 0 ? Math.floor(Math.max(option.title_font_size * 1.3, TITLES.min_height)) : 0;
    /// @ts-ignore
    var result = SVG();
    // result.width(1000).height(500)
    cells = {
        answers: [],
        size: [0, 0],
        normalH: 0
    };
    var maxYSum = 0;
    var BASE_Y = ((_b = option.title) === null || _b === void 0 ? void 0 : _b.length) > 0 ? TITLE_HEIGHT : 0;
    var ySum = SIZES.border / 2;
    var zurashiX = 0;
    secMaxX = 0;
    for (var _i = 0, sections_1 = sections; _i < sections_1.length; _i++) {
        var sec = sections_1[_i];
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
        if (typeof sec == "symbol" || !("title" in sec))
            continue;
        var r = result.nested();
        var baseY = BASE_Y + SIZES.border / 2;
        var y = 0;
        var baseX = zurashiX + SIZES.section + 1;
        for (var _d = 0, _e = sec.items; _d < _e.length; _d++) {
            var q = _e[_d];
            var moves = [SIZES.border / 2, ySum];
            if (q.children) {
                var beforeY = y;
                for (var _f = 0, _g = q.children; _f < _g.length; _f++) {
                    var child = _g[_f];
                    if (isKijutsu(child.param)) {
                        var num = renderOneRect(r, child, baseX + SIZES.small, baseY + y, moves, child.q.toString(), "[" + sec.title + "]" + getSmallExpression(q.q) + child.q, "inside");
                        y += SIZES.height * (num !== null && num !== void 0 ? num : 0);
                    }
                    else {
                        renderOneRect(r, child, baseX + SIZES.small, baseY + y, moves, child.q.toString(), "[" + sec.title + "]" + getSmallExpression(q.q) + child.q, "inside");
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
            }
            else {
                if (isKijutsu(q.param)) {
                    var num = renderOneRect(r, q, baseX, baseY + y, moves, getSmallExpression(q.q), "[" + sec.title + "]" + getSmallExpression(q.q), "small");
                    y += SIZES.height * (num !== null && num !== void 0 ? num : 1);
                }
                else {
                    // 解答欄
                    renderOneRect(r, q, baseX, baseY + y, moves, getSmallExpression(q.q), "[" + sec.title + "]" + getSmallExpression(q.q), "small");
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
    if (((_c = option.title) === null || _c === void 0 ? void 0 : _c.length) > 0) {
        var t = result.text(option.title).fill(TEXT_COLOR).font({
            size: option.title_font_size,
            family: "Noto Sans JP, sans-serif"
        });
        var box = t.bbox();
        var w = box.w;
        var h = box.h;
        t.move(zurashiX / 2 - w / 2, TITLE_HEIGHT / 2 - h / 2);
    }
    if (option.point) {
        result.rect(POINT_BOX.width, POINT_BOX.height).stroke(STROKE_DATA).fill(FILL_COLOR)
            .move(zurashiX - POINT_BOX.width - POINT_BOX.offset_x, maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y);
        if (option.show_max_point) {
            var t = result.text(option.point_sum.toString()).fill(TEXT_COLOR).font({
                size: POINT_BOX.font_size,
                family: "Noto Sans JP, sans-serif"
            });
            var box = t.bbox();
            var w = box.w;
            var h = box.h;
            t.move((zurashiX - POINT_BOX.width - POINT_BOX.offset_x) + POINT_BOX.width - w - POINT_BOX.text_offset_x, (maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y) + POINT_BOX.height - h - POINT_BOX.text_offset_y);
            result.line((zurashiX - POINT_BOX.width - POINT_BOX.offset_x) + POINT_BOX.width / 2, (maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y) + POINT_BOX.height - POINT_BOX.line_offset_y, (zurashiX - POINT_BOX.width - POINT_BOX.offset_x) + POINT_BOX.width - POINT_BOX.line_offset_x, (maxYSum + FOOTER.height - POINT_BOX.height - POINT_BOX.offset_y) + POINT_BOX.height / 2).stroke({ color: BORDER_COLOR, width: POINT_BOX.line_width });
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
        var t = result.text("氏名").fill(TEXT_COLOR).font({
            size: NAME_BOX.font_size,
            family: "Noto Sans JP, sans-serif"
        });
        var h = t.bbox().h;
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
function convert2canvas(svg, w, h, canvas) {
    return new Promise(function (resolve) {
        // https://qiita.com/shikuno_dev/items/bdc013c602645b07c047
        var svgDataBase64 = btoa(unescape(encodeURIComponent(svg)));
        // console.log(svgDataBase64);
        var svgDataUrl = "data:image/svg+xml;charset=utf-8;base64," + svgDataBase64;
        // console.log(svgDataUrl);
        var context = canvas.getContext('2d');
        // 高解像度設定
        canvas.width = w * 2;
        canvas.height = h * 2;
        canvas.style.width = w + "px";
        canvas.style.height = h + "px";
        var img = new Image();
        img.addEventListener("load", function () {
            context === null || context === void 0 ? void 0 : context.drawImage(img, 0, 0, w * 2, h * 2);
            resolve();
        });
        img.src = svgDataUrl;
    });
}
function convert2png(svg, w, h) {
    return new Promise(function (resolve) {
        // https://qiita.com/shikuno_dev/items/bdc013c602645b07c047
        var svgDataBase64 = btoa(unescape(encodeURIComponent(svg)));
        // console.log(svgDataBase64);
        var svgDataUrl = "data:image/svg+xml;charset=utf-8;base64," + svgDataBase64;
        // console.log(svgDataUrl);
        var canvas = document.createElement('canvas');
        var context = canvas.getContext('2d');
        // 高解像度設定
        canvas.width = w * 2;
        canvas.height = h * 2;
        var img = new Image();
        img.addEventListener("load", function () {
            context === null || context === void 0 ? void 0 : context.drawImage(img, 0, 0, w * 2, h * 2);
            var res = canvas.toDataURL("image/png");
            resolve(res);
        });
        img.src = svgDataUrl;
    });
}
function canvas2png(canvas) {
    return canvas.toDataURL("image/png");
}
