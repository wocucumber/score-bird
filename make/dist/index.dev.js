"use strict";

function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _nonIterableRest(); }

function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance"); }

function _iterableToArrayLimit(arr, i) { if (!(Symbol.iterator in Object(arr) || Object.prototype.toString.call(arr) === "[object Arguments]")) { return; } var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i["return"] != null) _i["return"](); } finally { if (_d) throw _e; } } return _arr; }

function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }

function ownKeys(object, enumerableOnly) { var keys = Object.keys(object); if (Object.getOwnPropertySymbols) { var symbols = Object.getOwnPropertySymbols(object); if (enumerableOnly) symbols = symbols.filter(function (sym) { return Object.getOwnPropertyDescriptor(object, sym).enumerable; }); keys.push.apply(keys, symbols); } return keys; }

function _objectSpread(target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i] != null ? arguments[i] : {}; if (i % 2) { ownKeys(source, true).forEach(function (key) { _defineProperty(target, key, source[key]); }); } else if (Object.getOwnPropertyDescriptors) { Object.defineProperties(target, Object.getOwnPropertyDescriptors(source)); } else { ownKeys(source).forEach(function (key) { Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)); }); } } return target; }

function _defineProperty(obj, key, value) { if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }

var DEFAULT_EXAM_SETTING = {
  title: "",
  title_font_size: 30,
  name: true,
  point: true,
  show_max_point: true,
  small_expression: "(###)"
};
var SCALE2JP = {
  s: "小",
  m: "中",
  l: "大"
};
var app = Vue.createApp({
  data: function data() {
    return {
      // questions
      q: [],
      // selected
      s: null,
      // exam 設定
      e: structuredClone(DEFAULT_EXAM_SETTING),
      tab: 0,
      lastCells: undefined
    };
  },
  methods: {
    scale2jp: function scale2jp(q) {
      var s = q.scale;
      if (SCALE2JP[s]) return SCALE2JP[s];
      if (s == "k") return "記述" + q.k_lines;
    },
    addLarge: function addLarge() {
      this.q.push({
        title: this.q.reduce(function (prev, e) {
          return Math.max(Number(e.title), prev);
        }, 0) + 1,
        nextline: false,
        items: []
      });
    },
    deleteLarge: function deleteLarge(i) {
      if (confirm("大問" + this.q[i].title + "を削除します")) this.q.splice(i, 1);
    },
    getNewSmallTemplete: function getNewSmallTemplete(sec) {
      var smalls = sec.items;
      return {
        q: this.getSmallQuestions(sec).reduce(function (prev, e) {
          return Math.max(Number(e.q), prev);
        }, 0) + 1,
        scale: "m",
        start: "",
        end: "",
        id: smalls.reduce(function (prev, e) {
          return Math.max(Number(e.id), prev);
        }, -1) + 1,
        children: [],
        answer: "",
        scoring_desc: "",
        point: null,
        k_lines: 1,
        ignore_dashed_line: false,
        no_line: false
      };
    },
    addSmall: function addSmall(sec) {
      sec.items.push(this.getNewSmallTemplete(sec));
    },
    selectSmallById: function selectSmallById(i, id) {
      this.selectSmall(this.q[i].items.find(function (e) {
        return e.id == id;
      }));
    },
    selectSmall: function selectSmall(que) {
      this.s = que;
      this.tab = 0;
    },
    deleteSmall: function deleteSmall(i, id) {
      var index = this.q[i].items.findIndex(function (e) {
        return e.id == id;
      });
      if (index == -1) return alert("失敗しました");
      var item = this.q[i].items[index];

      if (item.children.length >= 1) {
        var _iteratorNormalCompletion = true;
        var _didIteratorError = false;
        var _iteratorError = undefined;

        try {
          for (var _iterator = item.children[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
            var child = _step.value;
            this.q[i].items.splice(this.q[i].items.indexOf(child), 1);
          }
        } catch (err) {
          _didIteratorError = true;
          _iteratorError = err;
        } finally {
          try {
            if (!_iteratorNormalCompletion && _iterator["return"] != null) {
              _iterator["return"]();
            }
          } finally {
            if (_didIteratorError) {
              throw _iteratorError;
            }
          }
        }
      }

      if (item.parent != undefined) this.q[i].items.find(function (e) {
        return e.id == item.parent;
      }).children.splice(this.q[i].items.find(function (e) {
        return e.id == item.parent;
      }).children.indexOf(item), 1);
      this.q[i].items.splice(index, 1);
    },
    addChild: function addChild(sec, que) {
      var item = _objectSpread({}, this.getNewSmallTemplete(sec), {
        child: true,
        q: "",
        parent: que.id
      });

      sec.items.push(item);
      que.children.push(item);
    },
    getSmallQuestions: function getSmallQuestions(sec) {
      return sec.items.filter(function (e) {
        return e.child != true;
      });
    },
    make: function make() {
      var _convert = convert(this.getPrepared4SVG(), this.getConfig4Convert()),
          _convert2 = _slicedToArray(_convert, 4),
          svg = _convert2[0],
          h = _convert2[1],
          w = _convert2[2],
          cells = _convert2[3]; // window.open("data:image/svg+xml;charset=utf-8;base64,"+btoa(unescape(encodeURIComponent(svg))))


      convert2png(svg.svg(), w, h).then(function (e) {
        document.getElementById("res").src = e;
        alert("下のほうにあります");
      });
      this.lastCells = cells;
    },
    getConfig4Convert: function getConfig4Convert() {
      return _objectSpread({}, this.e, {
        point_sum: this.getSum()
      });
    },
    getPrepared4SVG: function getPrepared4SVG() {
      var copy = this.q.map(function (s) {
        return _objectSpread({}, s, {
          items: s.items.filter(function (e) {
            return e.parent == undefined;
          }).map(function (e) {
            return _objectSpread({}, e);
          })
        });
      });
      var res = [];
      var first = true;
      var _iteratorNormalCompletion2 = true;
      var _didIteratorError2 = false;
      var _iteratorError2 = undefined;

      try {
        for (var _iterator2 = copy[Symbol.iterator](), _step2; !(_iteratorNormalCompletion2 = (_step2 = _iterator2.next()).done); _iteratorNormalCompletion2 = true) {
          var s = _step2.value;
          var _iteratorNormalCompletion3 = true;
          var _didIteratorError3 = false;
          var _iteratorError3 = undefined;

          try {
            for (var _iterator3 = s.items[Symbol.iterator](), _step3; !(_iteratorNormalCompletion3 = (_step3 = _iterator3.next()).done); _iteratorNormalCompletion3 = true) {
              var q = _step3.value;
              if (q.children.length == 0) delete q.children;else q.children = q.children.map(function (e) {
                return _objectSpread({}, e, {
                  param: e.scale + (e.scale == "k" ? e.k_lines : "")
                });
              });
              q.param = q.scale + (q.scale == "k" ? q.k_lines : "");
            }
          } catch (err) {
            _didIteratorError3 = true;
            _iteratorError3 = err;
          } finally {
            try {
              if (!_iteratorNormalCompletion3 && _iterator3["return"] != null) {
                _iterator3["return"]();
              }
            } finally {
              if (_didIteratorError3) {
                throw _iteratorError3;
              }
            }
          }

          if (s.nextline && !first) res.push(TONARIHE);
          res.push(s);
          first = false;
        }
      } catch (err) {
        _didIteratorError2 = true;
        _iteratorError2 = err;
      } finally {
        try {
          if (!_iteratorNormalCompletion2 && _iterator2["return"] != null) {
            _iterator2["return"]();
          }
        } finally {
          if (_didIteratorError2) {
            throw _iteratorError2;
          }
        }
      }

      return res;
    },
    getSVG: function getSVG() {
      var copy = this.getPrepared4SVG();
      if (!copy) return null;

      var _convert3 = convert(copy, this.getConfig4Convert()),
          _convert4 = _slicedToArray(_convert3, 3),
          svg = _convert4[0],
          w = _convert4[2];

      return svg.css({
        width: w + "px"
      }).svg();
    },
    save: function save() {
      var data = {
        q: this.q,
        e: this.e
      };
      var file = new Blob([JSON.stringify(data)], {
        type: "application/json"
      });
      var url = URL.createObjectURL(file);
      var a = document.createElement("a");
      a.href = url;
      a.download = (this.e.title == "" ? "解答用紙" : this.e.title) + ".score-bird.json";
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    },
    load: function load() {
      document.getElementById("file").click();
    },
    onChangeFile: function onChangeFile(e) {
      var _this = this;

      var f = e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.addEventListener("load", function () {
        var d = JSON.parse(reader.result);
        _this.q = d.q;
        _this.e = d.e;

        for (var _i2 = 0, _Object$keys = Object.keys(DEFAULT_EXAM_SETTING); _i2 < _Object$keys.length; _i2++) {
          var key = _Object$keys[_i2];
          console.log(key, key in _this.e);
          if (!(key in _this.e)) _this.e[key] = DEFAULT_EXAM_SETTING[key];
          console.log(key, key in _this.e);
        }
      });
      reader.readAsText(f);
    },
    getSum: function getSum() {
      return this.q.map(function (e) {
        return e.items;
      }).flat().map(function (e) {
        return isNaN(e.point) ? 0 : Number(e.point);
      }).reduce(function (prev, curr) {
        return prev + curr;
      }, 0);
    },
    downloadFile4Scoring: function downloadFile4Scoring() {
      if (!this.lastCells) return;
      var file = new Blob([JSON.stringify(this.lastCells)], {
        type: "application/json"
      });
      var url = URL.createObjectURL(file);
      var a = document.createElement("a");
      a.href = url;
      a.download = (this.e.title == "" ? "解答用紙" : this.e.title) + "_採点用ファイル.scoring.score-bird.json";
      a.click();
    }
  }
}).mount("#main");