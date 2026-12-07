(function () {
  'use strict';

  // @ts-nocheck — third-party code; walkdown type-checks its own source, not marked's or DOMPurify's.
  /*
   * marked + DOMPurify — vendored into walkdown, not hand-written. Do not edit.
   * Bundled from the `marked` and `dompurify` packages by `npm run build:markdown`
   * (rollup.markdown.mjs). Update by bumping either in devDependencies and
   * rebuilding; vendor/LICENSE-marked and vendor/LICENSE-dompurify carry the
   * original terms.
   */
  /*! @license DOMPurify 3.4.15 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.4.15/LICENSE */

  function _arrayLikeToArray(r, a) {
    (null == a || a > r.length) && (a = r.length);
    for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
    return n;
  }
  function _arrayWithHoles(r) {
    if (Array.isArray(r)) return r;
  }
  function _iterableToArrayLimit(r, l) {
    var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
    if (null != t) {
      var e,
        n,
        i,
        u,
        a = [],
        f = true,
        o = false;
      try {
        if (i = (t = t.call(r)).next, 0 === l) ; else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0);
      } catch (r) {
        o = true, n = r;
      } finally {
        try {
          if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return;
        } finally {
          if (o) throw n;
        }
      }
      return a;
    }
  }
  function _nonIterableRest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  function _slicedToArray(r, e) {
    return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
  }
  function _unsupportedIterableToArray(r, a) {
    if (r) {
      if ("string" == typeof r) return _arrayLikeToArray(r, a);
      var t = {}.toString.call(r).slice(8, -1);
      return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
    }
  }

  const entries = Object.entries,
    setPrototypeOf = Object.setPrototypeOf,
    isFrozen = Object.isFrozen,
    getPrototypeOf = Object.getPrototypeOf,
    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  let freeze = Object.freeze,
    seal = Object.seal,
    create = Object.create; // eslint-disable-line import/no-mutable-exports
  let _ref = typeof Reflect !== 'undefined' && Reflect,
    apply = _ref.apply,
    construct = _ref.construct;
  if (!freeze) {
    freeze = function freeze(x) {
      return x;
    };
  }
  if (!seal) {
    seal = function seal(x) {
      return x;
    };
  }
  if (!apply) {
    apply = function apply(func, thisArg) {
      for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
        args[_key - 2] = arguments[_key];
      }
      return func.apply(thisArg, args);
    };
  }
  if (!construct) {
    construct = function construct(Func) {
      for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
        args[_key2 - 1] = arguments[_key2];
      }
      return new Func(...args);
    };
  }
  const arrayForEach = unapply(Array.prototype.forEach);
  const arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
  const arrayPop = unapply(Array.prototype.pop);
  const arrayPush = unapply(Array.prototype.push);
  const arraySplice = unapply(Array.prototype.splice);
  const arrayIsArray = Array.isArray;
  const stringToLowerCase = unapply(String.prototype.toLowerCase);
  const stringToString = unapply(String.prototype.toString);
  const stringMatch = unapply(String.prototype.match);
  const stringReplace = unapply(String.prototype.replace);
  const stringIndexOf = unapply(String.prototype.indexOf);
  const stringTrim = unapply(String.prototype.trim);
  const numberToString = unapply(Number.prototype.toString);
  const booleanToString = unapply(Boolean.prototype.toString);
  const bigintToString = typeof BigInt === 'undefined' ? null : unapply(BigInt.prototype.toString);
  const symbolToString = typeof Symbol === 'undefined' ? null : unapply(Symbol.prototype.toString);
  const objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
  const objectToString = unapply(Object.prototype.toString);
  const regExpTest = unapply(RegExp.prototype.test);
  const typeErrorCreate = unconstruct(TypeError);
  /**
   * Creates a new function that calls the given function with a specified thisArg and arguments.
   *
   * @param func - The function to be wrapped and called.
   * @returns A new function that calls the given function with a specified thisArg and arguments.
   */
  function unapply(func) {
    return function (thisArg) {
      if (thisArg instanceof RegExp) {
        thisArg.lastIndex = 0;
      }
      for (var _len3 = arguments.length, args = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) {
        args[_key3 - 1] = arguments[_key3];
      }
      return apply(func, thisArg, args);
    };
  }
  /**
   * Creates a new function that constructs an instance of the given constructor function with the provided arguments.
   *
   * @param func - The constructor function to be wrapped and called.
   * @returns A new function that constructs an instance of the given constructor function with the provided arguments.
   */
  function unconstruct(Func) {
    return function () {
      for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) {
        args[_key4] = arguments[_key4];
      }
      return construct(Func, args);
    };
  }
  /**
   * Add properties to a lookup table
   *
   * @param set - The set to which elements will be added.
   * @param array - The array containing elements to be added to the set.
   * @param transformCaseFunc - An optional function to transform the case of each element before adding to the set.
   * @returns The modified set with added elements.
   */
  function addToSet(set, array) {
    let transformCaseFunc = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : stringToLowerCase;
    if (setPrototypeOf) {
      // Make 'in' and truthy checks like Boolean(set.constructor)
      // independent of any properties defined on Object.prototype.
      // Prevent prototype setters from intercepting set as a this value.
      setPrototypeOf(set, null);
    }
    if (!arrayIsArray(array)) {
      return set;
    }
    let l = array.length;
    while (l--) {
      let element = array[l];
      if (typeof element === 'string') {
        const lcElement = transformCaseFunc(element);
        if (lcElement !== element) {
          // Config presets (e.g. tags.js, attrs.js) are immutable.
          if (!isFrozen(array)) {
            array[l] = lcElement;
          }
          element = lcElement;
        }
      }
      set[element] = true;
    }
    return set;
  }
  /**
   * Clean up an array to harden against CSPP
   *
   * @param array - The array to be cleaned.
   * @returns The cleaned version of the array
   */
  function cleanArray(array) {
    for (let index = 0; index < array.length; index++) {
      const isPropertyExist = objectHasOwnProperty(array, index);
      if (!isPropertyExist) {
        array[index] = null;
      }
    }
    return array;
  }
  /**
   * Shallow clone an object
   *
   * @param object - The object to be cloned.
   * @returns A new object that copies the original.
   */
  function clone(object) {
    const newObject = create(null);
    for (const _ref2 of entries(object)) {
      var _ref3 = _slicedToArray(_ref2, 2);
      const property = _ref3[0];
      const value = _ref3[1];
      const isPropertyExist = objectHasOwnProperty(object, property);
      if (isPropertyExist) {
        if (arrayIsArray(value)) {
          newObject[property] = cleanArray(value);
        } else if (value && typeof value === 'object' && value.constructor === Object) {
          newObject[property] = clone(value);
        } else {
          newObject[property] = value;
        }
      }
    }
    return newObject;
  }
  /**
   * Convert non-node values into strings without depending on direct property access.
   *
   * @param value - The value to stringify.
   * @returns A string representation of the provided value.
   */
  function stringifyValue(value) {
    switch (typeof value) {
      case 'string':
        {
          return value;
        }
      case 'number':
        {
          return numberToString(value);
        }
      case 'boolean':
        {
          return booleanToString(value);
        }
      case 'bigint':
        {
          return bigintToString ? bigintToString(value) : '0';
        }
      case 'symbol':
        {
          return symbolToString ? symbolToString(value) : 'Symbol()';
        }
      case 'undefined':
        {
          return objectToString(value);
        }
      case 'function':
      case 'object':
        {
          if (value === null) {
            return objectToString(value);
          }
          const valueAsRecord = value;
          const valueToString = lookupGetter(valueAsRecord, 'toString');
          if (typeof valueToString === 'function') {
            const stringified = valueToString(valueAsRecord);
            return typeof stringified === 'string' ? stringified : objectToString(stringified);
          }
          return objectToString(value);
        }
      default:
        {
          return objectToString(value);
        }
    }
  }
  /**
   * This method automatically checks if the prop is function or getter and behaves accordingly.
   *
   * @param object - The object to look up the getter function in its prototype chain.
   * @param prop - The property name for which to find the getter function.
   * @returns The getter function found in the prototype chain or a fallback function.
   */
  function lookupGetter(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) {
        if (desc.get) {
          return unapply(desc.get);
        }
        if (typeof desc.value === 'function') {
          return unapply(desc.value);
        }
      }
      object = getPrototypeOf(object);
    }
    function fallbackValue() {
      return null;
    }
    return fallbackValue;
  }
  function isRegex(value) {
    try {
      regExpTest(value, '');
      return true;
    } catch (_unused) {
      return false;
    }
  }

  const html$1 = freeze(['a', 'abbr', 'acronym', 'address', 'area', 'article', 'aside', 'audio', 'b', 'bdi', 'bdo', 'big', 'blink', 'blockquote', 'body', 'br', 'button', 'canvas', 'caption', 'center', 'cite', 'code', 'col', 'colgroup', 'content', 'data', 'datalist', 'dd', 'decorator', 'del', 'details', 'dfn', 'dialog', 'dir', 'div', 'dl', 'dt', 'element', 'em', 'fieldset', 'figcaption', 'figure', 'font', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hgroup', 'hr', 'html', 'i', 'img', 'input', 'ins', 'kbd', 'label', 'legend', 'li', 'main', 'map', 'mark', 'marquee', 'menu', 'menuitem', 'meter', 'nav', 'nobr', 'ol', 'optgroup', 'option', 'output', 'p', 'picture', 'pre', 'progress', 'q', 'rp', 'rt', 'ruby', 's', 'samp', 'search', 'section', 'select', 'shadow', 'slot', 'small', 'source', 'spacer', 'span', 'strike', 'strong', 'style', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'template', 'textarea', 'tfoot', 'th', 'thead', 'time', 'tr', 'track', 'tt', 'u', 'ul', 'var', 'video', 'wbr']);
  const svg$1 = freeze(['svg', 'a', 'altglyph', 'altglyphdef', 'altglyphitem', 'animatecolor', 'animatemotion', 'animatetransform', 'circle', 'clippath', 'defs', 'desc', 'ellipse', 'enterkeyhint', 'exportparts', 'filter', 'font', 'g', 'glyph', 'glyphref', 'hkern', 'image', 'inputmode', 'line', 'lineargradient', 'marker', 'mask', 'metadata', 'mpath', 'part', 'path', 'pattern', 'polygon', 'polyline', 'radialgradient', 'rect', 'stop', 'style', 'switch', 'symbol', 'text', 'textpath', 'title', 'tref', 'tspan', 'view', 'vkern']);
  const svgFilters = freeze(['feBlend', 'feColorMatrix', 'feComponentTransfer', 'feComposite', 'feConvolveMatrix', 'feDiffuseLighting', 'feDisplacementMap', 'feDistantLight', 'feDropShadow', 'feFlood', 'feFuncA', 'feFuncB', 'feFuncG', 'feFuncR', 'feGaussianBlur', 'feImage', 'feMerge', 'feMergeNode', 'feMorphology', 'feOffset', 'fePointLight', 'feSpecularLighting', 'feSpotLight', 'feTile', 'feTurbulence']);
  // List of SVG elements that are disallowed by default.
  // We still need to know them so that we can do namespace
  // checks properly in case one wants to add them to
  // allow-list.
  const svgDisallowed = freeze(['animate', 'color-profile', 'cursor', 'discard', 'font-face', 'font-face-format', 'font-face-name', 'font-face-src', 'font-face-uri', 'foreignobject', 'hatch', 'hatchpath', 'mesh', 'meshgradient', 'meshpatch', 'meshrow', 'missing-glyph', 'script', 'set', 'solidcolor', 'unknown', 'use']);
  const mathMl$1 = freeze(['math', 'menclose', 'merror', 'mfenced', 'mfrac', 'mglyph', 'mi', 'mlabeledtr', 'mmultiscripts', 'mn', 'mo', 'mover', 'mpadded', 'mphantom', 'mroot', 'mrow', 'ms', 'mspace', 'msqrt', 'mstyle', 'msub', 'msup', 'msubsup', 'mtable', 'mtd', 'mtext', 'mtr', 'munder', 'munderover', 'mprescripts']);
  // Similarly to SVG, we want to know all MathML elements,
  // even those that we disallow by default.
  const mathMlDisallowed = freeze(['maction', 'maligngroup', 'malignmark', 'mlongdiv', 'mscarries', 'mscarry', 'msgroup', 'mstack', 'msline', 'msrow', 'semantics', 'annotation', 'annotation-xml', 'mprescripts', 'none']);
  const text = freeze(['#text']);

  const html = freeze(['accept', 'action', 'align', 'alt', 'autocapitalize', 'autocomplete', 'autopictureinpicture', 'autoplay', 'background', 'bgcolor', 'border', 'capture', 'cellpadding', 'cellspacing', 'checked', 'cite', 'class', 'clear', 'color', 'cols', 'colspan', 'command', 'commandfor', 'controls', 'controlslist', 'coords', 'crossorigin', 'datetime', 'decoding', 'default', 'dir', 'disabled', 'disablepictureinpicture', 'disableremoteplayback', 'download', 'draggable', 'enctype', 'enterkeyhint', 'exportparts', 'face', 'for', 'headers', 'height', 'hidden', 'high', 'href', 'hreflang', 'id', 'inert', 'inputmode', 'integrity', 'ismap', 'kind', 'label', 'lang', 'list', 'loading', 'loop', 'low', 'max', 'maxlength', 'media', 'method', 'min', 'minlength', 'multiple', 'muted', 'name', 'nonce', 'noshade', 'novalidate', 'nowrap', 'open', 'optimum', 'part', 'pattern', 'placeholder', 'playsinline', 'popover', 'popovertarget', 'popovertargetaction', 'poster', 'preload', 'pubdate', 'radiogroup', 'readonly', 'rel', 'required', 'rev', 'reversed', 'role', 'rows', 'rowspan', 'spellcheck', 'scope', 'selected', 'shape', 'size', 'sizes', 'slot', 'span', 'srclang', 'start', 'src', 'srcset', 'step', 'style', 'summary', 'tabindex', 'title', 'translate', 'type', 'usemap', 'valign', 'value', 'width', 'wrap', 'xmlns']);
  const svg = freeze(['accent-height', 'accumulate', 'additive', 'alignment-baseline', 'amplitude', 'ascent', 'attributename', 'attributetype', 'azimuth', 'basefrequency', 'baseline-shift', 'begin', 'bias', 'by', 'class', 'clip', 'clippathunits', 'clip-path', 'clip-rule', 'color', 'color-interpolation', 'color-interpolation-filters', 'color-profile', 'color-rendering', 'cx', 'cy', 'd', 'dx', 'dy', 'diffuseconstant', 'direction', 'display', 'divisor', 'dominant-baseline', 'dur', 'edgemode', 'elevation', 'end', 'exponent', 'fill', 'fill-opacity', 'fill-rule', 'filter', 'filterunits', 'flood-color', 'flood-opacity', 'font-family', 'font-size', 'font-size-adjust', 'font-stretch', 'font-style', 'font-variant', 'font-weight', 'fx', 'fy', 'g1', 'g2', 'glyph-name', 'glyphref', 'gradientunits', 'gradienttransform', 'height', 'href', 'id', 'image-rendering', 'in', 'in2', 'intercept', 'k', 'k1', 'k2', 'k3', 'k4', 'kerning', 'keypoints', 'keysplines', 'keytimes', 'lang', 'lengthadjust', 'letter-spacing', 'kernelmatrix', 'kernelunitlength', 'lighting-color', 'local', 'marker-end', 'marker-mid', 'marker-start', 'markerheight', 'markerunits', 'markerwidth', 'maskcontentunits', 'maskunits', 'max', 'mask', 'mask-type', 'media', 'method', 'mode', 'min', 'name', 'numoctaves', 'offset', 'operator', 'opacity', 'order', 'orient', 'orientation', 'origin', 'overflow', 'paint-order', 'path', 'pathlength', 'patterncontentunits', 'patterntransform', 'patternunits', 'pointer-events', 'points', 'preservealpha', 'preserveaspectratio', 'primitiveunits', 'r', 'rx', 'ry', 'radius', 'refx', 'refy', 'repeatcount', 'repeatdur', 'restart', 'result', 'rotate', 'scale', 'seed', 'shape-rendering', 'slope', 'specularconstant', 'specularexponent', 'spreadmethod', 'startoffset', 'stddeviation', 'stitchtiles', 'stop-color', 'stop-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-opacity', 'stroke', 'stroke-width', 'style', 'surfacescale', 'systemlanguage', 'tabindex', 'tablevalues', 'targetx', 'targety', 'transform', 'transform-origin', 'text-anchor', 'text-decoration', 'text-orientation', 'text-rendering', 'textlength', 'type', 'u1', 'u2', 'unicode', 'values', 'vector-effect', 'viewbox', 'visibility', 'version', 'vert-adv-y', 'vert-origin-x', 'vert-origin-y', 'width', 'word-spacing', 'wrap', 'writing-mode', 'xchannelselector', 'ychannelselector', 'x', 'x1', 'x2', 'xmlns', 'y', 'y1', 'y2', 'z', 'zoomandpan']);
  const mathMl = freeze(['accent', 'accentunder', 'align', 'bevelled', 'close', 'columnalign', 'columnlines', 'columnspacing', 'columnspan', 'denomalign', 'depth', 'dir', 'display', 'displaystyle', 'encoding', 'fence', 'frame', 'height', 'href', 'id', 'largeop', 'length', 'linethickness', 'lquote', 'lspace', 'mathbackground', 'mathcolor', 'mathsize', 'mathvariant', 'maxsize', 'minsize', 'movablelimits', 'notation', 'numalign', 'open', 'rowalign', 'rowlines', 'rowspacing', 'rowspan', 'rspace', 'rquote', 'scriptlevel', 'scriptminsize', 'scriptsizemultiplier', 'selection', 'separator', 'separators', 'stretchy', 'subscriptshift', 'supscriptshift', 'symmetric', 'voffset', 'width', 'xmlns']);
  const xml = freeze(['xlink:href', 'xml:id', 'xlink:title', 'xml:space', 'xmlns:xlink']);

  const MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
  const ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
  const TMPLIT_EXPR = seal(/\${[\w\W]*/g);
  const DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/); // eslint-disable-line no-useless-escape
  const ARIA_ATTR = seal(/^aria-[\-\w]+$/); // eslint-disable-line no-useless-escape
  const IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i // eslint-disable-line no-useless-escape
  );
  const IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
  const ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g // eslint-disable-line no-control-regex
  );
  const DOCTYPE_NAME = seal(/^html$/i);
  const CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
  // Markup-significant character probes used by _sanitizeElements.
  // Shared module-level instances are safe despite the sticky /g flags:
  // unapply() resets lastIndex for RegExp receivers before every call.
  const ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
  const COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
  const FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
  const SELF_CLOSING_TAG = seal(/\/>/i);

  // https://developer.mozilla.org/en-US/docs/Web/API/Node/nodeType
  const NODE_TYPE = {
    element: 1,
    attribute: 2,
    text: 3,
    cdataSection: 4,
    entityReference: 5,
    // Deprecated
    entityNode: 6,
    // Deprecated
    processingInstruction: 7,
    comment: 8,
    document: 9,
    documentType: 10,
    documentFragment: 11,
    notation: 12 // Deprecated
  };
  /* HTML-namespace elements whose child text nodes are serialized *literally*
     (unescaped) by the HTML fragment-serialization algorithm. Two reparse-mXSS
     shapes ride on that literal serialization:
       (a) an element child - a tree the HTML parser can never build, but the DOM
           API and an XML/XHTML parse can - after which a `</tag>`-bearing text
           sibling breaks the element open on reparse; and
       (b) text-only content that already carries the element's OWN end tag, e.g.
           `<style>...</style><img onerror=x>` built as a node, which the literal
           serializer emits verbatim for the HTML parser to re-open.
     Shape (a) is handled by the firstElementChild branch in _isUnsafeNode; shape
     (b) by the LITERAL_TEXT_CLOSE probe. Both read textContent (the raw-serialized
     form for these elements) rather than innerHTML, because an XML/XHTML working
     document serializes innerHTML with `<` escaped, which silently blinds the
     innerHTML-based probes (rule 1's second probe and FALLBACK_TAG_CLOSE) there.
     `script` is never allow-listed, but is kept here so the guard matches the
     serializer's own literal-text list exactly. */
  const LITERAL_TEXT_ELEMENT_NAMES = ['style', 'script', 'xmp', 'iframe', 'noembed', 'noframes', 'plaintext', 'noscript'];
  const LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, LITERAL_TEXT_ELEMENT_NAMES));
  /* Per-element end-tag matcher. On an HTML reparse the ONLY token that
     terminates a literal-text element's raw content is its own end tag; a foreign
     literal-text close (e.g. `</xmp>` sitting inside `<style>`) does not break
     out, so matching is per-element, not a shared alternation. The lookahead
     requires an HTML tag-name terminator (whitespace, `/` or `>`) so a longer
     name such as `</styles` is not mistaken for `</style`. */
  const LITERAL_TEXT_CLOSE = function () {
    const map = {};
    arrayForEach(LITERAL_TEXT_ELEMENT_NAMES, name => {
      map[name] = seal(new RegExp('</' + name + '(?=[\\t\\n\\f\\r />])', 'i'));
    });
    return freeze(map);
  }();
  const getGlobal = function getGlobal() {
    return typeof window === 'undefined' ? null : window;
  };
  /**
   * Creates a no-op policy for internal use only.
   * Don't export this function outside this module!
   * @param trustedTypes The policy factory.
   * @param purifyHostElement The Script element used to load DOMPurify (to determine policy name suffix).
   * @return The policy created (or null, if Trusted Types
   * are not supported or creating the policy failed).
   */
  const _createTrustedTypesPolicy = function _createTrustedTypesPolicy(trustedTypes, purifyHostElement) {
    if (typeof trustedTypes !== 'object' || typeof trustedTypes.createPolicy !== 'function') {
      return null;
    }
    // Allow the callers to control the unique policy name
    // by adding a data-tt-policy-suffix to the script element with the DOMPurify.
    // Policy creation with duplicate names throws in Trusted Types.
    let suffix = null;
    const ATTR_NAME = 'data-tt-policy-suffix';
    if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) {
      suffix = purifyHostElement.getAttribute(ATTR_NAME);
    }
    const policyName = 'dompurify' + (suffix ? '#' + suffix : '');
    try {
      return trustedTypes.createPolicy(policyName, {
        createHTML(html) {
          return html;
        },
        createScriptURL(scriptUrl) {
          return scriptUrl;
        }
      });
    } catch (_) {
      // Policy creation failed (most likely another DOMPurify script has
      // already run). Skip creating the policy, as this will only cause errors
      // if TT are enforced.
      console.warn('TrustedTypes policy ' + policyName + ' could not be created.');
      return null;
    }
  };
  const _createHooksMap = function _createHooksMap() {
    return {
      afterSanitizeAttributes: [],
      afterSanitizeElements: [],
      afterSanitizeShadowDOM: [],
      beforeSanitizeAttributes: [],
      beforeSanitizeElements: [],
      beforeSanitizeShadowDOM: [],
      uponSanitizeAttribute: [],
      uponSanitizeElement: [],
      uponSanitizeShadowNode: []
    };
  };
  /**
   * Resolve a set-valued configuration option: a fresh set built from
   * cfg[key] when it is an own array property (seeded with a clone of
   * options.base when given, case-normalized via options.transform),
   * the fallback set otherwise.
   *
   * @param cfg the cloned, prototype-free configuration object
   * @param key the configuration property to read
   * @param fallback the set to use when the option is absent or not an array
   * @param options transform and optional base set to merge into
   * @returns the resolved set
   */
  const _resolveSetOption = function _resolveSetOption(cfg, key, fallback, options) {
    return objectHasOwnProperty(cfg, key) && arrayIsArray(cfg[key]) ? addToSet(options.base ? clone(options.base) : {}, cfg[key], options.transform) : fallback;
  };
  /**
   * Resolve an object-valued configuration option: a prototype-free clone
   * of cfg[key] when it is an own, truthy object property, else a fresh
   * fallback built by makeFallback (fresh on every parse, so a previous
   * parse can never leak state into the next one).
   *
   * @param cfg the cloned, prototype-free configuration object
   * @param key the configuration property to read
   * @param makeFallback builds the fallback value when the option is absent
   * @returns the resolved object
   */
  const _resolveObjectOption = function _resolveObjectOption(cfg, key, makeFallback) {
    const value = objectHasOwnProperty(cfg, key) ? cfg[key] : undefined;
    return value && typeof value === 'object' ? clone(value) : makeFallback();
  };
  function createDOMPurify() {
    let window = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : getGlobal();
    const DOMPurify = root => createDOMPurify(root);
    DOMPurify.version = '3.4.15';
    DOMPurify.removed = [];
    if (!window || !window.document || window.document.nodeType !== NODE_TYPE.document || !window.Element) {
      // Not running in a browser, provide a factory function
      // so that you can pass your own Window
      DOMPurify.isSupported = false;
      return DOMPurify;
    }
    let document = window.document;
    const originalDocument = document;
    const currentScript = originalDocument.currentScript;
    window.DocumentFragment;
      const HTMLTemplateElement = window.HTMLTemplateElement,
      Node = window.Node,
      Element = window.Element,
      NodeFilter = window.NodeFilter,
      _window$NamedNodeMap = window.NamedNodeMap;
      _window$NamedNodeMap === void 0 ? window.NamedNodeMap || window.MozNamedAttrMap : _window$NamedNodeMap;
      window.HTMLFormElement;
      const DOMParser = window.DOMParser,
      trustedTypes = window.trustedTypes;
    const ElementPrototype = Element.prototype;
    const cloneNode = lookupGetter(ElementPrototype, 'cloneNode');
    const remove = lookupGetter(ElementPrototype, 'remove');
    // Clobber-safe Attr-node removal. On an HTMLFormElement a descendant named
    // "removeAttributeNode" shadows the prototype method via
    // [LegacyOverrideBuiltIns], so element.removeAttributeNode(attr) throws.
    // Calling the cached Element.prototype method with the element as the
    // receiver removes the exact live Attr node regardless of the shadowing.
    const removeAttributeNode = lookupGetter(ElementPrototype, 'removeAttributeNode');
    const getNextSibling = lookupGetter(ElementPrototype, 'nextSibling');
    const getChildNodes = lookupGetter(ElementPrototype, 'childNodes');
    const getParentNode = lookupGetter(ElementPrototype, 'parentNode');
    const getShadowRoot = lookupGetter(ElementPrototype, 'shadowRoot');
    const getAttributes = lookupGetter(ElementPrototype, 'attributes');
    const getNodeType = Node && Node.prototype ? lookupGetter(Node.prototype, 'nodeType') : null;
    const getNodeName = Node && Node.prototype ? lookupGetter(Node.prototype, 'nodeName') : null;
    const getOwnerDocument = Node && Node.prototype ? lookupGetter(Node.prototype, 'ownerDocument') : null;
    /* Clobber-safe nodeType / nodeName reads through the cached Node.prototype
       getters, with a direct-property fallback for environments that lack
       Node.prototype. Sites that need a different fallback (e.g. _isClobbered
       returns early on a null name) intentionally keep their own reads. */
    const _readNodeType = function _readNodeType(node) {
      return getNodeType ? getNodeType(node) : node.nodeType;
    };
    const _readNodeName = function _readNodeName(node) {
      return getNodeName ? getNodeName(node) : node.nodeName;
    };
    // As per issue #47, the web-components registry is inherited by a
    // new document created via createHTMLDocument. As per the spec
    // (http://w3c.github.io/webcomponents/spec/custom/#creating-and-passing-registries)
    // a new empty registry is used when creating a template contents owner
    // document, so we use that as our parent document to ensure nothing
    // is inherited.
    if (typeof HTMLTemplateElement === 'function') {
      const template = document.createElement('template');
      if (template.content && template.content.ownerDocument) {
        document = template.content.ownerDocument;
      }
    }
    let trustedTypesPolicy;
    let emptyHTML = '';
    // The instance's own internal Trusted Types policy. Unlike a caller-supplied
    // `TRUSTED_TYPES_POLICY`, this is created at most once — Trusted Types throws
    // on duplicate policy names — and is the only policy allowed to persist
    // across configurations and survive `clearConfig()`.
    let defaultTrustedTypesPolicy;
    let defaultTrustedTypesPolicyResolved = false;
    // Tracks whether we are already inside a call to the configured Trusted Types
    // policy (`createHTML` or `createScriptURL`). If a supplied policy callback
    // itself calls `DOMPurify.sanitize` (the cause of #1422), `sanitize` would
    // re-enter the policy and recurse until the stack overflows. We detect that
    // re-entry and throw a clear, actionable error instead. The guard is shared
    // across both callbacks, because either one re-entering `sanitize` triggers
    // the same unbounded recursion.
    let IN_TRUSTED_TYPES_POLICY = 0;
    const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy() {
      if (IN_TRUSTED_TYPES_POLICY > 0) {
        throw typeErrorCreate('A configured TRUSTED_TYPES_POLICY callback (createHTML or ' + 'createScriptURL) must not call DOMPurify.sanitize, as that causes ' + 'infinite recursion. Do not pass a policy whose callbacks wrap ' + 'DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted ' + 'Types" section of the README.');
      }
    };
    const _createTrustedHTML = function _createTrustedHTML(html) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createHTML(html);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _createTrustedScriptURL = function _createTrustedScriptURL(scriptUrl) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createScriptURL(scriptUrl);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    // Lazily resolve (and cache) the instance's internal default policy.
    // Resolution is attempted at most once: a successful `createPolicy` cannot be
    // repeated (Trusted Types throws on duplicate names), and a failed or
    // unsupported attempt must not be retried on every parse.
    const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy() {
      if (!defaultTrustedTypesPolicyResolved) {
        defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
        defaultTrustedTypesPolicyResolved = true;
      }
      return defaultTrustedTypesPolicy;
    };
    const _document = document,
      implementation = _document.implementation,
      createNodeIterator = _document.createNodeIterator,
      createDocumentFragment = _document.createDocumentFragment,
      getElementsByTagName = _document.getElementsByTagName;
    const importNode = originalDocument.importNode;
    let hooks = _createHooksMap();
    /**
     * Expose whether this browser supports running the full DOMPurify.
     */
    DOMPurify.isSupported = typeof entries === 'function' && typeof getParentNode === 'function' && implementation && implementation.createHTMLDocument !== undefined;
    const MUSTACHE_EXPR$1 = MUSTACHE_EXPR,
      ERB_EXPR$1 = ERB_EXPR,
      TMPLIT_EXPR$1 = TMPLIT_EXPR,
      DATA_ATTR$1 = DATA_ATTR,
      ARIA_ATTR$1 = ARIA_ATTR,
      IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA,
      ATTR_WHITESPACE$1 = ATTR_WHITESPACE,
      CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
    let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
    /**
     * We consider the elements and attributes below to be safe. Ideally
     * don't add any new ones but feel free to remove unwanted ones.
     */
    /* allowed element names */
    let ALLOWED_TAGS = null;
    const DEFAULT_ALLOWED_TAGS = addToSet({}, [...html$1, ...svg$1, ...svgFilters, ...mathMl$1, ...text]);
    /* Allowed attribute names */
    let ALLOWED_ATTR = null;
    const DEFAULT_ALLOWED_ATTR = addToSet({}, [...html, ...svg, ...mathMl, ...xml]);
    /*
     * Configure how DOMPurify should handle custom elements and their attributes as well as customized built-in elements.
     * @property {RegExp|Function|null} tagNameCheck one of [null, regexPattern, predicate]. Default: `null` (disallow any custom elements)
     * @property {RegExp|Function|null} attributeNameCheck one of [null, regexPattern, predicate]. Default: `null` (disallow any attributes not on the allow list)
     * @property {boolean} allowCustomizedBuiltInElements allow custom elements derived from built-ins if they pass CUSTOM_ELEMENT_HANDLING.tagNameCheck. Default: `false`.
     */
    let CUSTOM_ELEMENT_HANDLING = Object.seal(create(null, {
      tagNameCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeNameCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      allowCustomizedBuiltInElements: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: false
      }
    }));
    /* Explicitly forbidden tags (overrides ALLOWED_TAGS/ADD_TAGS) */
    let FORBID_TAGS = null;
    /* Explicitly forbidden attributes (overrides ALLOWED_ATTR/ADD_ATTR) */
    let FORBID_ATTR = null;
    /* Config object to store ADD_TAGS/ADD_ATTR functions (when used as functions) */
    const EXTRA_ELEMENT_HANDLING = Object.seal(create(null, {
      tagCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      }
    }));
    /* Decide if ARIA attributes are okay */
    let ALLOW_ARIA_ATTR = true;
    /* Decide if custom data attributes are okay */
    let ALLOW_DATA_ATTR = true;
    /* Decide if unknown protocols are okay */
    let ALLOW_UNKNOWN_PROTOCOLS = false;
    /* Decide if self-closing tags in attributes are allowed.
     * Usually removed due to a mXSS issue in jQuery 3.0 */
    let ALLOW_SELF_CLOSE_IN_ATTR = true;
    /* Output should be safe for common template engines.
     * This means, DOMPurify removes data attributes, mustaches and ERB
     */
    let SAFE_FOR_TEMPLATES = false;
    /* Output should be safe even for XML used within HTML and alike.
     * This means, DOMPurify removes comments when containing risky content.
     */
    let SAFE_FOR_XML = true;
    /* Decide if document with <html>... should be returned */
    let WHOLE_DOCUMENT = false;
    /* Track whether config is already set on this instance of DOMPurify. */
    let SET_CONFIG = false;
    /* Pristine allowlist bindings captured at setConfig() time. On the
     * persistent-config path sanitize() restores the sets from these before
     * the per-walk hook clone-guard, so a hook's in-call widening cannot
     * carry across calls. Null until setConfig() is called; reset by
     * clearConfig(). */
    let SET_CONFIG_ALLOWED_TAGS = null;
    let SET_CONFIG_ALLOWED_ATTR = null;
    /* Decide if all elements (e.g. style, script) must be children of
     * document.body. By default, browsers might move them to document.head */
    let FORCE_BODY = false;
    /* Decide if a DOM `HTMLBodyElement` should be returned, instead of a html
     * string (or a TrustedHTML object if Trusted Types are supported).
     * If `WHOLE_DOCUMENT` is enabled a `HTMLHtmlElement` will be returned instead
     */
    let RETURN_DOM = false;
    /* Decide if a DOM `DocumentFragment` should be returned, instead of a html
     * string  (or a TrustedHTML object if Trusted Types are supported) */
    let RETURN_DOM_FRAGMENT = false;
    /* Try to return a Trusted Type object instead of a string, return a string in
     * case Trusted Types are not supported  */
    let RETURN_TRUSTED_TYPE = false;
    /* Output should be free from DOM clobbering attacks?
     * This sanitizes markups named with colliding, clobberable built-in DOM APIs.
     */
    let SANITIZE_DOM = true;
    /* Achieve full DOM Clobbering protection by isolating the namespace of named
     * properties and JS variables, mitigating attacks that abuse the HTML/DOM spec rules.
     *
     * HTML/DOM spec rules that enable DOM Clobbering:
     *   - Named Access on Window (§7.3.3)
     *   - DOM Tree Accessors (§3.1.5)
     *   - Form Element Parent-Child Relations (§4.10.3)
     *   - Iframe srcdoc / Nested WindowProxies (§4.8.5)
     *   - HTMLCollection (§4.2.10.2)
     *
     * Namespace isolation is implemented by prefixing `id` and `name` attributes
     * with a constant string, i.e., `user-content-`
     */
    let SANITIZE_NAMED_PROPS = false;
    const SANITIZE_NAMED_PROPS_PREFIX = 'user-content-';
    /* Keep element content when removing element? */
    let KEEP_CONTENT = true;
    /* If a `Node` is passed to sanitize(), then performs sanitization in-place instead
     * of importing it into a new Document and returning a sanitized copy */
    let IN_PLACE = false;
    /* Allow usage of profiles like html, svg and mathMl */
    let USE_PROFILES = {};
    /* Tags to ignore content of when KEEP_CONTENT is true */
    let FORBID_CONTENTS = null;
    const DEFAULT_FORBID_CONTENTS = addToSet({}, ['annotation-xml', 'audio', 'colgroup', 'desc', 'foreignobject', 'head', 'iframe', 'math', 'mi', 'mn', 'mo', 'ms', 'mtext', 'noembed', 'noframes', 'noscript', 'plaintext', 'script',
    // <selectedcontent> mirrors the selected <option>'s subtree, cloned by
    // the UA (customizable <select>) — including any on* handlers — and the
    // engine re-mirrors synchronously whenever a removal changes which
    // option/selectedcontent is current, even inside DOMPurify's inert
    // DOMParser document. Hoisting its children on removal re-inserts a fresh
    // mirror target ahead of the walk, which the engine refills, looping
    // forever (DoS) and amplifying output. Dropping its content on removal
    // (rather than hoisting) breaks that cascade; the content is a duplicate
    // of the option, which is sanitized on its own. See campaign-3 F1/F6.
    'selectedcontent', 'style', 'svg', 'template', 'thead', 'title', 'video', 'xmp']);
    /* Tags that are safe for data: URIs */
    let DATA_URI_TAGS = null;
    const DEFAULT_DATA_URI_TAGS = addToSet({}, ['audio', 'video', 'img', 'source', 'image', 'track']);
    /* Attributes safe for values like "javascript:" */
    let URI_SAFE_ATTRIBUTES = null;
    const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, ['alt', 'class', 'for', 'id', 'label', 'name', 'pattern', 'placeholder', 'role', 'summary', 'title', 'value', 'style', 'xmlns']);
    const MATHML_NAMESPACE = 'http://www.w3.org/1998/Math/MathML';
    const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
    const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';
    /* Document namespace */
    let NAMESPACE = HTML_NAMESPACE;
    let IS_EMPTY_INPUT = false;
    /* Allowed XHTML+XML namespaces */
    let ALLOWED_NAMESPACES = null;
    const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [MATHML_NAMESPACE, SVG_NAMESPACE, HTML_NAMESPACE], stringToString);
    const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze(['mi', 'mo', 'mn', 'ms', 'mtext']);
    let MATHML_TEXT_INTEGRATION_POINTS = addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
    const DEFAULT_HTML_INTEGRATION_POINTS = freeze(['annotation-xml']);
    let HTML_INTEGRATION_POINTS = addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS);
    // Certain elements are allowed in both SVG and HTML
    // namespace. We need to specify them explicitly
    // so that they don't get erroneously deleted from
    // HTML namespace.
    const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, ['title', 'style', 'font', 'a', 'script']);
    /* Parsing of strict XHTML documents */
    let PARSER_MEDIA_TYPE = null;
    const SUPPORTED_PARSER_MEDIA_TYPES = ['application/xhtml+xml', 'text/html'];
    const DEFAULT_PARSER_MEDIA_TYPE = 'text/html';
    let transformCaseFunc = null;
    /* Keep a reference to config to pass to hooks */
    let CONFIG = null;
    /* Ideally, do not touch anything below this line */
    /* ______________________________________________ */
    const formElement = document.createElement('form');
    const isRegexOrFunction = function isRegexOrFunction(testValue) {
      return testValue instanceof RegExp || testValue instanceof Function;
    };
    /**
     * _parseConfig
     *
     * @param cfg optional config literal
     */
    // eslint-disable-next-line complexity
    const _parseConfig = function _parseConfig() {
      let cfg = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
      if (CONFIG && CONFIG === cfg) {
        return;
      }
      /* Shield configuration object from tampering */
      if (!cfg || typeof cfg !== 'object') {
        cfg = {};
      }
      /* Shield configuration object from prototype pollution */
      cfg = clone(cfg);
      PARSER_MEDIA_TYPE =
      // eslint-disable-next-line unicorn/prefer-includes
      SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg.PARSER_MEDIA_TYPE;
      // HTML tags and attributes are not case-sensitive, converting to lowercase. Keeping XHTML as is.
      transformCaseFunc = PARSER_MEDIA_TYPE === 'application/xhtml+xml' ? stringToString : stringToLowerCase;
      /* Set configuration parameters */
      ALLOWED_TAGS = _resolveSetOption(cfg, 'ALLOWED_TAGS', DEFAULT_ALLOWED_TAGS, {
        transform: transformCaseFunc
      });
      ALLOWED_ATTR = _resolveSetOption(cfg, 'ALLOWED_ATTR', DEFAULT_ALLOWED_ATTR, {
        transform: transformCaseFunc
      });
      ALLOWED_NAMESPACES = _resolveSetOption(cfg, 'ALLOWED_NAMESPACES', DEFAULT_ALLOWED_NAMESPACES, {
        transform: stringToString
      });
      URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg, 'ADD_URI_SAFE_ATTR', DEFAULT_URI_SAFE_ATTRIBUTES, {
        transform: transformCaseFunc,
        base: DEFAULT_URI_SAFE_ATTRIBUTES
      });
      DATA_URI_TAGS = _resolveSetOption(cfg, 'ADD_DATA_URI_TAGS', DEFAULT_DATA_URI_TAGS, {
        transform: transformCaseFunc,
        base: DEFAULT_DATA_URI_TAGS
      });
      FORBID_CONTENTS = _resolveSetOption(cfg, 'FORBID_CONTENTS', DEFAULT_FORBID_CONTENTS, {
        transform: transformCaseFunc
      });
      FORBID_TAGS = _resolveSetOption(cfg, 'FORBID_TAGS', clone({}), {
        transform: transformCaseFunc
      });
      FORBID_ATTR = _resolveSetOption(cfg, 'FORBID_ATTR', clone({}), {
        transform: transformCaseFunc
      });
      USE_PROFILES = objectHasOwnProperty(cfg, 'USE_PROFILES') ? cfg.USE_PROFILES && typeof cfg.USE_PROFILES === 'object' ? clone(cfg.USE_PROFILES) : cfg.USE_PROFILES : false;
      ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false; // Default true
      ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false; // Default true
      ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false; // Default false
      ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false; // Default true
      SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false; // Default false
      SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false; // Default true
      WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false; // Default false
      RETURN_DOM = cfg.RETURN_DOM || false; // Default false
      RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false; // Default false
      RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false; // Default false
      FORCE_BODY = cfg.FORCE_BODY || false; // Default false
      SANITIZE_DOM = cfg.SANITIZE_DOM !== false; // Default true
      SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false; // Default false
      KEEP_CONTENT = cfg.KEEP_CONTENT !== false; // Default true
      IN_PLACE = cfg.IN_PLACE || false; // Default false
      IS_ALLOWED_URI$1 = isRegex(cfg.ALLOWED_URI_REGEXP) ? cfg.ALLOWED_URI_REGEXP : IS_ALLOWED_URI; // Default regexp
      NAMESPACE = typeof cfg.NAMESPACE === 'string' ? cfg.NAMESPACE : HTML_NAMESPACE; // Default HTML namespace
      MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg, 'MATHML_TEXT_INTEGRATION_POINTS', () => addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS) // Default built-in map
      );
      HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg, 'HTML_INTEGRATION_POINTS', () => addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS) // Default built-in map
      );
      const customElementHandling = _resolveObjectOption(cfg, 'CUSTOM_ELEMENT_HANDLING', () => create(null));
      CUSTOM_ELEMENT_HANDLING = create(null);
      if (objectHasOwnProperty(customElementHandling, 'tagNameCheck') && isRegexOrFunction(customElementHandling.tagNameCheck)) {
        CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck; // Default undefined
      }
      if (objectHasOwnProperty(customElementHandling, 'attributeNameCheck') && isRegexOrFunction(customElementHandling.attributeNameCheck)) {
        CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck; // Default undefined
      }
      if (objectHasOwnProperty(customElementHandling, 'allowCustomizedBuiltInElements') && typeof customElementHandling.allowCustomizedBuiltInElements === 'boolean') {
        CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements; // Default undefined
      }
      seal(CUSTOM_ELEMENT_HANDLING);
      if (SAFE_FOR_TEMPLATES) {
        ALLOW_DATA_ATTR = false;
      }
      if (RETURN_DOM_FRAGMENT) {
        RETURN_DOM = true;
      }
      /* Parse profile info */
      if (USE_PROFILES) {
        ALLOWED_TAGS = addToSet({}, text);
        ALLOWED_ATTR = create(null);
        if (USE_PROFILES.html === true) {
          addToSet(ALLOWED_TAGS, html$1);
          addToSet(ALLOWED_ATTR, html);
        }
        if (USE_PROFILES.svg === true) {
          addToSet(ALLOWED_TAGS, svg$1);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.svgFilters === true) {
          addToSet(ALLOWED_TAGS, svgFilters);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.mathMl === true) {
          addToSet(ALLOWED_TAGS, mathMl$1);
          addToSet(ALLOWED_ATTR, mathMl);
          addToSet(ALLOWED_ATTR, xml);
        }
      }
      /* Always reset function-based ADD_TAGS / ADD_ATTR checks to prevent
       * leaking across calls when switching from function to array config */
      EXTRA_ELEMENT_HANDLING.tagCheck = null;
      EXTRA_ELEMENT_HANDLING.attributeCheck = null;
      /* Merge configuration parameters */
      if (objectHasOwnProperty(cfg, 'ADD_TAGS')) {
        if (typeof cfg.ADD_TAGS === 'function') {
          EXTRA_ELEMENT_HANDLING.tagCheck = cfg.ADD_TAGS;
        } else if (arrayIsArray(cfg.ADD_TAGS)) {
          if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) {
            ALLOWED_TAGS = clone(ALLOWED_TAGS);
          }
          addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, 'ADD_ATTR')) {
        if (typeof cfg.ADD_ATTR === 'function') {
          EXTRA_ELEMENT_HANDLING.attributeCheck = cfg.ADD_ATTR;
        } else if (arrayIsArray(cfg.ADD_ATTR)) {
          if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) {
            ALLOWED_ATTR = clone(ALLOWED_ATTR);
          }
          addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, 'ADD_FORBID_CONTENTS') && arrayIsArray(cfg.ADD_FORBID_CONTENTS)) {
        if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) {
          FORBID_CONTENTS = clone(FORBID_CONTENTS);
        }
        addToSet(FORBID_CONTENTS, cfg.ADD_FORBID_CONTENTS, transformCaseFunc);
      }
      /* Add #text in case KEEP_CONTENT is set to true */
      if (KEEP_CONTENT) {
        ALLOWED_TAGS['#text'] = true;
      }
      /* Add html, head and body to ALLOWED_TAGS in case WHOLE_DOCUMENT is true */
      if (WHOLE_DOCUMENT) {
        addToSet(ALLOWED_TAGS, ['html', 'head', 'body']);
      }
      /* Add tbody to ALLOWED_TAGS in case tables are permitted, see #286, #365 */
      if (ALLOWED_TAGS.table) {
        addToSet(ALLOWED_TAGS, ['tbody']);
        delete FORBID_TAGS.tbody;
      }
      // Re-derive the active Trusted Types policy from this configuration on
      // every parse. The active policy must never be sticky closure state that
      // outlives the config that set it: a caller-supplied policy left in place
      // after `clearConfig()` — or after a later call that supplied none, or
      // `TRUSTED_TYPES_POLICY: null` — could sign a subsequent "default"
      // `RETURN_TRUSTED_TYPE` result with a foreign, possibly unsafe policy.
      // See GHSA-vxr8-fq34-vvx9.
      if (cfg.TRUSTED_TYPES_POLICY) {
        if (typeof cfg.TRUSTED_TYPES_POLICY.createHTML !== 'function') {
          throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
        }
        if (typeof cfg.TRUSTED_TYPES_POLICY.createScriptURL !== 'function') {
          throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
        }
        // A caller-supplied policy applies to this configuration only.
        const previousTrustedTypesPolicy = trustedTypesPolicy;
        trustedTypesPolicy = cfg.TRUSTED_TYPES_POLICY;
        // Sign local variables required by `sanitize`. If the supplied policy's
        // `createHTML` is circular (i.e. it calls `DOMPurify.sanitize`), this
        // throws via the re-entrancy guard. Restore the previous policy first so
        // the instance is not left in a poisoned state. See #1422.
        try {
          emptyHTML = _createTrustedHTML('');
        } catch (error) {
          trustedTypesPolicy = previousTrustedTypesPolicy;
          throw error;
        }
      } else if (cfg.TRUSTED_TYPES_POLICY === null) {
        // Explicit opt-out for this call: perform no Trusted Types signing and
        // create nothing (so a strict `trusted-types` CSP that disallows a
        // `dompurify` policy can still call `sanitize` from inside its own
        // policy — see #1422). Resetting to `undefined` rather than a sticky
        // `null` also drops any previously retained caller policy, so it cannot
        // resurface on a later call, while still allowing the next config-less
        // call to restore the internal default policy. See GHSA-vxr8-fq34-vvx9.
        trustedTypesPolicy = undefined;
        emptyHTML = '';
      } else {
        // No policy supplied: keep the currently active policy if one is set — a
        // previously supplied policy is intentionally sticky across config-less
        // calls — otherwise fall back to the instance's own internal policy,
        // created at most once. (A policy supplied for a *single* call still
        // lingers by design; what must not linger is a policy whose configuration
        // has been torn down via `clearConfig()`, which restores the default.)
        if (trustedTypesPolicy === undefined) {
          trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
        }
        // Sign internal variables only when a policy is active. A falsy policy
        // (Trusted Types unsupported, creation failed, or an explicit opt-out)
        // leaves `emptyHTML` as a plain string, so we never call `.createHTML` on
        // a non-policy and throw. See #1422.
        if (trustedTypesPolicy && typeof emptyHTML === 'string') {
          emptyHTML = _createTrustedHTML('');
        }
      }
      // Prevent further manipulation of configuration.
      // Not available in IE8, Safari 5, etc.
      if (freeze) {
        freeze(cfg);
      }
      CONFIG = cfg;
    };
    /* Keep track of all possible SVG and MathML tags
     * so that we can perform the namespace checks
     * correctly. */
    const ALL_SVG_TAGS = addToSet({}, [...svg$1, ...svgFilters, ...svgDisallowed]);
    const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
    /**
     * Namespace rules for an element in the SVG namespace.
     *
     * @param tagName the element's lowercase tag name
     * @param parent the (possibly simulated) parent node
     * @param parentTagName the parent's lowercase tag name
     * @returns true if a spec-compliant parser could produce this element
     */
    const _checkSvgNamespace = function _checkSvgNamespace(tagName, parent, parentTagName) {
      // The only way to switch from HTML namespace to SVG
      // is via <svg>. If it happens via any other tag, then
      // it should be killed.
      if (parent.namespaceURI === HTML_NAMESPACE) {
        return tagName === 'svg';
      }
      // The only way to switch from MathML to SVG is via <svg>
      // if the parent is either <annotation-xml> or a MathML
      // text integration point.
      if (parent.namespaceURI === MATHML_NAMESPACE) {
        return tagName === 'svg' && (parentTagName === 'annotation-xml' || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
      }
      // We only allow elements that are defined in SVG
      // spec. All others are disallowed in SVG namespace.
      return Boolean(ALL_SVG_TAGS[tagName]);
    };
    /**
     * Namespace rules for an element in the MathML namespace.
     *
     * @param tagName the element's lowercase tag name
     * @param parent the (possibly simulated) parent node
     * @param parentTagName the parent's lowercase tag name
     * @returns true if a spec-compliant parser could produce this element
     */
    const _checkMathMlNamespace = function _checkMathMlNamespace(tagName, parent, parentTagName) {
      // The only way to switch from HTML namespace to MathML
      // is via <math>. If it happens via any other tag, then
      // it should be killed.
      if (parent.namespaceURI === HTML_NAMESPACE) {
        return tagName === 'math';
      }
      // The only way to switch from SVG to MathML is via
      // <math> and HTML integration points
      if (parent.namespaceURI === SVG_NAMESPACE) {
        return tagName === 'math' && HTML_INTEGRATION_POINTS[parentTagName];
      }
      // We only allow elements that are defined in MathML
      // spec. All others are disallowed in MathML namespace.
      return Boolean(ALL_MATHML_TAGS[tagName]);
    };
    /**
     * Namespace rules for an element in the HTML namespace.
     *
     * @param tagName the element's lowercase tag name
     * @param parent the (possibly simulated) parent node
     * @param parentTagName the parent's lowercase tag name
     * @returns true if a spec-compliant parser could produce this element
     */
    const _checkHtmlNamespace = function _checkHtmlNamespace(tagName, parent, parentTagName) {
      // The only way to switch from SVG to HTML is via
      // HTML integration points, and from MathML to HTML
      // is via MathML text integration points
      if (parent.namespaceURI === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) {
        return false;
      }
      if (parent.namespaceURI === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) {
        return false;
      }
      // We disallow tags that are specific for MathML
      // or SVG and should never appear in HTML namespace
      return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
    };
    /**
     * @param element a DOM element whose namespace is being checked
     * @returns Return false if the element has a
     *  namespace that a spec-compliant parser would never
     *  return. Return true otherwise.
     */
    const _checkValidNamespace = function _checkValidNamespace(element) {
      let parent = getParentNode(element);
      // In JSDOM, if we're inside shadow DOM, then parentNode
      // can be null. We just simulate parent in this case.
      if (!parent || !parent.tagName) {
        parent = {
          namespaceURI: NAMESPACE,
          tagName: 'template'
        };
      }
      const tagName = stringToLowerCase(element.tagName);
      const parentTagName = stringToLowerCase(parent.tagName);
      if (!ALLOWED_NAMESPACES[element.namespaceURI]) {
        return false;
      }
      if (element.namespaceURI === SVG_NAMESPACE) {
        return _checkSvgNamespace(tagName, parent, parentTagName);
      }
      if (element.namespaceURI === MATHML_NAMESPACE) {
        return _checkMathMlNamespace(tagName, parent, parentTagName);
      }
      if (element.namespaceURI === HTML_NAMESPACE) {
        return _checkHtmlNamespace(tagName, parent, parentTagName);
      }
      // For XHTML and XML documents that support custom namespaces
      if (PARSER_MEDIA_TYPE === 'application/xhtml+xml' && ALLOWED_NAMESPACES[element.namespaceURI]) {
        return true;
      }
      // The code should never reach this place (this means
      // that the element somehow got namespace that is not
      // HTML, SVG, MathML or allowed via ALLOWED_NAMESPACES).
      // Return false just in case.
      return false;
    };
    /**
     * _forceRemove
     *
     * @param node a DOM node
     */
    const _forceRemove = function _forceRemove(node) {
      arrayPush(DOMPurify.removed, {
        element: node
      });
      try {
        // eslint-disable-next-line unicorn/prefer-dom-node-remove
        getParentNode(node).removeChild(node);
      } catch (_) {
        /* The normal detach failed — this is reached for a parentless node
           (getParentNode() is null, so .removeChild throws). Element.prototype
           .remove() is itself a spec no-op on a parentless node, so a recorded
           "removal" would otherwise hand the caller back an intact,
           payload-bearing node (e.g. a detached IN_PLACE root the mXSS canary or
           the style-with-element-child rule decided to kill). Fail closed by
           throwing — exactly as a clobbered root does at the IN_PLACE entry —
           rather than trying to "neutralize" the node via its own methods.
           Neutralizing would mean calling getAttributeNames()/removeAttribute()
           on the node, both of which a <form> root can clobber via a named child
           (and _isClobbered does not even probe getAttributeNames), so the
           neutralize step could itself be silently defeated, leaving the payload
           intact. A throw touches only the cached, clobber-safe remove() and
           getParentNode(). Generalizes GHSA-r47g-fvhr-h676 (clobbered-form root)
           to every root-kill reason. REPORT-3.
                  This lives inside the catch, so it never fires for a normally-removed
           in-tree node: those have a parent, removeChild() succeeds, and the
           catch is not entered. Only a kept (parentless) root reaches here. */
        remove(node);
        if (!getParentNode(node)) {
          throw typeErrorCreate('a node selected for removal could not be detached from its tree ' + 'and cannot be safely returned; refusing to sanitize in place');
        }
      }
    };
    /**
     * _stripAttributeNode
     *
     * Remove a single Attr node case/namespace-exactly on an attribute-teardown
     * path. Name-based removeAttribute() ASCII-lowercases its lookup key for an
     * HTML element in an HTML document and so silently misses a case-preserved
     * handler (e.g. `ONERROR` off an XML/XHTML import) - the same defect
     * _removeAttribute() was fixed for, which a name-based call would reintroduce
     * on these IN_PLACE teardown paths. Unlike _removeAttribute this does not
     * record into DOMPurify.removed: the neutralize passes intentionally do not
     * book-keep. A clobbered/detached node falls back to best-effort name-based
     * removal.
     *
     * @param element the element to strip the attribute from
     * @param attribute the Attr node to remove
     * @param name the attribute's name, for the fallback path
     */
    const _stripAttributeNode = function _stripAttributeNode(element, attribute, name) {
      try {
        removeAttributeNode(element, attribute);
      } catch (_) {
        try {
          element.removeAttribute(name);
        } catch (_) {}
      }
    };
    /**
     * _neutralizeRoot
     *
     * Fail-closed teardown of an in-place root after the sanitize walk aborts
     * (campaign-3 F2). An internal throw mid-walk — e.g. a page-registered
     * custom element's reaction detaches a node so `_forceRemove`'s deliberate
     * parentless guard throws, or any other re-entrant engine mutation — would
     * otherwise leave the caller's *live* tree half-sanitized, with everything
     * after the abort point still carrying its handlers. There is no safe way
     * to resume the walk (the tree mutated under us), so we strip the root bare:
     * remove every child and every attribute, then let the caller's catch see
     * the original error. Clobber-safe (cached `remove`/`childNodes`/`attributes`
     * getters; the root was already clobber-pre-flighted at the IN_PLACE entry).
     *
     * @param root the in-place root to empty
     */
    const _neutralizeRoot = function _neutralizeRoot(root) {
      /* Strip every disallowed attribute (on* handlers included) off the whole
         subtree BEFORE detaching anything. Detaching first would hand back
         handler-bearing originals (e.g. an already-loading `<img onerror>`)
         whose queued resource event still fires in page scope after we throw.
         Clobber-safe reads; a doomed clobbered node's own attributes are
         irrelevant while its non-clobbered descendants are reached and scrubbed. */
      _neutralizeSubtree(root);
      const childNodes = getChildNodes(root);
      if (childNodes) {
        const snapshot = [];
        arrayForEach(childNodes, child => {
          arrayPush(snapshot, child);
        });
        arrayForEach(snapshot, child => {
          try {
            remove(child);
          } catch (_) {
            /* Best-effort teardown; a still-attached child is handled below */
          }
        });
      }
      const attributes = getAttributes(root);
      if (attributes) {
        for (let i = attributes.length - 1; i >= 0; --i) {
          const attribute = attributes[i];
          const name = attribute && attribute.name;
          if (typeof name === 'string') {
            _stripAttributeNode(root, attribute, name);
          }
        }
      }
    };
    /**
     * _removeAttribute
     *
     * Name-based getAttributeNode()/removeAttribute() ASCII-lowercase their
     * lookup key for HTML elements in an HTML document, so they silently miss an
     * attribute whose stored qualified name still contains uppercase ASCII
     * letters. That happens when the node came from a case-preserving source
     * (an XML/XHTML document imported via importNode(), or createAttributeNS()),
     * where e.g. `ONERROR` survives the walk: the policy check lowercases to
     * `onerror` and rejects it, but `removeAttribute('ONERROR')` looks up
     * `onerror` and finds nothing. Remove the exact Attr node instead, which is
     * case- and namespace-exact, and fall back to name-based removal only when
     * the caller could not supply the node.
     *
     * @param name an Attribute name
     * @param element a DOM node
     * @param attr the exact Attr node to remove, when the caller has it
     */
    const _removeAttribute = function _removeAttribute(name, element, attr) {
      if (!attr) {
        try {
          attr = element.getAttributeNode(name);
        } catch (_) {
          attr = null;
        }
      }
      arrayPush(DOMPurify.removed, {
        attribute: attr || null,
        from: element
      });
      try {
        if (attr) {
          removeAttributeNode(element, attr);
        } else {
          element.removeAttribute(name);
        }
      } catch (_) {
        /* Clobbered or already-detached node - best-effort fall back to a
           name-based removal so the "is" handling below still runs. Note this
           fallback ASCII-lowercases its lookup key in an HTML document and so
           cannot reach a case-preserved attribute name; the cached
           removeAttributeNode() above is what removes those, and a clobbered
           form is already removed wholesale by _isClobbered() before reaching
           here. */
        try {
          element.removeAttribute(name);
        } catch (_) {}
      }
      // We void attribute values for unremovable "is" attributes
      if (name === 'is') {
        if (RETURN_DOM || RETURN_DOM_FRAGMENT) {
          try {
            _forceRemove(element);
          } catch (_) {}
        } else {
          try {
            element.setAttribute(name, '');
          } catch (_) {}
        }
      }
    };
    /**
     * _stripDisallowedAttributes
     *
     * Removes every attribute the active configuration does not allow from a
     * single element, using the same allowlist as the main attribute pass (so
     * `on*` handlers go, but no `/^on/` blocklist is introduced). Used only to
     * neutralise nodes that are being discarded from an in-place tree.
     *
     * @param element the element to strip
     */
    const _stripDisallowedAttributes = function _stripDisallowedAttributes(element) {
      const attributes = getAttributes(element);
      if (!attributes) {
        return;
      }
      for (let i = attributes.length - 1; i >= 0; --i) {
        const attribute = attributes[i];
        const name = attribute && attribute.name;
        if (typeof name !== 'string' || ALLOWED_ATTR[transformCaseFunc(name)]) {
          continue;
        }
        _stripAttributeNode(element, attribute, name);
      }
    };
    /**
     * _neutralizeSubtree
     *
     * Completes the audit-5 F1 fix across every removal path. The KEEP_CONTENT
     * move-hoist neutralises only disallowed-tag removals; clobber, mXSS-canary,
     * namespace, comment, processing-instruction and KEEP_CONTENT:false removals
     * all drop their subtree wholesale via `_forceRemove`. On the IN_PLACE path
     * those dropped nodes are detached from the caller's LIVE tree but a
     * handler-bearing original among them (an `<img onerror>`/`<video>` that was
     * loading) keeps its queued resource event, which fires in page scope after
     * sanitize returns. This walks a removed subtree and strips every attribute
     * the active configuration does not allow — so `on*` handlers are cancelled
     * through the SAME allowlist that governs kept nodes, not a separate `/^on/`
     * blocklist. Run synchronously before sanitize returns, i.e. before any
     * queued event can fire. Hook-free by design: these nodes leave the output,
     * so firing attribute hooks for them would be surprising. Clobber-safe reads;
     * a doomed clobbered node may shadow `removeAttribute` (its own attributes are
     * irrelevant — it is discarded — while its non-clobbered descendants, e.g.
     * the `<img>`, are reached and scrubbed).
     *
     * @param root the root of a removed subtree to neutralise
     */
    const _neutralizeSubtree = function _neutralizeSubtree(root) {
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        const nodeType = _readNodeType(node);
        if (nodeType === NODE_TYPE.element) {
          _stripDisallowedAttributes(node);
        }
        const childNodes = getChildNodes(node);
        if (childNodes) {
          for (let i = childNodes.length - 1; i >= 0; --i) {
            stack.push(childNodes[i]);
          }
        }
      }
    };
    /**
     * _neutralizePatchLinkage
     *
     * IN_PLACE entry pre-pass (declarative-partial-updates / streaming
     * hardening, https://github.com/WICG/declarative-partial-updates).
     *
     * The main walk strips patch linkage (`for`/`patchsrc`) and removes range
     * markers (PIs / markup comments) node-by-node, in document order, AS it
     * reaches each node. On a live in-place root that leaves a window: from the
     * moment the root is connected until the walk arrives at a given node, that
     * node's linkage is live. A patch applied on connection/stream can fire as
     * a microtask during the walk and inject or teleport an unsanitized DOM
     * range into a region the iterator has already passed and will not revisit,
     * so the post-return "tree is sanitized" contract is violated. Sweep the
     * whole tree once up front and sever every linkage before the walk begins,
     * closing that window.
     *
     * This CANNOT undo a patch that already fired before sanitize ran — that is
     * the irreducible "do not IN_PLACE a live-connected attacker tree" caveat —
     * but it closes everything from sanitize-start onward. Gated on SAFE_FOR_XML
     * to group with the rest of the declarative-partial-updates handling and
     * stay overridable, consistent with the codebase.
     *
     * Clobber-safe traversal (cached childNodes getter); per-node try/catch so a
     * clobbered root cannot defeat the sweep of its non-clobbered descendants.
     *
     * NOTE (pending real-Chrome confirmation, see test/declarative-patch-probe
     * .html Q1): this mirrors the existing policy of keeping `for` on
     * <label>/<output>. If the shipping feature can drive a patch through a
     * surviving `for`-on-label/output + `id` pair, this pre-pass and the
     * attribute check at _isBasicCustomElement's caller must additionally drop
     * that pair on the IN_PLACE path. Left as-is until the taxonomy is verified.
     *
     * @param root the in-place root to sweep
     */
    /**
     * Central policy for declarative-partial-updates patch-linkage attributes,
     * shared by the _neutralizePatchLinkage pre-pass and _isValidAttribute so
     * the two sites cannot drift: `patchsrc` always links, `for` links
     * everywhere except on <label>/<output>, and the whole policy is gated on
     * SAFE_FOR_XML (see the rationale block in _isValidAttribute).
     *
     * @param lcName the transformCaseFunc'd attribute name
     * @param lcTag the transformCaseFunc'd tag name of the carrying element
     * @return true if the attribute is patch linkage and must be dropped
     */
    const _isPatchLinkageAttribute = function _isPatchLinkageAttribute(lcName, lcTag) {
      if (!SAFE_FOR_XML) {
        return false;
      }
      if (lcName === 'patchsrc') {
        return true;
      }
      return lcName === 'for' && lcTag !== 'label' && lcTag !== 'output';
    };
    const _neutralizePatchLinkage = function _neutralizePatchLinkage(root) {
      if (!SAFE_FOR_XML) {
        return;
      }
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        const nodeType = _readNodeType(node);
        /* Remove range markers (the target side of a patch linkage): every
           processing instruction, and any markup-bearing comment. */
        if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
          try {
            remove(node);
          } catch (_) {
            /* Best-effort */
          }
          continue;
        }
        /* Strip patch-source attributes (the source side) off elements. */
        if (nodeType === NODE_TYPE.element) {
          const element = node;
          const lcTag = transformCaseFunc(_readNodeName(node));
          try {
            if (element.hasAttribute && element.hasAttribute('patchsrc')) {
              element.removeAttribute('patchsrc');
            }
            if (element.hasAttribute && element.hasAttribute('for') && _isPatchLinkageAttribute('for', lcTag)) {
              element.removeAttribute('for');
            }
          } catch (_) {
            /* Clobbered removeAttribute/hasAttribute on a doomed node — ignore */
          }
        }
        const childNodes = getChildNodes(node);
        if (childNodes) {
          for (let i = childNodes.length - 1; i >= 0; --i) {
            stack.push(childNodes[i]);
          }
        }
      }
    };
    /**
     * _initDocument
     *
     * @param dirty - a string of dirty markup
     * @return a DOM, filled with the dirty markup
     */
    const _initDocument = function _initDocument(dirty) {
      /* Create a HTML document */
      let doc = null;
      let leadingWhitespace = null;
      if (FORCE_BODY) {
        dirty = '<remove></remove>' + dirty;
      } else {
        /* If FORCE_BODY isn't used, leading whitespace needs to be preserved manually */
        const matches = stringMatch(dirty, /^[\r\n\t ]+/);
        leadingWhitespace = matches && matches[0];
      }
      if (PARSER_MEDIA_TYPE === 'application/xhtml+xml' && NAMESPACE === HTML_NAMESPACE) {
        // Root of XHTML doc must contain xmlns declaration (see https://www.w3.org/TR/xhtml1/normative.html#strict)
        dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + '</body></html>';
      }
      const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
      /*
       * Use the DOMParser API by default, fallback later if needs be
       * DOMParser not work for svg when has multiple root element.
       */
      if (NAMESPACE === HTML_NAMESPACE) {
        try {
          doc = new DOMParser().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
        } catch (_) {}
      }
      /* Use createHTMLDocument in case DOMParser is not available */
      if (!doc || !doc.documentElement) {
        doc = implementation.createDocument(NAMESPACE, 'template', null);
        try {
          doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
        } catch (_) {
          // Syntax error if dirtyPayload is invalid xml
        }
      }
      const body = doc.body || doc.documentElement;
      if (dirty && leadingWhitespace) {
        body.insertBefore(document.createTextNode(leadingWhitespace), body.childNodes[0] || null);
      }
      /* Work on whole document or just its body */
      if (NAMESPACE === HTML_NAMESPACE) {
        return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? 'html' : 'body')[0];
      }
      return WHOLE_DOCUMENT ? doc.documentElement : body;
    };
    /**
     * Creates a NodeIterator object that you can use to traverse filtered lists of nodes or elements in a document.
     *
     * @param root The root element or node to start traversing on.
     * @return The created NodeIterator
     */
    const _createNodeIterator = function _createNodeIterator(root) {
      /* Read ownerDocument through the cached Node.prototype getter, never the
         direct property. HTMLFormElement has [LegacyOverrideBuiltIns], so a
         clobbering child (<input name="ownerDocument"> or a form-associated
         external input) shadows the prototype getter and makes a direct read
         return that <input>. createNodeIterator.call(<input>, ...) then throws
         "Illegal invocation", and on the IN_PLACE path that throw lands before
         the walk's fail-closed barrier - leaving the caller's live tree, with
         any already-armed handler in it, un-neutralized. The cached getter
         returns the real Document regardless of the clobber. */
      const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
      return createNodeIterator.call(doc || root, root,
      // eslint-disable-next-line no-bitwise
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
    };
    /**
     * Replace template expression syntax (mustache, ERB, template
     * literal) with a space; shared by all SAFE_FOR_TEMPLATES scrub
     * sites. Order matters: mustache, then ERB, then template literal.
     *
     * @param value the string to scrub
     * @returns the scrubbed string
     */
    const _stripTemplateExpressions = function _stripTemplateExpressions(value) {
      value = stringReplace(value, MUSTACHE_EXPR$1, ' ');
      value = stringReplace(value, ERB_EXPR$1, ' ');
      value = stringReplace(value, TMPLIT_EXPR$1, ' ');
      return value;
    };
    /**
     * Strip template-engine expressions ({{...}}, ${...}, <%...%>) from the
     * character data of an element subtree. Used as the final safety net for
     * SAFE_FOR_TEMPLATES on every DOM-returning code path so that expressions
     * which only form after text-node normalization (e.g. fragments split across
     * stripped elements) cannot survive into a template-evaluating framework.
     *
     * Walks text/comment/CDATA/processing-instruction nodes and mutates `.data`
     * in place rather than round-tripping through innerHTML. This preserves
     * descendant node references (important for IN_PLACE callers), avoids a
     * serialize/reparse cycle, and reads literal character data — which means
     * `<%...%>` in text content matches the ERB regex against its real bytes
     * instead of the HTML-entity-escaped form innerHTML would produce.
     *
     * Attribute values are not visited here; SAFE_FOR_TEMPLATES handling for
     * attributes is performed during the per-node `_sanitizeAttributes` pass.
     *
     * @param node The root element whose character data should be scrubbed.
     */
    const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
      var _node$querySelectorAl;
      node.normalize();
      /* Clobber-safe ownerDocument read, same reasoning as _createNodeIterator:
         under SAFE_FOR_TEMPLATES this runs on the live IN_PLACE root, which may
         carry a form-named-getter override of ownerDocument. */
      const doc = getOwnerDocument ? getOwnerDocument(node) : node.ownerDocument;
      const walker = createNodeIterator.call(doc || node, node,
      // eslint-disable-next-line no-bitwise
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_CDATA_SECTION | NodeFilter.SHOW_PROCESSING_INSTRUCTION, null);
      let currentNode = walker.nextNode();
      while (currentNode) {
        currentNode.data = _stripTemplateExpressions(currentNode.data);
        currentNode = walker.nextNode();
      }
      // NodeIterator does not descend into <template>.content per the DOM spec,
      // so we must explicitly recurse into each template's content fragment,
      // mirroring the approach used by _sanitizeShadowDOM.
      const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, 'template');
      if (templates) {
        arrayForEach(templates, tmpl => {
          if (_isDocumentFragment(tmpl.content)) {
            _scrubTemplateExpressions2(tmpl.content);
          }
        });
      }
    };
    /**
     * _isClobbered
     *
     * Detect DOM-clobbering on HTMLFormElement nodes. Form is the only HTML
     * interface with [LegacyOverrideBuiltIns]; a descendant element with a
     * `name` attribute matching a prototype property shadows that property
     * on direct reads. We use this check at the IN_PLACE entry-point and
     * during attribute sanitization to refuse clobbered forms.
     *
     * @param element element to check for clobbering attacks
     * @return true if clobbered, false if safe
     */
    const _isClobbered = function _isClobbered(element) {
      // Realm-independent tag-name probe. If we can't determine the tag
      // name at all, we can't reason about clobbering — return false
      // (the caller's other defences still apply).
      const realTagName = getNodeName ? getNodeName(element) : null;
      if (typeof realTagName !== 'string') {
        return false;
      }
      if (transformCaseFunc(realTagName) !== 'form') {
        return false;
      }
      return typeof element.nodeName !== 'string' || typeof element.textContent !== 'string' || typeof element.removeChild !== 'function' ||
      // Realm-safe NamedNodeMap detection: equality against the cached
      // prototype getter. Clobbered .attributes (e.g. <input name="attributes">)
      // makes the direct read diverge from the cached read; a clean form
      // (same-realm OR foreign-realm) has both reads pointing at the same
      // canonical NamedNodeMap.
      element.attributes !== getAttributes(element) || typeof element.removeAttribute !== 'function' ||
      // A form descendant named "removeAttributeNode" or "getAttributeNode"
      // shadows these Attr-node methods via [LegacyOverrideBuiltIns].
      // _removeAttribute() / _stripAttributeNode() reach for
      // element.removeAttributeNode(attr) first; when it is shadowed the call
      // throws and the name-based fallback element.removeAttribute(name)
      // ASCII-lowercases its lookup key in an HTML document, silently missing
      // a case-preserved event-handler attribute (e.g. an ONANIMATIONSTART
      // that reached the sanitizer through an XML/XHTML parse). Flag the form
      // so it is removed wholesale, exactly as for the other shadowed methods.
      typeof element.removeAttributeNode !== 'function' || typeof element.getAttributeNode !== 'function' || typeof element.setAttribute !== 'function' || typeof element.namespaceURI !== 'string' || typeof element.insertBefore !== 'function' || typeof element.hasChildNodes !== 'function' ||
      // NodeType clobbering probe. Cached Node.prototype.nodeType getter
      // returns the integer 1 for any Element regardless of realm; direct
      // read on a clobbered form (e.g. <input name="nodeType">) returns
      // the named child element. Cheap addition — nodeType is read from
      // an internal slot, no serialization cost — and removes a residual
      // clobbering surface used by several mXSS / PI / comment branches
      // in _sanitizeElements that compare currentNode.nodeType directly.
      element.nodeType !== getNodeType(element) ||
      // HTMLFormElement has [LegacyOverrideBuiltIns]: a descendant named
      // "childNodes" shadows the prototype getter. Direct reads of
      // form.childNodes from a clobbered form return the named child
      // instead of the real NodeList, so any walk that reads it directly
      // skips the form's real children. Compare the direct read to the
      // cached Node.prototype getter — when the form's named-property
      // getter intercepts the read, the two values differ and we flag
      // the form. This catches every clobbering child type (input,
      // select, etc.) regardless of whether the named child happens to
      // carry a numeric .length, which a typeof-based probe would miss
      // (e.g. HTMLSelectElement.length is a defined unsigned-long).
      element.childNodes !== getChildNodes(element);
    };
    /**
     * Checks whether the given value is a DocumentFragment from any realm.
     *
     * The realm-independent replacement reads `nodeType` through the cached
     * Node.prototype getter and compares to the DOCUMENT_FRAGMENT_NODE
     * constant (11). nodeType is a numeric value resolved from the node's
     * internal slot, identical across realms for the same kind of node.
     *
     * @param value object to check
     * @return true if value is a DocumentFragment-shaped node from any realm
     */
    const _isDocumentFragment = function _isDocumentFragment(value) {
      if (!getNodeType || typeof value !== 'object' || value === null) {
        return false;
      }
      try {
        return getNodeType(value) === NODE_TYPE.documentFragment;
      } catch (_) {
        return false;
      }
    };
    /**
     * Checks whether the given object is a DOM node, including nodes that
     * originate from a different window/realm (e.g. an iframe's
     * contentDocument). The previous `value instanceof Node` check was
     * realm-bound: nodes from a different window failed it, causing
     * sanitize() to silently stringify them and reset IN_PLACE to false,
     * returning the original node unsanitized. See GHSA-4w3q-35jp-p934.
     *
     * @param value object to check whether it's a DOM node
     * @return true if value is a DOM node from any realm
     */
    const _isNode = function _isNode(value) {
      if (!getNodeType || typeof value !== 'object' || value === null) {
        return false;
      }
      try {
        return typeof getNodeType(value) === 'number';
      } catch (_) {
        return false;
      }
    };
    function _executeHooks(hooks, currentNode, data) {
      if (hooks.length === 0) {
        return;
      }
      arrayForEach(hooks, hook => {
        hook.call(DOMPurify, currentNode, data, CONFIG);
      });
    }
    /**
     * Structural-threat checks that condemn a node regardless of the
     * allowlists: mXSS via namespace confusion, risky CSS construction,
     * processing instructions, markup-bearing comments. Pure predicate;
     * the caller removes. Check order is load-bearing.
     *
     * @param currentNode the node to inspect
     * @param tagName the node's transformCaseFunc'd tag name
     * @return true if the node must be removed
     */
    const _isUnsafeNode = function _isUnsafeNode(currentNode, tagName) {
      /* Detect mXSS attempts abusing namespace confusion */
      if (SAFE_FOR_XML && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) {
        return true;
      }
      /* Remove rawtext/literal-text elements whose literal serialization
         re-opens markup on an HTML reparse - shapes (a) and (b) documented at
         LITERAL_TEXT_ELEMENTS. Both are invisible to rule 1 above (which
         self-disables once there is an element child, and whose second probe
         reads the innerHTML an XML/XHTML document serializes escaped), which
         is why both probes here read textContent instead. Previously only
         `style`-with-element-child was covered; every element in
         LITERAL_TEXT_ELEMENTS shares this literal serialization and is
         equally affected. */
      if (SAFE_FOR_XML && currentNode.namespaceURI === HTML_NAMESPACE && LITERAL_TEXT_ELEMENTS[tagName] && (_isNode(currentNode.firstElementChild) || typeof currentNode.textContent === 'string' && regExpTest(LITERAL_TEXT_CLOSE[tagName], currentNode.textContent))) {
        return true;
      }
      /* Remove any occurrence of processing instructions */
      if (currentNode.nodeType === NODE_TYPE.processingInstruction) {
        return true;
      }
      /* Remove any kind of possibly harmful comments */
      if (SAFE_FOR_XML && currentNode.nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, currentNode.data)) {
        return true;
      }
      return false;
    };
    /**
     * Evaluate a CUSTOM_ELEMENT_HANDLING check (a RegExp or a predicate
     * function, per the validation in _parseConfig) against a name.
     * Additional arguments are forwarded to predicate functions - the
     * attributeNameCheck predicate receives the tag name as its second
     * argument. A null/absent check never matches.
     *
     * @param check the configured tagNameCheck / attributeNameCheck value
     * @param name the name to test
     * @param args extra arguments forwarded to a predicate function
     * @return true if the check matches the name
     */
    const _matchesNameCheck = function _matchesNameCheck(check, name) {
      if (check instanceof RegExp) {
        return regExpTest(check, name);
      }
      if (check instanceof Function) {
        for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
          args[_key - 2] = arguments[_key];
        }
        return Boolean(check(name, ...args));
      }
      return false;
    };
    /**
     * Handle a node whose tag is forbidden or not allowlisted: keep
     * allowed custom elements (false return exits _sanitizeElements
     * early - the namespace and fallback-tag removal checks are
     * intentionally skipped for kept custom elements), else hoist
     * content per KEEP_CONTENT and remove.
     *
     * A kept custom element is the ONLY case in which this function
     * returns false, so the caller uses that return value to run the
     * afterSanitizeElements hook on the kept element and keep the
     * element-hook lifecycle consistent with normal allowlisted
     * elements (GHSA-c2j3-45gr-mqc4).
     *
     * @param currentNode the disallowed node
     * @param tagName the node's transformCaseFunc'd tag name
     * @return true if the node was removed, false if kept
     */
    const _sanitizeDisallowedNode = function _sanitizeDisallowedNode(currentNode, tagName, root) {
      /* Check if we have a custom element to handle */
      if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) {
        return false;
      }
      /* Keep content except for bad-listed elements.
           Use the cached prototype getters exclusively — the previous code
           had `|| currentNode.parentNode` / `|| currentNode.childNodes`
           fallbacks, but the cached getters always return the canonical
           value (or null for a real parent-less node), so the fallback
           path was dead in safe cases and a clobbering surface in unsafe
           ones. Falsy cached results stay falsy; the `if (childNodes &&
           parentNode)` check already gates correctly. */
      if (KEEP_CONTENT && !FORBID_CONTENTS[tagName]) {
        const parentNode = getParentNode(currentNode);
        const childNodes = getChildNodes(currentNode);
        if (childNodes && parentNode) {
          const childCount = childNodes.length;
          /* Hoist by moving each child up one level rather than deep-cloning
               it. Moving transfers every descendant exactly once, so a chain of
               nested disallowed elements costs O(n) instead of the O(n^2) that
               re-cloning the shrinking subtree at each level produced; it also
               empties the removed original, so `DOMPurify.removed` no longer
               pins whole subtrees. Moving preserves the in-place guarantee too:
               an original carrying already-queued resource events (`<img
               onerror>`, `<video>`/`<audio>` error, lazy/`onload`, …) is
               relocated and sanitised rather than left detached but still armed.
                        The sole case that must clone is removing the walk root itself.
               The result is serialised from the root's subtree, so a restrictive
               ALLOWED_TAGS that strips the root (`body` on the string path) must
               leave the content inside it, which only cloning does. In IN_PLACE
               the root is pre-validated as an allowed tag and so is never removed
               here, so that path always takes the move branch.
                        `childNodes` is live; a tail-to-head walk keeps `childNodes[i]`
               valid whether we move (drops the trailing entry) or clone (leaves
               the list intact). */
          for (let i = childCount - 1; i >= 0; --i) {
            const hoisted = currentNode === root ? cloneNode(childNodes[i], true) : childNodes[i];
            parentNode.insertBefore(hoisted, getNextSibling(currentNode));
          }
        }
      }
      _forceRemove(currentNode);
      return true;
    };
    /**
     * Fork a hook-mutable allowlist off its shared binding the first time a
     * (possibly lazily-installed) uponSanitize* hook is about to see it, so the
     * hook cannot widen the per-instance default or the setConfig binding by
     * reference and leak past the call. Returns the set unchanged once it is
     * already call-local, so repeated calls across elements are idempotent.
     *
     * @param hookList the uponSanitize* hook array for this event
     * @param set the current ALLOWED_TAGS / ALLOWED_ATTR binding
     * @param defaultSet the per-instance DEFAULT_ALLOWED_* constant
     * @param setConfigSet the captured setConfig() binding, or null
     * @return a call-local clone if a hook is present and set is still shared,
     *   else set unchanged
     */
    const _forkSharedAllowlist = function _forkSharedAllowlist(hookList, set, defaultSet, setConfigSet) {
      if (hookList.length === 0) {
        return set;
      }
      return set === defaultSet || set === setConfigSet ? clone(set) : set;
    };
    /**
     * Shared guard for a node that a hook has detached from the walk tree,
     * used after each element-hook site in _sanitizeElements. Detaching is a
     * long-standing user pattern (issue #469; draw.io-style foreignObject
     * filtering). Per the cached, unclobberable parentNode getter the node is
     * genuinely out of the tree, so it can reach neither the serialized
     * output nor an IN_PLACE live tree; treat it as removed and stop
     * processing it. Without this guard, the unsafe-node / namespace checks
     * would call _forceRemove on a parentless node and hit the REPORT-3
     * fail-closed throw — which exists for nodes DOMPurify wants gone but
     * *cannot* detach (clobbered / parentless roots), the opposite of a node
     * that is already safely gone. The walk root is exempt: a detached
     * IN_PLACE root is legitimate input and must still be fully sanitized,
     * and a kill-decision on it must keep hitting the REPORT-3 throw.
     *
     * Nodes detached by hooks stay the hook's responsibility for placement:
     * they are not recorded in DOMPurify.removed, so the post-walk IN_PLACE
     * pass (which iterates DOMPurify.removed) does not reach them. But a
     * hook-detached subtree can still hold a queued resource-event handler -
     * e.g. an <img onload> that began loading when the caller built the live
     * tree - which fires in page scope after sanitize returns even though the
     * handler never reached the returned tree. That is the audit-5 F1 hazard,
     * and the documented node.remove() hook pattern walks straight into it.
     * So on the IN_PLACE path we neutralize the detached subtree inline,
     * stripping its non-allow-listed attributes before returning, exactly as
     * the post-walk pass does for _forceRemove'd subtrees.
     *
     * @param currentNode the node a hook may have detached
     * @param root the current walk root
     * @return true if the node is detached and now handled, false otherwise
     */
    const _handleHookDetachedNode = function _handleHookDetachedNode(currentNode, root) {
      if (currentNode === root || getParentNode(currentNode) !== null) {
        return false;
      }
      if (IN_PLACE) {
        _neutralizeSubtree(currentNode);
      }
      return true;
    };
    /**
     * _sanitizeElements
     *
     * @protect nodeName
     * @protect textContent
     * @protect removeChild
     * @param currentNode to check for permission to exist
     * @return true if node was killed, false if left alive
     */
    const _sanitizeElements = function _sanitizeElements(currentNode, root) {
      /* Execute a hook if present */
      _executeHooks(hooks.beforeSanitizeElements, currentNode, null);
      /* A hook may have detached the node - treat it as removed (see
         _handleHookDetachedNode for the full rationale). */
      if (_handleHookDetachedNode(currentNode, root)) {
        return true;
      }
      /* Check if element is clobbered or can clobber */
      if (_isClobbered(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      /* Now let's check the element's type and name */
      const tagName = transformCaseFunc(_readNodeName(currentNode));
      /* Close the pre-walk clone-guard's timing gap: an uponSanitizeElement
         hook may have been installed after that guard sampled the hook arrays
         (e.g. lazily from beforeSanitizeElements), leaving ALLOWED_TAGS still
         aliasing a shared binding that a widening hook would mutate by
         reference. Fork it before exposing it to the hook. */
      ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
      /* Execute a hook if present */
      _executeHooks(hooks.uponSanitizeElement, currentNode, {
        tagName,
        allowedTags: ALLOWED_TAGS
      });
      /* The uponSanitizeElement hook may have detached the node, exactly as
         above (see _handleHookDetachedNode for the full rationale). */
      if (_handleHookDetachedNode(currentNode, root)) {
        return true;
      }
      /* Remove mXSS vectors, processing instructions and risky comments */
      if (_isUnsafeNode(currentNode, tagName)) {
        _forceRemove(currentNode);
        return true;
      }
      /* Remove element if anything forbids its presence */
      if (FORBID_TAGS[tagName] || !(EXTRA_ELEMENT_HANDLING.tagCheck instanceof Function && EXTRA_ELEMENT_HANDLING.tagCheck(tagName)) && !ALLOWED_TAGS[tagName]) {
        const removed = _sanitizeDisallowedNode(currentNode, tagName, root);
        /* A false return means the node is a custom element kept via
           CUSTOM_ELEMENT_HANDLING - the only keep path through
           _sanitizeDisallowedNode. Run afterSanitizeElements on it so the
           element-hook lifecycle matches normal allowlisted elements: a
           security policy applied in this hook (e.g. stripping an attribute
           from every surviving element) must not silently skip kept custom
           elements (GHSA-c2j3-45gr-mqc4). This mirrors the normal-element
           tail below - the hook runs, then the walker's subsequent
           _sanitizeAttributes pass sanitizes the element's attributes. The
           deliberately skipped namespace and fallback-tag removal checks stay
           skipped; they are removal decisions, not the hook contract. */
        if (removed === false) {
          _executeHooks(hooks.afterSanitizeElements, currentNode, null);
        }
        return removed;
      }
      /* Check whether element has a valid namespace.
         Realm-safe check (GHSA-hpcv-96wg-7vj8): use the cached Node.prototype
         nodeType getter rather than `instanceof Element`, which is realm-
         bound and short-circuits to false for any node minted in a different
         realm — letting a foreign-realm element with a forbidden namespace
         slip past the namespace check entirely. */
      const nt = _readNodeType(currentNode);
      if (nt === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      /* Make sure that older browsers don't get fallback-tag mXSS */
      if ((tagName === 'noscript' || tagName === 'noembed' || tagName === 'noframes') && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
        _forceRemove(currentNode);
        return true;
      }
      /* Sanitize element content to be template-safe */
      if (SAFE_FOR_TEMPLATES && currentNode.nodeType === NODE_TYPE.text) {
        /* Get the element's text content */
        const content = _stripTemplateExpressions(currentNode.textContent);
        if (currentNode.textContent !== content) {
          arrayPush(DOMPurify.removed, {
            element: currentNode.cloneNode()
          });
          currentNode.textContent = content;
        }
      }
      /* Execute a hook if present */
      _executeHooks(hooks.afterSanitizeElements, currentNode, null);
      return false;
    };
    /**
     * _isValidAttribute
     *
     * @param lcTag Lowercase tag name of containing element.
     * @param lcName Lowercase attribute name.
     * @param value Attribute value.
     * @return Returns true if `value` is valid, otherwise false.
     */
    // eslint-disable-next-line complexity
    const _isValidAttribute = function _isValidAttribute(lcTag, lcName, value) {
      /* FORBID_ATTR must always win, even if ADD_ATTR predicate would allow it */
      if (FORBID_ATTR[lcName]) {
        return false;
      }
      /* Reject declarative-partial-updates patch-linkage attributes
         (https://github.com/WICG/declarative-partial-updates).
              Empirical note (Chrome 150, verified — see
         test/declarative-patch-probe-v3.html): expansion is NOT applied after
         sanitization. For the string path it fires during sanitize()'s own
         parse, so the walk sees and sanitizes the fully materialized expanded
         tree — teleports into MathML/SVG integration points included; a
         weaponized `<template for>`->`<img onerror>` comes back with the handler
         stripped. For the IN_PLACE path it fires on connection, before the walk.
         Either way DOMPurify is NOT blind to the patch.
              This removal is therefore defense-in-depth rather than the sole barrier:
         it prevents live linkage from surviving into the OUTPUT and re-expanding
         in the caller's context, and keeps behaviour deterministic if a future
         engine defers expansion. `for` is legitimate only on <label>/<output>;
         anywhere else (notably <template for>) it links the element to a patch
         target and teleports or removes an arbitrary DOM range by id/marker name.
         `patchsrc` fetches remote markup and is treated as a script-loading
         mechanism (CSP). Gated on SAFE_FOR_XML so the removal groups with the
         other structural-threat checks and stays overridable, consistent with
         the rest of the codebase. PI range markers are already removed by
         _isUnsafeNode. */
      if (_isPatchLinkageAttribute(lcName, lcTag)) {
        return false;
      }
      /* Make sure attribute cannot clobber */
      if (SANITIZE_DOM && (lcName === 'id' || lcName === 'name') && (value in document || value in formElement)) {
        return false;
      }
      const nameIsPermitted = ALLOWED_ATTR[lcName] || EXTRA_ELEMENT_HANDLING.attributeCheck instanceof Function && EXTRA_ELEMENT_HANDLING.attributeCheck(lcName, lcTag);
      /* Allow valid data-* attributes: At least one character after "-"
          (https://html.spec.whatwg.org/multipage/dom.html#embedding-custom-non-visible-data-with-the-data-*-attributes)
          XML-compatible (https://html.spec.whatwg.org/multipage/infrastructure.html#xml-compatible and http://www.w3.org/TR/xml/#d0e804)
          We don't need to check the value; it's always URI safe. */
      if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) {
        return true;
      }
      /* Allow valid aria-* attributes, the value is always URI safe */
      if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) {
        return true;
      }
      /* A name outside the allowlist is acceptable on custom-element terms
         only. The value checks below are intentionally skipped in that case:
         if the user supplied a tagNameCheck we also allow derived custom
         elements using the same test, and attributes passing the configured
         attributeNameCheck are allowed as custom elements define these at
         their own discretion. */
      if (!nameIsPermitted) {
        return (
          // Condition a) covers a basically valid custom element tag name whose
          // tag passes the configured tagNameCheck and whose attribute name
          // passes the configured attributeNameCheck ...
          _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) ||
          // Condition b) covers an `is` attribute whose value passes the
          // configured tagNameCheck while customized built-in elements are
          // allowed.
          lcName === 'is' && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value)
        );
      }
      /* Check value is safe. First, is attr inert? If so, is safe */
      if (URI_SAFE_ATTRIBUTES[lcName]) {
        return true;
      }
      /* Check no script, data or unknown possibly unsafe URI
          unless we know URI values are safe for that attribute */
      if (regExpTest(IS_ALLOWED_URI$1, stringReplace(value, ATTR_WHITESPACE$1, ''))) {
        return true;
      }
      /* Keep image data URIs alive if src/xlink:href is allowed */
      /* Further prevent gadget XSS for dynamically built script tags */
      if ((lcName === 'src' || lcName === 'xlink:href' || lcName === 'href') && lcTag !== 'script' && stringIndexOf(value, 'data:') === 0 && DATA_URI_TAGS[lcTag]) {
        return true;
      }
      /* Allow unknown protocols: This provides support for links that
          are handled by protocol handlers which may be unknown ahead of
          time, e.g. fb:, spotify: */
      if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, stringReplace(value, ATTR_WHITESPACE$1, ''))) {
        return true;
      }
      /* Only an empty (binary) value remains safe at this point;
         anything else is presumed unsafe, do not add it back */
      return !value;
    };
    /* Names the HTML spec reserves from valid-custom-element-name; these must
     * never be treated as basic custom elements even when a permissive
     * CUSTOM_ELEMENT_HANDLING.tagNameCheck is configured. */
    const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, ['annotation-xml', 'color-profile', 'font-face', 'font-face-format', 'font-face-name', 'font-face-src', 'font-face-uri', 'missing-glyph']);
    /**
     * _isBasicCustomElement
     * checks if at least one dash is included in tagName, and it's not the first char
     * for more sophisticated checking see https://github.com/sindresorhus/validate-element-name
     *
     * @param tagName name of the tag of the node to sanitize
     * @returns Returns true if the tag name meets the basic criteria for a custom element, otherwise false.
     */
    const _isBasicCustomElement = function _isBasicCustomElement(tagName) {
      return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
    };
    /**
     * Wrap an attribute value in the matching Trusted Types object when
     * the active policy requires it. Namespaced attributes pass through
     * unchanged (no TT support yet, see
     * https://bugs.chromium.org/p/chromium/issues/detail?id=1305293).
     *
     * @param lcTag lowercase tag name of the containing element
     * @param lcName lowercase attribute name
     * @param namespaceURI the attribute's namespace, if any
     * @param value the attribute value to wrap
     * @return the value, wrapped when Trusted Types demand it
     */
    const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value) {
      if (trustedTypesPolicy && typeof trustedTypes === 'object' && typeof trustedTypes.getAttributeType === 'function' && !namespaceURI) {
        switch (trustedTypes.getAttributeType(lcTag, lcName)) {
          case 'TrustedHTML':
            {
              return _createTrustedHTML(value);
            }
          case 'TrustedScriptURL':
            {
              return _createTrustedScriptURL(value);
            }
        }
      }
      return value;
    };
    /**
     * Write a modified attribute value back onto the element. On
     * success, re-probe for clobbering introduced by the new value and
     * remove the element when found; otherwise, when this writeback is the
     * recreate half of the SANITIZE_NAMED_PROPS remove-and-recreate, pop the
     * removal entry that path recorded so it does not show as removed. On
     * failure, remove the attribute instead.
     *
     * Returns true only on a clean write (the value was set and the new value
     * introduced no clobbering). The caller uses that, together with its own
     * knowledge of whether this attribute pushed a DOMPurify.removed record, to
     * decide whether to pop that record. The pop must happen ONLY for the
     * named-prop remove-and-recreate; popping on any other value change (trim,
     * template scrubbing, Trusted Types) would consume an unrelated _forceRemove
     * subtree-cleanup record and let that detached subtree keep a live event
     * handler through the IN_PLACE neutralization pass (SO-001).
     *
     * @param currentNode the element carrying the attribute
     * @param name the attribute name as present on the element
     * @param namespaceURI the attribute's namespace, if any
     * @param value the new attribute value
     * @return true if the value was written without introducing clobbering
     */
    const _setAttributeValue = function _setAttributeValue(currentNode, name, namespaceURI, value) {
      try {
        if (namespaceURI) {
          currentNode.setAttributeNS(namespaceURI, name, value);
        } else {
          /* Fallback to setAttribute() for browser-unrecognized namespaces e.g. "x-schema". */
          currentNode.setAttribute(name, value);
        }
        if (_isClobbered(currentNode)) {
          _forceRemove(currentNode);
          return false;
        }
        return true;
      } catch (_) {
        _removeAttribute(name, currentNode);
        return false;
      }
    };
    /**
     * _sanitizeAttributes
     *
     * @protect attributes
     * @protect nodeName
     * @protect removeAttribute
     * @protect setAttribute
     *
     * @param currentNode to sanitize
     */
    // eslint-disable-next-line complexity
    const _sanitizeAttributes = function _sanitizeAttributes(currentNode) {
      /* Execute a hook if present */
      _executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
      const attributes = currentNode.attributes;
      /* Check if we have attributes; if not we might have a text node */
      if (!attributes || _isClobbered(currentNode)) {
        return;
      }
      /* Same lazy-install guard as uponSanitizeElement (see there): fork the
         attribute allowlist off its shared binding before a hook can see it. */
      ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
      const hookEvent = {
        attrName: '',
        attrValue: '',
        keepAttr: true,
        allowedAttributes: ALLOWED_ATTR,
        forceKeepAttr: undefined
      };
      let l = attributes.length;
      const lcTag = transformCaseFunc(currentNode.nodeName);
      /* Go backwards over all attributes; safely remove bad ones */
      while (l--) {
        const attr = attributes[l];
        const name = attr.name,
          namespaceURI = attr.namespaceURI,
          attrValue = attr.value;
        const lcName = transformCaseFunc(name);
        const initValue = attrValue;
        let value = name === 'value' ? initValue : stringTrim(initValue);
        /* Tracks whether this specific attribute pushed a DOMPurify.removed
           record that a later _setAttributeValue() writeback is expected to pop
           back off (the SANITIZE_NAMED_PROPS remove-and-recreate below is the
           only path that does). A value that merely changed via trim, template
           scrubbing, or Trusted Types pushes no such record, so its writeback
           must NOT pop — otherwise it consumes an unrelated _forceRemove subtree
           record and that detached subtree escapes the IN_PLACE handler-
           neutralization pass (SO-001). */
        let recreatedNamedProp = false;
        /* Execute a hook if present */
        hookEvent.attrName = lcName;
        hookEvent.attrValue = value;
        hookEvent.keepAttr = true;
        hookEvent.forceKeepAttr = undefined; // Allows developers to see this is a property they can set
        _executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
        value = hookEvent.attrValue;
        /* Full DOM Clobbering protection via namespace isolation,
         * Prefix id and name attributes with `user-content-`
         */
        if (SANITIZE_NAMED_PROPS && (lcName === 'id' || lcName === 'name') && stringIndexOf(value, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
          // Remove the attribute with this value
          _removeAttribute(name, currentNode, attr);
          // Prefix the value and later re-create the attribute with the sanitized value
          value = SANITIZE_NAMED_PROPS_PREFIX + value;
          // This attribute owns the record just pushed; its recreate writeback
          // is the one allowed to pop it back off.
          recreatedNamedProp = true;
        }
        // Else: already prefixed, leave the attribute alone — the prefix is
        // itself the clobbering protection, and re-applying it is incorrect.
        /* Work around a security issue with comments inside attributes */
        if (SAFE_FOR_XML && regExpTest(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        /* Make sure we cannot easily use animated hrefs, even if animations are allowed */
        if (lcName === 'attributename' && stringMatch(value, 'href')) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        /* Did the hooks force-keep the attribute? */
        if (hookEvent.forceKeepAttr) {
          continue;
        }
        /* Did the hooks approve of the attribute? */
        if (!hookEvent.keepAttr) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        /* Work around a security issue in jQuery 3.0 */
        if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        /* Sanitize attribute content to be template-safe */
        if (SAFE_FOR_TEMPLATES) {
          value = _stripTemplateExpressions(value);
        }
        /* Is `value` valid for this attribute? */
        if (!_isValidAttribute(lcTag, lcName, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        /* Handle attributes that require Trusted Types */
        value = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value);
        /* Handle invalid data-* attribute set by try-catching it */
        if (value !== initValue) {
          const cleanWrite = _setAttributeValue(currentNode, name, namespaceURI, value);
          /* Only the named-prop remove-and-recreate owns a DOMPurify.removed
             record to pop; a plain trim/template/Trusted-Types writeback owns
             none, so popping here would drop an unrelated subtree's cleanup
             record (SO-001). */
          if (cleanWrite && recreatedNamedProp) {
            arrayPop(DOMPurify.removed);
          }
        }
      }
      /* Execute a hook if present */
      _executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
    };
    /**
     * _sanitizeShadowDOM
     *
     * @param fragment to iterate over recursively
     */
    const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
      let shadowNode = null;
      const shadowIterator = _createNodeIterator(fragment);
      /* Execute a hook if present */
      _executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
      while (shadowNode = shadowIterator.nextNode()) {
        /* Execute a hook if present */
        _executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
        /* Sanitize tags and elements */
        _sanitizeElements(shadowNode, fragment);
        /* Check attributes next */
        _sanitizeAttributes(shadowNode);
        /* Deep shadow DOM detected.
           Realm-safe check (GHSA-hpcv-96wg-7vj8): use nodeType against the
           DOCUMENT_FRAGMENT_NODE constant rather than instanceof, so we
           recurse into <template>.content from foreign realms too. */
        if (_isDocumentFragment(shadowNode.content)) {
          _sanitizeShadowDOM2(shadowNode.content);
        }
        /* An element iterated here may itself host an attached
           shadow root. The default NodeIterator does not enter shadow
           trees, so a shadow root nested inside template.content was
           previously reached by no walk at all (the pre-pass at
           _sanitizeAttachedShadowRoots descends via childNodes, which
           doesn't enter template.content; the template-content recursion
           above iterates the content but never inspected shadowRoot).
           Walk it explicitly. The nodeType guard avoids reading
           shadowRoot off text / comment / CDATA / PI nodes that the
           iterator also surfaces. */
        if (_readNodeType(shadowNode) === NODE_TYPE.element) {
          const innerSr = getShadowRoot(shadowNode);
          if (_isDocumentFragment(innerSr)) {
            _sanitizeAttachedShadowRoots(innerSr);
            _sanitizeShadowDOM2(innerSr);
          }
        }
      }
      /* Execute a hook if present */
      _executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
    };
    /**
     * _sanitizeAttachedShadowRoots
     *
     * Walks `root` and feeds every attached shadow root we encounter into
     * the existing _sanitizeShadowDOM pipeline. The default node iterator
     * does not descend into shadow trees, so nodes inside an attached
     * shadow root would otherwise be skipped entirely.
     *
     * Two real input paths put attached shadow roots in front of us:
     *   1. IN_PLACE on a DOM node that already has shadow roots attached.
     *   2. DOM-node input where importNode(dirty, true) deep-clones the
     *      shadow root because it was created with `clonable: true`.
     *
     * This pass runs once, up front, so the main iteration loop (and the
     * existing _sanitizeShadowDOM template-content recursion) stay
     * untouched — string-input paths are not affected.
     *
     * @param root the subtree root to walk for attached shadow roots
     */
    const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots(root) {
      /* Iterative (explicit stack) rather than per-child recursion. DOM APIs
         impose no depth cap, so an attacker-shaped tree (JSON/CRDT/editor data
         built straight into the DOM — the IN_PLACE surface) deeper than the JS
         call-stack budget would otherwise overflow native recursion here and
         throw at the IN_PLACE entry pre-pass, before a single node is
         sanitized, leaving the caller's live tree untouched (fail-open). See
         campaign-3 F4. A heap stack keeps depth off the call stack.
              Each work item is either a node to descend into, or a deferred
         `_sanitizeShadowDOM` for an already-walked shadow root. The deferred
         form preserves the original post-order discipline: a shadow root's
         nested shadow roots are discovered before the outer shadow is
         sanitized (which may remove hosts). Pushes are in reverse of the
         desired processing order (LIFO): template content, then children, then
         the shadow-sanitize, then the shadow walk — so the order matches the
         previous recursion exactly. */
      const stack = [{
        node: root,
        shadow: null
      }];
      while (stack.length > 0) {
        const item = stack.pop();
        /* Deferred shadow-DOM sanitisation: runs after its subtree was walked. */
        if (item.shadow) {
          _sanitizeShadowDOM2(item.shadow);
          continue;
        }
        const node = item.node;
        const nodeType = _readNodeType(node);
        const isElement = nodeType === NODE_TYPE.element;
        /* (pushed last → processed first) Children, snapshotted in reverse so
           the first child is processed first. Snapshotting matters because a
           hook may detach siblings mid-walk. */
        const childNodes = getChildNodes(node);
        if (childNodes) {
          for (let i = childNodes.length - 1; i >= 0; --i) {
            stack.push({
              node: childNodes[i],
              shadow: null
            });
          }
        }
        /* (pushed before children → processed after them, matching the old
           "template content last" order) When the node is a <template>,
           descend into its content. */
        if (isElement) {
          const rootName = getNodeName ? getNodeName(node) : null;
          if (typeof rootName === 'string' && transformCaseFunc(rootName) === 'template') {
            const content = node.content;
            if (_isDocumentFragment(content)) {
              stack.push({
                node: content,
                shadow: null
              });
            }
          }
        }
        /* Shadow root (processed first): walk its subtree, then sanitise it.
           Realm-safe check (GHSA-hpcv-96wg-7vj8): nodeType-based detection
           rather than `instanceof DocumentFragment`, which is realm-bound and
           silently skipped foreign-realm shadow roots (e.g.
           iframe.contentDocument attachShadow). */
        if (isElement) {
          const sr = getShadowRoot(node);
          if (_isDocumentFragment(sr)) {
            /* Push the deferred sanitise first so it pops after the shadow
               walk we push next, i.e. nested shadow roots are discovered
               before this one is sanitised. */
            stack.push({
              node: null,
              shadow: sr
            }, {
              node: sr,
              shadow: null
            });
          }
        }
      }
    };
    // eslint-disable-next-line complexity
    DOMPurify.sanitize = function (dirty) {
      let cfg = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
      let body = null;
      let importedNode = null;
      let currentNode = null;
      let returnNode = null;
      /* Make sure we have a string to sanitize.
        DO NOT return early, as this will return the wrong type if
        the user has requested a DOM object rather than a string */
      IS_EMPTY_INPUT = !dirty;
      if (IS_EMPTY_INPUT) {
        dirty = '<!-->';
      }
      /* Stringify, in case dirty is an object */
      if (typeof dirty !== 'string' && !_isNode(dirty)) {
        dirty = stringifyValue(dirty);
        if (typeof dirty !== 'string') {
          throw typeErrorCreate('dirty is not a string, aborting');
        }
      }
      /* Return dirty HTML if DOMPurify cannot run */
      if (!DOMPurify.isSupported) {
        return dirty;
      }
      /* Assign config vars */
      if (SET_CONFIG) {
        /* Persistent setConfig() path: _parseConfig is skipped, so the sets are
         * not re-derived per call. Restore them from the pristine bindings
         * captured at setConfig() time so a previous call's hook clone (mutated
         * below) does not carry over. */
        ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
        ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
      } else {
        _parseConfig(cfg);
      }
      /* Clone the hook-mutable allowlists before the walk whenever an
       * uponSanitize* hook is registered. The hook event exposes ALLOWED_TAGS
       * and ALLOWED_ATTR by reference (as allowedTags / allowedAttributes), so
       * a hook that widens them would otherwise mutate the shared set
       * permanently: across later calls and across every element. Cloning per
       * walk keeps documented in-call widening working while scoping it to the
       * call. A single guard for both config paths - the per-call path rebinds
       * the sets in _parseConfig each call, the persistent path restores them
       * from the captured bindings just above - so the two cannot diverge. */
      if (hooks.uponSanitizeElement.length > 0 || hooks.uponSanitizeAttribute.length > 0) {
        ALLOWED_TAGS = clone(ALLOWED_TAGS);
      }
      if (hooks.uponSanitizeAttribute.length > 0) {
        ALLOWED_ATTR = clone(ALLOWED_ATTR);
      }
      /* Clean up removed elements */
      DOMPurify.removed = [];
      /* Resolve IN_PLACE for this call without mutating persistent config.
         Writing the IN_PLACE closure variable here leaks under setConfig(),
         where _parseConfig is skipped on later calls: a single string call would
         disable in-place mode for every subsequent node call, returning a
         sanitized copy while leaving the caller's node — which in-place callers
         keep using and whose return value they ignore — unsanitized. REPORT-2. */
      const inPlace = IN_PLACE && typeof dirty !== 'string' && _isNode(dirty);
      if (inPlace) {
        /* Declarative-partial-updates / streaming pre-pass: sever every patch
           linkage across the live tree BEFORE the walk, so no patch can fire
           mid-walk and inject into an already-processed region. Runs first, so
           it also covers the forbidden/clobbered roots that throw below. */
        _neutralizePatchLinkage(dirty);
        /* Do some early pre-sanitization to avoid unsafe root nodes.
           Read nodeName through the cached prototype getter — a clobbering
           child named "nodeName" on the form root would otherwise shadow
           the property and let this check skip the root-allowlist
           validation entirely. */
        const nn = _readNodeName(dirty);
        if (typeof nn === 'string') {
          const tagName = transformCaseFunc(nn);
          if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
            /* Fail closed on a live root: neutralize handlers/children before
               throwing, exactly as the mid-walk abort path does. */
            _neutralizeRoot(dirty);
            throw typeErrorCreate('root node is forbidden and cannot be sanitized in-place');
          }
        }
        /* Pre-flight the root through _isClobbered. The iterator-driven
           removal path can not detach a parent-less root: _forceRemove
           falls through to Element.prototype.remove(), which per spec
           is a no-op on a node with no parent. A clobbered root would
           then survive the main loop with its attributes uninspected,
           because _sanitizeAttributes early-returns on _isClobbered. The
           result would be an attacker-controlled form, complete with any
           event-handler attributes the caller passed in, handed back to
           the application unsanitized. Refuse to sanitize such a root
           the same way we refuse a forbidden tag. GHSA-r47g-fvhr-h676. */
        if (_isClobbered(dirty)) {
          /* Fail closed on a live clobbered root before throwing.
             _neutralizeRoot's reads are clobber-safe (cached getters); the
             form's non-clobbered descendants, e.g. an armed <img>, are scrubbed. */
          _neutralizeRoot(dirty);
          throw typeErrorCreate('root node is clobbered and cannot be sanitized in-place');
        }
        /* Sanitize attached shadow roots before the main iterator runs.
           The iterator does not descend into shadow trees. Same fail-closed
           barrier as the main walk (campaign-3 F2): a custom-element reaction
           inside a shadow root could abort this pre-pass before the walk runs,
           which would otherwise leave the entire live tree unsanitized. */
        try {
          _sanitizeAttachedShadowRoots(dirty);
        } catch (error) {
          _neutralizeRoot(dirty);
          throw error;
        }
      } else if (_isNode(dirty)) {
        /* If dirty is a DOM element, append to an empty document to avoid
           elements being stripped by the parser */
        body = _initDocument('<!---->');
        importedNode = body.ownerDocument.importNode(dirty, true);
        if (importedNode.nodeType === NODE_TYPE.element && importedNode.nodeName === 'BODY') {
          /* Node is already a body, use as is */
          body = importedNode;
        } else if (importedNode.nodeName === 'HTML') {
          body = importedNode;
        } else {
          // eslint-disable-next-line unicorn/prefer-dom-node-append
          body.appendChild(importedNode);
        }
        /* Clonable shadow roots are deep-cloned by importNode(); sanitize
           them before the main iterator runs, since the iterator does not
           descend into shadow trees. The walk routes every read through a
           cached prototype getter so clobbering descendants on a form root
           cannot hide a shadow host from this pass.
                  Traverse from `body`, not `importedNode`: when importedNode is a
           DocumentFragment, the appendChild() above moves its children into
           `body` and leaves the fragment empty, so walking importedNode would
           scan nothing and miss every attached shadow host now under `body`
           (SO-003). In the BODY/HTML branches `body === importedNode`, so this
           is equivalent there; in the element branch `body` contains the
           appended element and its descendants. `body` covers all three. */
        _sanitizeAttachedShadowRoots(body);
      } else {
        /* Exit directly if we have nothing to do */
        if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT &&
        // eslint-disable-next-line unicorn/prefer-includes
        dirty.indexOf('<') === -1) {
          return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(dirty) : dirty;
        }
        /* Initialize the document to work on */
        body = _initDocument(dirty);
        /* Check we have a DOM node from the data */
        if (!body) {
          return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : '';
        }
      }
      /* Remove first element node (ours) if FORCE_BODY is set */
      if (body && FORCE_BODY) {
        _forceRemove(body.firstChild);
      }
      /* Get node iterator */
      const walkRoot = inPlace ? dirty : body;
      /* Now start iterating over the created document.
         The walk runs inside an exception barrier (campaign-3 F2): a re-entrant
         engine/custom-element mutation can detach a node mid-walk so
         `_forceRemove`'s parentless guard throws, aborting the loop. Without the
         barrier the caller's in-place tree would be left half-sanitized with the
         unvisited tail still armed. _createNodeIterator itself is inside the
         barrier too: constructing the iterator dereferences the root's document,
         and any failure there (e.g. an exotic/clobbered root) must still fail
         closed rather than skip the neutralize. On any throw we fail closed -
         strip the in-place root bare - then rethrow so the existing throw
         contract is preserved. (String/DOM-copy paths never return the partial
         body, so the propagating throw is already fail-closed there.) */
      try {
        const nodeIterator = _createNodeIterator(walkRoot);
        while (currentNode = nodeIterator.nextNode()) {
          /* Sanitize tags and elements */
          _sanitizeElements(currentNode, walkRoot);
          /* Check attributes next */
          _sanitizeAttributes(currentNode);
          /* Shadow DOM detected, sanitize it.
             Realm-safe check (GHSA-hpcv-96wg-7vj8): nodeType-based detection
             instead of instanceof, so foreign-realm <template>.content is
             walked correctly. */
          if (_isDocumentFragment(currentNode.content)) {
            _sanitizeShadowDOM2(currentNode.content);
          }
        }
      } catch (error) {
        if (inPlace) {
          _neutralizeRoot(dirty);
          /* Nodes _forceRemove'd earlier in the aborted walk are already
             detached from the root, so _neutralizeRoot's subtree pass does not
             reach them. Defuse them too, mirroring the success-path loop below. */
          arrayForEach(DOMPurify.removed, entry => {
            if (entry.element) {
              _neutralizeSubtree(entry.element);
            }
          });
        }
        throw error;
      }
      /* If we sanitized `dirty` in-place, return it. */
      if (inPlace) {
        /* Fail-closed completion of the audit-5 F1 fix: every node removed from
           the caller's live tree is detached but may still hold a queued
           resource-event handler that fires in page scope after we return. The
           move-hoist covers only disallowed-tag KEEP_CONTENT removals; strip the
           non-allow-listed attributes off every other removed subtree (clobber,
           mXSS, namespace, comments, KEEP_CONTENT:false, …) so those handlers are
           cancelled before any event can fire. Runs synchronously, pre-return. */
        arrayForEach(DOMPurify.removed, entry => {
          if (entry.element) {
            _neutralizeSubtree(entry.element);
          }
        });
        if (SAFE_FOR_TEMPLATES) {
          _scrubTemplateExpressions2(dirty);
        }
        return dirty;
      }
      /* Return sanitized string or DOM */
      if (RETURN_DOM) {
        if (SAFE_FOR_TEMPLATES) {
          _scrubTemplateExpressions2(body);
        }
        if (RETURN_DOM_FRAGMENT) {
          returnNode = createDocumentFragment.call(body.ownerDocument);
          while (body.firstChild) {
            // eslint-disable-next-line unicorn/prefer-dom-node-append
            returnNode.appendChild(body.firstChild);
          }
        } else {
          returnNode = body;
        }
        if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) {
          /*
            AdoptNode() is not used because internal state is not reset
            (e.g. the past names map of a HTMLFormElement), this is safe
            in theory but we would rather not risk another attack vector.
            The state that is cloned by importNode() is explicitly defined
            by the specs.
          */
          returnNode = importNode.call(originalDocument, returnNode, true);
        }
        return returnNode;
      }
      let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
      /* Serialize doctype if allowed */
      if (WHOLE_DOCUMENT && ALLOWED_TAGS['!doctype'] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) {
        serializedHTML = '<!DOCTYPE ' + body.ownerDocument.doctype.name + '>\n' + serializedHTML;
      }
      /* Sanitize final string template-safe */
      if (SAFE_FOR_TEMPLATES) {
        serializedHTML = _stripTemplateExpressions(serializedHTML);
      }
      return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(serializedHTML) : serializedHTML;
    };
    DOMPurify.setConfig = function () {
      let cfg = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
      _parseConfig(cfg);
      SET_CONFIG = true;
      SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
      SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
    };
    DOMPurify.clearConfig = function () {
      CONFIG = null;
      SET_CONFIG = false;
      SET_CONFIG_ALLOWED_TAGS = null;
      SET_CONFIG_ALLOWED_ATTR = null;
      // Drop any caller-supplied Trusted Types policy so it cannot poison later
      // `RETURN_TRUSTED_TYPE` output. The internal default policy (cached, and
      // never recreated — Trusted Types throws on duplicate names) is restored by
      // the next `_parseConfig`. See GHSA-vxr8-fq34-vvx9.
      trustedTypesPolicy = defaultTrustedTypesPolicy;
      emptyHTML = '';
    };
    DOMPurify.isValidAttribute = function (tag, attr, value) {
      /* Initialize shared config vars if necessary. */
      if (!CONFIG) {
        _parseConfig({});
      }
      const lcTag = transformCaseFunc(tag);
      const lcName = transformCaseFunc(attr);
      return _isValidAttribute(lcTag, lcName, value);
    };
    DOMPurify.addHook = function (entryPoint, hookFunction) {
      if (typeof hookFunction !== 'function') {
        return;
      }
      /* Reject unknown entry points. Without this, a non-hook key (e.g.
       * '__proto__') indexes off the prototype chain rather than a real
       * hook array, and arrayPush then writes to Object.prototype. Guard
       * with an own-property check against the known hook names. */
      if (!objectHasOwnProperty(hooks, entryPoint)) {
        return;
      }
      arrayPush(hooks[entryPoint], hookFunction);
    };
    DOMPurify.removeHook = function (entryPoint, hookFunction) {
      if (!objectHasOwnProperty(hooks, entryPoint)) {
        return undefined;
      }
      if (hookFunction !== undefined) {
        const index = arrayLastIndexOf(hooks[entryPoint], hookFunction);
        return index === -1 ? undefined : arraySplice(hooks[entryPoint], index, 1)[0];
      }
      return arrayPop(hooks[entryPoint]);
    };
    DOMPurify.removeHooks = function (entryPoint) {
      if (!objectHasOwnProperty(hooks, entryPoint)) {
        return;
      }
      hooks[entryPoint] = [];
    };
    DOMPurify.removeAllHooks = function () {
      hooks = _createHooksMap();
    };
    return DOMPurify;
  }
  var purify = createDOMPurify();

  /**
   * marked v18.0.13 - a markdown parser
   * Copyright (c) 2018-2026, MarkedJS. (MIT License)
   * Copyright (c) 2011-2018, Christopher Jeffrey. (MIT License)
   * https://github.com/markedjs/marked
   */

  /**
   * DO NOT EDIT THIS FILE
   * The code in this file is generated from files in ./src/
   */

  function A$1(){return {async:false,breaks:false,extensions:null,gfm:true,hooks:null,pedantic:false,renderer:null,silent:false,tokenizer:null,walkTokens:null}}var T=A$1();function U(l){T=l;}var E$1={exec:()=>null};function I$1(l){let e=[];return t=>{let n=Math.max(0,Math.min(3,t-1)),i=e[n];return i||(i=l(n),e[n]=i),i}}function d$1(l,e=""){let t=typeof l=="string"?l:l.source,n={replace:(i,r)=>{let o=typeof r=="string"?r:r.source;return o=o.replace(m$2.caret,"$1"),t=t.replace(i,o),n},getRegex:()=>new RegExp(t,e)};return n}var we=((l="")=>{try{return !!new RegExp("(?<=1)(?<!1)"+l)}catch{return  false}})(),m$2={codeRemoveIndent:/^(?: {0,3}\t| {1,4})/gm,outputLinkReplace:/\\([\[\]])/g,indentCodeCompensation:/^(\s+)(?:```)/,beginningSpace:/^\s+/,endingHash:/#$/,startingSpaceChar:/^ /,endingSpaceChar:/ $/,endingSpaceTabChar:/[ \t]$/,nonSpaceChar:/[^ ]/,newLineCharGlobal:/\n/g,tabCharGlobal:/\t/g,multipleSpaceGlobal:/\s+/g,blankLine:/^[ \t]*$/,doubleBlankLine:/\n[ \t]*\n[ \t]*$/,blockquoteStart:/^ {0,3}>/,blockquoteSetextReplace:/\n {0,3}((?:=+|-+) *)(?=\n|$)/g,blockquoteSetextReplace2:/^ {0,3}>[ \t]?/gm,listReplaceNesting:/^ {1,4}(?=( {4})*[^ ])/g,listIsTask:/^\[[ xX]\] +\S/,listReplaceTask:/^\[[ xX]\] +/,listTaskCheckbox:/\[[ xX]\]/,anyLine:/\n.*\n/,hrefBrackets:/^<(.*)>$/,tableDelimiter:/[:|]/,tableAlignChars:/^\||\| *$/g,tableRowBlankLine:/\n[ \t]*$/,tableAlignRight:/^ *-+: *$/,tableAlignCenter:/^ *:-+: *$/,tableAlignLeft:/^ *:-+ *$/,startATag:/^<a /i,endATag:/^<\/a>/i,startPreScriptTag:/^<(pre|code|kbd|script)(\s|>)/i,endPreScriptTag:/^<\/(pre|code|kbd|script)(\s|>)/i,startAngleBracket:/^</,endAngleBracket:/>$/,pedanticHrefTitle:/^([^'"]*[^\s])\s+(['"])(.*)\2/,unicodeAlphaNumeric:/[\p{L}\p{N}]/u,escapeTest:/[&<>"']/,escapeReplace:/[&<>"']/g,escapeTestNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,escapeReplaceNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,caret:/(^|[^\[])\^/g,percentDecode:/%25/g,findPipe:/\|/g,splitPipe:/ \|/,slashPipe:/\\\|/g,carriageReturn:/\r\n|\r/g,spaceLine:/^ +$/gm,notSpaceStart:/^\S*/,endingNewline:/\n$/,listItemRegex:l=>new RegExp(`^( {0,3}${l})((?:[	 ][^\\n]*)?(?:\\n|$))`),nextBulletRegex:I$1(l=>new RegExp(`^ {0,${l}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`)),hrRegex:I$1(l=>new RegExp(`^ {0,${l}}((?:-[ 	]*){3,}|(?:_[ 	]*){3,}|(?:\\*[ 	]*){3,})(?:\\n+|$)`)),fencesBeginRegex:I$1(l=>new RegExp(`^ {0,${l}}(?:\`\`\`|~~~)`)),headingBeginRegex:I$1(l=>new RegExp(`^ {0,${l}}#`)),htmlBeginRegex:I$1(l=>new RegExp(`^ {0,${l}}(?:</?(?:${H$1})(?: +|$|/?>)|<(?:script|pre|style|textarea|!--))`,"i")),blockquoteBeginRegex:I$1(l=>new RegExp(`^ {0,${l}}>`))},ye=/^(?:[ \t]*(?:\n|$))+/,Pe=/^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/,Se=/^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/,v$1=/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/,_e=/^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/,K=/ {0,3}(?:[*+-]|\d{1,9}[.)])/,le=/^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/,ue=d$1(le).replace(/bull/g,K).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}(?:\s|$)/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/\|table/g,"").getRegex(),$e=d$1(le).replace(/bull/g,K).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}(?:\s|$)/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/table/g,/ {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(),W$1=/^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table|[ \t]+\n)[^\n]+)*)/,Le=/^[^\n]+/,X=/(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/,ze=d$1(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label",X).replace("title",/(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(),Ee=d$1(/^(bull)([ \t][^\n]*?)?(?:\n|$)/).replace(/bull/g,K).getRegex(),H$1="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",J=/<!--(?:-?>|[\s\S]*?(?:-->|$))/,Me=d$1("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n*|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>[^\\n]*\\n*|$)|<![A-Z][\\s\\S]*?(?:>[^\\n]*\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>[^\\n]*\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][a-z0-9-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][a-z0-9-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))","i").replace("comment",J).replace("tag",H$1).replace("attribute",/ +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(),pe=l=>d$1(W$1).replace("hr",v$1).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("|table","").replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list",l).replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",H$1).getRegex(),Ae=pe(/ {0,3}(?:[*+-]|1[.)])[ \t]+[^ \t\n]/),Ie=pe(/ {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|\n|$)/),Ce=d$1(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph",Ie).getRegex(),V$1={blockquote:Ce,code:Pe,def:ze,fences:Se,heading:_e,hr:v$1,html:Me,lheading:ue,list:Ee,newline:ye,paragraph:Ae,table:E$1,text:Le},ie=d$1("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr",v$1).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("blockquote"," {0,3}>").replace("code","(?: {4}| {0,3}	)[^\\n]").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",H$1).getRegex(),Be={...V$1,lheading:$e,table:ie,paragraph:d$1(W$1).replace("hr",v$1).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("table",ie).replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list"," {0,3}(?:[*+-]|1[.)])[ \\t]+[^ \\t\\n]").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",H$1).getRegex()},De={...V$1,html:d$1(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment",J).replace(/tag/g,"(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),def:/^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,heading:/^(#{1,6})(.*)(?:\n+|$)/,fences:E$1,lheading:/^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,paragraph:d$1(W$1).replace("hr",v$1).replace("heading",` *#{1,6} *[^
]`).replace("lheading",ue).replace("|table","").replace("blockquote"," {0,3}>").replace("|fences","").replace("|list","").replace("|html","").replace("|tag","").getRegex()},qe=/^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,ve=/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,ce=/^( {2,}|\\)\n(?!\s*$)[ \t]*/,He=/^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/,_$1=/[\p{P}\p{S}]/u,C$1=/[\s\p{P}\p{S}]/u,Z$1=/[^\s\p{P}\p{S}]/u,Ze=d$1(/^((?![*_])punctSpace)/,"u").replace(/punctSpace/g,C$1).getRegex(),Ge=/[\p{Pi}\p{Ps}"']/u,he=/(?!~)[\p{P}\p{S}]/u,Qe=/(?!~)[\s\p{P}\p{S}]/u,Ne=/(?:[^\s\p{P}\p{S}]|~)/u,je=d$1(/link|precode-code|html/,"g").replace("link",/\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-",we?"(?<!`)()":"(^^|[^`])").replace("code",/(?<b>`+)[^`]+\k<b>(?!`)/).replace("html",/<(?! )[^<>]*?>/).getRegex(),de=/^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/,Ue=d$1(de,"u").replace(/punct/g,_$1).getRegex(),Fe=d$1(de,"u").replace(/punct/g,he).getRegex(),Ke=/^(?:\*+(?:((?!\*)(?!openQuote)punct)|([^\s*]))?)|^_+(?:((?!_)(?!openQuote)punct)|([^\s_]))?/,We=d$1(Ke,"u").replace(/openQuote/g,Ge).replace(/punct/g,_$1).getRegex(),ke="^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)",Xe=d$1(ke,"gu").replace(/notPunctSpace/g,Z$1).replace(/punctSpace/g,C$1).replace(/punct/g,_$1).getRegex(),Je=d$1(ke,"gu").replace(/notPunctSpace/g,Ne).replace(/punctSpace/g,Qe).replace(/punct/g,he).getRegex(),Ve="^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)[\\s](\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|(?:(?!\\*)punct|notPunctSpace)(\\*+)(?!\\*)(?=notPunctSpace)",Ye=d$1(Ve,"gu").replace(/notPunctSpace/g,Z$1).replace(/punctSpace/g,C$1).replace(/punct/g,_$1).getRegex(),et=d$1("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)","gu").replace(/notPunctSpace/g,Z$1).replace(/punctSpace/g,C$1).replace(/punct/g,_$1).getRegex(),tt="^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)[\\s](_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)|(?:(?!_)punct|notPunctSpace)(_+)(?!_)(?=notPunctSpace)",nt=d$1(tt,"gu").replace(/notPunctSpace/g,Z$1).replace(/punctSpace/g,C$1).replace(/punct/g,_$1).getRegex(),rt=d$1(/^~~?(?:((?!~)punct)|[^\s~])/,"u").replace(/punct/g,_$1).getRegex(),st="^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)",it=d$1(st,"gu").replace(/notPunctSpace/g,Z$1).replace(/punctSpace/g,C$1).replace(/punct/g,_$1).getRegex(),ot=d$1(/\\(punct)/,"gu").replace(/punct/g,_$1).getRegex(),at=d$1(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme",/[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email",/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(),lt=d$1(J).replace("(?:-->|$)","-->").getRegex(),ut=d$1("^comment|^</[a-zA-Z][a-zA-Z0-9-]*\\s*>|^<[a-zA-Z][a-zA-Z0-9-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment",lt).replace("attribute",/\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(),ge=/\[(?:\\[\s\S]|[^\[\]\\])*\]/,N$1=d$1(/(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/).replace("brackets",ge).getRegex(),pt=d$1(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?\s*\)/).replace("label",N$1).replace("href",/<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]+|(?=\))/).replace("title",/"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(),ct=d$1(/^!?\[(label)\]\[(ref)\]/).replace("label",N$1).replace("ref",X).getRegex(),ht=d$1(/^!?\[(ref)\](?:\[\])?/).replace("ref",X).getRegex(),oe=/(?!\s*\])(?:\\[\s\S]|[^\[\]\\]){1,999}/,dt=d$1(/(?:[^\[\]\\`]*(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\]))){0,999}?[^\[\]\\`]*?/).replace("brackets",ge).getRegex(),kt=d$1("reflink|nolink(?!\\()","g").replace("reflink",d$1(/^!?\[(label)\]\[(ref)\]/).replace("label",dt).replace("ref",oe).getRegex()).replace("nolink",d$1(/^!?\[(ref)\](?:\[\])?/).replace("ref",oe).getRegex()).getRegex(),ae=/[hH][tT][tT][pP][sS]?|[fF][tT][pP]/,Y={_backpedal:E$1,anyPunctuation:ot,autolink:at,blockSkip:je,br:ce,code:ve,del:E$1,delLDelim:E$1,delRDelim:E$1,emStrongLDelim:Ue,emStrongRDelimAst:Xe,emStrongRDelimUnd:et,escape:qe,link:pt,nolink:ht,punctuation:Ze,reflink:ct,reflinkSearch:kt,tag:ut,text:He,url:E$1},gt={...Y,emStrongLDelim:We,emStrongRDelimAst:Ye,emStrongRDelimUnd:nt,link:d$1(/^!?\[(label)\]\((.*?)\)/).replace("label",N$1).getRegex(),reflink:d$1(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label",N$1).getRegex()},F={...Y,emStrongRDelimAst:Je,emStrongLDelim:Fe,delLDelim:rt,delRDelim:it,url:d$1(/^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("protocol",ae).replace("email",/[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/).getRegex(),_backpedal:/(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,del:/^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/,text:d$1(/^(`+|~+|[^`~])(?:(?=[`~])|(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/).replace("protocol",ae).getRegex()},ft={...F,br:d$1(ce).replace("{2,}","*").getRegex(),text:d$1(F.text).replace("\\b_","\\b_| {2,}\\n").replace(/\{2,\}/g,"*").getRegex()},G={normal:V$1,gfm:Be,pedantic:De},B$1={normal:Y,gfm:F,breaks:ft,pedantic:gt};var mt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},fe=l=>mt[l];function R$1(l,e){if(e){if(m$2.escapeTest.test(l))return l.replace(m$2.escapeReplace,fe)}else if(m$2.escapeTestNoEncode.test(l))return l.replace(m$2.escapeReplaceNoEncode,fe);return l}function ee(l){try{l=encodeURI(l).replace(m$2.percentDecode,"%");}catch{return null}return l}function te(l,e){let t=l.replace(m$2.findPipe,(r,o,s)=>{let u=false,a=o;for(;--a>=0&&s[a]==="\\";)u=!u;return u?"|":" |"}),n=t.split(m$2.splitPipe),i=0;if(n[0].trim()||n.shift(),n.length>0&&!n.at(-1)?.trim()&&n.pop(),e)if(n.length>e)n.splice(e);else for(;n.length<e;)n.push("");for(;i<n.length;i++)n[i]=n[i].trim().replace(m$2.slashPipe,"|");return n}function $$1(l,e,t){let n=l.length;if(n===0)return "";let i=0;for(;i<n;){let r=l.charAt(n-i-1);if(r===e&&true)i++;else break}return l.slice(0,n-i)}function ne(l){let e=l.split(`
`),t=e.length-1;for(;t>=0&&m$2.blankLine.test(e[t]);)t--;return e.length-t<=2?l:e.slice(0,t+1).join(`
`)}function D$2(l){return l.toLowerCase().toUpperCase().toLowerCase()}function me(l,e){if(l.indexOf(e[1])===-1)return  -1;let t=0;for(let n=0;n<l.length;n++)if(l[n]==="\\")n++;else if(l[n]===e[0])t++;else if(l[n]===e[1]&&(t--,t<0))return n;return t>0?-2:-1}function xe(l,e=0){let t=e,n="";for(let i of l)if(i==="	"){let r=4-t%4;n+=" ".repeat(r),t+=r;}else n+=i,t++;return n}function be(l,e,t,n,i){let r=e.href,o=e.title||null,s=l[1].replace(i.other.outputLinkReplace,"$1"),u=l[0].charAt(0)==="!";n.state.inLink=true;let a=n.state.linkEmitted,p=n.state.inRawBlock;n.state.linkEmitted=false;let c=n.inlineTokens(s),h=n.state.linkEmitted;if(n.state.linkEmitted=a,n.state.inLink=false,!u){if(h){n.state.inRawBlock=p;return}n.state.linkEmitted=true;}return {type:u?"image":"link",raw:t,href:r,title:o,text:s,tokens:c}}function xt(l,e,t){let n=l.match(t.other.indentCodeCompensation);if(n===null)return e;let i=n[1];return e.split(`
`).map(r=>{let o=r.match(t.other.beginningSpace);if(o===null)return r;let[s]=o;return r.slice(Math.min(s.length,i.length))}).join(`
`)}function Re(l,e,t,n){if(!e.includes("<"))return  false;for(let i=0;i<e.length;i++){if(e[i]==="\\"){i++;continue}if(e[i]==="`"){let s=n.inline.code.exec(e.slice(i));if(s){i+=s[0].length-1;continue}}if(e[i]!=="<")continue;let r=l.slice(t+i),o=n.inline.tag.exec(r)||n.inline.autolink.exec(r);if(o){if(o[0].length>e.length-i)return  true;i+=o[0].length-1;}}return  false}var y$1=class y{options;rules;lexer;constructor(e){this.options=e||T;}space(e){let t=this.rules.block.newline.exec(e);if(t&&t[0].length>0)return {type:"space",raw:t[0]}}code(e){let t=this.rules.block.code.exec(e);if(t){let n=this.options.pedantic?t[0]:ne(t[0]),i=n.replace(this.rules.other.codeRemoveIndent,"");return {type:"code",raw:n,codeBlockStyle:"indented",text:i}}}fences(e){let t=this.rules.block.fences.exec(e);if(t){let n=t[0],i=xt(n,t[3]||"",this.rules);return {type:"code",raw:n,lang:t[2]?t[2].trim().replace(this.rules.inline.anyPunctuation,"$1"):t[2],text:i}}}heading(e){let t=this.rules.block.heading.exec(e);if(t){let n=t[2].trim();if(this.rules.other.endingHash.test(n)){let i=$$1(n,"#");(this.options.pedantic||!i||this.rules.other.endingSpaceTabChar.test(i))&&(n=i.trim());}return {type:"heading",raw:$$1(t[0],`
`),depth:t[1].length,text:n,tokens:this.lexer.inline(n)}}}hr(e){let t=this.rules.block.hr.exec(e);if(t)return {type:"hr",raw:$$1(t[0],`
`)}}blockquote(e){let t=this.rules.block.blockquote.exec(e);if(t){let n=$$1(t[0],`
`).split(`
`),i="",r="",o=[];for(;n.length>0;){let s=false,u=[],a;for(a=0;a<n.length;a++)if(this.rules.other.blockquoteStart.test(n[a]))u.push(n[a]),s=true;else if(!s)u.push(n[a]);else break;n=n.slice(a);let p=u.join(`
`),c=p.replace(this.rules.other.blockquoteSetextReplace,`
    $1`).replace(this.rules.other.blockquoteSetextReplace2,"");i=i?`${i}
${p}`:p,r=r?`${r}
${c}`:c;let h=this.lexer.state.top;if(this.lexer.state.top=true,this.lexer.blockTokens(c,o,true),this.lexer.state.top=h,n.length===0)break;let k=o.at(-1);if(k?.type==="code")break;if(k?.type==="blockquote"){let O=k,g=n.join(`
`),w=O.raw+`
`+g.replace(this.rules.other.blockquoteSetextReplace2,""),z=this.blockquote(w);o[o.length-1]=z,i=`${i}
${g}`,r=r.substring(0,r.length-O.text.length)+z.text;break}else if(k?.type==="list"){let O=k,g=O.raw+`
`+n.join(`
`),w=this.list(g);o[o.length-1]=w,i=i.substring(0,i.length-k.raw.length)+w.raw,r=r.substring(0,r.length-O.raw.length)+w.raw,n=g.substring(o.at(-1).raw.length).split(`
`);continue}}return {type:"blockquote",raw:i,tokens:o,text:r}}}list(e){let t=this.rules.block.list.exec(e);if(t){let n=t[1].trim(),i=n.length>1,r={type:"list",raw:"",ordered:i,start:i?+n.slice(0,-1):"",loose:false,items:[]};n=i?`\\d{1,9}\\${n.slice(-1)}`:`\\${n}`,this.options.pedantic&&(n=i?n:"[*+-]");let o=this.rules.other.listItemRegex(n),s=false;for(;e;){let a=false,p="",c="";if(!(t=o.exec(e))||this.rules.block.hr.test(e))break;p=t[0],e=e.substring(p.length);let h=xe(t[2].split(`
`,1)[0],t[1].length),k=e.split(`
`,1)[0],O=!h.trim(),g=0;if(this.options.pedantic?(g=2,c=h.trimStart()):O?g=t[1].length+1:(g=h.search(this.rules.other.nonSpaceChar),g=g>4?1:g,c=h.slice(g),g+=t[1].length),O&&this.rules.other.blankLine.test(k)&&(p+=k+`
`,e=e.substring(k.length+1),a=true),!a){let w=this.rules.other.nextBulletRegex(g),z=this.rules.other.hrRegex(g),re=this.rules.other.fencesBeginRegex(g),se=this.rules.other.headingBeginRegex(g),Te=this.rules.other.htmlBeginRegex(g),Oe=this.rules.other.blockquoteBeginRegex(g);for(;e;){let j=e.split(`
`,1)[0],q;if(k=j,this.options.pedantic?(k=k.replace(this.rules.other.listReplaceNesting,"  "),q=k):q=k.replace(this.rules.other.tabCharGlobal,"    "),re.test(k)||se.test(k)||Te.test(k)||Oe.test(k)||w.test(k)||z.test(k))break;if(q.search(this.rules.other.nonSpaceChar)>=g||!k.trim())c+=`
`+q.slice(g);else {if(O||h.replace(this.rules.other.tabCharGlobal,"    ").search(this.rules.other.nonSpaceChar)>=4||re.test(h)||se.test(h)||z.test(h))break;c+=`
`+k;}O=!k.trim(),p+=j+`
`,e=e.substring(j.length+1),h=q.slice(g);}}r.loose||(s?r.loose=true:this.rules.other.doubleBlankLine.test(p)&&(s=true)),r.items.push({type:"list_item",raw:p,task:!!this.options.gfm&&this.rules.other.listIsTask.test(c),loose:false,text:c,tokens:[]}),r.raw+=p;}let u=r.items.at(-1);if(u)u.raw=u.raw.trimEnd(),u.text=u.text.trimEnd();else return;r.raw=r.raw.trimEnd();for(let a of r.items)if(this.lexer.state.top=false,a.tokens=this.lexer.blockTokens(a.text,[]),!r.loose){let p=a.tokens.filter(h=>h.type==="space"),c=p.length>0&&p.some(h=>this.rules.other.anyLine.test(h.raw));r.loose=c;}for(let a of r.items){let p=a.tokens[0];if(a.task&&(p?.type==="text"||p?.type==="paragraph")){a.text=a.text.replace(this.rules.other.listReplaceTask,""),p.raw=p.raw.replace(this.rules.other.listReplaceTask,""),p.text=p.text.replace(this.rules.other.listReplaceTask,"");for(let h=this.lexer.inlineQueue.length-1;h>=0;h--)if(this.rules.other.listIsTask.test(this.lexer.inlineQueue[h].src)){this.lexer.inlineQueue[h].src=this.lexer.inlineQueue[h].src.replace(this.rules.other.listReplaceTask,"");break}let c=this.rules.other.listTaskCheckbox.exec(a.raw);if(c){let h={type:"checkbox",raw:c[0]+" ",checked:c[0]!=="[ ]"};a.checked=h.checked,r.loose?a.tokens[0]&&["paragraph","text"].includes(a.tokens[0].type)&&"tokens"in a.tokens[0]&&a.tokens[0].tokens?(a.tokens[0].raw=h.raw+a.tokens[0].raw,a.tokens[0].text=h.raw+a.tokens[0].text,a.tokens[0].tokens.unshift(h)):a.tokens.unshift({type:"paragraph",raw:h.raw,text:h.raw,tokens:[h]}):a.tokens.unshift(h);}}else a.task&&(a.task=false);}if(r.loose)for(let a of r.items){a.loose=true;for(let p of a.tokens)p.type==="text"&&(p.type="paragraph");}return r}}html(e){let t=this.rules.block.html.exec(e);if(t){let n=ne(t[0]);return {type:"html",block:true,raw:n,pre:t[1]==="pre"||t[1]==="script"||t[1]==="style",text:n}}}def(e){let t=this.rules.block.def.exec(e);if(t){let n=D$2(t[1]).replace(this.rules.other.multipleSpaceGlobal," "),i=t[2]?t[2].replace(this.rules.other.hrefBrackets,"$1").replace(this.rules.inline.anyPunctuation,"$1"):"",r=t[3]?t[3].substring(1,t[3].length-1).replace(this.rules.inline.anyPunctuation,"$1"):t[3];return {type:"def",tag:n,raw:$$1(t[0],`
`),href:i,title:r}}}table(e){let t=this.rules.block.table.exec(e);if(!t||!this.rules.other.tableDelimiter.test(t[2]))return;let n=te(t[1]),i=t[2].replace(this.rules.other.tableAlignChars,"").split("|"),r=t[3]?.trim()?t[3].replace(this.rules.other.tableRowBlankLine,"").split(`
`):[],o={type:"table",raw:$$1(t[0],`
`),header:[],align:[],rows:[]};if(n.length===i.length){for(let s of i)this.rules.other.tableAlignRight.test(s)?o.align.push("right"):this.rules.other.tableAlignCenter.test(s)?o.align.push("center"):this.rules.other.tableAlignLeft.test(s)?o.align.push("left"):o.align.push(null);for(let s=0;s<n.length;s++)o.header.push({text:n[s],tokens:this.lexer.inline(n[s]),header:true,align:o.align[s]});for(let s of r)o.rows.push(te(s,o.header.length).map((u,a)=>({text:u,tokens:this.lexer.inline(u),header:false,align:o.align[a]})));return o}}lheading(e){let t=this.rules.block.lheading.exec(e);if(t){let n=t[1].trim();return {type:"heading",raw:$$1(t[0],`
`),depth:t[2].charAt(0)==="="?1:2,text:n,tokens:this.lexer.inline(n)}}}paragraph(e){let t=this.rules.block.paragraph.exec(e);if(t){let n=t[1].charAt(t[1].length-1)===`
`?t[1].slice(0,-1):t[1];return {type:"paragraph",raw:t[0],text:n,tokens:this.lexer.inline(n)}}}text(e){let t=this.rules.block.text.exec(e);if(t)return {type:"text",raw:t[0],text:t[0],tokens:this.lexer.inline(t[0])}}escape(e){let t=this.rules.inline.escape.exec(e);if(t)return {type:"escape",raw:t[0],text:t[1]}}tag(e){let t=this.rules.inline.tag.exec(e);if(t)return !this.lexer.state.inLink&&this.rules.other.startATag.test(t[0])?this.lexer.state.inLink=true:this.lexer.state.inLink&&this.rules.other.endATag.test(t[0])&&(this.lexer.state.inLink=false),!this.lexer.state.inRawBlock&&this.rules.other.startPreScriptTag.test(t[0])?this.lexer.state.inRawBlock=true:this.lexer.state.inRawBlock&&this.rules.other.endPreScriptTag.test(t[0])&&(this.lexer.state.inRawBlock=false),{type:"html",raw:t[0],inLink:this.lexer.state.inLink,inRawBlock:this.lexer.state.inRawBlock,block:false,text:t[0]}}link(e){let t=this.rules.inline.link.exec(e);if(t){let n=t[0].charAt(0)==="!"?2:1;if(!this.options.pedantic&&Re(e,t[1],n,this.rules))return;let i=t[2].trim();if(!this.options.pedantic&&this.rules.other.startAngleBracket.test(i)){if(!this.rules.other.endAngleBracket.test(i))return;let s=$$1(i.slice(0,-1),"\\");if((i.length-s.length)%2===0)return}else {let s=me(t[2],"()");if(s===-2)return;if(s>-1){let a=(t[0].indexOf("!")===0?5:4)+t[1].length+s;t[2]=t[2].substring(0,s),t[0]=t[0].substring(0,a).trim(),t[3]="";}}let r=t[2],o="";if(this.options.pedantic){let s=this.rules.other.pedanticHrefTitle.exec(r);s&&(r=s[1],o=s[3]);}else o=t[3]?t[3].slice(1,-1):"";return r=r.trim(),this.rules.other.startAngleBracket.test(r)&&(this.options.pedantic&&!this.rules.other.endAngleBracket.test(i)?r=r.slice(1):r=r.slice(1,-1)),be(t,{href:r&&r.replace(this.rules.inline.anyPunctuation,"$1"),title:o&&o.replace(this.rules.inline.anyPunctuation,"$1")},t[0],this.lexer,this.rules)}}reflink(e,t){let n;if((n=this.rules.inline.reflink.exec(e))||(n=this.rules.inline.nolink.exec(e))){let i=n[0].charAt(0)==="!"?2:1;if(!this.options.pedantic&&Re(e,n[1],i,this.rules))return;let r=(n[2]||n[1]).replace(this.rules.other.multipleSpaceGlobal," "),o=t[D$2(r)];if(!o){let s=n[0].charAt(0);return {type:"text",raw:s,text:s}}return be(n,o,n[0],this.lexer,this.rules)}}emStrong(e,t,n=""){let i=this.rules.inline.emStrongLDelim.exec(e);if(!i||!i[1]&&!i[2]&&!i[3]&&!i[4]||i[4]&&n.match(this.rules.other.unicodeAlphaNumeric))return;if(!(i[1]||i[3]||"")||!n||this.rules.inline.punctuation.exec(n)){let o=[...i[0]].length-1,s,u,a=o,p=0,c=i[0][0],h=n===c,k=c==="*"?this.rules.inline.emStrongRDelimAst:this.rules.inline.emStrongRDelimUnd;for(k.lastIndex=0,t=t.slice(-1*e.length+o);(i=k.exec(t))!==null;){if(s=i[1]||i[2]||i[3]||i[4]||i[5]||i[6],!s)continue;if(u=[...s].length,i[3]||i[4]){a+=u;continue}else if(i[5]||i[6]){if(o%3&&!((o+u)%3)){p+=u;continue}if(h)break}if(a-=u,a>0)continue;u=Math.min(u,u+a+p);let O=[...i[0]][0].length,g=e.slice(0,o+i.index+O+u);if(Math.min(o,u)%2){let z=g.slice(1,-1);return {type:"em",raw:g,text:z,tokens:this.lexer.inlineTokens(z)}}let w=g.slice(2,-2);return {type:"strong",raw:g,text:w,tokens:this.lexer.inlineTokens(w)}}}}codespan(e){let t=this.rules.inline.code.exec(e);if(t){let n=t[2].replace(this.rules.other.newLineCharGlobal," "),i=this.rules.other.nonSpaceChar.test(n),r=this.rules.other.startingSpaceChar.test(n)&&this.rules.other.endingSpaceChar.test(n);return i&&r&&(n=n.substring(1,n.length-1)),{type:"codespan",raw:t[0],text:n}}}br(e){let t=this.rules.inline.br.exec(e);if(t)return {type:"br",raw:t[0]}}del(e,t,n=""){let i=this.rules.inline.delLDelim.exec(e);if(!i)return;if(!(i[1]||"")||!n||this.rules.inline.punctuation.exec(n)){let o=[...i[0]].length-1,s,u,a=o,p=this.rules.inline.delRDelim;for(p.lastIndex=0,t=t.slice(-1*e.length+o);(i=p.exec(t))!==null;){if(s=i[1]||i[2]||i[3]||i[4]||i[5]||i[6],!s||(u=[...s].length,u!==o))continue;if(i[3]||i[4]){a+=u;continue}if(a-=u,a>0)continue;u=Math.min(u,u+a);let c=[...i[0]][0].length,h=e.slice(0,o+i.index+c+u),k=h.slice(o,-o);return {type:"del",raw:h,text:k,tokens:this.lexer.inlineTokens(k)}}}}autolink(e){let t=this.rules.inline.autolink.exec(e);if(t){let n,i;return t[2]==="@"?(n=t[1],i="mailto:"+n):(n=t[1],i=n),{type:"link",raw:t[0],text:n,href:i,autolink:true,tokens:[{type:"text",raw:n,text:n}]}}}url(e){let t;if(t=this.rules.inline.url.exec(e)){let n,i;if(t[2]==="@")n=t[0],i="mailto:"+n;else {let r;do r=t[0],t[0]=this.rules.inline._backpedal.exec(t[0])?.[0]??"";while(r!==t[0]);n=t[0],t[1]==="www."?i="http://"+t[0]:i=t[0];}return {type:"link",raw:t[0],text:n,href:i,autolink:true,tokens:[{type:"text",raw:n,text:n}]}}}inlineText(e){let t=this.rules.inline.text.exec(e);if(t){let n=this.lexer.state.inRawBlock;return {type:"text",raw:t[0],text:t[0],escaped:n}}}};var x$1=class l{tokens;options;state;inlineQueue;tokenizer;constructor(e){this.tokens=[],this.tokens.links=Object.create(null),this.options=e||T,this.options.tokenizer=this.options.tokenizer||new y$1,this.tokenizer=this.options.tokenizer,this.tokenizer.options=this.options,this.tokenizer.lexer=this,this.inlineQueue=[],this.state={inLink:false,inRawBlock:false,linkEmitted:false,top:true};let t={other:m$2,block:G.normal,inline:B$1.normal};this.options.pedantic?(t.block=G.pedantic,t.inline=B$1.pedantic):this.options.gfm&&(t.block=G.gfm,this.options.breaks?t.inline=B$1.breaks:t.inline=B$1.gfm),this.tokenizer.rules=t;}static get rules(){return {block:G,inline:B$1}}static lex(e,t){return new l(t).lex(e)}static lexInline(e,t){return new l(t).inlineTokens(e)}lex(e){e=e.replace(m$2.carriageReturn,`
`),this.blockTokens(e,this.tokens);for(let t=0;t<this.inlineQueue.length;t++){let n=this.inlineQueue[t];this.inlineTokens(n.src,n.tokens);}return this.inlineQueue=[],this.tokens}blockTokens(e,t=[],n=false){this.tokenizer.lexer=this,this.options.pedantic&&(e=e.replace(m$2.tabCharGlobal,"    ").replace(m$2.spaceLine,""));let i=1/0;for(;e;){if(e.length<i)i=e.length;else {this.infiniteLoopError(e.charCodeAt(0));break}let r;if(this.options.extensions?.block?.some(s=>(r=s.call({lexer:this},e,t))?(e=e.substring(r.raw.length),t.push(r),true):false))continue;if(r=this.tokenizer.space(e)){e=e.substring(r.raw.length);let s=t.at(-1);r.raw.length===1&&s!==void 0?s.raw+=`
`:t.push(r);continue}if(r=this.tokenizer.code(e)){e=e.substring(r.raw.length);let s=t.at(-1);s?.type==="paragraph"||s?.type==="text"?(s.raw+=(s.raw.endsWith(`
`)?"":`
`)+r.raw,s.text+=`
`+r.text,this.inlineQueue.at(-1).src=s.text):t.push(r);continue}if(r=this.tokenizer.fences(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.heading(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.hr(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.blockquote(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.list(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.html(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.def(e)){e=e.substring(r.raw.length);let s=t.at(-1);s?.type==="paragraph"||s?.type==="text"?(s.raw+=(s.raw.endsWith(`
`)?"":`
`)+r.raw,s.text+=`
`+r.raw,this.inlineQueue.at(-1).src=s.text):this.tokens.links[r.tag]||(this.tokens.links[r.tag]={href:r.href,title:r.title},t.push(r));continue}if(r=this.tokenizer.table(e)){e=e.substring(r.raw.length),t.push(r);continue}if(r=this.tokenizer.lheading(e)){e=e.substring(r.raw.length),t.push(r);continue}let o=e;if(this.options.extensions?.startBlock){let s=1/0,u=e.slice(1),a;this.options.extensions.startBlock.forEach(p=>{a=p.call({lexer:this},u),typeof a=="number"&&a>=0&&(s=Math.min(s,a));}),s<1/0&&s>=0&&(o=e.substring(0,s+1));}if(this.state.top&&(r=this.tokenizer.paragraph(o))){let s=t.at(-1);n&&s?.type==="paragraph"?(s.raw+=(s.raw.endsWith(`
`)?"":`
`)+r.raw,s.text+=`
`+r.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=s.text):t.push(r),n=o.length!==e.length,e=e.substring(r.raw.length);continue}if(r=this.tokenizer.text(e)){e=e.substring(r.raw.length);let s=t.at(-1);s?.type==="text"?(s.raw+=(s.raw.endsWith(`
`)?"":`
`)+r.raw,s.text+=`
`+r.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=s.text):t.push(r);continue}if(e){this.infiniteLoopError(e.charCodeAt(0));break}}return this.state.top=true,t}inline(e,t=[]){return this.inlineQueue.push({src:e,tokens:t}),t}linkInText(e){if(!e.includes("["))return  false;let t=this.tokenizer.rules.inline.link;for(let n of e.matchAll(this.tokenizer.rules.inline.blockSkip))if(t.test(n[0])&&e.charAt(n.index-1)!=="!")return  true;for(let n of e.matchAll(this.tokenizer.rules.inline.reflinkSearch)){let i=n[0],r=i.lastIndexOf("[");if(!(i.charAt(0)==="!"||!Object.hasOwn(this.tokens.links,D$2(i.slice(r+1,-1))))&&!(r>1&&this.linkInText(i.slice(1,r-1))))return  true}return  false}inlineTokens(e,t=[]){this.tokenizer.lexer=this;let n=e;if(this.tokens.links&&e.includes("[")){let s=this.tokenizer.rules.inline.reflinkSearch,u=a=>{let p=a.lastIndexOf("[");if(!Object.hasOwn(this.tokens.links,D$2(a.slice(p+1,-1))))return a;if(p>1&&a.charAt(0)!=="!"){let c=a.slice(1,p-1);if(this.linkInText(c))return "["+c.replace(s,u)+"]["+"a".repeat(a.length-p-2)+"]"}return "["+"a".repeat(a.length-2)+"]"};n=n.replace(s,u);}n=n.replace(this.tokenizer.rules.inline.anyPunctuation,s=>"+".repeat(s.length)),n=n.replace(this.tokenizer.rules.inline.blockSkip,(s,u,a)=>{let p=a?a.length:0;return s.slice(0,p)+"["+"a".repeat(s.length-p-2)+"]"}),n=this.options.hooks?.emStrongMask?.call({lexer:this},n)??n;let i=false,r="",o=1/0;for(;e;){if(e.length<o)o=e.length;else {this.infiniteLoopError(e.charCodeAt(0));break}i||(r=""),i=false;let s;if(this.options.extensions?.inline?.some(a=>(s=a.call({lexer:this},e,t))?(e=e.substring(s.raw.length),t.push(s),true):false))continue;if(s=this.tokenizer.escape(e)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.tag(e)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.link(e)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.reflink(e,this.tokens.links)){e=e.substring(s.raw.length);let a=t.at(-1);s.type==="text"&&a?.type==="text"?(a.raw+=s.raw,a.text+=s.text):t.push(s);continue}if(s=this.tokenizer.emStrong(e,n,r)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.codespan(e)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.br(e)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.del(e,n,r)){e=e.substring(s.raw.length),t.push(s);continue}if(s=this.tokenizer.autolink(e)){e=e.substring(s.raw.length),t.push(s);continue}if(!this.state.inLink&&(s=this.tokenizer.url(e))){e=e.substring(s.raw.length),t.push(s);continue}let u=e;if(this.options.extensions?.startInline){let a=1/0,p=e.slice(1),c;this.options.extensions.startInline.forEach(h=>{c=h.call({lexer:this},p),typeof c=="number"&&c>=0&&(a=Math.min(a,c));}),a<1/0&&a>=0&&(u=e.substring(0,a+1));}if(s=this.tokenizer.inlineText(u)){e=e.substring(s.raw.length),s.raw.slice(-1)!=="_"&&(r=s.raw.slice(-1)),i=true;let a=t.at(-1);a?.type==="text"?(a.raw+=s.raw,a.text+=s.text):t.push(s);continue}if(e){this.infiniteLoopError(e.charCodeAt(0));break}}return t}infiniteLoopError(e){let t="Infinite loop on byte: "+e;if(this.options.silent)console.error(t);else throw new Error(t)}};var P$1=class P{options;parser;constructor(e){this.options=e||T;}space(e){return ""}code({text:e,lang:t,escaped:n}){let i=(t||"").match(m$2.notSpaceStart)?.[0],r=e?e.replace(m$2.endingNewline,"")+`
`:"";return i?'<pre><code class="language-'+R$1(i)+'">'+(n?r:R$1(r,true))+`</code></pre>
`:"<pre><code>"+(n?r:R$1(r,true))+`</code></pre>
`}blockquote({tokens:e}){return `<blockquote>
${this.parser.parse(e)}</blockquote>
`}html({text:e}){return e}def(e){return ""}heading({tokens:e,depth:t}){return `<h${t}>${this.parser.parseInline(e)}</h${t}>
`}hr(e){return `<hr>
`}list(e){let t=e.ordered,n=e.start,i="";for(let s=0;s<e.items.length;s++){let u=e.items[s];i+=this.listitem(u);}let r=t?"ol":"ul",o=t&&n!==1?' start="'+n+'"':"";return "<"+r+o+`>
`+i+"</"+r+`>
`}listitem(e){return `<li>${this.parser.parse(e.tokens)}</li>
`}checkbox({checked:e}){return "<input "+(e?'checked="" ':"")+'disabled="" type="checkbox"> '}paragraph({tokens:e}){return `<p>${this.parser.parseInline(e)}</p>
`}table(e){let t="",n="";for(let r=0;r<e.header.length;r++)n+=this.tablecell(e.header[r]);t+=this.tablerow({text:n});let i="";for(let r=0;r<e.rows.length;r++){let o=e.rows[r];n="";for(let s=0;s<o.length;s++)n+=this.tablecell(o[s]);i+=this.tablerow({text:n});}return i&&(i=`<tbody>${i}</tbody>`),`<table>
<thead>
`+t+`</thead>
`+i+`</table>
`}tablerow({text:e}){return `<tr>
${e}</tr>
`}tablecell(e){let t=this.parser.parseInline(e.tokens),n=e.header?"th":"td";return (e.align?`<${n} align="${e.align}">`:`<${n}>`)+t+`</${n}>
`}strong({tokens:e}){return `<strong>${this.parser.parseInline(e)}</strong>`}em({tokens:e}){return `<em>${this.parser.parseInline(e)}</em>`}codespan({text:e}){return `<code>${R$1(e,true)}</code>`}br(e){return "<br>"}del({tokens:e}){return `<del>${this.parser.parseInline(e)}</del>`}link({href:e,title:t,text:n,tokens:i,autolink:r}){let o=r?R$1(n,true):this.parser.parseInline(i),s=ee(e);if(s===null)return o;e=R$1(s,r);let u='<a href="'+e+'"';return t&&(u+=' title="'+R$1(t)+'"'),u+=">"+o+"</a>",u}image({href:e,title:t,text:n,tokens:i}){i&&(n=this.parser.parseInline(i,this.parser.textRenderer));let r=ee(e);if(r===null)return R$1(n);e=r;let o=`<img src="${R$1(e)}" alt="${R$1(n)}"`;return t&&(o+=` title="${R$1(t)}"`),o+=">",o}text(e){return "tokens"in e&&e.tokens?this.parser.parseInline(e.tokens):"escaped"in e&&e.escaped?e.text:R$1(e.text)}};var L$1=class L{strong({text:e}){return e}em({text:e}){return e}codespan({text:e}){return e}del({text:e}){return e}html({text:e}){return e}text({text:e}){return e}link({text:e}){return ""+e}image({text:e}){return ""+e}br(){return ""}checkbox({raw:e}){return e}};var b$1=class l{options;renderer;textRenderer;constructor(e){this.options=e||T,this.options.renderer=this.options.renderer||new P$1,this.renderer=this.options.renderer,this.renderer.options=this.options,this.renderer.parser=this,this.textRenderer=new L$1;}static parse(e,t){return new l(t).parse(e)}static parseInline(e,t){return new l(t).parseInline(e)}parse(e){this.renderer.parser=this;let t="";for(let n=0;n<e.length;n++){let i=e[n];if(this.options.extensions?.renderers?.[i.type]){let o=i,s=this.options.extensions.renderers[o.type].call({parser:this},o);if(s!==false||!["space","hr","heading","code","table","blockquote","list","checkbox","html","def","paragraph","text"].includes(o.type)){t+=s||"";continue}}let r=i;switch(r.type){case "space":{t+=this.renderer.space(r);break}case "hr":{t+=this.renderer.hr(r);break}case "heading":{t+=this.renderer.heading(r);break}case "code":{t+=this.renderer.code(r);break}case "table":{t+=this.renderer.table(r);break}case "blockquote":{t+=this.renderer.blockquote(r);break}case "list":{t+=this.renderer.list(r);break}case "checkbox":{t+=this.renderer.checkbox(r);break}case "html":{t+=this.renderer.html(r);break}case "def":{t+=this.renderer.def(r);break}case "paragraph":{t+=this.renderer.paragraph(r);break}case "text":{t+=this.renderer.text(r);break}default:{let o='Token with "'+r.type+'" type was not found.';if(this.options.silent)return console.error(o),"";throw new Error(o)}}}return t}parseInline(e,t=this.renderer){this.renderer.parser=this;let n="";for(let i=0;i<e.length;i++){let r=e[i];if(this.options.extensions?.renderers?.[r.type]){let s=this.options.extensions.renderers[r.type].call({parser:this},r);if(s!==false||!["escape","html","link","image","checkbox","strong","em","codespan","br","del","text"].includes(r.type)){n+=s||"";continue}}let o=r;switch(o.type){case "escape":{n+=t.text(o);break}case "html":{n+=t.html(o);break}case "link":{n+=t.link(o);break}case "image":{n+=t.image(o);break}case "checkbox":{n+=t.checkbox(o);break}case "strong":{n+=t.strong(o);break}case "em":{n+=t.em(o);break}case "codespan":{n+=t.codespan(o);break}case "br":{n+=t.br(o);break}case "del":{n+=t.del(o);break}case "text":{n+=t.text(o);break}default:{let s='Token with "'+o.type+'" type was not found.';if(this.options.silent)return console.error(s),"";throw new Error(s)}}}return n}};var S$2=class S{options;block;constructor(e){this.options=e||T;}static passThroughHooks=new Set(["preprocess","postprocess","processAllTokens","emStrongMask"]);static passThroughHooksRespectAsync=new Set(["preprocess","postprocess","processAllTokens"]);preprocess(e){return e}postprocess(e){return e}processAllTokens(e){return e}emStrongMask(e){return e}provideLexer(e=this.block){return e?x$1.lex:x$1.lexInline}provideParser(e=this.block){return e?b$1.parse:b$1.parseInline}};var Q=class{defaults=A$1();options=this.setOptions;parse=this.parseMarkdown(true);parseInline=this.parseMarkdown(false);Parser=b$1;Renderer=P$1;TextRenderer=L$1;Lexer=x$1;Tokenizer=y$1;Hooks=S$2;constructor(...e){this.use(...e);}walkTokens(e,t){let n=[];for(let i of e)switch(n=n.concat(t.call(this,i)),i.type){case "table":{let r=i;for(let o of r.header)n=n.concat(this.walkTokens(o.tokens,t));for(let o of r.rows)for(let s of o)n=n.concat(this.walkTokens(s.tokens,t));break}case "list":{let r=i;n=n.concat(this.walkTokens(r.items,t));break}default:{let r=i;this.defaults.extensions?.childTokens?.[r.type]?this.defaults.extensions.childTokens[r.type].forEach(o=>{let s=r[o].flat(1/0);n=n.concat(this.walkTokens(s,t));}):r.tokens&&(n=n.concat(this.walkTokens(r.tokens,t)));}}return n}use(...e){let t=this.defaults.extensions||{renderers:{},childTokens:{}};return e.forEach(n=>{let i={...n};if(i.async=this.defaults.async||i.async||false,n.extensions&&(n.extensions.forEach(r=>{if(!r.name)throw new Error("extension name required");if("renderer"in r){let o=t.renderers[r.name];o?t.renderers[r.name]=function(...s){let u=r.renderer.apply(this,s);return u===false&&(u=o.apply(this,s)),u}:t.renderers[r.name]=r.renderer;}if("tokenizer"in r){if(!r.level||r.level!=="block"&&r.level!=="inline")throw new Error("extension level must be 'block' or 'inline'");let o=t[r.level];o?o.unshift(r.tokenizer):t[r.level]=[r.tokenizer],r.start&&(r.level==="block"?t.startBlock?t.startBlock.push(r.start):t.startBlock=[r.start]:r.level==="inline"&&(t.startInline?t.startInline.push(r.start):t.startInline=[r.start]));}"childTokens"in r&&r.childTokens&&(t.childTokens[r.name]=r.childTokens);}),i.extensions=t),n.renderer){let r=this.defaults.renderer||new P$1(this.defaults);for(let o in n.renderer){if(!(o in r))throw new Error(`renderer '${o}' does not exist`);if(["options","parser"].includes(o))continue;let s=o,u=n.renderer[s],a=r[s];r[s]=(...p)=>{let c=u.apply(r,p);return c===false&&(c=a.apply(r,p)),c||""};}i.renderer=r;}if(n.tokenizer){let r=this.defaults.tokenizer||new y$1(this.defaults);for(let o in n.tokenizer){if(!(o in r))throw new Error(`tokenizer '${o}' does not exist`);if(["options","rules","lexer"].includes(o))continue;let s=o,u=n.tokenizer[s],a=r[s];r[s]=(...p)=>{let c=u.apply(r,p);return c===false&&(c=a.apply(r,p)),c};}i.tokenizer=r;}if(n.hooks){let r=this.defaults.hooks||new S$2;for(let o in n.hooks){if(!(o in r))throw new Error(`hook '${o}' does not exist`);if(["options","block"].includes(o))continue;let s=o,u=n.hooks[s],a=r[s];S$2.passThroughHooks.has(o)?r[s]=p=>{if(this.defaults.async&&S$2.passThroughHooksRespectAsync.has(o))return (async()=>{let h=await u.call(r,p);return a.call(r,h)})();let c=u.call(r,p);return a.call(r,c)}:r[s]=(...p)=>{if(this.defaults.async)return (async()=>{let h=await u.apply(r,p);return h===false&&(h=await a.apply(r,p)),h})();let c=u.apply(r,p);return c===false&&(c=a.apply(r,p)),c};}i.hooks=r;}if(n.walkTokens){let r=this.defaults.walkTokens,o=n.walkTokens;i.walkTokens=function(s){let u=[];return u.push(o.call(this,s)),r&&(u=u.concat(r.call(this,s))),u};}this.defaults={...this.defaults,...i};}),this}setOptions(e){return this.defaults={...this.defaults,...e},this}lexer(e,t){return x$1.lex(e,t??this.defaults)}parser(e,t){return b$1.parse(e,t??this.defaults)}parseMarkdown(e){return (n,i)=>{let r={...i},o={...this.defaults,...r},s=this.onError(!!o.silent,!!o.async);if(this.defaults.async===true&&r.async===false)return s(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));if(typeof n>"u"||n===null)return s(new Error("marked(): input parameter is undefined or null"));if(typeof n!="string")return s(new Error("marked(): input parameter is of type "+Object.prototype.toString.call(n)+", string expected"));if(o.hooks&&(o.hooks.options=o,o.hooks.block=e),o.async)return (async()=>{let u=o.hooks?await o.hooks.preprocess(n):n,p=await(o.hooks?await o.hooks.provideLexer(e):e?x$1.lex:x$1.lexInline)(u,o),c=o.hooks?await o.hooks.processAllTokens(p):p;o.walkTokens&&await Promise.all(this.walkTokens(c,o.walkTokens));let k=await(o.hooks?await o.hooks.provideParser(e):e?b$1.parse:b$1.parseInline)(c,o);return o.hooks?await o.hooks.postprocess(k):k})().catch(s);try{o.hooks&&(n=o.hooks.preprocess(n));let a=(o.hooks?o.hooks.provideLexer(e):e?x$1.lex:x$1.lexInline)(n,o);o.hooks&&(a=o.hooks.processAllTokens(a)),o.walkTokens&&this.walkTokens(a,o.walkTokens);let c=(o.hooks?o.hooks.provideParser(e):e?b$1.parse:b$1.parseInline)(a,o);return o.hooks&&(c=o.hooks.postprocess(c)),c}catch(u){return s(u)}}}onError(e,t){return n=>{if(n.message+=`
Please report this to https://github.com/markedjs/marked.`,e){let i="<p>An error occurred:</p><pre>"+R$1(n.message+"",true)+"</pre>";return t?Promise.resolve(i):i}if(t)return Promise.reject(n);throw n}}};var M$1=new Q;function f$1(l,e){return M$1.parse(l,e)}f$1.options=f$1.setOptions=function(l){return M$1.setOptions(l),f$1.defaults=M$1.defaults,U(f$1.defaults),f$1};f$1.getDefaults=A$1;f$1.defaults=T;function bt(...l){return M$1.use(...l),f$1.defaults=M$1.defaults,U(f$1.defaults),f$1}f$1.use=bt;f$1.walkTokens=function(l,e){return M$1.walkTokens(l,e)};f$1.parseInline=M$1.parseInline;f$1.Parser=b$1;f$1.parser=b$1.parse;f$1.Renderer=P$1;f$1.TextRenderer=L$1;f$1.Lexer=x$1;f$1.lexer=x$1.lex;f$1.Tokenizer=y$1;f$1.Hooks=S$2;f$1.parse=f$1;f$1.options;f$1.setOptions;f$1.walkTokens;f$1.parseInline;b$1.parse;x$1.lex;

  /*
   * A thread, rendered as a conversation.
   *
   * The panel and the embed both show threads, and they have to show them the
   * same way — the same grouping, the same "new since you looked" line, the same
   * shape of message — or the two surfaces of one tool disagree about what a
   * conversation looks like. Both bundle this module, so there is one shape.
   *
   * The model is deliberately flat: a thread is an opening message plus replies,
   * and the opening message is not special. Everything append-only — no editing,
   * no deleting, no reactions. A verdict is the ledger's job, and a thumbs-up
   * that quietly means "addressed" without recording it would be a lie.
   *
   * Everything here must stay browser-safe. Its one dependency is the vendored
   * markdown bundle (marked + DOMPurify), which loads in node too and is only
   * asked to render where there is a document.
   */


  /*
   * What a rendered body may contain. Bodies arrive from the browser and from
   * agents, and marked passes raw HTML through as written - so the list is
   * short and closed: the structure markdown makes, links to the web, and
   * nothing that can run, load or style. A heading is deliberately not on it:
   * a reply with an <h2> in a 300px pane reads as a different document, and
   * nobody has written one in 664 messages.
   */
  const ALLOWED_TAGS = [
    'p',
    'br',
    'em',
    'strong',
    'code',
    'pre',
    'ul',
    'ol',
    'li',
    'blockquote',
    'a',
    'del',
    'hr',
  ];
  const ALLOWED_ATTR = ['href', 'title'];

  const MSG = {
    /** Same escaping rules as the rest of the chrome; bodies are user text. */
    esc: (s) =>
      String(s ?? '').replace(
        /[&<>"]/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
      ),

    /** Up to two letters, from a name or an email-ish handle. */
    initials(name) {
      const parts = String(name ?? '?')
        .trim()
        .split(/[\s._-]+/)
        .filter(Boolean);
      if (!parts.length) return '?';
      return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[1][0]).toUpperCase();
    },

    /**
     * A stable colour per name. Recognising who is speaking should not require
     * reading — and the agent is always the same blue, so its voice is one
     * thing you learn once. The same blue as the agent's turn line in the
     * composer: the party has one colour wherever it appears.
     */
    tint(name) {
      const who = String(name ?? '')
        .trim()
        .toLowerCase();
      if (who === 'agent') return 'oklch(58% 0.16 255)';
      // One tint per person: the first word is what a handle and a full name
      // have in common, so "topher" and "Topher Fangio" wear the same colour.
      const first = who.split(/[\s._-]+/)[0] || who;
      let h = 0;
      for (const ch of first) h = (h * 31 + ch.charCodeAt(0)) % 360;
      return `oklch(52% 0.10 ${h})`;
    },

    /**
     * The zone every clock here is read in. Records carry UTC and nothing
     * else; the panel sets this from the identity the server hands it, which
     * is what the person declared in their config or, unsaid, the machine the
     * server runs on (n-0290). Null reads in the browser's own zone.
     */
    zone: /** @type {string | null} */ (null),
    /** Where a picture on a message is fetched from; the panel and the embed point it at their server. */
    href: /** @type {(file: string) => string} */ ((file) => `/${file}`),

    /** "12m ago" / "3h ago" / "2d ago" — short enough to sit beside a name. */
    ago(iso) {
      const then = Date.parse(iso ?? '');
      if (!Number.isFinite(then)) return '';
      const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
      if (mins < 1) return 'just now';
      if (mins < 60) return `${mins}m ago`;
      if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
      return `${Math.round(mins / 1440)}d ago`;
    },

    /** The full stamp, for the hover title — "2h ago" is never the whole answer. */
    stamp(iso) {
      const at = new Date(iso ?? '');
      if (!Number.isFinite(at.getTime())) return '';
      return at.toLocaleString(undefined, {
        timeZone: this.zone ?? undefined,
        timeZoneName: 'short',
      });
    },

    /** Today / Yesterday / a weekday-and-date, for the divider between days. */
    day(iso) {
      const at = new Date(iso ?? '');
      if (!Number.isFinite(at.getTime())) return '';
      // "Today" is the reader's today: the calendar date in THEIR zone, not
      // the browser's midnight, or a reply at 7pm Chicago reads as tomorrow's.
      const tz = this.zone ?? undefined;
      const ymd = (d) =>
        new Intl.DateTimeFormat('en-CA', {
          timeZone: tz,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(d);
      const asUtc = (s) => {
        const [y, m, d] = s.split('-').map(Number);
        return Date.UTC(y, m - 1, d);
      };
      const days = Math.round((asUtc(ymd(new Date())) - asUtc(ymd(at))) / 86400000);
      if (days === 0) return 'Today';
      if (days === 1) return 'Yesterday';
      if (days < 7) return at.toLocaleDateString(undefined, { timeZone: tz, weekday: 'long' });
      return at.toLocaleDateString(undefined, { timeZone: tz, month: 'short', day: 'numeric' });
    },

    /** The opening note and its replies as one list. The note is message zero. */
    messages(thread) {
      return [
        // `via` rides along with the author, because it is a fact about the same
        // message: who decided it, and how it arrived.
        // And that it opens the thread, of this kind: a question's opening
        // message draws its first line as the headline (see `opening`).
        // And the choices it offered, with the one the answer took, so the
        // ask is drawn with its ways out under it wherever it is drawn.
        {
          author: thread?.author,
          via: thread?.via,
          created: thread?.created,
          body: thread?.body,
          added: thread?.added,
          attachments: thread?.attachments,
          opens: thread?.kind ?? 'note',
          options: thread?.options,
          chosen: thread?.chosen,
        },
        ...(thread?.replies ?? []),
      ].filter((m) => m && (m.body ?? '') !== '');
    },

    /**
     * A thread's opening message. For a question, the first line IS the
     * question and is drawn as the headline, above whatever context follows -
     * the thing being asked was getting lost in the paragraph around it, and
     * a question nobody can find is a question nobody answers. A note's
     * opening message is its body, as before.
     */
    /** @param {{ options?: any[] | null, chosen?: string | null, rules?: string[] }} [given] */
    opening(kind, text, given = {}) {
      const { options = null, chosen = null, ...opts } = given;
      const src = String(text ?? '');
      if (kind !== 'question') return this.body(src, opts);
      const nl = src.search(/\r?\n/);
      const ask = (nl < 0 ? src : src.slice(0, nl)).trim();
      const rest = nl < 0 ? '' : src.slice(nl).trim();
      // The choices, as the question offered them; the one taken is marked.
      const choices =
        Array.isArray(options) && options.length
          ? `<ol class="wd-opts">${options
            .map(
              (o) =>
                `<li class="wd-opt${chosen === o.label ? ' chosen' : ''}"><b>${this.esc(o.label)}</b>${o.why ? ` <span>${this.esc(o.why)}</span>` : ''}</li>`,
            )
            .join('')}</ol>`
          : '';
      return `<div class="wd-ask">${this.body(ask, opts)}</div>${rest ? this.body(rest, opts) : ''}${choices}`;
    },

    /**
     * Message text as markdown, with the ids in it made clickable: a thread id
     * opens that thread, a rule id opens that rule. Line breaks survive (a
     * reply written as three lines was meant as three lines), lists are lists,
     * a backticked path is code, and an evidence key opens the file the server
     * resolves it to.
     *
     * The refs are linked AFTER rendering, on text nodes only, so an id inside
     * a code span or a link's address is left as the author typed it. Without
     * a document (node, the tests) the text comes back escaped and plain.
     */
    body(text, { rules = [] } = {}) {
      const src = String(text ?? '');
      if (!(/** @type {any} */ (purify).isSupported) || typeof document === 'undefined')
        return this.esc(src);
      // The sync parse: marked's types offer the options on the instance
      // rather than the call, and `async: false` is what keeps it a string.
      f$1.setOptions({ gfm: true, breaks: true, async: false });
      const raw = /** @type {string} */ (f$1.parse(src));
      // The bundle carries no types; DOMPurify's sanitize is built at load.
      const purify$1 = /** @type {any} */ (purify);
      const clean = purify$1.sanitize(raw, {
        ALLOWED_TAGS,
        ALLOWED_ATTR,
        ALLOWED_URI_REGEXP: /^https?:\/\//i,
      });
      const tpl = document.createElement('template');
      tpl.innerHTML = clean;
      for (const a of tpl.content.querySelectorAll('a')) {
        // A link to anything but http(s) lost its href to the sanitizer above
        // and is not a link: it becomes the words it wrapped, not an underlined
        // element that goes nowhere (n-0291).
        if (!a.getAttribute('href')) {
          a.replaceWith(...a.childNodes);
          continue;
        }
        // Links leave the pane: the panel lives inside somebody else's page.
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
      this.linkRefs(tpl.content, new Set(rules));
      return tpl.innerHTML;
    },

    /**
     * Walk the text nodes under `root` (never inside code, pre or a) and
     * replace the ids and keys walkdown knows with what opens them.
     */
    linkRefs(root, known) {
      const skip = (n) => {
        for (let p = n.parentNode; p && p !== root; p = p.parentNode)
          if (/^(code|pre|a|button)$/i.test(p.nodeName)) return true;
        return false;
      };
      const walker = root.ownerDocument.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
      const texts = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) if (!skip(n)) texts.push(n);
      const RE =
        /\b([nq]-\d{4})\b|\b(runs\/evidence\/[\w.-]+\/[\w./-]*\w)|\b([a-z][\w-]*(?:\.[a-z][\w-]*){2,})\b/gi;
      for (const node of texts) {
        const value = node.nodeValue;
        let last = 0;
        const frag = root.ownerDocument.createDocumentFragment();
        let m;
        let any = false;
        RE.lastIndex = 0;
        while ((m = RE.exec(value))) {
          const [whole, thread, evidence, rule] = m;
          let el = null;
          if (thread) {
            el = root.ownerDocument.createElement('button');
            el.className = 'wd-ref link link-hover';
            el.dataset.threadRef = thread;
          } else if (evidence) {
            el = root.ownerDocument.createElement('a');
            el.className = 'wd-ref link link-hover font-mono';
            el.dataset.evidenceRef = evidence;
            el.href = '#';
          } else if (rule && known.has(rule)) {
            el = root.ownerDocument.createElement('button');
            el.className = 'wd-ref link link-hover font-mono';
            el.dataset.ruleRef = rule;
          }
          if (!el) continue;
          any = true;
          frag.append(value.slice(last, m.index));
          el.textContent = whole;
          frag.append(el);
          last = m.index + whole.length;
        }
        if (!any) continue;
        frag.append(value.slice(last));
        node.replaceWith(frag);
      }
    },

    /**
     * The stream. `seenAt` is when this reader last had the thread open: newer
     * messages sit under a "New" line, which is the whole reason to open a
     * thread you have already read.
     *
     * Consecutive messages from one author AND one provenance, close in time,
     * drop the repeated name and tile — the grouping is what makes a long
     * thread read as talking rather than as filing.
     *
     * Why provenance is part of the identity of a run and not merely a label on
     * it (n-0147): an agent records under the person it acts for, so grouping
     * by author alone puts a person's sentence and a machine's sentence in one
     * run — and the run shows its `via` only once, on the first message, which
     * is the person's. The field was written to disk and rendered nowhere,
     * which is precisely what n-0142 was. "Same author" was never the question;
     * "same speaker" was, and a machine typing for somebody is a different
     * speaker from that somebody.
     */
    stream(thread, { seenAt = null, rules = [], pending = [], names = {} } = {}) {
      const all = [...this.messages(thread), ...pending];
      let lastDay = '',
        prev = null,
        marked = false;
      const GROUP_MS = 5 * 60 * 1000;
      return all
        .map((m) => {
          const out = [];
          const day = this.day(m.created);
          if (day && day !== lastDay) {
            lastDay = day;
            prev = null;
            out.push(`<div class="wd-day"><span></span>${this.esc(day)}<span></span></div>`);
          }
          if (!marked && seenAt && m.created && String(m.created) > String(seenAt) && !m.pending) {
            marked = true;
            prev = null;
            out.push('<div class="wd-new"><span></span>New<span></span></div>');
          }
          const cont =
            prev &&
            !m.tag &&
            prev.author === m.author &&
            (prev.via ?? null) === (m.via ?? null) &&
            Math.abs(Date.parse(m.created ?? '') - Date.parse(prev.created ?? '')) < GROUP_MS;
          prev = m;
          const who = this.displayName(m.author, names);
          out.push(`<div class="wd-msg${cont ? ' cont' : ''}${m.pending ? ' pending' : ''}${m.failed ? ' failed' : ''}">
        ${this.avatar(who, 'wd-ava', Boolean(m.via))}
        <div class="wd-col">
          <div class="wd-head">${cont ? '' : `<span class="wd-who">${this.esc(who)}</span>`}${
            /*
             * How the words arrived, beside who decided them. An agent acting
             * on somebody's behalf records under that person - the
             * instruction was theirs - and this is the part a reader cannot
             * otherwise recover: which sentences a person typed. It was
             * written to disk and rendered nowhere, which made it a field
             * with no reader (n-0142). Shown on the first message of a run
             * only, like the name it sits beside — and a change of `via`
             * starts a new run, so "only once" never means "not at all"
             * (n-0147).
             */
            !cont && m.via ? `<span class="wd-via">via ${this.esc(m.via)}</span>` : ''
          }${
            /*
             * Which thread a message belongs to, when the stream is a rule's
             * whole conversation rather than one thread's (ADR 0006 §1): the
             * id and what the thread is, on the message that opened it. A
             * stream of one thread never sets it.
             */
            m.tag
              ? `<span class="wd-tag"${m.thread ? ` data-thread="${this.esc(m.thread)}" title="Open this thread" role="link"` : ''}>${this.esc(m.tag)}</span>`
              : ''
          }<span
            class="wd-at" title="${this.esc(this.stamp(m.created))}">${
              m.failed ? 'not sent' : m.pending ? 'sending…' : this.esc(this.ago(m.created))
            }</span></div>
          <div class="wd-text${m.clamp ? ' wd-clamp' : ''}">${m.opens ? this.opening(m.opens, m.body, { rules, options: m.options, chosen: m.chosen }) : this.body(m.body, { rules })}</div>
          ${this.addition(m.added, { rules })}${this.pictures(m.attachments)}
        </div>
      </div>`);
          return out.join('');
        })
        .join('');
    },

    /**
     * What to call whoever wrote a message. Threads record whatever name the
     * writer's machine had - "topher" from a git handle, "agent" from a script -
     * but a conversation should use the name a person goes by. `names` maps the
     * handles that are known to belong to someone to their full name; anything
     * unknown is shown as recorded, only capitalised.
     */
    displayName(name, names = {}) {
      const who = String(name ?? '').trim();
      if (!who) return 'someone';
      const key = who.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (names[key]) return names[key];
      return who
        .split(/(\s+)/)
        .map((w) => (/^[a-z]/.test(w) ? w[0].toUpperCase() + w.slice(1) : w))
        .join('');
    },

    /**
     * The handles that resolve to a full name. The person walking down is known
     * by the identity the server reports, and the agent is always the agent -
     * beyond those two, a name is whatever it says it is, because guessing that
     * two handles are one person is how a message ends up over the wrong face.
     *
     * Identity and display name are two fields now (n-0104): records carry the
     * username, the UI shows the full name. That makes this the seam where the
     * ledger's history stays legible - every handle the server says belongs to
     * this person, including the full name records were written under before the
     * split, maps onto the one name shown today. Nothing is rewritten; the old
     * messages simply stop looking like a second person.
     *
     * Takes the identity object; a bare string is still accepted and read as the
     * one name it used to be.
     */
    nameMap(identity) {
      const names = { agent: 'Agent' };
      const id = typeof identity === 'string' ? { name: identity } : (identity ?? {});
      const name = String(id.name ?? '').trim();
      const username = String(id.username ?? '').trim();
      const display = name || username;
      if (!display) return names;
      const key = (s) =>
        String(s)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '');
      for (const handle of [username, name, ...(id.handles ?? [])])
        if (String(handle ?? '').trim()) names[key(handle)] = display;
      const first = name.split(/\s+/)[0];
      if (first && first.length > 2) names[key(first)] = display;
      return names;
    },

    /** Who has spoken in this thread, in the order they first did. */
    participants(thread) {
      const seen = [];
      for (const m of this.messages(thread)) {
        const who = m.author || 'someone';
        if (!seen.includes(who)) seen.push(who);
      }
      return seen;
    },

    /*
     * One face. The same face for the same person, everywhere: a person is a
     * filled disc with their initials; the agent is a line-drawn robot inside
     * a dashed ring, so its messages are told from a person's at a glance
     * rather than by reading a name that happens to be "agent" (Topher,
     * 2026-09-17). The ring is dashed and blue like the agent's turn line in
     * the composer - one party, one look.
     *
     * A person's words a machine RELAYED keep the person's face - the words
     * were theirs (n-0139) - with a small mark on the disc saying a machine
     * typed them, beside the `via` line that says the same in words. The
     * robot was tried here first and read as the machine having said it,
     * which is the one thing a relayed message is not.
     */
    isAgent: (name) =>
      String(name ?? '')
        .trim()
        .toLowerCase() === 'agent',
    /** Phosphor caret-down, the filled one; the addition box turns it up when open. */
    CARET: `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,48,88H208a8,8,0,0,1,5.66,13.66Z"/></svg>`,
    ROBOT: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="2.5"/><path d="M12 8V4M9 4h6"/><circle cx="9" cy="14" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="14" r="1.1" fill="currentColor" stroke="none"/><path d="M9.5 17.5h5"/></svg>`,
    avatar(name, cls = 'wd-ava', relayed = false) {
      const who = name || 'someone';
      if (this.isAgent(who))
        return `<div class="${cls} wd-bot" style="color:${this.tint('agent')};border-color:${this.tint('agent')}" title="${this.esc(who)}">${this.ROBOT}</div>`;
      return `<div class="${cls}${relayed ? ' wd-relayed' : ''}" style="background:${this.tint(who)}" title="${this.esc(
      who,
    )}${relayed ? ' - typed by a machine' : ''}">${this.esc(this.initials(who))}${
      relayed
        ? `<span class="wd-mark" style="color:${this.tint('agent')}">${this.ROBOT}</span>`
        : ''
    }</div>`;
    },

    /*
     * What a machine put beside a person's words: drawn apart from them, in a
     * dashed box that says whose it is, so the body above stays the person's
     * words as typed and nothing a machine wrote is read as theirs.
     */
    /*
     * The pictures on a message (n-0096), as thumbnails that open the picture
     * over the desk. A picture is part of the message, so it is drawn under
     * the words, in the message's own column, never as a link to go and find.
     */
    pictures(list) {
      if (!Array.isArray(list) || !list.length) return '';
      return `<div class="wd-shots">${list
      .map((a) => {
        const url = this.esc(this.href(a.file));
        return `<a class="wd-shot" href="${url}" data-attachment="${this.esc(a.file)}" title="${this.esc(a.name ?? a.file)}"><img src="${url}" alt="${this.esc(a.name ?? a.file)}" loading="lazy"></a>`;
      })
      .join('')}</div>`;
    },

    addition(added, { rules = [] } = {}) {
      if (!added?.trim()) return '';
      // Collapsed by default, so a long addition costs the conversation two
      // lines rather than a screen (Topher, 2026-09-18). A native <details>:
      // the peek lives in the summary because that is all a closed one shows,
      // and it works the same in both deliveries with nothing to wire.
      const text = this.body(added, { rules });
      return `<details class="wd-added" style="border-color:${this.tint('agent')}"><summary><span class="wd-added-by" style="color:${this.tint('agent')}">${this.ROBOT} agent added<span class="wd-added-hint"></span></span><span class="wd-added-caret" style="color:${this.tint('agent')}">${this.CARET}</span><div class="wd-added-peek">${text}</div></summary><div class="wd-added-text">${text}</div></details>`;
    },

    /** "today at 1:09 PM" - when the conversation was last touched. */
    lastReply(iso) {
      const at = new Date(iso ?? '');
      if (!Number.isFinite(at.getTime())) return '';
      const clock = at.toLocaleTimeString(undefined, {
        timeZone: this.zone ?? undefined,
        hour: 'numeric',
        minute: '2-digit',
      });
      const day = this.day(iso);
      return `${day === 'Today' ? 'today' : day === 'Yesterday' ? 'yesterday' : day} at ${clock}`;
    },

    /**
     * The replies line under a message: the faces of everyone in the thread, the
     * count as the way in, and when it was last touched. This is the affordance
     * that makes a list of threads read as a channel rather than as a table.
     */
    repliesLine(thread, names = {}) {
      const replies = thread?.replies ?? [];
      const faces = this.participants(thread)
        .slice(0, 3)
        .map((who) => this.avatar(this.displayName(who, names), 'wd-face'))
        .join('');
      if (!replies.length)
        return `<button class="wd-replies empty" data-testid="thread.replies" data-open-thread="${this.esc(thread?.id)}">Reply</button>`;
      return `<button class="wd-replies" data-testid="thread.replies" data-open-thread="${this.esc(thread?.id)}">
      <span class="wd-faces">${faces}</span>
      <span class="wd-count">${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}</span>
      <span class="wd-last">Last reply ${this.esc(this.lastReply(replies.at(-1)?.created))}</span>
    </button>`;
    },

    /** One stylesheet for both deliveries, injected into each shadow root. */
    /**
     * What an id names, before you follow it (n-0298): the card a reference
     * shows under the cursor, the way a PR link previews the PR. A rule shows
     * its statement and where its verdict stands; a thread shows who opened it,
     * why, where it stands and how it begins. Both surfaces link ids through
     * linkRefs above, so both preview them here - one card, one shape.
     *
     * Returns a string, like everything else here (see body). Unknown ids get
     * no card at all: an empty card is a box that says nothing.
     *
     * @param {{ rule?: any, thread?: any, names?: Record<string, string>, leaves?: boolean }} [opts]
     */
    preview({ rule = null, thread = null, names = {}, leaves = false } = {}) {
      const chip = (text, cls) => `<span class="badge badge-xs ${cls}">${this.esc(text)}</span>`;
      const VERDICT = { pass: 'badge-success', fail: 'badge-error', pending: 'badge-ghost' };
      const STATUS = {
        open: 'badge-warning',
        answered: 'badge-warning',
        addressed: 'badge-info',
        verified: 'badge-success',
        incorporated: 'badge-success',
        settled: 'badge-success',
        recorded: 'badge-ghost',
        waived: 'badge-ghost',
      };
      let head = '';
      let lines = [];
      if (rule) {
        const open = (rule.threads ?? []).length;
        head = `<b class="font-mono">${this.esc(rule.rule)}</b>${chip(rule.verdict ?? 'pending', VERDICT[rule.verdict] ?? 'badge-ghost')}`;
        lines = [
          `<div class="wd-card-text">${this.esc(rule.statement ?? '')}</div>`,
          open ? `<div class="wd-card-meta">${open} open thread${open === 1 ? '' : 's'}</div>` : '',
        ];
      } else if (thread) {
        const reason =
          thread.kind === 'note' && thread.reason && thread.reason !== 'feedback'
            ? thread.reason
            : '';
        head = `<b class="font-mono">${this.esc(thread.id)}</b>${
        reason ? chip(reason, 'badge-outline opacity-70') : ''
      }${chip(thread.status ?? 'open', STATUS[thread.status] ?? 'badge-ghost')}`;
        const who = this.displayName(thread.author, names);
        const replies = (thread.replies ?? []).length;
        lines = [
          `<div class="wd-card-meta">${this.esc(who)}${thread.via ? ` <span class="wd-via">via ${this.esc(thread.via)}</span>` : ''} · ${this.esc(this.ago(thread.created))}${
          replies ? ` · ${replies} repl${replies === 1 ? 'y' : 'ies'}` : ''
        }</div>`,
          `<div class="wd-card-text">${this.esc(this.firstLine(thread.body))}</div>`,
        ];
      } else return '';
      return `<div class="wd-card-head">${head}</div>${lines.filter(Boolean).join('')}${
      leaves ? `<div class="wd-card-foot">Opens in walkdown, in a new tab</div>` : ''
    }`;
    },

    /**
     * How a message begins, as plain words: the first paragraph with the
     * markdown taken off, cut to fit a card. A preview is a glance, not the
     * message.
     */
    firstLine(body, max = 160) {
      const para =
        String(body ?? '')
          .trim()
          .split(/\n\s*\n/)[0] ?? '';
      const plain = para
        .replace(/\s*\n\s*/g, ' ')
        .replace(/`([^`]*)`/g, '$1')
        .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, '$1')
        .replace(/^\s*(?:[-*+]|\d+\.|>|#+)\s+/, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .trim();
      return plain.length > max ? `${plain.slice(0, max - 1).trimEnd()}…` : plain;
    },

    /**
     * Wire the preview cards to a surface: one card element under `root`,
     * shown for whichever rule or thread reference is under the cursor or
     * holds keyboard focus, after the pause a pointer needs to be resting
     * rather than passing (n-0298). `rows`, `threads` and `names` are read
     * when a card is shown, so the card says what is true now.
     *
     * Hover AND focus: a pointer rests, a keyboard lands, and the card owes
     * both the same answer. It never takes the pointer itself - it is for
     * reading, and the click goes to the reference under it.
     *
     * @param {Element} root
     * @param {{ rows?: () => any[], threads?: () => any[], names?: () => Record<string, string> }} [opts]
     */
    hoverCards(root, { rows, threads, names } = {}) {
      const doc = root.ownerDocument ?? document;
      const card = doc.createElement('div');
      card.className = 'wd-card';
      card.dataset.testid = 'ref.preview';
      // Its own skin: the panel's theme sits on its two opaque surfaces, not
      // on the frame this card hangs from, and a card is a surface too.
      card.dataset.theme = 'blueprint';
      card.hidden = true;
      root.appendChild(card);
      let timer = null;
      let shown = null;
      // How the card came to be shown: a scroll under the pointer means the
      // pointer has left the reference, but a scroll under focus is the
      // browser bringing the reference INTO view (n-0299), so the card follows.
      let by = null;
      const hide = () => {
        clearTimeout(timer);
        timer = null;
        shown = null;
        by = null;
        card.hidden = true;
      };
      const place = (ref) => {
        const r = ref.getBoundingClientRect();
        const vw = doc.defaultView?.innerWidth ?? 800;
        const vh = doc.defaultView?.innerHeight ?? 600;
        card.style.left = `${Math.max(8, Math.min(r.left, vw - card.offsetWidth - 8))}px`;
        // Under the reference, unless that would run off the bottom.
        const below = r.bottom + 6;
        card.style.top =
          below + card.offsetHeight <= vh - 8
            ? `${below}px`
            : `${Math.max(8, r.top - card.offsetHeight - 6)}px`;
      };
      const show = (ref, how) => {
        const id = ref.dataset.ruleRef ?? ref.dataset.threadRef;
        const html = ref.dataset.ruleRef
          ? this.preview({
              rule: (rows?.() ?? []).find((x) => x.rule === id),
              leaves: ref.target === '_blank',
            })
          : this.preview({
              thread: (threads?.() ?? []).find((x) => x.id === id),
              names: names?.() ?? {},
              leaves: ref.target === '_blank',
            });
        if (!html) return hide();
        card.innerHTML = html;
        card.hidden = false;
        shown = ref;
        by = how;
        place(ref);
      };
      const refOf = (t) => t?.closest?.('[data-rule-ref], [data-thread-ref]');
      const arm = (ref, delay, how) => {
        if (!ref || ref === shown) return;
        clearTimeout(timer);
        timer = setTimeout(() => show(ref, how), delay);
      };
      root.addEventListener('pointerover', (e) => {
        const ref = refOf(e.target);
        if (ref) arm(ref, 350, 'pointer');
      });
      root.addEventListener('pointerout', (e) => {
        const ref = refOf(e.target);
        if (ref && !ref.contains(/** @type {PointerEvent} */ (e).relatedTarget)) hide();
      });
      root.addEventListener('focusin', (e) => {
        const ref = refOf(e.target);
        if (ref && ref.matches(':focus-visible')) arm(ref, 0, 'focus');
      });
      root.addEventListener('focusout', (e) => {
        if (refOf(e.target)) hide();
      });
      root.addEventListener('pointerdown', hide, true);
      root.addEventListener(
        'scroll',
        () => {
          // A pending card is left alone: the scroll that brings a reference
          // under a resting pointer is the one that put it there.
          if (!shown) return;
          if (by === 'focus') place(shown);
          else hide();
        },
        true,
      );
      root.addEventListener('keydown', (e) => {
        if (/** @type {KeyboardEvent} */ (e).key === 'Escape') hide();
      });
      return { hide };
    },

    css: `
    .wd-msg { display: grid; grid-template-columns: 1.6rem 1fr; gap: .45rem; padding: .18rem 0; }
    .wd-msg.cont { padding-top: 0; }
    /* Faces are discs, as a chat draws them (Topher, 2026-09-17). */
    .wd-ava { width: 1.6rem; height: 1.6rem; border-radius: 50%; display: grid; place-items: center;
      font-size: 10px; font-weight: 700; color: #fff; position: relative; }
    .wd-msg.cont .wd-ava { visibility: hidden; height: 0; }
    /* The agent's face: a robot, drawn in line, ringed rather than filled. */
    .wd-bot { background: transparent; border: 1.5px dashed; box-sizing: border-box; }
    .wd-bot svg { width: 72%; height: 72%; }
    /* A person's face with a machine's mark: their words, typed for them. */
    .wd-mark { position: absolute; right: -.2rem; bottom: -.2rem; width: .8rem; height: .8rem;
      border-radius: 50%; background: var(--color-base-100, #0f1729); display: grid; place-items: center; }
    .wd-mark svg { width: 70%; height: 70%; }
    /* The pictures on a message: small, in a row, each one opening. */
    .wd-shots { display: flex; flex-wrap: wrap; gap: .3rem; margin-top: .4rem; }
    .wd-shot { display: block; line-height: 0; }
    .wd-shot img { max-height: 5rem; max-width: 100%; border-radius: .25rem; border: 1px solid rgba(128,128,128,.35); }
    /* What the machine added beside the person's words, apart and named. */
    .wd-added { margin-top: .35rem; padding: .3rem .5rem; border: 1px dashed; border-radius: .3rem;
      opacity: .85; }
    .wd-added summary { list-style: none; cursor: pointer; position: relative; }
    /* Top right, a caret that says which way the box is: down closed, up open. */
    .wd-added-caret { position: absolute; top: 0; right: 0; width: .9rem; height: .9rem;
      opacity: .8; transition: transform .15s ease; }
    .wd-added-caret svg { width: 100%; height: 100%; }
    .wd-added[open] .wd-added-caret { transform: rotate(180deg); }
    .wd-added summary::-webkit-details-marker { display: none; }
    .wd-added-hint { font-weight: 400; letter-spacing: 0; text-transform: none; opacity: .7;
      margin-left: .35rem; }
    .wd-added-hint::before { content: '· show all'; }
    .wd-added[open] .wd-added-hint::before { content: '· show less'; }
    /* Closed, two lines of the words; open, the peek gives way to all of them. */
    .wd-added-peek { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      overflow: hidden; }
    .wd-added[open] .wd-added-peek { display: none; }
    .wd-added-by { display: inline-flex; align-items: center; gap: .25rem; font-size: 9.5px;
      font-weight: 700; letter-spacing: .08em; text-transform: uppercase; margin-bottom: .15rem; }
    .wd-added-by svg { width: .8rem; height: .8rem; }
    .wd-head { display: flex; align-items: center; gap: .4rem; margin-bottom: .18rem; min-height: 1.15rem; }
    .wd-head .badge { padding-inline: .5rem; margin-left: .15rem; }
    .wd-who { font-weight: 600; font-size: 12px; }
    /* Quieter than the name and louder than nothing: provenance is a fact
       about the message, not a second author. */
    .wd-via { font-size: 10px; opacity: .55; font-style: italic; }
    .wd-tag { font-size: 10px; opacity: .55; font-family: ui-monospace, Menlo, monospace; }
    .wd-tag[data-thread] { cursor: pointer; text-decoration: underline dotted; text-underline-offset: 2px; }
    .wd-tag[data-thread]:hover { opacity: .9; }
    .wd-at { font-size: 10px; opacity: .45; }
    .wd-msg.cont .wd-at { visibility: hidden; }
    .wd-msg.cont:hover .wd-at { visibility: visible; }
    .wd-text { overflow-wrap: anywhere; }
    /* An answer on a rule's stream is cut to a few lines; its tag is the way to the whole of it. */
    .wd-clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
    /* The question, as the headline of its thread: what is being asked, read
       before the context under it. Its own paragraph margin, so the body
       below reads as the rest. */
    .wd-ask { font-weight: 600; font-size: 1.06em; line-height: 1.35; }
    .wd-ask + * { margin-top: .5em; }
    .wd-opts { margin: .5em 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 3px; }
    .wd-opt { font-size: .95em; padding: 3px 7px; border: 1px solid currentColor; border-color: color-mix(in oklch, currentColor 22%, transparent); border-radius: 5px; }
    .wd-opt span { opacity: .7; }
    .wd-opt.chosen { border-color: oklch(70% .14 160); background: oklch(70% .14 160 / .12); }
    .wd-opt.chosen b::before { content: '\\2713 '; color: oklch(70% .14 160); }
    /* The chat's size is for the chat. A rule's statement and steps read
       through the same renderer but keep the size the detail gave them - and
       a size utility on the element must win, so this is the rule that
       steps aside rather than one that overrides. */
    .wd-text:not(.wd-inherit) { font-size: 12.5px; line-height: 1.45; }
    /* Markdown's blocks, spaced as paragraphs in a chat rather than sections
       in a document: a little air between them, none above the first or
       below the last, so a one-line reply sits exactly where plain text did. */
    .wd-text > *, .wd-added-text > *, .wd-added-peek > * { margin: 0; }
    .wd-text > * + *, .wd-added-text > * + *, .wd-added-peek > * + * { margin-top: .45em; }
    .wd-text ul, .wd-text ol, .wd-added ul, .wd-added ol { padding-left: 1.25rem; }
    .wd-text ul, .wd-added ul { list-style: disc; }
    .wd-text ol, .wd-added ol { list-style: decimal; }
    .wd-text li + li, .wd-added li + li { margin-top: .15em; }
    .wd-text li > p, .wd-added li > p { margin: 0; }
    /* Code wears a wash of the chrome's own blue - the primary, the colour
       the links and the bar already speak in - so a path or an id stands
       apart from the prose in more than typeface. Yellow was tried first and
       read as yellow-on-yellow beside the warning badges. Tinted from the
       theme token, so a delivery with no theme still gets a wash. */
    .wd-text code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .92em;
      padding: .05em .3em; border-radius: .25rem;
      color: color-mix(in oklch, var(--color-primary, oklch(78% 0.10 235)) 88%, currentColor);
      background: color-mix(in oklch, var(--color-primary, oklch(78% 0.10 235)) 13%, transparent); }
    .wd-text pre { padding: .4rem .5rem; border-radius: .3rem; overflow-x: auto; white-space: pre;
      background: color-mix(in oklch, var(--color-primary, oklch(78% 0.10 235)) 9%, transparent);
      border: 1px solid color-mix(in oklch, var(--color-primary, oklch(78% 0.10 235)) 22%, transparent); }
    .wd-text pre code { padding: 0; background: none; color: inherit; font-size: .88em; }
    /* An id linked in the prose takes the same tint, rule and thread alike:
       a thread id in the body's own colour read as prose until the pointer
       found it, while the rule id beside it was already blue (n-0299). */
    .wd-text .wd-ref { color: color-mix(in oklch, var(--color-primary, oklch(78% 0.10 235)) 88%, currentColor); }
    .wd-text blockquote { padding-left: .6rem; border-left: 2px solid color-mix(in oklch, currentColor 25%, transparent); opacity: .85; }
    .wd-text a { text-decoration: underline; text-underline-offset: 2px; }
    .wd-text hr { border: 0; border-top: 1px solid color-mix(in oklch, currentColor 15%, transparent); }
    /* A collapsed thread sits a little lower under its header, so the name and
       the status read as the label of what follows rather than as part of it. */
    .wd-row .wd-text { margin-top: .1rem; }
    .wd-row { padding-block: .55rem; }
    .wd-msg.pending { opacity: .55; }
    .wd-msg.failed .wd-at { opacity: 1; color: oklch(72% 0.17 22); }
    .wd-ref { font-size: inherit; }
    /* Threads share one surface, like messages in a channel: no card, no rail,
       just a hairline between them and a lift under the cursor. */
    .wd-row + .wd-row { border-top: 1px solid color-mix(in oklch, currentColor 10%, transparent); }
    .wd-row:hover { background: color-mix(in oklch, currentColor 5%, transparent); }
    /* The collapsed thread: one message, then the way into the rest of it. */
    .wd-preview { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .wd-replies { display: flex; align-items: center; gap: .35rem; margin-top: .2rem;
      padding: .12rem .3rem .12rem .12rem; border-radius: .3rem; max-width: 100%; }
    .wd-replies:hover { background: color-mix(in oklch, currentColor 8%, transparent);
      outline: 1px solid color-mix(in oklch, currentColor 15%, transparent); }
    .wd-faces { display: flex; }
    .wd-face { width: 1.05rem; height: 1.05rem; border-radius: 50%; display: grid; place-items: center;
      font-size: 7.5px; font-weight: 700; color: #fff; margin-right: -.2rem;
      box-shadow: 0 0 0 1.5px color-mix(in oklch, currentColor 12%, transparent); }
    .wd-count { font-size: 11.5px; font-weight: 600; color: var(--color-primary, currentColor); }
    .wd-last { font-size: 10.5px; opacity: .45; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .wd-replies.empty { font-size: 11px; opacity: .4; padding-left: .3rem; }
    .wd-day, .wd-new { display: flex; align-items: center; gap: .5rem; margin: .45rem 0 .3rem;
      font-size: 9.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; opacity: .45; }
    .wd-day span, .wd-new span { flex: 1; height: 1px; background: currentColor; opacity: .25; }
    .wd-new { color: oklch(72% 0.17 22); opacity: .9; }
    /* The preview under a reference (n-0298): fixed to the viewport so it
       clears whatever pane the reference sits in, and never the pointer's -
       it is for reading, and the click goes to the reference beneath. Above
       everything either surface draws: the card is the last thing drawn
       over the popover it was summoned from, and at the popover's own
       z-index it painted underneath (n-0299). */
    .wd-card { position: fixed; z-index: 2147483647; pointer-events: none; width: max-content; max-width: 19rem;
      padding: .45rem .6rem; border-radius: .4rem; font-size: 11.5px; line-height: 1.35;
      color: var(--color-base-content, currentColor); background: var(--color-base-100, #fff);
      border: 1px solid color-mix(in oklch, currentColor 18%, transparent);
      box-shadow: 0 6px 20px -6px rgba(0,0,0,.35); }
    .wd-card-head { display: flex; align-items: center; gap: .35rem; margin-bottom: .2rem; }
    .wd-card-head b { font-size: 11px; }
    .wd-card-meta { font-size: 10.5px; opacity: .6; margin-bottom: .15rem; }
    .wd-card-text { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
    .wd-card-foot { margin-top: .3rem; padding-top: .25rem; font-size: 10px; opacity: .5;
      border-top: 1px solid color-mix(in oklch, currentColor 12%, transparent); }
  `,
  };

  /*
   * Which storyboard screen a location is — the one answer three separate
   * programs have to agree on.
   *
   * The panel resolves it to label the page and aim the ghost, the embed
   * resolves it to stamp pins, and the server resolves it again for pins that
   * arrive from a standalone embed. If those three ever disagree, a pin lands on
   * the wrong screen and nothing says so — so the logic lives here once. The
   * server imports it; the panel and the embed bundle it (rollup inlines this
   * module into each committed single-file build). It used to be PASTED into
   * the browser files by tools/sync-shared.mjs, back when they were
   * hand-written and could not import; the bundlers retired that tool.
   *
   * Everything here must stay dependency-free and browser-safe.
   */

  /**
   * A screen is identified by origin + path + fragment (docs/06 §2). The
   * storyboard writes that as one string, the way a URL is written:
   *
   *   prototype: /screens/waitlist-admin.html#invite-batch
   *   app: { path: /waitlist#invite-batch }
   *
   * A query may also be written, and it is treated differently on purpose: the
   * fragment is part of identity, the query is not. `?page=2` is the same screen
   * holding different data, and forking the storyboard on every filter would be
   * absurd. What a declared query does is break ties between screens that share
   * a path — /confirm.html and /confirm.html?already=1 are two screens, and the
   * constraint that a page belongs to exactly one blueprint is still checked on
   * path and fragment alone.
   *
   * An app path may also be a whole URL - a stand-in on walkdown's own origin
   * for a screen the app has not built yet, while base_url is the app (#15).
   * Its origin is kept apart from the path, so matching still reads the path
   * and a screen is still told apart from the same path on another origin.
   */
  function splitScreenRef(ref) {
    if (!ref) return null;
    const whole = String(ref);
    const abs = whole.match(/^([a-z][a-z0-9+.-]*:\/\/[^/?#]*)(.*)$/i);
    const origin = abs ? abs[1].toLowerCase() : '';
    const s = abs ? abs[2] || '/' : whole;
    const h = s.indexOf('#'); // the fragment starts at the FIRST #,
    const fragment = h < 0 ? '' : s.slice(h); // so "#/order?id=1" stays whole
    const head = h < 0 ? s : s.slice(0, h);
    const q = head.indexOf('?');
    return {
      origin,
      path: q < 0 ? head : head.slice(0, q),
      query: q < 0 ? '' : head.slice(q),
      fragment,
    };
  }

  /** An empty hash and a bare "#" are the same absence. */
  function normalizeFragment(hash) {
    if (!hash || hash === '#') return '';
    return String(hash).startsWith('#') ? String(hash) : '#' + hash;
  }

  /** The canonical identity of one surface of one screen, for collision checks. */
  function screenKey(ref) {
    const parts = splitScreenRef(ref);
    return parts ? parts.origin + parts.path + parts.fragment : null;
  }

  function pathMatches(refPath, pathname) {
    if (!refPath) return false;
    return pathname === refPath || String(pathname).endsWith(refPath);
  }

  /**
   * The two surfaces a screen can be reached at, as parsed refs. The prototype
   * comes first because app paths are the loose ones — an app path of "/" is a
   * suffix of every URL there is — and a page that is genuinely the design
   * should never be reported as the running app.
   */
  function screenRefs(screen) {
    const out = [];
    const proto = splitScreenRef(screen?.prototype);
    if (proto) out.push({ surface: 'prototype', ref: proto });
    const app = splitScreenRef(screen?.app?.path);
    if (app) out.push({ surface: 'app', ref: app });
    return out;
  }

  /**
   * How well a declared ref fits a location: -1 for "not this one", otherwise
   * higher is more specific.
   *
   * A declared fragment must match exactly, because it is part of what the
   * screen IS. A ref with no fragment still matches a location that has one, and
   * scores lower — that fallback is what keeps an SPA usable before anyone has
   * enumerated its routes: at /orders#/order/1234 with only `/orders` in the
   * storyboard you are still, correctly, on the orders screen. Enumerating the
   * route later makes the answer sharper without breaking the one you had.
   */
  function scoreRef(ref, loc) {
    if (ref.origin && loc.origin && ref.origin !== String(loc.origin).toLowerCase()) return -1;
    if (!pathMatches(ref.path, loc.pathname ?? '')) return -1;
    if (ref.fragment && ref.fragment !== normalizeFragment(loc.hash)) return -1;
    const want = new URLSearchParams(ref.query);
    const have = new URLSearchParams(loc.search ?? '');
    // Every declared value, a repeated key's too (`?tag=a&tag=b`): `get`
    // read only the first, so such a screen never matched (n-0535).
    let bonus = 0;
    const left = new Map();
    for (const k of new Set(want.keys())) left.set(k, have.getAll(k));
    for (const [k, v] of want) {
      const pool = left.get(k);
      const at = pool.indexOf(v);
      if (at < 0) return -1;
      pool.splice(at, 1);
      bonus += 1;
    }
    // A declared fragment, then each declared query value, then the longer path:
    // in that order, so no path is long enough to outrank a declared part.
    return (ref.fragment ? 1e6 : 0) + bonus * 1e3 + Math.min(ref.path.length, 999);
  }

  /** Resolve a location to the most specific storyboard screen that claims it. */
  function matchScreen(screens, loc) {
    let best = null;
    for (const screen of screens ?? []) {
      for (const { surface, ref } of screenRefs(screen)) {
        const score = scoreRef(ref, loc ?? {});
        if (score < 0 || (best && score <= best.score)) continue;
        best = { screen, surface, fragment: ref.fragment, score };
      }
    }
    return best;
  }

  /*
   * Where a screen's app path is, against the target's base_url - resolved the
   * way a browser resolves a link, so a root path lands on the app and a whole
   * URL (a stand-in on walkdown's own server) lands where it says (#15). The
   * panel frames this and the server photographs it; they concatenated and
   * resolved respectively, and disagreed. One function now, for both.
   */
  function appUrlOf(path, base) {
    if (!path || !base) return null;
    try {
      return new URL(String(path), String(base)).href;
    } catch {
      return String(base) + String(path);
    }
  }

  /** The identity-bearing parts of a URL string, for callers holding one. */
  function locationOfUrl(url) {
    try {
      const u = new URL(url);
      return { origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash };
    } catch {
      return null;
    }
  }

  /*
   * What a sitting is made of. One list, every hop.
   *
   * A walkdown in progress crosses four hands before it reaches disk: the
   * panel's `S.session`, `POST /api/draft`, `writes.saveDraft`, `writeDraft`.
   * Each of them used to name the fields it carried, by hand, in its own
   * object literal — and a field named in three of the four vanished at the
   * fourth with nothing raised anywhere. That is not a hypothetical: roles went
   * that way on 2026-08-24 and again on 2026-09-06, signatures at the run door
   * on 2026-09-07, and signatures again at the draft door hours later (n-0230),
   * where BOTH the handler and the writer had to be taught the same field
   * separately. Four instances of one bug, none of which failed loudly.
   *
   * The cure is not a louder refusal at each door — it is for there to be one
   * list. `sitting()` is the only thing that decides which keys a session
   * carries; every hop passes its result through whole. Adding a field is one
   * line here, and it then survives the whole path by construction rather than
   * by four people remembering.
   *
   * Browser-safe, like vocab.js: no node imports, no I/O. The panel bundles it.
   *
   * What is NOT here: `target` (routing, not content), `actor` (stamped by
   * lib/writes.js from the machine, never sent), and the bookkeeping a writer
   * adds — `draft`, `updated`. A caller cannot name any of those, so they are
   * not part of the shape a caller hands along.
   */

  /** The fields a session carries, in the order a draft on disk shows them. */
  const SITTING_FIELDS = Object.freeze(['started', 'signatures', 'verdicts', 'threads']);

  /*
   * Empty is absent. A sitting that named no signers is a sitting from before
   * signers existed, and writing `signatures: []` onto it would make an older
   * draft claim it chose to have none. Same for threads: `{}` is noise in a
   * file a person reads.
   */
  const CARRIED = {
    started: (v) => typeof v === 'string' && v.trim() !== '',
    signatures: (v) => Array.isArray(v) && v.length > 0,
    verdicts: (v) => !!v && typeof v === 'object' && Object.keys(v).length > 0,
    threads: (v) => !!v && typeof v === 'object' && Object.keys(v).length > 0,
  };

  /**
   * The session fields of `source`, and nothing else. Keys that carry nothing
   * are left out entirely, so `{ ...defaults, ...sitting(source) }` is how a
   * hop applies its own defaults without a present-but-empty value silently
   * overwriting one.
   *
   * @param {any} source anything session-shaped: a panel state, a request body,
   *   a draft read back off disk.
   */
  function sitting(source) {
    const out = /** @type {Record<string, any>} */ ({});
    for (const field of SITTING_FIELDS) {
      const value = source?.[field];
      if (CARRIED[field](value)) out[field] = value;
    }
    return out;
  }

  /*
   * The vocabulary. One module, no dependencies, both runtimes.
   *
   * walkdown exists so that a term means one thing, and for its first month its
   * own vocabulary was string literals in ten files across two runtimes. The
   * panel's idea of a terminal thread agreed with the server's because two
   * people typed the same words carefully — the panel's TERMINAL even listed
   * them in a different order — and one typo would have disagreed silently, in
   * the direction that matters: a status the panel cannot draw is invisible,
   * not loud.
   *
   * So every LIST and TABLE lives here: the sets two files must agree on, the
   * transition table, and what derives from them. The line is enumeration, not
   * comparison — `status === 'open'` in a handler is fine, because a typo there
   * fails the check that drives it, but naming the members of a set anywhere
   * else is a second copy of this file waiting to drift.
   *
   * Browser-safe on purpose: no node imports, no I/O. The panel bundles it the
   * way it bundles screen-match; the CLI and server import it like any module.
   * Derivations (TERMINAL, statusesFor) are computed from FLOWS rather than
   * written beside it, because two spellings of one fact is the disease this
   * module treats.
   */

  // ---- threads --------------------------------------------------------------

  const THREAD_KINDS = Object.freeze(['note', 'question']);

  /** The id prefix a kind files under: n-0042 is a note, q-0042 a question. */
  const threadPrefix = (kind) => (kind === 'question' ? 'q' : 'n');

  /**
   * Legal status transitions per thread kind — the lifecycle itself.
   * Order is meaningful twice over: the keys are each kind's statuses in
   * lifecycle order, and each list is the order actions are offered in.
   */
  const FLOWS = Object.freeze({
    note: Object.freeze({
      open: Object.freeze(['addressed', 'settled', 'waived']),
      addressed: Object.freeze(['verified', 'settled', 'open', 'waived']),
      /*
       * An ended thread can come back. "Ended" and "append-only" were read as
       * one rule for a month, and they are two: nothing said is ever unsaid,
       * and a thread that was verified and then regressed is the SAME
       * conversation, not a new one that has to explain the old (Topher,
       * 2026-09-17). Reopening appends its reason and moves the status; the
       * acceptance it undoes stays on the record. The only way out of an
       * ending is back to open.
       */
      verified: Object.freeze(['open']),
      // An observation's ending: the agent that noticed it says what changed
      // and closes it, and no person is asked (ADR 0005 §2). Legal only on an
      // observation - checkTransition reads the reason.
      settled: Object.freeze(['open']),
      // A decision's and a redline's status. Filed closed and never
      // transitioned into: it is a record, not a task (ADR 0005 §4, ADR 0015
      // §4). A person may reopen a redline, which turns it into a note waiting
      // on the agent (q-0610); a decision never moves - checkTransition reads
      // the reason.
      recorded: Object.freeze(['open']),
      waived: Object.freeze(['open']),
    }),
    question: Object.freeze({
      open: Object.freeze(['answered', 'waived']),
      answered: Object.freeze(['incorporated', 'open', 'waived']),
      incorporated: Object.freeze(['open']),
      waived: Object.freeze(['open']),
    }),
  });

  /*
   * Why a note exists, which decides where it closes (ADR 0005 §1). A
   * question needs none: a question is a person asking and a person
   * incorporating.
   *
   *   feedback     a person's words on a rule; closed by that person's next
   *                verdict on the rule, or by their explicit verify
   *   finding      a judge's fail; closed by a later signed pass on the rule
   *   observation  an agent noticed something in passing; settled by the agent
   *   request      to design; a person closes it, as ever
   *   decision     a record; filed closed
   *   redline      the build leaves the design at this element on purpose, and
   *                why; a record, filed closed, and only ever by a person
   *                (ADR 0015 §4)
   */
  const THREAD_REASONS = Object.freeze([
    'feedback',
    'finding',
    'observation',
    'request',
    'decision',
    'redline',
  ]);

  /** The reasons filed closed, as records rather than tasks. */
  const RECORD_REASONS = Object.freeze(['decision', 'redline']);

  /** What a reason is called where a person reads it: a request is to design. */
  /** @param {string|null|undefined} reason */
  const reasonText = (reason) =>
    reason === 'request' ? 'design request' : reason ? String(reason) : null;

  /** The reason a note gets when nobody said: a machine's own words are an observation, a person's are feedback. */
  /** @param {{ kind?: string, via?: string|null, author?: string|null }} [t] */
  const defaultReason = ({ kind, via = null, author = null } = {}) =>
    kind === 'question' ? null : via || isMachineName(author) ? 'observation' : 'feedback';

  /*
   * Notes a signed pass on their rule ends (ADR 0006 §2): every one that is
   * still a task. Under ADR 0005 only a finding and feedback closed this way; a
   * request waited on its own verify and an observation on the agent, and a
   * rule Topher had just passed still carried live notes he was asked to go
   * and press Done on (2026-09-18). A rule's conversation is what the pass
   * ends. A decision or a redline was never open, so there is nothing for a
   * pass to end. Legacy notes with no reason are feedback.
   */
  const closesOnVerdict = (t) =>
    t?.kind === 'note' && !RECORD_REASONS.includes(t.reason ?? 'feedback');

  /*
   * Notes that wait on a person's own verify from the thread's screen. Only
   * where no rule can be walked: a thread on a live rule ends with the rule's
   * verdict, and a person is never asked to accept it twice (ADR 0006 §3).
   */
  const waitsOnPerson = (t) =>
    t?.kind === 'note' && ['feedback', 'request'].includes(t.reason ?? 'feedback');

  /*
   * A note the agent wrote, and the agent's to close: never a person's to
   * accept, since the person never wrote it (n-0338, 2026-10-01). Written by a
   * machine's name, or typed for a person with any `via` at all. A design
   * request is the exception: whoever filed it, a person accepts the drawing.
   */
  const agentCloses = (t) =>
    t?.kind === 'note' &&
    t.reason !== 'request' &&
    ((Boolean(t.author) && isMachineName(t.author)) || saysSomething(t.via));

  /** Every status a thread of this kind may hold. */
  const statusesFor = (kind) => Object.freeze(Object.keys(FLOWS[kind] ?? FLOWS.note));

  /**
   * Statuses where a thread has ended. Derived, not listed: a status is
   * terminal exactly when its kind's flow offers nowhere to go but back to
   * open, so this cannot disagree with FLOWS no matter who edits which. (It
   * used to be "nowhere to go at all"; reopening from an ending changed the
   * derivation, not the list.)
   */
  const TERMINAL = Object.freeze([
    ...new Set(
      Object.values(FLOWS).flatMap((flow) =>
        Object.entries(flow)
          .filter(([status, next]) => status !== 'open' && next.every((s) => s === 'open'))
          .map(([status]) => status),
      ),
    ),
  ]);

  /*
   * Whose move a thread is - the one reading of a status that decides what a
   * composer offers and what its turn line says. Derived from the lifecycle
   * rather than listed beside it: a person's note waits on the agent until it
   * is addressed, then on the person; a question waits on the person until it
   * is answered, then on the agent. An ended thread is nobody's move.
   *
   *   'agent'  the agent acts next (address, settle, incorporate)
   *   'human'  a person acts next (verify or reopen, answer)
   *   null     ended - replies still land, nothing is owed
   */
  const whoseMove = (t) => {
    if (!t || TERMINAL.includes(t.status)) return null;
    if (t.kind === 'question') return t.status === 'open' ? 'human' : 'agent';
    return t.status === 'open' ? 'agent' : 'human';
  };

  /** May a `kind` thread move from `from` to `to`? The one answer, for every caller. */
  const canTransition = (kind, from, to) => ((FLOWS[kind] ?? FLOWS.note)[from] ?? []).includes(to);

  /**
   * Statuses that mean "a person judged it". An agent claims work and never
   * accepts it — blueprint/AGENTS.md states the law, threads.js enforces it,
   * and the panel greys the buttons; all three read this list.
   */
  const HUMAN_ONLY = Object.freeze(['verified', 'waived']);

  /**
   * Transitions that must say why: waiving buries work and reopening un-buries
   * it, and both are illegible a week later without a sentence attached.
   */
  const NEEDS_REASON = Object.freeze(['waived', 'open']);

  /*
   * How a status is drawn, wherever it is drawn. daisyUI badge classes rather
   * than abstract tokens because every surface walkdown ships uses daisyUI -
   * and the panel and the embed carrying separate copies of this map is how a
   * status ends up amber on one surface and blue on the other.
   */
  const CHIP = Object.freeze({
    open: 'badge-warning',
    answered: 'badge-warning',
    addressed: 'badge-info',
    verified: 'badge-success',
    incorporated: 'badge-success',
    settled: 'badge-success',
    recorded: 'badge-ghost',
    waived: 'badge-ghost',
  });

  // ---- verification ---------------------------------------------------------

  /**
   * The declarable verify tiers. `human` is not one: humans accept rules
   * through signoff, not through a verify list (docs/02-blueprint-schema.md —
   * the verify inversion).
   */
  const TIERS = Object.freeze(['checks', 'agent']);

  /** Who can sign a rule off. */
  const ROLES = Object.freeze(['eng', 'product', 'design']);

  /**
   * What one result in a run record may say. The last two are sign-off verdicts
   * on unbuilt rules — a judgment of the spec, recorded by walkdown sessions
   * only, and never build evidence (docs/05-runs-ledger.md).
   */
  const RESULT_STATUSES = Object.freeze([
    'pass',
    'fail',
    'skipped',
    'blocked',
    'approved',
    'refining',
  ]);

  /*
   * Did this thread arrive during a session that started at `started`? By
   * NUMBER, never by string: thread stamps carried seconds while session starts
   * carried milliseconds, and the lexicographic compare counted the whole start
   * second as "during" - a thread POSTed just before Start walkdown satisfied
   * the fail gate (n-0132). Thread stamps carry milliseconds now; an older
   * seconds-only stamp floors toward "before", which is the side a gate errs on.
   */
  function duringSession(created, started) {
    const c = Date.parse(created ?? '');
    const s = Date.parse(started ?? '');
    return Number.isFinite(c) && Number.isFinite(s) && c >= s;
  }

  /*
   * A design request still waiting on design (ADR 0009): a note whose reason
   * is `request`, not yet ended. It is what clears an undrawn screen's lint
   * flag and what the design queue holds, so the two cannot disagree about
   * which threads count.
   */
  const isLiveRequest = (t) =>
    t?.kind === 'note' && t?.reason === 'request' && !TERMINAL.includes(t?.status);

  /** Who draws a blueprint's design (ADR 0009 §2): `person` unless it says `agent`. */
  const DESIGNERS = Object.freeze(['person', 'agent']);
  const designBy = (config) => (config?.design?.by === 'agent' ? 'agent' : 'person');

  /*
   * DID THIS ACTUALLY SAY ANYTHING?
   *
   * `String.prototype.trim()` strips ASCII and Unicode whitespace and stops
   * there — it leaves the format characters, which have no visible content at
   * all. A single U+200B walked through the panel's fail-requires-why gate and
   * recorded the verdict: the box looked empty the whole time, and the "why" it
   * filed was a note whose body on disk is three bytes and which renders on the
   * board as an author, a timestamp and a blank line. That is precisely the
   * state that rule's purpose clause exists to prevent, one keystroke away from
   * the empty box it refuses (n-0203).
   *
   * So the test is not "is it whitespace" but "is there anything a reader could
   * see": whitespace, the format category (Cf — zero-width space and joiners,
   * the BOM, the bidi controls) and the control category (Cc) are all removed,
   * and what remains is what was said. The text itself is never rewritten — a
   * body that DOES say something keeps every character the person typed.
   */
  const NOTHING_TO_SEE = /[\s\p{Cf}\p{Cc}]/gu;
  const saysSomething = (text) => Boolean(String(text ?? '').replace(NOTHING_TO_SEE, ''));

  /*
   * IS THIS NAME A MACHINE'S?
   *
   * The server's gate folds case and whitespace, because "Agent" and "  AGENT  "
   * both stood on disk as accepters once (n-0130). The panel's three copies of
   * the same test compared against the exact string `'agent'`, so the spelling
   * `Agent` walked past the client check and was caught only by the server —
   * which held, and left the defence a layer thinner than it read (n-0148's
   * re-judging, 2026-09-05).
   *
   * Folding only, never substring: a person called `Agente` is not a machine,
   * and locking them out would be a worse fault than the one this prevents.
   */
  /*
   * A short list, not just the one word (q-0251, Topher 2026-09-20): a machine
   * configured with a misleading identity - "claude", "copilot" - was signing
   * as a person. Still folding only: case and runs of whitespace, never a
   * substring, so the list is what is refused and nothing else is.
   */
  const MACHINE_NAMES = Object.freeze([
    'agent',
    'claude',
    'claude code',
    'copilot',
    'assistant',
  ]);
  const isMachineName = (actor) =>
    !actor || MACHINE_NAMES.includes(String(actor).trim().toLowerCase().replace(/\s+/g, ' '));

  // @ts-nocheck — third-party code; walkdown type-checks its own source, not lit's internals.
  /*
   * lit-html — vendored into walkdown, not hand-written. Do not edit.
   * Bundled from the `lit-html` package by `npm run build:lit`
   * (rollup.lit.mjs). Update by bumping lit-html in devDependencies and
   * rebuilding; vendor/LICENSE-lit carries the original terms.
   */
  /**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
  const t$2=globalThis,i$1=t=>t,s=t$2.trustedTypes,e$2=s?s.createPolicy("lit-html",{createHTML:t=>t}):void 0,h="$lit$",o$2=`lit$${Math.random().toFixed(9).slice(2)}$`,n="?"+o$2,r$1=`<${n}>`,l$1=document,c=()=>l$1.createComment(""),a=t=>null===t||"object"!=typeof t&&"function"!=typeof t,u=Array.isArray,d=t=>u(t)||"function"==typeof t?.[Symbol.iterator],f="[ \t\n\f\r]",v=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_=/-->/g,m$1=/>/g,p$1=RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),g=/'/g,$=/"/g,y=/^(?:script|style|textarea|title)$/i,x=t=>(i,...s)=>({_$litType$:t,strings:i,values:s}),b=x(1),w=x(2),E=Symbol.for("lit-noChange"),A=Symbol.for("lit-nothing"),C=new WeakMap,P=l$1.createTreeWalker(l$1,129);function V(t,i){if(!u(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==e$2?e$2.createHTML(i):i}const N=(t,i)=>{const s=t.length-1,e=[];let n,l=2===i?"<svg>":3===i?"<math>":"",c=v;for(let i=0;i<s;i++){const s=t[i];let a,u,d=-1,f=0;for(;f<s.length&&(c.lastIndex=f,u=c.exec(s),null!==u);)f=c.lastIndex,c===v?"!--"===u[1]?c=_:void 0!==u[1]?c=m$1:void 0!==u[2]?(y.test(u[2])&&(n=RegExp("</"+u[2],"g")),c=p$1):void 0!==u[3]&&(c=p$1):c===p$1?">"===u[0]?(c=n??v,d=-1):void 0===u[1]?d=-2:(d=c.lastIndex-u[2].length,a=u[1],c=void 0===u[3]?p$1:'"'===u[3]?$:g):c===$||c===g?c=p$1:c===_||c===m$1?c=v:(c=p$1,n=void 0);const x=c===p$1&&t[i+1].startsWith("/>")?" ":"";l+=c===v?s+r$1:d>=0?(e.push(a),s.slice(0,d)+h+s.slice(d)+o$2+x):s+o$2+(-2===d?i:x);}return [V(t,l+(t[s]||"<?>")+(2===i?"</svg>":3===i?"</math>":"")),e]};let S$1 = class S{constructor({strings:t,_$litType$:i},e){let r;this.parts=[];let l=0,a=0;const u=t.length-1,d=this.parts,[f,v]=N(t,i);if(this.el=S.createElement(f,e),P.currentNode=this.el.content,2===i||3===i){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes);}for(;null!==(r=P.nextNode())&&d.length<u;){if(1===r.nodeType){if(r.hasAttributes())for(const t of r.getAttributeNames())if(t.endsWith(h)){const i=v[a++],s=r.getAttribute(t).split(o$2),e=/([.?@])?(.*)/.exec(i);d.push({type:1,index:l,name:e[2],strings:s,ctor:"."===e[1]?I:"?"===e[1]?L:"@"===e[1]?z:H}),r.removeAttribute(t);}else t.startsWith(o$2)&&(d.push({type:6,index:l}),r.removeAttribute(t));if(y.test(r.tagName)){const t=r.textContent.split(o$2),i=t.length-1;if(i>0){r.textContent=s?s.emptyScript:"";for(let s=0;s<i;s++)r.append(t[s],c()),P.nextNode(),d.push({type:2,index:++l});r.append(t[i],c());}}}else if(8===r.nodeType)if(r.data===n)d.push({type:2,index:l});else {let t=-1;for(;-1!==(t=r.data.indexOf(o$2,t+1));)d.push({type:7,index:l}),t+=o$2.length-1;}l++;}}static createElement(t,i){const s=l$1.createElement("template");return s.innerHTML=t,s}};function M(t,i,s=t,e){if(i===E)return i;let h=void 0!==e?s._$Co?.[e]:s._$Cl;const o=a(i)?void 0:i._$litDirective$;return h?.constructor!==o&&(h?._$AO?.(false),void 0===o?h=void 0:(h=new o(t),h._$AT(t,s,e)),void 0!==e?(s._$Co??=[])[e]=h:s._$Cl=h),void 0!==h&&(i=M(t,h._$AS(t,i.values),h,e)),i}class R{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i;}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:i},parts:s}=this._$AD,e=(t?.creationScope??l$1).importNode(i,true);P.currentNode=e;let h=P.nextNode(),o=0,n=0,r=s[0];for(;void 0!==r;){if(o===r.index){let i;2===r.type?i=new k(h,h.nextSibling,this,t):1===r.type?i=new r.ctor(h,r.name,r.strings,this,t):6===r.type&&(i=new Z(h,this,t)),this._$AV.push(i),r=s[++n];}o!==r?.index&&(h=P.nextNode(),o++);}return P.currentNode=l$1,e}p(t){let i=0;for(const s of this._$AV) void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,i),i+=s.strings.length-2):s._$AI(t[i])),i++;}}class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,s,e){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=s,this.options=e,this._$Cv=e?.isConnected??true;}get parentNode(){let t=this._$AA.parentNode;const i=this._$AM;return void 0!==i&&11===t?.nodeType&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=M(this,t,i),a(t)?t===A||null==t||""===t?(this._$AH!==A&&this._$AR(),this._$AH=A):t!==this._$AH&&t!==E&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):d(t)?this.k(t):this._(t);}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t));}_(t){this._$AH!==A&&a(this._$AH)?this._$AA.nextSibling.data=t:this.T(l$1.createTextNode(t)),this._$AH=t;}$(t){const{values:i,_$litType$:s}=t,e="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=S$1.createElement(V(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===e)this._$AH.p(i);else {const t=new R(e,this),s=t.u(this.options);t.p(i),this.T(s),this._$AH=t;}}_$AC(t){let i=C.get(t.strings);return void 0===i&&C.set(t.strings,i=new S$1(t)),i}k(t){u(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let s,e=0;for(const h of t)e===i.length?i.push(s=new k(this.O(c()),this.O(c()),this,this.options)):s=i[e],s._$AI(h),e++;e<i.length&&(this._$AR(s&&s._$AB.nextSibling,e),i.length=e);}_$AR(t=this._$AA.nextSibling,s){for(this._$AP?.(false,true,s);t!==this._$AB;){const s=i$1(t).nextSibling;i$1(t).remove(),t=s;}}setConnected(t){ void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t));}}class H{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,s,e,h){this.type=1,this._$AH=A,this._$AN=void 0,this.element=t,this.name=i,this._$AM=e,this.options=h,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=A;}_$AI(t,i=this,s,e){const h=this.strings;let o=false;if(void 0===h)t=M(this,t,i,0),o=!a(t)||t!==this._$AH&&t!==E,o&&(this._$AH=t);else {const e=t;let n,r;for(t=h[0],n=0;n<h.length-1;n++)r=M(this,e[s+n],i,n),r===E&&(r=this._$AH[n]),o||=!a(r)||r!==this._$AH[n],r===A?t=A:t!==A&&(t+=(r??"")+h[n+1]),this._$AH[n]=r;}o&&!e&&this.j(t);}j(t){t===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"");}}class I extends H{constructor(){super(...arguments),this.type=3;}j(t){this.element[this.name]=t===A?void 0:t;}}class L extends H{constructor(){super(...arguments),this.type=4;}j(t){this.element.toggleAttribute(this.name,!!t&&t!==A);}}class z extends H{constructor(t,i,s,e,h){super(t,i,s,e,h),this.type=5;}_$AI(t,i=this){if((t=M(this,t,i,0)??A)===E)return;const s=this._$AH,e=t===A&&s!==A||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,h=t!==A&&(s===A||e);e&&this.element.removeEventListener(this.name,this,s),h&&this.element.addEventListener(this.name,this,t),this._$AH=t;}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t);}}class Z{constructor(t,i,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=s;}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t);}}const B=t$2.litHtmlPolyfillSupport;B?.(S$1,k),(t$2.litHtmlVersions??=[]).push("3.3.3");const D$1=(t,i,s)=>{const e=s?.renderBefore??i;let h=e._$litPart$;if(void 0===h){const t=s?.renderBefore??null;e._$litPart$=h=new k(i.insertBefore(c(),t),t,void 0,s??{});}return h._$AI(t),h};

  /**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
  const t$1={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4},e$1=t=>(...e)=>({_$litDirective$:t,values:e});class i{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i;}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}}

  /**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */const r=o=>void 0===o.strings,m={},p=(o,t=m)=>o._$AH=t;

  /**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */const l=e$1(class extends i{constructor(r$1){if(super(r$1),r$1.type!==t$1.PROPERTY&&r$1.type!==t$1.ATTRIBUTE&&r$1.type!==t$1.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!r(r$1))throw Error("`live` bindings can only contain a single expression")}render(r){return r}update(i,[t]){if(t===E||t===A)return t;const o=i.element,l=i.name;if(i.type===t$1.PROPERTY){if(t===o[l])return E}else if(i.type===t$1.BOOLEAN_ATTRIBUTE){if(!!t===o.hasAttribute(l))return E}else if(i.type===t$1.ATTRIBUTE&&o.getAttribute(l)===t+"")return E;return p(i),t}});

  /**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */class e extends i{constructor(i){if(super(i),this.it=A,i.type!==t$1.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(r){if(r===A||null==r)return this._t=void 0,this.it=r;if(r===E)return r;if("string"!=typeof r)throw Error(this.constructor.directiveName+"() called with a non-string value");if(r===this.it)return this._t;this.it=r;const s=[r];return s.raw=s,this._t={_$litType$:this.constructor.resultType,strings:s,values:[]}}}e.directiveName="unsafeHTML",e.resultType=1;const o$1=e$1(e);

  /**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */class t extends e{}t.directiveName="unsafeSVG",t.resultType=2;const o=e$1(t);

  /*
   * The three things a pane or module below the shell may ask of it: repaint,
   * refetch, open Settings. Nothing else — this is a narrow, named interface,
   * not a registry, and growing it needs the same argument a lint rule needs.
   *
   * It exists to break the one cycle that kept rollup's whitelist alive: every
   * pane needed render() and reached back into app.js for it, which made the
   * hub of the graph also its floor. The shell provides these at boot; until
   * then each is a safe no-op, because a module evaluated before boot has
   * nothing to repaint anyway.
   */
  let shell = {
    render: () => {},
    reload: async () => {},
    settings: () => {},
  };

  /** app.js, once, at boot. */
  function provideShell(impl) {
    shell = impl;
  }

  /** Repaint the panel from S. */
  const requestRender = () => shell.render();

  /** Refetch the blueprint payload, then repaint. */
  const requestReload = () => shell.reload();

  /** Open Settings (the gear) — where refusals about identity send people. */
  const openSettings = () => shell.settings();

  /*
   * What the panel knows before it draws anything: how it was delivered, where
   * it keeps things, and the two holders every other shard reads and writes.
   *
   * These live together because they are one dependency: S.SERVER is derived
   * from the delivery, and STYLESHEET is derived from S.SERVER. Splitting
   * config from state would only buy a cycle.
   *
   * Nothing here has a side effect. That matters more than it looks: Rollup
   * emits this module's body ahead of the panel's own, which means it runs
   * BEFORE the once-per-page guard in index.js has had its say. Building two
   * objects and reading two globals is safe to do twice; creating an element or
   * hanging a listener would not be.
   */
  // See the note in embed.js: served as a <script> tag, or handed the same
  // answers by the extension's bootstrap on window.__walkdownConfig.
  const script = document.currentScript;
  const cfg = window.__walkdownConfig ?? {};

  /*
   * Everything the panel remembers, in one object rather than as three dozen
   * free variables scattered down the file.
   *
   * The reason is the split. A module's exported binding is read-only to
   * whoever imports it, so `view = 'detail'` from another file is a syntax
   * error where `S.view = 'detail'` is not — the holder is what lets any of
   * this state be written from more than one shard. Collecting it has a
   * second effect worth having on its own: the panel's entire memory is now
   * readable in one place instead of being reconstructed from declarations
   * four thousand lines apart.
   *
   * State that never leaves one neighbourhood stayed a plain `let` where it
   * was — the veil's timer, the shot layer, the desk element, `framedPinMode`,
   * `seen` — because those travel with the code that owns them and gain
   * nothing from being global. `S` is for what genuinely crosses.
   *
   * One field is seeded later on purpose: `S.desk` waits for DESK_DEFAULTS,
   * so the defaults stay beside the dials that tune them.
   */
  const S = {
    SERVER: cfg.server ?? new URL(script?.src ?? 'http://localhost:4700').origin,
    BP: cfg.bp ?? script?.dataset.bp ?? '',
    frameUrl: cfg.frame?.url ?? null, // where the app frame actually is

    data: null,
    mode: 'walkdown', // which of the three modes is chosen (modes.js)
    board: null, // the board the address names, on Boards
    modesOpen: false,
    boardsOpen: false,
    modeSettingsOpen: false,
    view: 'list',
    selected: null,
    session: null,
    signing: null, // the draft answer to "who is signing this sitting"

    ghost: null,
    ghostOpacity: 0.5,
    protoShare: null, // 0 = all app, 1 = all prototype; null = follow the page
    pickedScreen: cfg.screen ?? script?.dataset.screen ?? null,
    openThread: null, // the thread expanded in the detail pane, by id

    /*
     * A screen the ghost is pinned to for a moment — viewing a sketch from a
     * thread, say. Kept apart from pickedScreen on purpose: pickedScreen
     * answers "which screen is this page?", and a passing look at another
     * screen's artwork must not rewrite that answer, or the panel spends the
     * rest of the session describing a page you are not on.
     */
    ghostOverride: null,
    /*
     * The origin of an application that did not answer, while it does not
     * (panel.dock.app-not-answering). The frame stays empty and the design is
     * shown in its place until a poll hears the app again.
     */
    appDown: null,
    // The anchor the open rule is about, told to each surface as it arrives (ADR 0016).
    focusTarget: null,
    raiseProposed: null, // a screen whose proposed version comes up once it is in hand
    /*
     * Which version the design side shows on a screen with a proposed one
     * (ADR 0015 §6): the proposal first, because it is what is being judged.
     * The address carries the other choice (`?design=accepted`), so a link
     * opens on the version it names.
     */
    designVersion: (() => {
      try {
        return new URLSearchParams(location.search).get('design') === 'accepted'
          ? 'accepted'
          : 'proposed';
      } catch {
        return 'proposed';
      }
    })(),

    /*
     * Which of the three things the panel is doing: finding a server, choosing
     * a blueprint from the ones its project holds, or reviewing. The first two
     * are not error states — a fresh install genuinely does not know either
     * answer yet.
     *
     * The project modal is not a phase. It opens over whatever is behind it,
     * including a whole board mid-sitting, which is what makes crossing to
     * another project something you can change your mind about (ADR 0001 §11).
     */
    phase: 'loading', // loading | connect | choose | ready
    blueprints: [], // what this server holds, each naming the project it is in
    /*
     * The project you are working in: a directory somebody imported, named by
     * the server on every blueprint it lists. Everything the panel scopes -
     * the Blueprints tab, what the bar says, where the modal starts - reads
     * this rather than the server's whole registry.
     */
    project: null,
    /*
     * Which blueprints claim the page under review, as /api/whose answered.
     * A LIST, and never narrowed to one by the panel: a silent pick between two
     * projects' claims is walkdown deciding whose page you are on (ADR 0001 §6).
     */
    claimants: [],
    picking: false, // the project modal is up
    jumpOnLoad: false, // set when a blueprint is chosen by hand, spent once it has loaded
    openedFromAddress: false, // `?rule=` / `?thread=` on walkdown's own page, honoured once
    servedRoot: null, // the folder the server reports it is serving
    listTab: 'rules', // blueprints | rules | threads — what the side lists

    /*
     * Which threads the Threads tab is showing. The same three questions
     * `walkdown threads` answers at the command line: what is live, what is
     * waiting on me, and everything ever said. Default `active`, because that
     * is the one with work in it - `all` is for going back to a conversation
     * that ended, which is the thing that was impossible before this tab.
     */
    threadFilter: 'you', // you | active | all - what the tab's badge counts comes up first

    /*
     * What the rule search box says, and what the two note boxes say. Kept out
     * here rather than read off the inputs, because the panes are rebuilt
     * wholesale on every render and a value whose only record was the DOM
     * would forget itself the next time anything else on the panel changed.
     */
    ruleQuery: '',
    threadNote: '', // what the reply box says, kept across re-renders
    verdictNote: '', // the verdict feedback box, kept across re-renders
    verdictSay: '', // the verdict refusal line; dies with the rule it refused
    askChoice: null,
    /** The blueprint key (its home on disk) this panel opened; the only blueprint it records against (q-0301). */
    openedBlueprint: null,
    /** Pictures pasted or dropped into the thread composer, not yet sent: { name, type, data }. */
    threadShots: [],
    /** The same, held on the rule's box: they go with whatever the box does next - a reply, a fail's why, an answer. */
    ruleShots: [],
    /** A file is in the air over the window (Files in the drag), and which drop zone it is over, if any. */
    dragFiles: false,
    dragOver: null,
    /** How the screen picker draws the storyboard: 'list' or 'board' (n-0095). A per-viewer convenience, remembered in the browser. */
    screensView: 'list',
    composerSay: '', // the composer's refusal line; same lifetime, same reason
    threadSay: '', // the thread screen's refusal line; dies when the view moves on
    ruleNote: '', // the rule's own new-thread box, kept the same way
    ruleNoteReason: 'feedback', // what that box files: feedback, decision or request (ADR 0005)

    /*
     * The check-source disclosure, kept OUTSIDE the markup that draws it.
     *
     * Renders arrive unbidden - the framed surface announcing itself is
     * enough. So a disclosure whose only record of being open was the DOM
     * closed itself a frame later, and the source, fetched meanwhile, was
     * written into a node that had already been thrown away: opened, it said
     * "Loading…" forever (n-0084, n-0057). Both the asking and the answer live
     * here now, keyed by rule, so moving to another rule collapses it again
     * without anything to reset.
     */
    srcOpenFor: null, // the rule whose source is open
    srcCache: { rule: null, view: null },

    ghostWidth: 0, // 0 = fill the stage; otherwise a fixed CSS width
    viewportW: 0, // framed viewport preset: 0 = fit the space, else CSS px

    dragging: false, // whether the pointer is holding one of our own controls
    deskOpen: false, // the desk tuner behind the gear
    screensOpen: false, // the screen picker's list
    hideAppOn: false, // the tuner's "see the full effect" peek
    docked: false, // whether the chrome is out; the × in the bar puts it away

    /*
     * Set when the copy of walkdown inside the ghost announces itself. A
     * prototype carries the embed by contract (docs/06 §4); an app being
     * ghosted from a prototype page may not, and then the ghosted surface
     * simply cannot be pinned. Saying so is the point — the alternative is a
     * pin that lands on the page hidden underneath the one you are looking at.
     */
    ghostReady: false,
    ghostSrc: null, // what the kept ghost copy is showing, so a toggle can reuse it

    headlessCover: null, // the opaque cover a headless rule lays over the desk
  };

  /*
   * The chrome itself, on a holder for the same reason S exists: these are
   * written once, at build time, from whichever shard ends up owning each
   * element, and an imported binding cannot be assigned.
   *
   * Every field is null until buildChrome() runs. Nothing above the boot
   * sequence at the foot of this file may touch them at module level — that
   * is the property that keeps the shards order-independent, because an
   * import graph decides evaluation order and no shard should care.
   */
  const D = {
    shell: null, // the fixed sheet over the whole viewport, host of the shadow root
    sr: null, // that shadow root
    host: null, // the transparent carrier inside it
    bar: null, // the tool bar across the top
    side: null, // the side panel
    deskPanel: null, // the desk tuner behind the gear
    projectModal: null, // the project chooser, over everything else
    screenPanel: null, // the screen picker's list
    tab: null, // the WALKDOWN pull tab, shown when the chrome is put away
    swap: null, // the prototype/app cross beside it
    appFrame: null, // the application under review
    modePage: null, // the page Boards and Personas fill, under the bar
  };
  /*
   * Whether this delivery comes back after a real page load. The extension
   * says so, because its content script runs on every page; a script tag
   * cannot, because the navigation unloads it. It decides whether a trip the
   * panel wants to make is taken or merely offered.
   */
  const REINJECTS = cfg.reinjects === true;
  /*
   * Where the choice of blueprint is remembered. The extension hands us
   * chrome.storage — its own, per-profile, and untouched by a site clearing
   * its data. A page that loaded us from a script tag has already said which
   * blueprint it is, so the localStorage fallback is for a case that in
   * practice never arises.
   */
  const store = cfg.store ?? {
    get: async (k) => {
      try {
        return JSON.parse(localStorage.getItem(k) ?? 'null');
      } catch {
        return null;
      }
    },
    set: async (k, v) => {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {
        /* private mode */
      }
    },
  };
  /*
   * Where the chosen SERVER address is remembered - a fact about this browser
   * and this document, so the document's own origin is the right key.
   */
  const CHOICE = `walkdown:blueprint:${location.origin}`;

  /*
   * There is no remembered blueprint, by decision (ADR 0001 §9). A pick lived
   * here, keyed by the page's origin, and it was a second kind of memory about
   * something the project already knows: your laptop knew, your other machine
   * did not, your teammate did not, and the board could not see it at all.
   * Ambiguity asks every time now - asking twice is cheap, a wrong memory is
   * not - and the storage was deleted rather than migrated.
   */
  // The extension ships the stylesheet itself; served, it comes off the server.
  const STYLESHEET = cfg.stylesheet ?? S.SERVER + '/walkdown.css';

  /* The panel's geometry, in pixels. */
  const W = 384; // the side panel
  const TOP = 44; // the tool bar across the top
  const GAP = 12; // how much desk shows around the wrapped page
  const DOWN_H = 30; // the strip under the bar while the app does not answer
  // Nothing separates the bar from the page any more, so the bar's own bottom
  // padding does that job — a second 12px gap on top of it read as a gutter.
  const HEAD = TOP;

  /*
   * Identity is two fields, not one (n-0104). Each holds null for "nothing
   * said" - fall back to what the server derived - or the string the person
   * typed, the empty string very much included.
   *
   * `username` is what every record is written under - verdicts, replies,
   * transitions, the draft. It is a handle, it is stable, and it is the only
   * thing the ledger ever sees. `name` is the full name git may or may not
   * know; it is what the panel SHOWS, because "Topher Fangio" reads better
   * than "topher", and it is never what gets recorded, because plenty of
   * people do not have one.
   *
   * Either can be set in Settings, including by someone whose git knows
   * neither - honour system, as asked. Empty means "no override": the field
   * falls back to what the server derived, so clearing a box is how you undo.
   *
   * ACTOR_KEY is the single free-text field this replaces. It is read once, at
   * boot, and migrated into the display name - which is the field it actually
   * held, since it was seeded from `git config user.name`. The username goes
   * back to being derived. Nothing in the ledger is touched: records written
   * under the old value stay exactly as written, and nameMap keeps showing
   * them under one face (see `handles` in the identity payload).
   */
  /*
   * `roles` used to be the third field here, and it was the wrong shape twice
   * over: it lived in the browser, and nothing ever sent it - the ticks said
   * product while every record said engineering (q-0225). Which hats are being
   * signed is a claim about ONE sitting, not a setting, so it is asked when a
   * sitting begins and travels on the session. What the browser keeps now is
   * only how you are shown and how the desk is ruled, neither of which any
   * record has ever carried.
   */
  const ACTOR_KEY = 'walkdown:actor'; // legacy: one free-text name
  const IDENTITY_KEY = 'walkdown:identity'; // { name }
  // `username` is gone from this: what a record is written under is the
  // server's answer, not a value the browser keeps. What stays is what the
  // browser legitimately owns - how you are SHOWN, and which hats you are
  // signing in this sitting.
  const identityOverride = { username: null, name: null };
  const saveIdentity = () => store.set(IDENTITY_KEY, { name: identityOverride.name });

  /*
   * The not-answering line, where this machine's hub knows how to start the
   * app (ADR 0019 §5; panel.apps.offer-to-start, panel.apps.unconfirmed-sends-
   * to-the-hub, panel.apps.failed-start-shows-output).
   *
   * The line belongs to panel.dock.app-not-answering, and it reads exactly as
   * that rule's accepted design wherever the hub has nothing to add: the local
   * target names no app, the machine keeps no start command for its project, or
   * no hub answers on the server this panel talks to. Only then does it change.
   *
   * What this file must never do is the point of the hub's design:
   *
   *  - Confirm. A page under review is HTML an agent wrote, and the hub refuses
   *    it a confirm anyway (lib/hub/http.js); an unconfirmed command is shown
   *    with a link to the hub's own page, and no Start.
   *  - Cut a command short. The command and its folder wrap, at any width.
   *  - Draw a command raw. A carriage return, an escape or a character that
   *    turns the text after it around changes what the line shows, so each is
   *    drawn as its escape (`\r`, `\x1b`, a `\u` escape); Start still sends the
   *    recorded text, which the hub refuses to run.
   *  - Start text the person was not shown. Start sends the text on its
   *    button, and the hub refuses it (409 `changed`) if the recorded command
   *    is no longer that text; the line is then drawn again from the new one.
   */

  /** What the line knows of the app's project, for the address that is down. */
  const hub = {
    /** `<project>\n<app>\n<origin>`, or null when the hub has nothing to say here. */
    key: null,
    /** The hub's view of the project (`GET /hub/api/projects/<name>`), or null. */
    view: null,
    confirmAt: null,
    /** idle, starting, failed or still. */
    phase: 'idle',
    output: null,
    failure: null,
    said: null,
  };

  const originOf$1 = (url) => {
    try {
      return new URL(url).origin;
    } catch {
      return null;
    }
  };

  /** The project and app to ask about, when the address not answering is the local target's app. */
  function wanted(origin) {
    const a = S.data?.appHub;
    if (!a?.project || !a?.app || !origin) return null;
    return originOf$1(S.data?.appBase) === origin ? a : null;
  }

  /** Whether a character, by its code, changes what is drawn rather than being drawn. */
  const unshowable = (code) =>
    code <= 0x1f ||
    (code >= 0x7f && code <= 0x9f) ||
    code === 0x061c ||
    code === 0x200e ||
    code === 0x200f ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2066 && code <= 0x2069);
  const NAMED = { 9: '\\t', 10: '\\n', 13: '\\r' };

  /** A command or folder as the line draws it: each character that cannot be shown as its escape. */
  function showText(text) {
    if (typeof text !== 'string') return text;
    let out = '';
    for (const ch of text) {
      const n = ch.codePointAt(0) ?? 0;
      if (!unshowable(n)) out += ch;
      else if (NAMED[n]) out += NAMED[n];
      else
        out +=
          n <= 0xff
            ? `\\x${n.toString(16).padStart(2, '0')}`
            : `\\u${n.toString(16).padStart(4, '0')}`;
    }
    return out;
  }

  const hubApi = (path) => `${S.SERVER}/hub/api${path}`;
  const projectPath = (name) => `/projects/${encodeURIComponent(name)}`;

  async function getJson(path) {
    const res = await fetch(hubApi(path), {
      cache: 'no-store',
      headers: { accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`${path} answered ${res.status}`);
    return res.json();
  }

  function reset(key) {
    Object.assign(hub, {
      key,
      view: null,
      confirmAt: null,
      phase: 'idle',
      output: null,
      failure: null,
      said: null,
    });
  }

  /** The app named, in the hub's view of its project. */
  const appIn = (view, name) => view?.apps?.find((a) => a.name === name) ?? null;

  /**
   * Ask the hub about the app that is not answering, and draw the line again.
   * Called when the app goes down and on each check while it stays down, so a
   * command confirmed on the hub's page offers Start here without a reload.
   */
  async function askHub(origin) {
    const a = wanted(origin);
    const key = a ? `${a.project}\n${a.app}\n${origin}` : null;
    if (key !== hub.key) reset(key);
    if (!a) return;
    let body;
    try {
      body = await getJson(projectPath(a.project));
    } catch {
      // No hub answers here, or it keeps no such project: the accepted line.
      if (hub.key === key) {
        hub.view = null;
        requestRender();
      }
      return;
    }
    if (hub.key !== key) return;
    hub.view = body.project ?? null;
    hub.confirmAt = body.confirmAt ?? null;
    const status = hub.view?.status ?? {};
    if (hub.phase === 'still' || (hub.phase === 'idle' && status.startedHere && !status.up)) {
      if (status.up || appIn(hub.view, a.app)?.up) hub.phase = 'idle';
      else if (!status.startedHere && hub.phase === 'still') {
        hub.phase = 'failed';
        hub.failure = { exited: null, waitedMs: null };
      } else hub.phase = 'still';
      if (hub.phase !== 'idle') {
        try {
          hub.output = (await getJson(`${projectPath(a.project)}/output?lines=20`)).output ?? null;
        } catch {
          /* the output is a help, never a reason to stop drawing */
        }
      }
    }
    requestRender();
  }

  /** The app answers again: what the line knew is over. */
  function forgetHub() {
    reset(null);
  }

  /** The press. `cameUp` is the shell's own check that the app answers now. */
  async function start$1(cameUp) {
    const a = S.data?.appHub;
    const c = hub.view?.commands;
    if (!a || !c?.confirmed) return;
    const key = hub.key;
    Object.assign(hub, { phase: 'starting', output: null, failure: null, said: null });
    requestRender();
    let status = 0;
    let b = {};
    try {
      const res = await fetch(hubApi(`${projectPath(a.project)}/start`), {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        // The text on the button, so a command changed since is refused, not run.
        body: JSON.stringify({ shown: { start: c.start, in: c.in } }),
      });
      status = res.status;
      b = await res.json().catch(() => ({}));
    } catch (err) {
      b = { error: `The hub did not answer (${err.message}).` };
    }
    if (hub.key !== key) return;
    hub.phase = 'idle';
    const mine = (b.apps ?? []).find((x) => x.name === a.app);
    if (status === 200) {
      if (b.up || mine?.up) {
        requestRender();
        cameUp();
        return;
      }
      if (b.stillRunning) {
        hub.phase = 'still';
        hub.output = b.output ?? null;
      } else {
        hub.phase = 'failed';
        hub.output = b.output ?? null;
        hub.failure = { exited: b.exited ?? null, waitedMs: b.waitedMs ?? null };
      }
    } else if (status === 409 && b.running) {
      hub.phase = 'still';
    } else if (!(status === 409 && (b.changed || b.unconfirmed))) {
      hub.phase = 'failed';
      hub.failure = { error: b.error ?? `The hub answered ${status}, and nothing was started.` };
    }
    // Whatever the answer, the line is drawn again from what the hub says now:
    // a changed or unconfirmed command comes back as the text it is.
    await askHub(S.appDown);
  }

  /** `host:port` of an address, as the line names it. */
  const hostOf = (origin) => String(origin).replace(/^https?:\/\//, '');

  /** Which line to draw: the accepted one, or one of the hub's. */
  function kindOf$1(origin) {
    const a = wanted(origin);
    const v = hub.view;
    if (!a || !v || hub.key === null || !v.commands || !appIn(v, a.app)) return 'accepted';
    if (!v.commands.confirmed) return 'unconfirmed';
    return hub.phase === 'idle' ? 'start' : hub.phase;
  }

  /** The fade's App button says why it is out; where Start is offered, it points at it. */
  function appDownTip(origin) {
    const kind = kindOf$1(origin);
    const host = hostOf(origin);
    if (kind === 'accepted') {
      return `Nothing answers at ${host}, so the design is shown. Start the app, or remove this screen's app path.`;
    }
    const app = S.data.appHub.app;
    if (kind === 'unconfirmed') {
      return `${app} is not answering at ${host}, so the design is shown. Its start command waits to be confirmed on the hub's page.`;
    }
    return `${app} is not answering at ${host}, so the design is shown. Start it from the line below, or remove this screen's app path.`;
  }

  const OUTPUT_STYLE =
    'margin:6px 0; padding:6px 8px; max-height:7.5rem; overflow:auto; border-radius:.3rem; font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace; white-space:pre-wrap; overflow-wrap:anywhere; user-select:text; cursor:text;';
  const BOX_STYLE =
    'width:min(44rem,100%); margin-top:6px; padding:8px 10px; font-size:11.5px; line-height:1.45; border:1px solid color-mix(in oklab, var(--color-warning) 60%, transparent); border-radius:.35rem;';
  const WRAP = 'white-space:normal; overflow-wrap:anywhere;';
  const CODE = 'font-size:11px; font-weight:600; white-space:pre-wrap; overflow-wrap:anywhere;';

  /**
   * The line's content, for the strip under the bar. `cameUp` is called when a
   * start reports the app up, so the shell can bring the App side back.
   */
  function appLine(origin, cameUp) {
    const kind = kindOf$1(origin);
    const host = hostOf(origin);
    if (kind === 'accepted') {
      return b`<span class="badge badge-warning badge-sm gap-1.5 font-medium"
      data-testid="panel.app-down" role="status">
      Nothing answers at <code>${host}</code>. Start the app, or remove this screen's app path.</span>`;
    }
    const project = hub.view.name;
    const app = S.data.appHub.app;
    const c = hub.view.commands;
    const cmd = b`<code style=${CODE}>${showText(c.start)}</code>`;
    // The folder as a person reads it (`~/code/shop`), worked out by the hub;
    // the whole path is its title, and what Start sends is the path itself.
    const path = c.in ?? hub.view.folder ?? '';
    const shownDir = (c.in ? c.inShown : hub.view.folderShown) ?? path;
    const dir = b`<code style=${CODE} title=${shownDir === path ? A : showText(path)}>${showText(shownDir)}</code>`;
    const down = b`<span class="badge badge-warning badge-sm gap-1.5 font-medium"
    data-testid="panel.app-down" role="status">
    ${app} is not answering at <code>${host}</code>.</span>`;

    const said =
      kind === 'starting'
        ? b`Starting ${project}: ${cmd}, in ${dir}. The design stays shown until ${app} answers.`
        : b`${project} starts with ${cmd}, in ${dir}.${
          kind === 'unconfirmed'
            ? b` <span class="font-semibold" style="white-space:nowrap">Not confirmed yet.</span>`
            : A
        }`;
    const command = b`<span class="rounded-md bg-base-100 px-2 py-0.5"
    data-testid="panel.app-command" style="font-size:11.5px; line-height:1.45; text-align:left; ${WRAP}"
    >${said}</span>`;

    const startButton = (again) => b`<button type="button"
    class="btn btn-xs btn-neutral" data-testid="panel.app-start"
    style="height:auto; min-height:1.45rem; padding-block:2px; text-align:left; max-width:100%; ${WRAP}"
    title="Runs this in ${project}'s folder, in your login shell"
    @click=${() => start$1(cameUp)}>Start ${cmd}${again ? ' again' : ''}</button>`;

    let action = A;
    if (kind === 'unconfirmed') {
      const page = hub.confirmAt?.page;
      action = page
        ? b`<a class="rounded-md bg-base-100 px-2 py-0.5 font-semibold underline"
          data-testid="panel.app-confirm-on-hub" href=${`${page}#${encodeURIComponent(project)}`}
          target="_blank" rel="noopener"
          style="font-size:11.5px; text-decoration-style:dashed; text-underline-offset:2px;"
          title="Opens the hub's page at ${project}'s entry, in a new tab"
          >It must be confirmed on the hub's page first ↗</a>`
        : b`<span class="rounded-md bg-base-100 px-2 py-0.5" data-testid="panel.app-confirm-on-hub"
          style="font-size:11.5px;">It must be confirmed on the hub's page first.</span>`;
    } else if (kind === 'start') {
      action = startButton(false);
    } else if (kind === 'starting') {
      action = b`<button type="button" class="btn btn-xs btn-neutral" disabled
      style="height:auto; min-height:1.45rem;">Starting…</button>`;
    }

    let box = A;
    if (kind === 'failed') {
      const f = hub.failure ?? {};
      const how = f.error
        ? b` ${f.error}`
        : b` ${cmd}${
          f.exited?.signal
            ? ` was ended by ${f.exited.signal}`
            : f.exited
              ? ` exited (status ${f.exited.code})`
              : ' ended'
        }${typeof f.waitedMs === 'number' ? ` after ${Math.max(1, Math.round(f.waitedMs / 1000))}s` : ''}.${
          hub.output ? ' The last lines it printed:' : ' It printed nothing.'
        }`;
      box = b`<div class="bg-base-100" style=${BOX_STYLE}>
      <div data-testid="panel.app-start-failed" role="status" style=${WRAP}>
        ${app} did not come up at <code>${host}</code>.${how}</div>
      ${
        hub.output
          ? b`<pre class="bg-base-200" data-testid="panel.app-start-output" style=${OUTPUT_STYLE}>${hub.output}</pre>`
          : A
      }
      <div class="flex flex-wrap items-center gap-3" style="margin-top:4px;">
        <span class="opacity-80">Fix the error above, then start it again.</span>
        <span class="ml-auto">${startButton(true)}</span>
      </div>
    </div>`;
    } else if (kind === 'still') {
      const since = hub.view.status?.since;
      const ran = since ? Math.max(0, Math.round((Date.now() - Date.parse(since)) / 1000)) : null;
      box = b`<div class="bg-base-100" style=${BOX_STYLE}>
      <div role="status" style=${WRAP}>${app} is still starting. ${cmd} has been running${
        ran !== null ? ` for ${ran}s` : ''
      }, and nothing answers at <code>${host}</code> yet.${hub.output ? ' Its output so far:' : ''}</div>
      ${
        hub.output
          ? b`<pre class="bg-base-200" data-testid="panel.app-start-output" style=${OUTPUT_STYLE}>${hub.output}</pre>`
          : A
      }
      <div class="opacity-80" style="margin-top:4px;">This start is still running, so there is no second Start. The design stays shown until ${app} answers.</div>
    </div>`;
    }

    return b`<div class="flex flex-wrap items-center justify-center"
      style="gap:4px 12px; max-width:100%;">${down}${command}${action}</div>${box}`;
  }

  /*
   * The two helpers everything else needs: escaping, and where the server is.
   *
   * They are here rather than in state.js because state has no dependencies and
   * these have one — api reads S — and because a module named for what it holds
   * beats a module named for where things happened to end up.
   */

  const esc = (s) =>
    String(s ?? '').replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );

  /*
   * The blueprint rides along as a query parameter — and it has to go BEFORE any
   * fragment, or the fragment swallows it: "#invite-batch?bp=..." is one
   * fragment named that, not a query, so the server never sees the blueprint and
   * the screen never sees its own fragment.
   */
  const api = (path) => {
    const h = path.indexOf('#');
    const head = h < 0 ? path : path.slice(0, h);
    const frag = h < 0 ? '' : path.slice(h);
    const q = S.BP ? (head.includes('?') ? '&' : '?') + 'bp=' + encodeURIComponent(S.BP) : '';
    return S.SERVER + head + q + frag;
  };

  /*
   * A pane asking the shell to act: a bubbling CustomEvent, named wd-<verb>,
   * caught once at the panel root (app.js wireGlobals). This is the browser's
   * own inversion mechanism, and it is what lets a pane offer "open this rule"
   * without importing the module that owns navigation - the import cycle the
   * old wire* functions kept alive.
   */
  const fire = (el, verb, detail = {}) =>
    el.dispatchEvent(new CustomEvent(`wd-${verb}`, { detail, bubbles: true, composed: true }));

  /*
   * The Blueprints tab: which server, which blueprint, and what crossing to
   * another one does to a sitting already in progress.
   */

  /*
   * Which screen is this page? The panel guesses from the URL and is usually
   * right; this is where you say otherwise, and where you see which screens
   * have a design on file to compare against at all.
   */
  /*
   * The address row: a box holding the server address and a button that goes
   * there. It lives here because it is drawn in two places - this tab, and the
   * start gate before any blueprint is open - and it was written out twice,
   * with the SAME element ids and a handler on only one of them. The gate's
   * copy was therefore inert: typing a live address into it and pressing
   * Connect sent no request anywhere, so the one screen whose whole job is
   * reaching a server could not reach one (n-0236). One component, one
   * handler, drawn wherever it is needed.
   */
  function serverRow(size = 'xs', { caption = false } = {}) {
    /*
     * The caption is drawn where the design draws it - on the start screen,
     * where the box arrives with no heading over it and the whole screen turns
     * on knowing that the thing you type is a SERVER. On the Blueprints tab
     * the row already sits under "walkdown server", and a second caption there
     * would be the same word twice.
     *
     * A label rather than a span beside it, so the caption focuses the box, and
     * the title is the design's sentence verbatim.
     */
    return b`
    <label class="flex items-center gap-2">
      ${caption ? b`<span class="shrink-0 text-xs opacity-60">Server</span>` : A}
      <input id="wdp-server" data-testid="start.server" class="input input-${size} flex-1" value="${S.SERVER}"
             title="Where walkdown serve is listening — a server, not a folder"
             aria-label="walkdown server address">
      <button class="btn btn-${size} ${size === 'xs' ? 'btn-outline ' : ''}btn-primary" id="wdp-retry"
        data-testid="start.connect"
        @click=${(e) => {
          const box = e.currentTarget.closest('label')?.querySelector('#wdp-server');
          fire(e.currentTarget, 'connect', { server: (box?.value ?? '').trim() });
        }}>Connect</button>
    </label>`;
  }

  /*
   * The list is the ACTIVE PROJECT's blueprints, not the server's (ADR 0001
   * §10). A server offers every project this machine has imported, and a tab
   * listing all of them at once would be a filing cabinet rather than a place
   * you are working; the project switcher in the bar is how you reach another.
   *
   * Blueprints claiming the page under review come first and say so, because
   * that is the only thing on this screen the address can tell you.
   *
   * `server: false` draws the list without the address row above it - the
   * several-claimants case is already connected, and a box for changing the
   * address in the middle of "two blueprints claim this page" answers a
   * question nobody asked.
   */
  function blueprintsPane({ server = true, notice = null } = {}) {
    const mine = S.project ? S.blueprints.filter((pr) => pr.project?.id === S.project) : S.blueprints;
    const claims = (pr) => S.claimants.some((m) => m.key === pr.key);
    const rows = [...mine.filter(claims), ...mine.filter((pr) => !claims(pr))];
    return b`
    ${
      server
        ? b`<div class="px-3.5 pb-2 pt-1">
            <div class="mb-1 text-[11px] font-bold uppercase tracking-wider opacity-50">walkdown server</div>
            ${serverRow('xs')}
          </div>`
        : A
    }
    <div class="px-3.5 pb-2 ${server ? '' : 'pt-1'}">
      ${
        S.project
          ? b`<p class="text-[11px] leading-relaxed opacity-50" data-testid="start.folder">Blueprints in
            <span class="font-mono break-all opacity-80">${S.project}</span> — switch projects from the bar.</p>`
          : b`<p class="text-[11px] leading-relaxed opacity-40">Not connected. Run
            <code>walkdown serve</code>, then <code>walkdown blueprints import</code> the project you want.</p>`
      }
      ${
        notice
          ? b`<p class="mt-1.5 text-[12px] leading-relaxed opacity-70" data-testid="start.notice">${notice}</p>`
          : A
      }
    </div>
    <div data-testid="start.options">${
      rows.length
        ? rows.map((pr) => {
            const on = pr.key === S.BP;
            return b`<button class="block w-full border-t border-base-300 px-3.5 py-2.5 text-left hover:bg-base-200"
        data-pick="${pr.key ?? pr.id}" ?data-claims=${claims(pr)}
        @click=${(e) => fire(e.currentTarget, 'pick-blueprint', { id: pr.key ?? pr.id })}>
        <span class="flex items-center gap-2">
          <span class="w-3.5 shrink-0 text-center ${on ? 'text-primary' : 'opacity-30'}">${on ? '\u25c9' : '\u25cb'}</span>
          <span class="text-[13px] font-semibold">${pr.name}</span>
          ${
            claims(pr)
              ? b`<span class="badge badge-primary badge-xs" data-testid="start.claims">claims this page</span>`
              : A
          }
        </span>
        <span class="mt-0.5 block pl-5.5 text-[12px] leading-snug opacity-60">${
          pr.description ?? 'No description \u2014 add one to this blueprint\u2019s spec.yml.'
        }</span>
        <span class="mt-0.5 block pl-5.5 font-mono text-[10.5px] opacity-35">${pr.id}</span>
      </button>`;
          })
        : b`<p class="px-3.5 py-3 text-[12.5px] opacity-40">This project declares no blueprint walkdown can read.</p>`
    }</div>`;
  }

  /*
   * The panel's transient word to the reviewer.
   */

  /*
   * What a toast is telling you, in colour. Written as whole class names - a
   * template-built `alert-${tone}` is a class Tailwind's scanner never sees,
   * and the rule would be missing from the built sheet.
   *
   * The mapping is the panel's existing one: green for something recorded,
   * red for a refusal or a write that did not land, yellow for a question the
   * toast is asking, and neutral for a plain statement of fact. Nothing here
   * invents a fifth voice.
   */
  const TOAST_TONE = {
    neutral: 'alert-neutral',
    success: 'alert-success',
    warning: 'alert-warning',
    error: 'alert-error',
  };

  function toast(html, { sticky = false, on = null, tone = 'neutral' } = {}) {
    const t = document.createElement('div');
    // The container is the positioned box and the one with the cap, so what
    // is measured against the frame is what was placed.
    t.className = 'toast pointer-events-auto max-h-40 overflow-y-auto';
    t.dataset.testid = 'panel.toast';
    t.dataset.theme = 'blueprint';
    /*
     * Inside the app frame, the same distance from its bottom edge as from
     * its right (n-0324). The frame sits GAP in from the window's bottom and
     * W + 2*GAP in from its right while the panel is out; put away, it is the
     * window. It used to hang off the panel's edge, half over the desk.
     */
    const rect = D.appFrame?.getBoundingClientRect?.();
    const inFrame = rect && rect.width > 0 && rect.height > 0;
    // Measured from the frame as drawn - it is scaled to fit and centred on
    // the desk, so its edges are not where the window's are.
    const right = inFrame ? innerWidth - rect.right + GAP : (S.docked ? W + GAP * 2 : 0) + GAP * 2;
    const bottom = inFrame ? innerHeight - rect.bottom + GAP : GAP * 2;
    t.style.cssText = `right:${right}px; bottom:${bottom}px; max-width:min(24rem, 60vw);`;
    /*
     * And a size it cannot outgrow (n-0325): a Finish that closed sixteen
     * threads listed every id and ran off the top of the page. Past the cap
     * it scrolls, and a block (not a flex row) so long text wraps.
     */
    t.innerHTML = `<div class="alert ${TOAST_TONE[tone] ?? TOAST_TONE.neutral} block whitespace-normal text-[13px]">${html}</div>`;
    if (on)
      for (const [name, fn] of Object.entries(on))
        t.querySelector(`[data-sitting="${name}"]`)?.addEventListener('click', () => {
          t.remove();
          fn();
        });
    // Onto the shell, not into the panel: render() rewrites the panel's markup
    // wholesale, and the things worth toasting - a verdict recorded, a thread
    // ended - are exactly the things that trigger a repaint, so a toast living
    // in there was swept away in the same tick it appeared.
    D.host.appendChild(t);
    if (!sticky) setTimeout(() => t.remove(), 4200);
  }

  /*
   * A screen's setup, run in the App pane (ADR 0017 §§2, 5).
   *
   * A page that depends on who is signed in and which record is open cannot be
   * reached by its path alone. Where the storyboard writes the way there as
   * steps, the panel runs them before it loads the screen: each step is a
   * navigation of the app's own frame, so any session it sets is the app's.
   *
   * The server hands every screen its steps and path per target with that
   * target's fixtures already filled in (`screen.runs`). This module chooses
   * the target, runs the steps, and covers the frame while they run or after
   * one fails - a reviewer who sees the sign-in page where the screen should be
   * judges the wrong page.
   */

  /** The app frame's name, which a posted form targets. */
  const APP_FRAME_NAME = 'walkdown-app';

  const WAIT_FOR_MS = 10000;
  const LOAD_MS = 20000;
  /* A page with walkdown in it says how it loaded just after it loads; one without says nothing. */
  const SETTLE_MS = 900;

  const TARGET_KEY = () => `walkdown:target:${S.data?.key ?? ''}`;

  /** The targets the App pane can be pointed at, `local` first. */
  const appTargets = () => S.data?.appTargets ?? [];

  /** The target in hand: the viewer's own choice while it is still declared, else the first. */
  const targetNow = () =>
    (appTargets().find((t) => t.name === S.target) ?? appTargets()[0])?.name ?? 'local';

  /** Read the viewer's choice once, before the first blueprint is drawn. */
  async function restoreTarget() {
    S.target = (await store.get(TARGET_KEY()).catch(() => null)) ?? null;
  }

  /*
   * Point the storyboard at the target in hand: its base URL, and each screen's
   * path as that target's fixtures fill it in. Done to the data once, so every
   * reader of a screen's address - the matcher, the picker, the ghost - agrees.
   */
  function applyTarget() {
    if (!S.data) return;
    const t = appTargets().find((x) => x.name === targetNow());
    if (t) S.data.appBase = t.base;
    for (const sc of S.data.storyboard ?? []) {
      const run = sc.runs?.[targetNow()];
      if (run?.path) sc.app = { ...sc.app, path: run.path };
    }
  }

  /** Choose a target. The choice is this viewer's, kept in the browser. */
  function chooseTarget(name) {
    S.target = name;
    store.set(TARGET_KEY(), name);
    S.setupFor = null;
    applyTarget();
  }

  /** A screen's steps and path on the target in hand, or null where it has neither steps nor fixtures. */
  const runOf = (screen) => screen?.runs?.[targetNow()] ?? null;

  const keyOf = (screen) => `${targetNow()}\0${screen?.id ?? ''}`;

  /** Whether going to this screen runs anything first: steps not yet run here, or a fixture with no value. */
  function needsSetup(screen) {
    const run = runOf(screen);
    if (!run) return false;
    if (run.missing.length) return true;
    return run.steps.length > 0 && S.setupFor !== keyOf(screen);
  }

  /** Whether the panel last set this screen up on the target in hand. */
  const isSetUp = (screen) => S.setupFor === keyOf(screen);

  /** The setup in progress or just ended, when it is this screen's on this target. */
  const setupState = (screen) =>
    S.setup && S.setup.screen === screen?.id && S.setup.target === targetNow() ? S.setup : null;

  /* ---- the frame's answers ------------------------------------------------- */

  let gen = 0;
  let arrival = null; // the navigation a step is waiting on
  let waiting = null; // the wait_for a step is waiting on

  /**
   * The app frame saying it has loaded. While a setup runs, or after one
   * stopped part-way, every such word is the setup's: the frame is on a step,
   * not on a screen.
   *
   * @returns {boolean} whether the setup took it
   */
  function setupHeard(msg) {
    if (!S.setup || S.setup.state === 'done') return false;
    arrival?.heard(msg);
    return true;
  }

  /** The embed's answer to "how did this page load?", and to a wait_for. */
  function setupAnswered(msg) {
    if (msg.type === 'walkdown:loaded') arrival?.answered(msg);
    else if (waiting && msg.id === waiting.id) waiting.done(Boolean(msg.found));
  }

  /*
   * One navigation of the frame: how it was answered, or that nothing answered.
   *
   * The frame's own `load` is what says the new page is in. Only then is the
   * page asked how it loaded - a word heard before that may be the page being
   * left, still announcing itself, and taking it for the answer let a step
   * finish before its form had even been posted. A page with no walkdown in it
   * says nothing, and is taken as answered.
   */
  function navigate(start) {
    return new Promise((resolve) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      let settled = false;
      let settle = null;
      let landed = false;
      const finish = (r) => {
        if (settled) return;
        settled = true;
        clearTimeout(settle);
        clearTimeout(limit);
        arrival = null;
        D.appFrame?.removeEventListener('load', loaded);
        resolve(r);
      };
      const loaded = () => {
        landed = true;
        D.appFrame?.contentWindow?.postMessage({ type: 'walkdown:how-loaded', id }, '*');
        settle = setTimeout(() => finish({ status: 0 }), SETTLE_MS);
      };
      const limit = setTimeout(() => finish({ status: 0, silent: true }), LOAD_MS);
      arrival = {
        answered: (msg) => msg.id === id && finish({ status: Number(msg.status) || 0 }),
        // A page whose walkdown arrived after it loaded announces itself late.
        heard: (msg) => landed && finish({ status: Number(msg.status) || 0 }),
      };
      D.appFrame?.addEventListener('load', loaded);
      start();
    });
  }

  /* A form submitted into the app's frame: a navigation, so the cookie it sets is the app's. */
  function submit(url, fields) {
    const form = document.createElement('form');
    form.method = 'post';
    form.action = url;
    form.target = APP_FRAME_NAME;
    form.style.display = 'none';
    for (const [name, value] of Object.entries(fields ?? {})) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = String(value);
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    form.remove();
  }

  function waitFor(anchor) {
    return new Promise((resolve) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const limit = setTimeout(() => done(false), WAIT_FOR_MS + 1500);
      const done = (found) => {
        clearTimeout(limit);
        waiting = null;
        resolve(found);
      };
      waiting = { id, done };
      D.appFrame?.contentWindow?.postMessage(
        { type: 'walkdown:wait-for', id, anchor, timeout: WAIT_FOR_MS },
        '*',
      );
    });
  }

  const STATUS = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    422: 'Unprocessable Content',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
  };

  /**
   * Run a screen's setup on the target in hand.
   *
   * @param {object} screen
   * @param {{ answers: (url: string) => Promise<boolean>, paint: () => void }} with
   * @returns {Promise<'done' | 'failed' | 'down' | 'left'>} `down` when nothing
   *   answers at the target, `left` when the person moved on while it ran
   */
  async function runSetup(screen, { answers, paint }) {
    const mine = ++gen;
    const run = runOf(screen);
    const target = targetNow();
    const base = S.data?.appBase;
    S.setup = { screen: screen.id, target, at: -1, state: 'running', failure: null };
    S.setupFor = null;
    const fail = (failure) => {
      S.setup = { ...S.setup, state: 'failed', failure };
      paintCover();
      paint();
      return 'failed';
    };
    if (run.missing.length) {
      const key = run.missing[0];
      const inPath = String(screen.app?.written ?? '').includes(`{fixtures.${key}}`);
      // A key the user's sign-in names: which step needs it, and how the step wrote it.
      const mark = `{fixtures.${key}}`;
      const needed = run.steps.findIndex(
        (s) =>
          s.whose === 'user' &&
          [s.value, ...Object.values(s.fields ?? {})].some((v) => String(v).includes(mark)),
      );
      const at = run.steps[needed];
      const field = at && Object.entries(at.fields ?? {}).find(([, v]) => String(v).includes(mark));
      return fail({
        kind: 'fixture',
        key,
        target,
        inPath,
        written: screen.app?.written,
        set: run.set,
        ...(at ? { needed, wrote: field ? `${field[0]} ${field[1]}` : at.value } : {}),
      });
    }
    if (!base || !(await answers(appUrlOf('/', base)))) {
      if (mine === gen) S.setup = null;
      return mine === gen ? 'down' : 'left';
    }
    for (let i = 0; i < run.steps.length; i++) {
      if (mine !== gen) return 'left';
      const step = run.steps[i];
      S.setup = { ...S.setup, at: i };
      paintCover();
      paint();
      if (step.kind === 'wait_for') {
        const found = await waitFor(step.value);
        if (mine !== gen) return 'left';
        if (!found) return fail({ kind: 'wait', step: i, anchor: step.value });
        continue;
      }
      const url = appUrlOf(step.value, base);
      const r = await navigate(() => {
        if (step.kind === 'post') submit(url, step.fields);
        else D.appFrame.src = url;
      });
      if (mine !== gen) return 'left';
      if (r.silent)
        return fail({ kind: 'status', step: i, got: `No answer after ${LOAD_MS / 1000} seconds` });
      if (r.status >= 400)
        return fail({
          kind: 'status',
          step: i,
          got: `${r.status}${STATUS[r.status] ? ` ${STATUS[r.status]}` : ''}`,
        });
    }
    if (mine !== gen) return 'left';
    S.setup = { ...S.setup, at: run.steps.length, state: 'done' };
    S.setupFor = keyOf(screen);
    hideCover();
    paint();
    return 'done';
  }

  /** Whatever was running is not this trip's any more. */
  function leaveSetup() {
    gen++;
    arrival = null;
    waiting = null;
    S.setup = null;
    hideCover();
  }

  /* ---- what stands where the page would be -------------------------------- */

  let cover = null;
  /*
   * The frame eases to a new size over a fifth of a second, so a measurement
   * taken when the window changed is of the size it is leaving: the cover kept
   * the old box, and after a narrower window it lay over the rule's own
   * controls (n-0634). It is measured again whenever the frame's box changes.
   */
  let watching = null;

  /** The cover follows the frame's box, as the loading veil does. */
  function placeCover() {
    if (!cover || !D.appFrame) return;
    const r = D.appFrame.getBoundingClientRect();
    cover.style.top = `${r.top}px`;
    cover.style.left = `${r.left}px`;
    cover.style.width = `${r.width}px`;
    cover.style.height = `${r.height}px`;
  }
  const coverIsUp = () => Boolean(cover);

  function hideCover() {
    watching?.disconnect();
    watching = null;
    cover?.remove();
    cover = null;
  }

  const KIND$1 = { visit: 'visit', post: 'post', wait_for: 'wait for' };
  const DOING = {
    visit: (s) => `Visiting <code>${esc(s.value)}</code>.`,
    post: (s) => `Posting the form to <code>${esc(s.value)}</code>.`,
    wait_for: (s) => `Waiting for <code>${esc(s.value)}</code> on the page.`,
  };

  /** How many of a run's steps are its user's sign-in: they come first. */
  const signInCount = (run) => (run?.steps ?? []).filter((s) => s.whose === 'user').length;

  /* Whose step the setup is on, in the App pane's words (ADR 0018 §3). */
  function whoseStep(screen, run, step) {
    const who = screen?.signedIn;
    if (!who) return '';
    const own = "One of this screen's own steps.";
    if (step?.whose === 'user') return `A step of signing in as <b>${esc(who.title)}</b>.`;
    if (who.kind === 'user') return `${own} <b>${esc(who.title)}</b> is signed in.`;
    if (who.kind === 'nobody') return `${own} Nobody signs in as <b>${esc(who.persona)}</b>.`;
    return own;
  }

  function paintCover() {
    const st = S.setup;
    const screen = (S.data?.storyboard ?? []).find((s) => s.id === st?.screen);
    const run = screen?.runs?.[st?.target];
    if (!st || !run || !D.appFrame || !D.sr) return hideCover();
    if (!cover) {
      cover = document.createElement('div');
      cover.dataset.theme = 'blueprint';
      cover.className = 'wdp-setup-cover';
      D.sr.appendChild(cover);
      if (typeof ResizeObserver === 'function') {
        watching = new ResizeObserver(placeCover);
        watching.observe(D.appFrame);
      }
    }
    const n = run.steps.length;
    const path = `<code>${esc(run.path ?? '')}</code>`;
    if (st.state === 'running') {
      const step = run.steps[st.at];
      const users = signInCount(run);
      const who = screen.signedIn;
      const whose = whoseStep(screen, run, step);
      const doing = !step
        ? ''
        : step.whose === 'user' && step.kind === 'post'
          ? `Posting the sign-in form to <code>${esc(step.value)}</code>.`
          : DOING[step.kind](step);
      // What the reviewer would otherwise wonder about: prose that is not run, a sign-in that did not.
      const note =
        who?.kind === 'unread'
          ? `No sign-in ran. <code>${esc(who.as)}</code> could not be read, because the blueprint <code>${esc(who.from)}</code> is not registered on this machine. The rule says how to register it.`
          : who && run.prose
            ? "This screen's own setup is written as prose. It is shown in the rule, and it is not run."
            : '';
      cover.innerHTML = `
      <div class="progress-card" data-testid="panel.setup-progress" role="status">
        <div class="font-semibold">Setting up this screen: step ${st.at + 1} of ${n}</div>
        <div class="pips">${run.steps
          .map(
            (_, i) =>
              `${users && i === users ? '<i class="gap"></i>' : ''}<i class="${i < st.at ? 'done' : i === st.at ? 'now' : ''}"></i>`,
          )
          .join('')}</div>
        ${whose ? `<div class="whose">${whose}</div>` : ''}
        <div>${doing}</div>
        <div class="mt-1 opacity-60">Then ${path} opens here.</div>
        ${note ? `<div class="note">${note}</div>` : ''}
      </div>`;
    } else if (st.state === 'failed') {
      const f = st.failure;
      const step = run.steps[f.step];
      const not = `${path} was not loaded, so this is not the screen yet.`;
      /*
       * A step of the user's sign-in that failed says so (ADR 0018 §3): the
       * reviewer looking for the fault should look at the sign-in, which every
       * screen signed in as this user shares, and not at this screen.
       */
      const theirs = step?.whose === 'user' || f.needed !== undefined;
      const WHO = `<b>${esc(screen.signedIn?.title ?? '')}</b>`;
      const whose = `<dt>Whose</dt><dd>Signing in as ${WHO}</dd>`;
      const was = `This was a step of signing in as ${WHO}, not one of this screen's own.`;
      const before = run.steps[f.step - 1];
      const body = theirs
        ? f.kind === 'fixture'
          ? `<div class="head"><i class="dot"></i>Sign-in did not run</div>
           <dl>
             <dt>Fixture</dt><dd><code>${esc(f.key)}</code></dd>
             <dt>Target</dt><dd>${esc(f.target)}</dd>
             ${whose}
             <dt>Needed by</dt><dd>step ${f.needed + 1}, <code>${esc(f.wrote)}</code></dd>
           </dl>
           <div>The fixture says which account ${WHO} is. The ${esc(f.target)} target has no value for it, so nothing was run. Set the ${esc(f.target)} target's fixtures, then run the setup again from the rule.
             <code class="cmd">${esc(f.set)}</code></div>`
          : f.kind === 'wait'
            ? `<div class="head"><i class="dot"></i>Sign-in stopped at step ${f.step + 1} of ${n}</div>
             <dl>
               <dt>Step</dt><dd>${f.step + 1}, wait for</dd>
               ${whose}
               <dt>Anchor</dt><dd><code>${esc(f.anchor)}</code></dd>
               <dt>Got</dt><dd>Not on the page after ten seconds</dd>
             </dl>
             <div>${was} ${not} Check that the page ${before && before.kind !== 'wait_for' ? `<code>${esc(before.value)}</code>` : 'the step before'} lands on carries <code>${esc(f.anchor)}</code>, then run the setup again from the rule.</div>`
            : `<div class="head"><i class="dot"></i>Sign-in stopped at step ${f.step + 1} of ${n}</div>
             <dl>
               <dt>Step</dt><dd>${f.step + 1}, ${KIND$1[step.kind]}</dd>
               ${whose}
               <dt>Path</dt><dd><code>${esc(step.value)}</code></dd>
               <dt>Got</dt><dd>${esc(f.got)}</dd>
             </dl>
             <div>${was} ${not} Look at the app's log for <code>${esc(step.value)}</code>, then run the setup again from the rule.</div>`
        : f.kind === 'fixture'
          ? `<div class="head"><i class="dot"></i>Setup did not run</div>
           <dl>
             <dt>Fixture</dt><dd><code>${esc(f.key)}</code></dd>
             <dt>Target</dt><dd>${esc(f.target)}</dd>
             <dt>Needed by</dt><dd>${f.inPath ? `the screen's path, <code>${esc(f.written ?? '')}</code>` : "the screen's setup"}</dd>
           </dl>
           <div>The ${esc(f.target)} target has no value for <code>${esc(f.key)}</code>, so nothing was run. Set the ${esc(f.target)} target's fixtures, then run the setup again from the rule.
             <code class="cmd">${esc(f.set)}</code></div>`
          : f.kind === 'wait'
            ? `<div class="head"><i class="dot"></i>Setup stopped at step ${f.step + 1} of ${n}</div>
             <dl>
               <dt>Step</dt><dd>${f.step + 1}, wait for</dd>
               <dt>Anchor</dt><dd><code>${esc(f.anchor)}</code></dd>
               <dt>Got</dt><dd>Not on the page after ten seconds</dd>
             </dl>
             <div>${not} Check that the page the step before lands on carries <code>${esc(f.anchor)}</code>, then run the setup again from the rule.</div>`
            : `<div class="head"><i class="dot"></i>Setup stopped at step ${f.step + 1} of ${n}</div>
             <dl>
               <dt>Step</dt><dd>${f.step + 1}, ${KIND$1[step.kind]}</dd>
               <dt>Path</dt><dd><code>${esc(step.value)}</code></dd>
               <dt>Got</dt><dd>${esc(f.got)}</dd>
             </dl>
             <div>${not} Look at the app's log for <code>${esc(step.value)}</code>, then run the setup again from the rule.</div>`;
      cover.innerHTML = `<div class="failed-card" data-testid="panel.setup-failed" role="alert">${body}</div>`;
    } else return hideCover();
    placeCover();
  }

  /*
   * The panel's shared vocabulary: the small questions every pane asks of the
   * data, and the two class strings they all label with.
   *
   * None of it decides anything or draws anything — each is a plain reading of
   * S — which is why it can sit below every pane in the import graph and be
   * reached from all of them without a cycle. When one pane needed a helper the
   * next pane also needed, this is where it went.
   */

  // ---- data -----------------------------------------------------------------
  /*
   * The walk's own work list: rules owing you a verdict, less the ones you
   * have already judged this sitting. Four copies of this predicate had grown
   * up - the footer's counts, the tab badge, the pass-advance, Continue - and
   * they only agreed by hand. One definition, and the number on the tab is by
   * construction the list Continue walks.
   */
  const owedRows = () =>
    orderedRows().filter((r) => needsYou(r.rule) && !(S.session?.verdicts ?? {})[r.rule]);

  /** The screen a rule is filed under: the end of its flow, or the first it names. */
  const screenIdOf = (r) => r?.flow?.at(-1) ?? r?.screens?.[0] ?? null;

  /*
   * The rail's own order, and the only definition of it.
   *
   * Rules are grouped by the SCREEN they are about, in storyboard order, then by
   * story in blueprint order. A screen is where a reviewer actually stands, so
   * it is the grouping that matches how the work is done - and the storyboard is
   * already a sequence, so its order is the one to walk in.
   *
   * Rules with no screen come last, together. A third of this blueprint is
   * headless - ledger law, CLI contracts, policies - and those are judged by
   * reading rather than by looking, so they are a destination of their own
   * rather than an awkward remainder scattered through the screens.
   *
   * The list, the detail's stepper and Continue all read THIS, because the
   * stepper promises to move in the order the list shows and Continue promises
   * to walk the list. Two orderings would break both promises quietly.
   */
  function groupedRows(rows = S.data?.rows ?? []) {
    const board = (S.data?.storyboard ?? []).map((s) => s.id);
    const rank = new Map(board.map((id, i) => [id, i]));
    // Unknown screen ids sort after every known one; no screen at all sorts last.
    const at = (id) => (id === null ? Infinity : (rank.get(id) ?? board.length));
    const groups = new Map();
    for (const row of rows) {
      const sid = screenIdOf(row) ?? null;
      if (!groups.has(sid)) groups.set(sid, new Map());
      const stories = groups.get(sid);
      if (!stories.has(row.story)) stories.set(row.story, []);
      stories.get(row.story).push(row);
    }
    return [...groups.entries()]
      .sort(([a], [b]) => at(a) - at(b))
      .map(([screen, stories]) => ({
        screen,
        stories: [...stories.entries()].map(([story, rs]) => ({ story, rows: rs })),
      }));
  }

  /** The same order, flat - what the stepper and the walk step through. */
  const orderedRows = (rows) =>
    groupedRows(rows).flatMap((g) => g.stories.flatMap((s) => s.rows));

  /*
   * What a story is called once its screen is named above it. The feature
   * prefix is the screen's job now, so `invites.batch` reads as BATCH - unless
   * two stories under one screen would end up with the same word, and then both
   * keep their full id rather than the list drawing one label over two things.
   */
  function storyLabels(stories) {
    const leaf = (s) => String(s).split('.').at(-1);
    const tally = {};
    for (const s of stories) tally[leaf(s)] = (tally[leaf(s)] ?? 0) + 1;
    return new Map(stories.map((s) => [s, tally[leaf(s)] > 1 ? s : leaf(s)]));
  }

  const needsYou = (rule) =>
    (S.data?.attention ?? []).some((i) => i.who === 'human' && !i.thread && i.rule === rule);
  const threadsFor = (rule) =>
    (S.data?.threads ?? []).filter((t) => t.anchor?.rule === rule && !TERMINAL.includes(t.status));
  /** Every thread ever filed on a rule, ended ones included: the rule's whole conversation. */
  const conversationOf = (rule) =>
    (S.data?.threads ?? []).filter((t) => t.anchor?.rule === rule);

  /*
   * Is this thread on a rule the walk can still reach? Then it is that rule's
   * conversation, and the rule's verdict is what it waits on (ADR 0006): the
   * composer offers no Done or Reopen on it, the Threads tab leaves it to the
   * walk, and the walk lists the rule once. A thread on no rule, or on a
   * retired one, stands on its own as before.
   */
  const onWalkableRule = (t) =>
    Boolean(t?.anchor?.rule) && (S.data?.rows ?? []).some((r) => r.rule === t.anchor.rule);

  /*
   * What kind of ask a rule is making of you, in one short word for the
   * list's owed column - every rule that needs you is marked, whatever the
   * ask, and the word says which (ADR 0006 §4). Read off the attention
   * items, never re-derived: `asks` when a question on the rule waits on an
   * answer, `fixed` when a claimed fix waits on the verdict, else the verdict
   * itself - `sign` a wording, `walk` a build.
   */
  function askOf(row) {
    const mine = (S.data?.attention ?? []).filter(
      (i) => i.who === 'human' && !i.thread && i.rule === row.rule,
    );
    if (!mine.length) return '';
    if (mine.some((i) => i.action === 'answer')) return 'asks';
    if (mine.some((i) => i.action === 'verify')) return 'fixed';
    return row.built ? 'walk' : 'sign';
  }

  /*
   * How each ask is drawn, so the kind of act a walkdown will take on the rule
   * reads at a glance before the word does (Topher, 2026-09-18, from the
   * canvas): the four asks are ADR 0006's kinds of conversation. Blue is "is
   * this the right rule?" - a wording to sign, a question to answer; amber is
   * "something is wrong" - a claimed fix to judge; green is a clean build
   * owed nothing but your verdict. daisyUI badge classes, as CHIP uses for a
   * thread's status, so the two vocabularies share a palette.
   */
  const ASK = Object.freeze({
    sign: ['badge-info', 'a wording to approve or send back'],
    asks: ['badge-info', 'a question on the rule to answer'],
    fixed: [
      'badge-warning',
      'a claimed fix to judge - pass ends the conversation, fail continues it',
    ],
    walk: ['badge-success', 'a build to judge'],
  });

  const screenById = (id) => (S.data?.storyboard ?? []).find((s) => s.id === id) ?? null;

  const LBL = 'text-[10.5px] font-bold uppercase tracking-widest opacity-40';
  /** A rule id with its story prefix dropped — what the rail calls it. */
  const shortName = (row) =>
    row.rule.startsWith(row.story + '.') ? row.rule.slice(row.story.length + 1) : row.rule;

  /**
   * A thread in the detail pane. Collapsed it is a line of provenance and the
   * note; open it carries its replies, a reply box and the transitions its
   * state allows — feedback gets answered where it is read, without leaving
   * the app under review.
   */

  /** Who a reply and a transition are recorded as - one answer, as everywhere. */
  /*
   * Who this panel is. Not a local choice: the server records under the
   * machine's configured identity whatever a request claims, so this reports
   * that answer rather than competing with it. An override used to come first
   * and a running session's actor second, which is how the panel came to offer
   * Verify under a name nobody had typed (n-0143).
   */
  const whoAmI = () => (S.data?.identity?.username ?? '').trim();

  /*
   * And whether that name was WRITTEN DOWN or merely guessed at. Accepting work
   * asks for a person, and a login name is what a machine is called.
   */
  const iAmDeclared = () => Boolean(S.data?.identity?.declared);

  /*
   * And WHICH file to say it in. Every sentence here used to name
   * `~/.walkdown/config.yml` as a literal, and the file the server actually
   * reads is configPath(), which honours WALKDOWN_HOME - so under a redirected
   * home the panel sent people to edit a file nothing reads (n-0204). The
   * browser cannot work the path out; the server sends it with the identity,
   * and the literal is the fallback for a payload made before it did.
   */
  const whereIdentityLives = () => S.data?.identity?.config_path || '~/.walkdown/config.yml';

  /** The screen a rule is about: the end of its flow, or the one it names. */
  const ruleScreen = (r) => screenById(r?.flow?.at(-1) ?? r?.screens?.[0]);

  /*
   * When a rule lives on a screen you are not looking at, say so — and, now
   * that walkdown can move the surface, offer the trip as something it will
   * actually make rather than as a link out of the tool.
   */
  const isHeadless = (r) => Boolean(r) && !r.screens?.length && !r.flow?.length;

  /** Last time anything was said - what a list of conversations sorts by. */
  const threadTouched = (t) => String((t?.replies ?? []).at(-1)?.created ?? t?.created ?? '');

  // ---- where the reviewer is standing ---------------------------------------
  // Readings of the frame URL against the storyboard - which screen, which
  // surface, what the ghost would show. Moved from app.js because they decide
  // nothing and draw nothing, which is this module's admission test.

  const hereLocation = () => locationOfUrl(S.frameUrl) ?? {};

  function pageSurface() {
    const sc = currentScreen();
    if (!sc) return 'app';
    return matchScreen([sc], hereLocation())?.surface ?? 'app';
  }

  // The screen whose setup is running, or stopped part-way: the person chose it
  // by opening its rule, so the address has already been told which state it is.
  const beingSetUp = (sc) => Boolean(S.setup) && S.setup.screen === sc.id;

  /** Which storyboard screen this page is, by URL — same trick the embed uses. */
  function currentScreen() {
    const screens = S.data?.storyboard ?? [];
    if (S.pickedScreen) return screens.find((s) => s.id === S.pickedScreen) ?? null;
    const hit = matchScreen(screens, hereLocation());
    if (!hit) return null;
    const tied = statesAt(hit, screens);
    // Two states of one page: the one the panel last set up here, the one it
    // is setting up now, or neither.
    return tied.length > 1 ? (tied.find(isSetUp) ?? tied.find(beingSetUp) ?? null) : hit.screen;
  }

  /*
   * The screens an app address ties between that differ only in their setup
   * (ADR 0017 §4): one per setup, in storyboard order. The address cannot say
   * which of them the frame is showing; only the panel's own setup can. Two
   * screens with the same path and the same setup are still an ordinary tie,
   * and the first is taken as before.
   */
  function statesAt(hit, screens) {
    if (hit.surface !== 'app') return [hit.screen];
    const loc = hereLocation();
    const seen = new Set();
    return screens.filter((sc) => {
      const m = matchScreen([sc], loc);
      if (!m || m.surface !== 'app' || m.score !== hit.score) return false;
      const key = sc.setupKey ?? '';
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  /**
   * The states this page could be, when nothing says which: no screen picked,
   * none of them set up here. Empty otherwise.
   */
  function tiedScreens() {
    if (S.pickedScreen) return [];
    const screens = S.data?.storyboard ?? [];
    const hit = matchScreen(screens, hereLocation());
    if (!hit) return [];
    const tied = statesAt(hit, screens);
    return tied.length > 1 && !tied.some((sc) => isSetUp(sc) || beingSetUp(sc)) ? tied : [];
  }

  /** Where a screen lives on one surface, as a URL walkdown can navigate to. */
  function screenUrl(screen, surface) {
    if (!screen) return null;
    if (surface === 'prototype')
      return screen.prototype && S.data?.hasPrototype ? api('/prototype' + screen.prototype) : null;
    return screen.app?.path && S.data?.appBase ? appUrlOf(screen.app.path, S.data.appBase) : null;
  }

  /*
   * The storyboard's front door: the screen a blueprint opens on when the
   * address names none. It once also answered for the fade on a page that was
   * no screen, taking the reviewer to a different page when they pressed a
   * surface button; that read as the button doing something it did not, and
   * the bar now disables the comparison there instead
   * (panel.dock.surfaces-say-what-they-show).
   */
  const defaultScreen = () =>
    screenById(S.data?.defaultScreen) ??
    (S.data?.storyboard ?? []).find((sc) => screenUrl(sc, 'app') ?? screenUrl(sc, 'prototype')) ??
    null;

  /** The screen a surface control acts on: a sketch detour's, or this page's. */
  const screenInHand = () => screenById(S.ghostOverride) ?? currentScreen();

  /**
   * The address nothing answers at, when this screen's app lives there, or null
   * (panel.dock.app-not-answering). Only the application's own address can be
   * out: a drawing walkdown serves answers whenever walkdown does.
   */
  function appDownFor(screen) {
    if (!S.appDown || !screen?.app?.path || !S.data?.appBase) return null;
    try {
      const origin = new URL(appUrlOf(screen.app.path, S.data.appBase)).origin;
      return origin === S.appDown ? S.appDown : null;
    } catch {
      return null;
    }
  }

  /**
   * A screen's proposed version, as the server reads it off the design request
   * (`proposed`), or a `proposal:` from before 0.5.0.
   *
   * Whether the design side shows a screen's proposed version (ADR 0015 §6):
   * whenever it has one, unless the person chose Accepted - and a screen with
   * nothing accepted has no other version to choose.
   */
  const proposedOf = (screen) =>
    screen?.proposed ??
    (screen?.proposal ? { path: `/proposals${screen.proposal}`, request: null } : null);

  const proposedShown = (screen) =>
    Boolean(proposedOf(screen)) &&
    (S.designVersion !== 'accepted' || !(screen.prototype && S.data?.hasPrototype));

  /** Whether a screen offers the choice at all: a proposed version beside an accepted one. */
  const offersVersions = (screen) =>
    Boolean(proposedOf(screen) && screen.prototype && S.data?.hasPrototype);

  /**
   * What each side of the fade shows on a screen, by the name the bar gives it
   * (panel.dock.surfaces-say-what-they-show). The design side is the design,
   * or a proposal where design has drawn nothing; the build side is the app,
   * or a drawing standing in for it, told apart by the folder walkdown serves
   * it from. A side with nothing to show is null.
   *
   * @returns {{ design: { label: string, proposed: boolean } | null, build: { label: string } | null }}
   */
  function surfaceSides(screen) {
    if (!screen) return { design: null, build: null };
    const surface = pageSurface();
    // A proposal comes first: it is what is up for judgment (Topher, 2026-10-10).
    const design =
      proposedShown(screen) && surface !== 'prototype'
        ? { label: 'Design', proposed: true }
        : (screen.prototype && S.data?.hasPrototype) || surface === 'prototype'
          ? { label: 'Design', proposed: false }
          : null;
    const path = screen.app?.path;
    // A build side nothing answers at has nothing to show either.
    const build =
      path && (S.data?.appBase || surface === 'app') && !appDownFor(screen)
        ? {
            label: /\/as-built\//.test(path)
              ? 'As-built'
              : /\/stand-in\//.test(path)
                ? 'Stand-in'
                : 'App',
          }
        : null;
    return { design, build };
  }

  /**
   * What the ghost should draw for a screen: the design if there is one, and
   * otherwise a proposal sketch — flagged, because a sketch that reads as the
   * design is exactly the confusion the ownership rules exist to prevent.
   */
  function ghostSource(screen) {
    if (pageSurface() === 'prototype') {
      // Standing on the design, the other surface is the running app — and it
      // lives at its own origin, so the ghost takes an absolute URL.
      return screen?.app?.path && S.data.appBase
        ? { url: appUrlOf(screen.app.path, S.data.appBase), proposed: false }
        : null;
    }
    // A proposal before the design it would replace: it is what is being judged.
    if (proposedShown(screen)) {
      const { path, request } = proposedOf(screen);
      return { path, proposed: true, request };
    }
    if (screen?.prototype && S.data.hasPrototype)
      return { path: '/prototype' + screen.prototype, proposed: false };
    return null;
  }

  /** Every anchor the storyboard declares, on any screen. */
  const declaredAnchors = () =>
    new Set((S.data?.storyboard ?? []).flatMap((s) => s.anchors ?? []));

  /*
   * The verbs are the panel's; which transitions exist is the lifecycle's.
   * This used to be a hand-copy of the whole FLOWS table with labels attached,
   * which is precisely the two-runtimes drift vocab.js exists to end: the menu
   * now cannot offer a move the server would refuse, or hide one it allows.
   *
   * It offered every legal move to everyone, and read as a control panel:
   * Addressed beside Verify beside Waive, with nothing saying which of them
   * was yours to press (Topher, 2026-09-17). What a composer offers now is
   * WHOSE MOVE it is, in three words: the buttons are the ones this reader's
   * role takes from this state, and a move that is legal but somebody else's
   * is simply not drawn. A person is never offered the agent's claim
   * (addressed, settled, incorporated) and the agent is never offered the
   * person's acceptance (verified, waived) - the same law lib/threads.js
   * enforces, read off the same tables.
   *
   * "Done" is deliberately one word for two records: a person's Done is
   * verified, the agent's Done is addressed or incorporated. The record keeps
   * its own name; the button says what pressing it means from where you sit.
   */

  /** Which side of the table this panel is sitting at. */
  const myRole = () => (isMachineName(whoAmI()) ? 'agent' : 'human');

  /*
   * What the composer offers, by kind, status and the reader's role:
   * `[label, act, tone]`, in the order they are drawn - Waive first and
   * alone at the far left, because it buries work and should not sit
   * beside the buttons a hand reaches for (Topher, 2026-09-17); then the
   * quiet ones, and the primary last on the right. `act` is a status
   * from FLOWS, or one of the composer's own two: `__reply` and `__answer`,
   * which are replies that may carry a transition.
   */
  const REPLY = ['Reply', '__reply', 'quiet'];
  const WAIVE = ['Waive', 'waived', 'warn'];
  const REOPEN = ['Reopen', 'open', 'quiet'];
  /*
   * An ended thread offers a person Reply and Reopen: the conversation stays
   * append-only - reopening adds its reason and moves the status, unsaying
   * nothing - and a thread that regressed is the same thread. Only a person
   * reopens an accepted one (lib/threads.js); the agent files afresh.
   */
  const ENDED = [REPLY, REOPEN];
  const OFFERS = {
    human: {
      note: {
        open: [WAIVE, REPLY],
        addressed: [WAIVE, REOPEN, ['Done', 'verified', 'primary']],
        verified: ENDED,
        waived: ENDED,
        settled: ENDED,
        // A redline reopens into a note for the agent (q-0610); a decision
        // only takes replies.
        recorded: (t) => (t.reason === 'redline' ? ENDED : [REPLY]),
      },
      question: {
        open: [WAIVE, REPLY, ['Answer', '__answer', 'primary']],
        answered: [WAIVE, REPLY, REOPEN],
        incorporated: ENDED,
        waived: ENDED,
      },
    },
    agent: {
      note: {
        // An observation is the agent's to settle; anything else it addresses
        // and hands to a person (ADR 0005 §2). Both are Done from its seat.
        open: (t) => [
          REPLY,
          ['Done', t.reason === 'observation' ? 'settled' : 'addressed', 'primary'],
        ],
      },
      question: {
        answered: [REPLY, ['Done', 'incorporated', 'primary']],
      },
    },
  };

  /*
   * On a rule the walk can reach, a note is the rule's conversation and its
   * endings are the rule's verdict: a pass ends it, a fail continues it, so a
   * person is offered neither Done nor Reopen on it - only Reply, and Waive
   * for "never mind" (ADR 0006 §3). The agent's offers do not change: it still
   * addresses and settles, and a question is still answered in place.
   */
  const ON_RULE = {
    note: {
      open: [WAIVE, REPLY],
      addressed: [WAIVE, REPLY],
      verified: [REPLY],
      waived: [REPLY],
      settled: [REPLY],
    },
    // A question on a rule is answered from its own screen too (n-0319), with
    // the rule's Later beside Answer: it goes to the back of the rule's asks.
    question: {
      open: [WAIVE, REPLY, ['Later', '__later', 'quiet'], ['Answer', '__answer', 'primary']],
    },
  };

  /** Short verbs, and only the moves this reader takes from this kind and status. */
  function threadActions(t, role = myRole(), { onRule = onWalkableRule(t) } = {}) {
    const kind = t.kind === 'question' ? 'question' : 'note';
    const offer =
      (role === 'human' && onRule ? ON_RULE[kind]?.[t.status] : null) ??
      OFFERS[role]?.[kind]?.[t.status];
    const list = (typeof offer === 'function' ? offer(t) : offer) ?? [REPLY];
    // Never a button the server would refuse: the offers are written against
    // the lifecycle, and this is the seam that keeps them honest if it moves.
    return list.filter(([, act]) => act.startsWith('__') || canTransition(t.kind, t.status, act));
  }

  /*
   * The turn line: whose move it is, and what that party does next, from
   * where THIS reader sits. `party` colours the line - a person's move is
   * amber, the agent's is blue, an ended thread is green - and `label` says
   * "your move" when the party is the reader.
   */
  function turnLine(
    t,
    role = myRole(),
    { person = 'the person', endedBy = null, endedAt = null, onRule = onWalkableRule(t) } = {},
  ) {
    const party = whoseMove(t);
    const note = t.kind !== 'question';
    if (!party) {
      const how =
        t.status === 'waived'
          ? 'Waived'
          : t.status === 'recorded'
            ? 'Recorded'
            : t.status[0].toUpperCase() + t.status.slice(1);
      // On a rule, the way back is a fail on the rule, not a Reopen here.
      const back =
        role !== 'human' || t.status === 'recorded'
          ? ''
          : onRule && note
            ? '; a fail on the rule reopens it'
            : '; reopen if it comes back';
      return {
        party: 'closed',
        label: 'Closed',
        text: `${how}${endedBy ? ` by ${endedBy}` : ''}${endedAt ? `, ${endedAt}` : ''}. Replies still land here${back}.`,
      };
    }
    const yours = party === role;
    const label = yours ? 'Your move' : party === 'agent' ? "Agent's move" : `${person}'s move`;
    const q = t.kind === 'question';
    const obs = t.reason === 'observation';
    const finding = t.reason === 'finding';
    let text;
    if (role === 'human') {
      if (q && t.status === 'open')
        text = 'The agent is asking you. Answer records your answer; Reply just talks.';
      else if (q)
        text = 'You answered. It folds the answer into the rule on its next run and closes this.';
      else if (t.status === 'open' && obs)
        text =
          'It noticed this itself and closes it itself on its next run. It never comes back to you.';
      else if (t.status === 'open' && finding)
        text =
          'A judge failed the rule on this. The agent fixes it on its next run; a signed pass on the rule closes it.';
      else if (t.status === 'open')
        text = 'It does what you asked here on its next run, then hands it back to you.';
      // Addressed, on a rule: the verdict is the acceptance (ADR 0006 §3).
      else if (onRule)
        text =
          'The agent says this is done. Judge the rule: a signed pass ends this conversation, a fail continues it.';
      else if (finding)
        text =
          'The agent says this is fixed. Judge the rule again - a signed pass closes it; Reopen if it is not.';
      else text = 'The agent says this is done. Look: Done if it is, Reopen if it is not.';
    } else {
      if (q && t.status === 'open')
        text = `${person} has not answered yet. Reply if there is more to ask.`;
      else if (q)
        text =
          'Fold the answer into the rule, say where it went, then mark it Done. That closes the question.';
      else if (t.status === 'open' && obs)
        text = 'You noticed this. Say what changed, then mark it Done - nobody else is asked.';
      else if (t.status === 'open')
        text = `Do what this asks, say what you did, then mark it Done. It goes back to ${person} to look.`;
      else text = `${person} is looking at what you did. Reply if there is more to say.`;
    }
    return { party, label, text };
  }

  /** What the box invites, by state: the answer, the reason, or a reply. */
  function composerPlaceholder(t, role = myRole(), opts = {}) {
    const acts = threadActions(t, role, opts).map(([, act]) => act);
    if (acts.includes('__answer')) return 'Answer\u2026';
    // A box whose only use is a reason says so; one that also replies is a
    // reply box first, and the reason is what the reply becomes if you press
    // Reopen or Waive instead of Enter.
    const reasons = ['Reopen', 'Waive'].filter((v, i) => acts.includes(['open', 'waived'][i]));
    return !acts.includes('__reply') && reasons.length
      ? `For ${reasons.join(' or ')}, say why\u2026`
      : 'Reply\u2026';
  }

  /*
   * Everything the panel says INTO threads, and what it remembers about
   * reading them: replies, transitions, notes on rules, read marks, and the
   * refusals that guard attribution. This is thread I/O — the panes render
   * conversations; this module is how anything gets said.
   *
   * It talks upward only through the shell interface (shell.js): repaint,
   * refetch, open Settings. That is what lets every pane import it without
   * importing app.js back, which is the cycle this file was carved out of.
   */

  /**
   * The handles that resolve to a full name, for every message on screen.
   *
   * Every handle this machine could have signed with goes in - the username,
   * the OS name, the full name records were written under before identity and
   * display name were told apart. Old records are never rewritten; this is
   * what stops them reading as somebody else.
   */
  const names = () =>
    MSG.nameMap({
      username: whoAmI(),
      name: (identityOverride.name ?? S.data?.identity?.name ?? '').trim(),
      handles: [...(S.data?.identity?.handles ?? []), S.session?.actor].filter(Boolean),
    });

  /*
   * Threads remember where your reading stopped, so opening one the agent has
   * replied to twice shows which part is new. `seen` is what is remembered;
   * `seenAtOpen` freezes the mark for this viewing, or the New line would
   * vanish the instant it appeared.
   */
  const SEEN_KEY = () => `walkdown:seen:${S.BP}`;
  let seen = {},
    seenFor = null;
  /* Read marks belong to a blueprint, and the blueprint is chosen after boot -
     so they are loaded once the choice is settled, and again if it changes. */
  async function loadSeen() {
    if (seenFor === S.BP) return;
    seenFor = S.BP;
    seen = (await store.get(SEEN_KEY()).catch(() => null)) ?? {};
  }
  const seenAtOpen = {};
  /** Replies on screen before the server has answered, by thread id. */
  const pendingReplies = new Map();

  const unreadCount = (t) => {
    const at = seen[t.id];
    if (!at) return 0;
    return (t.replies ?? []).filter((r) => String(r.created ?? '') > String(at)).length;
  };

  function markSeen(id) {
    seenAtOpen[id] = seen[id] ?? null;
    seen[id] = new Date().toISOString();
    store.set(SEEN_KEY(), { ...seen });
  }

  // State, like its two siblings on the rule pane (9d9638a): a refusal written
  // straight into the DOM outlives the thread it refused.
  function say$1(msg) {
    S.threadSay = msg;
    requestRender();
  }

  // Same shape as sayVerdict, for the composer's line: state, so the refusal
  // cannot outlive the rule it was about.
  function sayFiling(msg) {
    S.composerSay = msg;
    requestRender();
  }

  /** File the feedback box's text as a note on the rule; null on refusal. */

  /*
   * State, not DOM: writing the refusal into the element directly outlived the
   * rule it refused - lit has no binding to reset, so the text stood on the
   * next rule's pane, Fail-refusal wording on a pane with no Fail button.
   */
  function sayVerdict(msg) {
    S.verdictSay = msg;
    requestRender();
  }

  async function threadPost(path, body) {
    const res = await fetch(api(path), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      say$1(out.error ?? 'request failed');
      return false;
    }
    return true;
  }

  /**
   * A reply lands on screen before the server has answered - the message is
   * what you wrote, and waiting on a round trip to see it is what makes a
   * thread feel like a form. If the post is refused the message stays,
   * marked, and the text comes back to the composer so it can be sent again.
   */
  async function postReply(id, text, actor, key = 'threadShots') {
    /*
     * The same refusal postRuleNote makes, for the same reason.
     *
     * This sent `author: actor || undefined`, the key fell out of the JSON, and
     * the server filled it from the machine's username - so a reply landed in a
     * conversation under a name the panel had never shown, while the composer
     * said only "set your name...". A reply is attributed work.
     *
     * Fixing the note path alone left the rule half-kept, which is what an
     * independent re-judge found an hour after the first fix: one path over,
     * identical line, same server fallback. Worth remembering that the bug was
     * never in either function - it was in the shape `actor || undefined`,
     * which reads as a default and is a handoff.
     */
    const who = (actor ?? '').trim();
    if (isMachineName(who)) {
      say$1('A reply is recorded under a person\u2019s name \u2014 set it in Settings (the gear).');
      openSettings();
      return false;
    }
    const msg = { author: who, created: new Date().toISOString(), body: text, pending: true };
    const list = pendingReplies.get(id) ?? [];
    pendingReplies.set(id, [...list, msg]);
    S.threadNote = '';
    // The pictures pasted or dropped on the box go with the words (n-0096) -
    // the thread screen's box, or the rule's (n-0328).
    const shots = S[key];
    S[key] = [];
    requestRender();
    const ok = await threadPost(`/api/threads/${id}/replies`, {
      author: who,
      body: text,
      ...(shots.length && { attachments: shots }),
    });
    if (ok) {
      pendingReplies.set(
        id,
        (pendingReplies.get(id) ?? []).filter((m) => m !== msg),
      );
      // The reply is yours and you have just read it: do not mark it new.
      if (seen[id]) {
        seen[id] = new Date().toISOString();
        store.set(SEEN_KEY(), { ...seen });
      }
      await requestReload();
    } else {
      msg.pending = false;
      msg.failed = true;
      S.threadNote = text;
      S[key] = shots;
      requestRender();
    }
    return ok;
  }

  /** Reply and lifecycle, under the same governance the server enforces. */
  async function threadAct(id, status) {
    const t = (S.data.threads ?? []).find((x) => x.id === id);
    if (!t) return;
    const text = (D.host.querySelector('#wdp-note')?.value ?? '').trim();
    const actor = whoAmI();
    const humanOnly = HUMAN_ONLY.includes(status);
    /*
     * Agents claim work; a person accepts it. The server refuses this too —
     * saying so here means you find out before you have written the reason.
     *
     * The test is whether somebody WROTE DOWN who is sitting here, not whether
     * the panel can produce a string: a machine with no `identity:` block still
     * has a git email and a login name, and this bar used to offer Verify under
     * one of those with the click going through (n-0143).
     */
    if (humanOnly && (isMachineName(actor) || !iAmDeclared())) {
      say$1(
        isMachineName(actor)
          ? 'Verify and waive are recorded under a person\u2019s name.'
          : `Verify and waive are recorded under a person\u2019s name, and this machine only has a guess (${actor}). Say who you are in ${whereIdentityLives()} under \`identity:\`.`,
      );
      return openSettings();
    }
    /*
     * And every OTHER transition needs a name too, which this guard used to
     * leave to the two human-only ones. Reopening posted `actor: ''`, went
     * through, and lib/threads.js filed the reason as a reply authored
     * "unknown" - a transition recorded under nobody, in a ledger whose whole
     * claim is that a verdict says whose judgment it was. Answering was the
     * same. Not the human-only refusal, which is about WHICH person may act;
     * this one is about there being a person at all.
     */
    if (!actor) {
      say$1('A thread action is recorded under a person\u2019s name \u2014 set it in Settings first.');
      return openSettings();
    }
    if (status === '__reply') {
      if (!text) return say$1('Write the reply first.');
      await postReply(id, text, actor);
      return;
    }
    if (status === '__answer') {
      // A pick counts as an answer, the way it does on the rule (n-0319).
      const chosen = t.options?.length ? S.askChoice : null;
      if (!text && !chosen)
        return say$1(
          t.options?.length
            ? 'Pick one, or write the answer.'
            : 'Write the answer first \u2014 answering a question records it.',
        );
      if (
        (await postReply(id, text || chosen, actor)) &&
        (await threadPost(`/api/threads/${id}/status`, {
          status: 'answered',
          actor,
          ...(chosen ? { chosen } : {}),
        }))
      ) {
        S.askChoice = null;
        await requestReload();
      }
      return;
    }
    if (status === '__later') {
      if (!(await threadPost(`/api/threads/${id}/later`, {}))) return;
      S.askChoice = null;
      await requestReload();
      return;
    }
    const needsReason = NEEDS_REASON.includes(status);
    if (needsReason && !text)
      return say$1(
        `${status === 'waived' ? 'Waiving' : 'Reopening'} is recorded with a reason \u2014 write it above, then press again.`,
      );
    if (
      await threadPost(`/api/threads/${id}/status`, {
        status,
        actor,
        reason: needsReason ? text : undefined,
      })
    ) {
      S.threadNote = '';
      // Whatever the box asked for has been given: the hint goes with it.
      S.threadSay = '';
      // A thread that ends leaves the active list, so its screen has nothing
      // left to show — slide back to where it came from rather than emptying
      // the pane and stranding the reader on a blank one.
      if (TERMINAL.includes(status)) {
        S.openThread = null;
        S.threadSay = '';
        if (S.view === 'thread') S.view = S.selected ? 'detail' : 'list';
        // An ended conversation is a finished piece of work, whichever way it
        // ended - verified, waived or incorporated - so it reads as one.
        toast(`<b>${esc(id)}</b> ${esc(status)} — it leaves the rule’s active threads.`, {
          tone: 'success',
        });
      }
      await requestReload();
    }
  }

  /*
   * The live note on a rule, if there is one: the rule's conversation (ADR
   * 0006 §1). Newest first, because a rule that somehow carries two live notes
   * continues the one last spoken to - the other is the smell the ADR names,
   * a rule that wants splitting, and nothing here papers over it.
   */
  const liveNoteOn = (rule) =>
    threadsFor(rule)
      .filter((t) => t.kind !== 'question')
      .sort((a, b) => threadTouched(b).localeCompare(threadTouched(a)))[0] ?? null;

  /*
   * The question a rule is asking you, if it is asking one: open, and so
   * waiting on a person. While it stands, the rule's composer is the answer
   * box - anything said is the answer (Topher, 2026-09-19) - so Reply here
   * used to file a fresh note beside the question and leave it open, and the
   * walk brought the rule straight back (q-0254, n-0310).
   */
  /*
   * The rule's asks, in the order they come round: what was asked first is
   * asked first, and one put off with Later goes to the back - it is ordered
   * by when it was deferred instead of when it was filed. Only the head of
   * this list is drawn; the rest are the dots beside it.
   */
  /*
   * A question moved here from the rule it was asked on is not asked again:
   * this rule is its answer written down, and approving the rule answers it
   * (threads.lifecycle.approval-answers-a-moved-question). Asked here, it hid
   * Approve, so the approval that would answer it could never be given.
   */
  // Once built, the approval is past, and a moved question is asked as any is
  // (lib/status.js leaves it out of the asks only while the rule is unbuilt).
  const builtRule = (rule) => Boolean((S.data?.rows ?? []).find((r) => r.rule === rule)?.built);
  const asksOn = (rule) =>
    threadsFor(rule)
      .filter(
        (t) => t.kind === 'question' && t.status === 'open' && !(t.asked_on && !builtRule(rule)),
      )
      .sort((a, b) =>
        String(a.deferred ?? a.created ?? '').localeCompare(String(b.deferred ?? b.created ?? '')),
      );
  const openQuestionOn = (rule) => asksOn(rule)[0] ?? null;

  /**
   * Answer the question a rule asks: the choice picked (if it offered any)
   * and the words go on it, it moves to answered - the agent's move - and
   * the next ask on the rule, if there is one, is drawn in its place.
   */
  async function answerOnRule(rule, text, chosen = null) {
    const q = openQuestionOn(rule);
    if (!q) return null;
    if (!text && !chosen)
      return sayFiling(
        q.options?.length
          ? 'Pick one, or write the answer.'
          : 'Write the answer first \u2014 anything you say here answers the question.',
      );
    const actor = whoAmI();
    // The reply carries the words; a pick with no words is still an answer,
    // and says so in the ledger as one line so the thread reads on its own.
    if (!(await postReply(q.id, text || chosen, actor, 'ruleShots'))) return null;
    if (
      !(await threadPost(`/api/threads/${q.id}/status`, {
        status: 'answered',
        actor,
        ...(chosen ? { chosen } : {}),
      }))
    )
      return null;
    S.verdictNote = '';
    S.askChoice = null;
    const left = asksOn(rule).length - 1;
    toast(
      `<b>${esc(q.id)}</b> answered \u2014 the agent folds it in.${left > 0 ? ` ${left} more on this rule.` : ''}`,
      { tone: 'success' },
    );
    await requestReload();
    return q.id;
  }

  /** Put the rule's current ask off: it goes to the back of the rule's asks, and the next one is drawn. */
  async function laterOnRule(rule) {
    const q = openQuestionOn(rule);
    if (!q) return null;
    if (!(await threadPost(`/api/threads/${q.id}/later`, {}))) return null;
    S.askChoice = null;
    await requestReload();
    return q.id;
  }

  /*
   * Say something on a rule. If the rule has a live conversation the words go
   * into it as a reply - and, when the verdict is a fail or a send-back, the
   * conversation comes back to open so the agent is owed it again. Only a
   * rule with nothing live on it starts a thread. Under ADR 0005 every fail
   * filed a fresh note, and a rule failed three times carried three threads
   * about one thing (2026-09-18). Returns the thread id the words landed in,
   * null on refusal.
   */
  /* An open question moved onto this rule from where it was asked, if any. */
  const movedQuestionOn = (rule) =>
    threadsFor(rule).find((t) => t.kind === 'question' && t.status === 'open' && t.asked_on) ?? null;

  async function sayOnRule(rule, text, { reopen = false } = {}) {
    /*
     * Sending back a rule written from a question's answer says why on that
     * question, which stays open on the rule (threads.lifecycle.approval-
     * answers-a-moved-question): the reason is about the answer it wrote down.
     */
    const moved = reopen ? movedQuestionOn(rule) : null;
    if (moved) return (await postReply(moved.id, text, whoAmI(), 'ruleShots')) ? moved.id : null;
    const live = liveNoteOn(rule);
    if (!live) return postRuleNote(rule, text, 'feedback');
    const actor = whoAmI();
    // The pictures held on the rule's box go with the words, whichever way
    // they are filed; a refused filing hands them back (n-0328).
    const shots = S.ruleShots;
    /*
     * Reopening files its reason as a reply on the server, so the words go
     * ONE way: as the reopen's reason when the conversation comes back to
     * open, as a plain reply otherwise. Posting the reply and then reopening
     * with the same text as the reason wrote every fail's why twice, under
     * the same second (n-0330, five threads on 2026-09-21).
     */
    if (reopen && live.status === 'addressed') {
      if (isMachineName(actor)) {
        say$1('A reply is recorded under a person\u2019s name \u2014 set it in Settings (the gear).');
        openSettings();
        return null;
      }
      S.ruleShots = [];
      const back = await threadPost(`/api/threads/${live.id}/status`, {
        status: 'open',
        actor,
        reason: text,
        ...(shots.length && { attachments: shots }),
      });
      if (!back) S.ruleShots = shots;
      return back ? live.id : null;
    }
    if (!(await postReply(live.id, text, actor, 'ruleShots'))) return null;
    return live.id;
  }

  /*
   * "Never mind" on a rule: waive its live conversation, with the reason. The
   * same gate one waive passes - a person, named, with a reason - because a
   * waive from the rule's composer is only the thread's waive pressed from a
   * different seat.
   */
  async function waiveOnRule(rule, text) {
    const live = openQuestionOn(rule) ?? liveNoteOn(rule);
    if (!live) return sayFiling('Nothing is open on this rule to waive.');
    if (!text)
      return sayFiling('Waiving is recorded with a reason \u2014 write it above, then press again.');
    const actor = whoAmI();
    if (isMachineName(actor) || !iAmDeclared()) {
      sayFiling(
        isMachineName(actor)
          ? 'Waiving is recorded under a person\u2019s name.'
          : `Waiving is recorded under a person\u2019s name, and this machine only has a guess (${actor}). Say who you are in ${whereIdentityLives()} under \`identity:\`.`,
      );
      return openSettings();
    }
    const shots = S.ruleShots;
    S.ruleShots = [];
    if (
      await threadPost(`/api/threads/${live.id}/status`, {
        status: 'waived',
        actor,
        reason: text,
        ...(shots.length && { attachments: shots }),
      })
    ) {
      S.verdictNote = '';
      toast(`<b>${esc(live.id)}</b> waived \u2014 the rule\u2019s conversation is closed.`, {
        tone: 'success',
      });
      await requestReload();
    } else S.ruleShots = shots;
  }

  async function postRuleNote(rule, body, reason = 'feedback') {
    /*
     * Refuse rather than let the server choose a name for us.
     *
     * This sent `author: undefined` when the sitting had no actor, the field
     * dropped out of the JSON, and the server filled it in from the machine's
     * own username - so a note went into the ledger under a name the panel had
     * never put on screen. `panel.identity.attribution-visible` says a defaulted
     * identity is always visible BEFORE it is used, and this was the one path
     * that used one nobody had seen. Finish already refused; the note-filing
     * half did not, so a fail could be recorded, and its reason attributed,
     * under a stranger.
     *
     * Found by an agent walkdown on 2026-08-28 emptying Settings and pressing
     * Fail. n-0116 had looked at the same screen and judged it harmless on the
     * belief that every attributed action was refused; that belief was true of
     * every path but this one.
     */
    /*
     * whoAmI() rather than the sitting's actor, because a rule is now a place
     * to talk WITHOUT a sitting - and outside one, S.session is null, which
     * this line used to read straight through. It keeps the guard it was
     * written for: whoAmI is precisely the name the panel puts on screen as
     * you, in the bar, in Settings and above both composers, so a note can
     * still never be filed under a name nobody was shown (n-0116, n-0121).
     */
    const author = whoAmI();
    if (!author || author === 'agent') {
      sayFiling(
        'A note is recorded under a person\u2019s name \u2014 set it in Settings (the gear).',
      );
      openSettings();
      return null;
    }
    // The pictures on the rule's box open the note with it (n-0328).
    const shots = S.ruleShots;
    S.ruleShots = [];
    const res = await fetch(api('/api/threads'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // Why the note exists (ADR 0005 §1): a person's words are feedback
      // unless they say they are a decision or a request to design.
      body: JSON.stringify({
        kind: 'note',
        author,
        body,
        reason,
        anchor: { rule },
        ...(shots.length && { attachments: shots }),
      }),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      S.ruleShots = shots;
      sayFiling(out.error ?? 'note not filed');
      return null;
    }
    return out.id;
  }

  /** Open a thread on its own screen, landing where the reading resumes. */
  function openThreadView(id) {
    if (!(S.data?.threads ?? []).some((x) => x.id === id))
      return toast(`No thread ${esc(id)} here.`, { tone: 'error' });
    S.openThread = id;
    S.threadNote = '';
    S.threadSay = '';
    markSeen(id);
    S.view = 'thread';
    requestRender();
    /*
     * The first unread message if there is one, and otherwise the newest -
     * never the top of an exchange you have already read.
     *
     * Scroll the STREAM, by hand. scrollIntoView looks like the obvious way to
     * say this and is not: it scrolls every scrollable ancestor, and one of the
     * ancestors here is the pane wrapper that carries the slide track. Landing
     * on an unread mark pushed that wrapper to scrollLeft 368, which slid all
     * three panes a third of a column left and left the reviewer looking at an
     * empty one - a thread with unread messages opened to blank, and only a
     * thread with unread messages, which is why it survived every check.
     *
     * offsetTop is measured against the stream because the stream is the
     * offsetParent here; the fallback covers a layout where it is not.
     */
    const pane = D.host.querySelectorAll('.wdp-track > div')[S.listTab === 'threads' ? 1 : 2];
    const stream = pane?.querySelector('.overflow-y-auto');
    const mark = pane?.querySelector('.wd-new');
    if (!stream) return;
    if (mark) {
      const top = stream.contains(mark.offsetParent ?? mark)
        ? mark.offsetTop
        : mark.getBoundingClientRect().top - stream.getBoundingClientRect().top + stream.scrollTop;
      stream.scrollTop = Math.max(0, top);
    } else {
      stream.scrollTop = stream.scrollHeight;
    }
  }

  /*
   * How the desk is drawn — the ruled plane the page sheet lies on.
   *
   * Drawing only. What happens WHEN the desk is repainted (reseating the frame,
   * the ghost, the peek and the headless cover) is paintDesk, which stays in
   * index.js because it orchestrates half the panel; this module would have had
   * to import back from it, and a cycle for one function is a bad trade.
   */

  /*
   * The desk: drafting paper, ruled faintly enough to read as texture rather
   * than as content, and tilted off square because a perfectly upright grid
   * reads as a spreadsheet.
   *
   * repeating-linear-gradient rather than a tiled background-size, because the
   * repetition runs along the gradient's own axis: it seams correctly at any
   * angle, where a 24px tile only lines up with its neighbours at multiples of
   * 90 degrees. The two rulings are one right angle apart, so the grid stays
   * square and only its orientation changes.
   */
  /*
   * The desk's look is a preference, not a truth about any blueprint — so the
   * values live in one object, are tunable from the gear in the bar, and
   * persist through the same store as every other panel choice.
   */
  const DESK_KEY = 'walkdown:desk';
  const DESK_DEFAULTS = {
    tilt: 35, // degrees clockwise, spun within the paper's own plane
    tip: 35, // degrees the plane leans away from the viewer
    depth: 600, // the camera's distance; nearer converges harder
    gap: 60, // ruling pitch on the tipped plane
    ink: 10, // line strength, % of the theme's ink
  };
  // Seeded here rather than with the rest of S, so the defaults stay beside
  // the dials that tune them.
  S.desk = { ...DESK_DEFAULTS };
  const DESK_SKEW = 7; // fallback only: how far the rulings fall short of a right angle
  const line = (ink) => `color-mix(in oklch, ${ink} ${S.desk.ink}%, transparent)`;
  const ruling = (ink, deg, gap) =>
    `repeating-linear-gradient(${deg}deg, ${line(ink)} 0 1px, transparent 1px ${gap}px)`;

  /*
   * The fallback ruling: an affine skew painted straight onto the root. Not
   * quite a right angle, one axis breathing wider — the most a background can
   * do on its own, since gradients repeat at a fixed pitch and parallel stays
   * parallel.
   */
  const deskLines = (ink) =>
    `${ruling(ink, S.desk.tilt, S.desk.gap - 8)}, ${ruling(ink, S.desk.tilt + 90 - DESK_SKEW, S.desk.gap - 4)}`;

  /*
   * The real thing: a square grid on its own plane, tipped away from the
   * viewer in actual 3D, so the lines converge toward the horizon the way a
   * sheet on a desk does. This was never possible on the root itself — in the
   * docked layout that is the host application's own <html>, and a transform
   * there hands every fixed element in the app a new containing block — but a
   * dedicated layer transforms nothing but itself.
   *
   * The layer sits at z-index -1 as a child of the root: painted above the
   * root's own background, below the body's — so the page sheet still covers
   * it and only the desk margins show it. Oversized because a tipped plane's
   * corners pull inward; the excess keeps its edges out of the viewport.
   */
  const HAS_3D =
    typeof CSS !== 'undefined' && CSS.supports?.('transform', 'perspective(1px) rotateX(1deg)');
  let deskEl = null;

  function drawDesk(on, ink) {
    const root = document.documentElement;
    if (!on || !HAS_3D) {
      deskEl?.remove();
      deskEl = null;
      if (on) {
        root.style.backgroundImage = deskLines(ink);
        root.style.backgroundAttachment = 'fixed';
      }
      return;
    }
    root.style.backgroundImage = 'none';
    if (!deskEl) {
      deskEl = document.createElement('div');
      deskEl.dataset.testid = 'panel.desk';
      deskEl.dataset.walkdownChrome = '';
      root.appendChild(deskEl);
    }
    deskEl.style.cssText = `position:fixed; left:50%; top:50%; width:320vmax; height:320vmax;
    margin:-160vmax 0 0 -160vmax; z-index:-1; pointer-events:none;
    background-image:${ruling(ink, 0, S.desk.gap)}, ${ruling(ink, 90, S.desk.gap)};
    transform:perspective(${S.desk.depth}px) rotateX(${S.desk.tip}deg) rotate(${S.desk.tilt}deg);`;
  }

  /*
   * The evidence an agent walkdown left behind, shown over the whole desk.
   *
   * Not "screenshots": what a run attaches has not been only pictures for a
   * long time - the agent tier attaches transcripts as a matter of course, and
   * a rule whose only evidence is a .txt was being handed a broken image with a
   * caption under it (n-0241, n-0242). The file was there; the reader simply
   * could not read it.
   */

  /*
   * What a path is, by its extension - which is all we have, since the ledger
   * records keys and not content types.
   *
   * A picture goes in an <img>; anything text-shaped is fetched and shown as
   * text; anything else is a link to the file, because a name you can open
   * beats a picture that will not load. Unknown is deliberately the LINK case
   * and not the image case: guessing "image" is what produced the broken
   * pictures this module exists to stop.
   */
  const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
  const TEXT = /\.(txt|log|json|md|ya?ml|csv|diff|patch)$/i;
  const kindOf = (p) => (IMAGE.test(p) ? 'image' : TEXT.test(p) ? 'text' : 'file');

  let layer$1 = null;
  const evidenceOpen = () => Boolean(layer$1);
  function closeEvidence() {
    layer$1?.remove();
    layer$1 = null;
  }

  /*
   * The evidence itself, over the whole desk.
   *
   * Deliberately NOT a native <dialog showModal()>. When the shell was a
   * manual popover in the browser's top layer, promoting a second element
   * into it from inside the first left the rule list unable to take a wheel
   * event at all (n-0086), and a layer of our own has no need to climb
   * anywhere now. A plain layer inside
   * the same shadow root is a modal by every behaviour that matters here -
   * it covers the surface, it takes the pointer, and Escape closes it.
   */
  function openEvidence(paths) {
    closeEvidence();
    layer$1 = document.createElement('div');
    layer$1.dataset.theme = 'blueprint';
    layer$1.dataset.testid = 'detail.evidence-modal';
    layer$1.style.cssText = `position:fixed; inset:0; z-index:10; pointer-events:auto;
    background:rgba(16,20,30,.78); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);
    display:flex; flex-direction:column; gap:10px;
    align-items:center; justify-content:flex-start; overflow:auto; padding:20px;`;
    const frame = (p, inner) => `<figure class="w-full max-w-4xl" data-evidence="${esc(p)}">
      ${inner}
      <figcaption class="mt-1 inline-block rounded bg-neutral/90 px-1.5 py-0.5 font-mono text-[10.5px] text-neutral-content">${esc(p)}</figcaption>
    </figure>`;
    layer$1.innerHTML = `
    <!-- The head stands on its own ground, and reads above the file names
         under it: bare text over the blurred desk was the one line in the
         modal you could not read (Topher, 2026-09-21, n-0318). -->
    <div class="flex w-full max-w-4xl items-center gap-3 rounded bg-neutral px-3 py-2 text-neutral-content shadow" data-testid="detail.modal-head">
      <span class="text-[13px] font-bold uppercase tracking-widest">Evidence</span>
      <button class="btn btn-xs ml-auto" data-testid="detail.evidence-close">Close</button>
    </div>
    ${paths
      .map((p) => {
        // A picture on a message is served by its own name (n-0096); everything else is an evidence key.
        const href = esc(p.startsWith('attachments/') ? api('/' + p) : api('/evidence/' + p));
        if (kindOf(p) === 'image')
          return frame(
            p,
            `<img src="${href}" alt="${esc(p)}"
        class="w-full rounded border border-base-300 bg-base-100">`,
          );
        if (kindOf(p) === 'text')
          // Same frame the pictures use, so a transcript and a screenshot are
          // one reading rather than two. Filled in below, once fetched.
          return frame(
            p,
            `<pre class="wdp-evidence-text max-h-[70vh] w-full overflow-auto rounded border border-base-300
        bg-base-100 p-2 text-[11.5px] leading-relaxed">Loading…</pre>`,
          );
        return frame(
          p,
          `<a href="${href}" target="_blank" rel="noreferrer"
        class="link link-hover block rounded border border-base-300 bg-base-100 p-2 text-[12px]">Open ${esc(p)}</a>`,
        );
      })
      .join('')}`;
    // The backdrop dismisses, the evidence does not: a click meant for a
    // picture - or a drag meant to select a line of a transcript - must not
    // close the thing it is looking at.
    layer$1.onclick = (e) => {
      if (e.target === layer$1) closeEvidence();
    };
    layer$1.querySelector('[data-testid="detail.evidence-close"]').onclick = closeEvidence;
    D.sr.appendChild(layer$1);

    /*
     * And the text, fetched after the frame is up. A file that will not load
     * says so in its own frame rather than leaving "Loading…" standing: the
     * reader is owed the difference between "slow" and "gone", and the other
     * files on the page are unaffected either way.
     */
    for (const p of paths.filter((x) => kindOf(x) === 'text')) {
      const pre = layer$1.querySelector(`[data-evidence="${CSS.escape(p)}"] .wdp-evidence-text`);
      if (!pre) continue;
      fetch(api('/evidence/' + p))
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status}`))))
        .then((text) => {
          pre.textContent = text;
        })
        .catch((err) => {
          pre.textContent = `Could not read this file (${err.message}). It is still on disk at ${p}.`;
        });
    }
  }

  /*
   * The panel's icons: Phosphor markup, and the one helper that draws it.
   *
   * The markup is inlined rather than fetched because what ships is a single
   * file down two delivery paths — a <script> tag and an extension import — and
   * neither can afford a second request. tools/sync-phosphor.mjs copies the
   * paths for the names we use out of @phosphor-icons/core; everything between
   * the markers is generated, so edit the tool's icon list, not this.
   */

  // --- phosphor:start (generated by tools/sync-phosphor.mjs) ---
  const PHOSPHOR = {
    'bounding-box': w`<path d="M208,96a16,16,0,0,0,16-16V48a16,16,0,0,0-16-16H176a16,16,0,0,0-16,16v8H96V48A16,16,0,0,0,80,32H48A16,16,0,0,0,32,48V80A16,16,0,0,0,48,96h8v64H48a16,16,0,0,0-16,16v32a16,16,0,0,0,16,16H80a16,16,0,0,0,16-16v-8h64v8a16,16,0,0,0,16,16h32a16,16,0,0,0,16-16V176a16,16,0,0,0-16-16h-8V96ZM176,48h32V80H176ZM48,48H80V63.9a.51.51,0,0,0,0,.2V80H48ZM80,208H48V176H80v15.9a.51.51,0,0,0,0,.2V208Zm128,0H176V176h32Zm-24-48h-8a16,16,0,0,0-16,16v8H96v-8a16,16,0,0,0-16-16H72V96h8A16,16,0,0,0,96,80V72h64v8a16,16,0,0,0,16,16h8Z"/>`,
    'caret-down': w`<path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"/>`,
    'chats-circle': w`<path d="M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86ZM62,159.5a8.28,8.28,0,0,0-2.26.32L32,168l8.17-27.76a8,8,0,0,0-.63-6,64,64,0,1,1,26.26,26.26A8,8,0,0,0,62,159.5Zm153.79,28.73L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z"/>`,
    'checks': w`<path d="M149.61,85.71l-89.6,88a8,8,0,0,1-11.22,0L10.39,136a8,8,0,1,1,11.22-11.41L54.4,156.79l84-82.5a8,8,0,1,1,11.22,11.42Zm96.1-11.32a8,8,0,0,0-11.32-.1l-84,82.5-18.83-18.5a8,8,0,0,0-11.21,11.42l24.43,24a8,8,0,0,0,11.22,0l89.6-88A8,8,0,0,0,245.71,74.39Z"/>`,
    'desktop': w`<path d="M208,40H48A24,24,0,0,0,24,64V176a24,24,0,0,0,24,24h72v16H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V200h72a24,24,0,0,0,24-24V64A24,24,0,0,0,208,40ZM48,56H208a8,8,0,0,1,8,8v80H40V64A8,8,0,0,1,48,56ZM208,184H48a8,8,0,0,1-8-8V160H216v16A8,8,0,0,1,208,184Z"/>`,
    'device-mobile': w`<path d="M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z"/>`,
    'frame-corners': w`<path d="M200,80v32a8,8,0,0,1-16,0V88H160a8,8,0,0,1,0-16h32A8,8,0,0,1,200,80ZM96,168H72V144a8,8,0,0,0-16,0v32a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM216,200V56H40V200H216Z"/>`,
    'gear': w`<path d="M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z"/>`,
    'info': w`<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z"/>`,
    'map-pin': w`<path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/>`,
    'warning-fill': w`<path d="M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z"/>`,
  };
  // --- phosphor:end ---
  const icon = (name, cls = 'size-4') =>
    b`<svg class="${cls}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PHOSPHOR[name] ?? A}</svg>`;

  /*
   * The three modes of one window: Walkdown, Boards and Personas (ADR 0018 §7,
   * the panel.modes story).
   *
   * Walkdown is the panel as it always was: the rules beside the app. Boards
   * and Personas take the whole window under the bar. The side panel and the
   * app's frame are hidden for them and never closed, so the page in the frame
   * keeps running and is there, as it was, on the way back.
   *
   * This module owns which mode is chosen, the switcher and the board picker
   * the bar draws, the page under the bar, and each mode's place. It draws a
   * board and a persona only as far as the mode rules need: a board's lanes,
   * hand-offs, marks and pictures, and what a persona's card holds, have rules
   * of their own to come, and nothing here stands in for them.
   */

  const glyph = (body) =>
    b`<svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor"
    stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  /* In the order the list shows them. The lines are the accepted design's. */
  const MODES = [
    {
      id: 'walkdown',
      title: 'Walkdown',
      line: 'The rules, one at a time, beside the app.',
      glyph: w`<rect x="1.75" y="3" width="12.5" height="10" rx="1.5"/><path d="M9.5 3v10"/><path d="M3.9 8.2l1.3 1.3 2.2-2.8"/><path d="M11.2 6.4h1.4M11.2 8.6h1.4"/>`,
    },
    {
      id: 'boards',
      title: 'Boards',
      line: 'Who does what, in the order it happens.',
      glyph: w`<rect x="1.5" y="2.75" width="4.5" height="3.5" rx=".8"/><rect x="5.75" y="9.75" width="4.5" height="3.5" rx=".8"/><rect x="10" y="2.75" width="4.5" height="3.5" rx=".8"/><path d="M1.5 8h13" stroke-dasharray="1.5 1.5"/>`,
    },
    {
      id: 'personas',
      title: 'Personas',
      line: 'Everyone who uses the app, and who they sign in as.',
      glyph: w`<circle cx="6" cy="5.4" r="2.2"/><path d="M2 13c0-2.2 1.8-3.8 4-3.8s4 1.6 4 3.8"/><circle cx="11.6" cy="6.2" r="1.6"/><path d="M11.4 9.5c1.6 0 2.9 1.2 2.9 3"/>`,
    },
  ];
  const modeOf = (id) => MODES.find((m) => m.id === id) ?? MODES[0];

  /** The chosen mode. Walkdown until the blueprint is on screen. */
  const modeNow = () => (S.phase === 'ready' ? modeOf(S.mode).id : 'walkdown');
  const wholeWindow = () => modeNow() !== 'walkdown';

  const boards = () => S.data?.boards ?? [];
  const people = () => S.data?.people ?? { groups: [], personas: [], systems: [], targets: [] };

  // ---- each mode's place ------------------------------------------------------
  /*
   * Where a board was left (which one, its position, its zoom) and how far
   * Personas was scrolled. Kept for the tab, per blueprint, so a reload comes
   * back to it. The address names the mode and the board and nothing finer: a
   * link opens the board, and where the sender had dragged it to is theirs.
   */
  const placeKey = () => `walkdown:modes:${S.BP || S.data?.key || ''}`;
  const blank = () => ({ board: null, views: {}, personas: 0, down: false });
  let place = blank();
  let placeFor = null;

  function readPlace() {
    const key = placeKey();
    if (placeFor === key) return place;
    placeFor = key;
    place = blank();
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (saved && typeof saved === 'object') place = { ...blank(), ...saved };
    } catch {
      /* a tab that keeps nothing starts each mode where it opens */
    }
    return place;
  }

  function keepPlace() {
    try {
      sessionStorage.setItem(placeKey(), JSON.stringify(place));
    } catch {
      /* kept for this page alone, then */
    }
  }

  const HOME_VIEW = { x: 32, y: 32, z: 1 };
  const viewOf = (id) => readPlace().views[id] ?? HOME_VIEW;

  /**
   * The board Boards shows: the one the address named, or the one it was left
   * on, or the blueprint's first. `missing` is an address naming a board the
   * blueprint does not have.
   */
  function boardNow() {
    const all = boards();
    if (S.board) {
      const named = all.find((b) => b.id === S.board);
      return named ? { board: named } : { board: null, missing: S.board };
    }
    const left = all.find((b) => b.id === readPlace().board);
    return { board: left ?? all[0] ?? null };
  }

  // ---- the address --------------------------------------------------------------
  /** Write the mode, and on Boards the board, into an address being built. */
  function modeParams(url) {
    const mode = modeNow();
    if (mode === 'walkdown') {
      url.searchParams.delete('mode');
      url.searchParams.delete('board');
      return;
    }
    url.searchParams.set('mode', mode);
    const { board, missing } = mode === 'boards' ? boardNow() : {};
    if (board || missing) url.searchParams.set('board', board?.id ?? missing);
    else url.searchParams.delete('board');
  }

  /** Take the mode and the board from the address: at boot, and on Back and Forward. */
  function readModeAddress() {
    const q = new URLSearchParams(location.search);
    const mode = q.get('mode');
    S.mode = MODES.some((m) => m.id === mode) ? mode : 'walkdown';
    S.board = S.mode === 'boards' ? q.get('board') || null : null;
  }

  /*
   * A choice of mode or board is a step in the browser's history, so Back
   * returns to the mode before it. Everything else the address says is
   * rewritten in place, as before.
   */
  function stepAddress() {
    try {
      const url = new URL(location.href);
      modeParams(url);
      if (url.href !== location.href) history.pushState(history.state, '', url.href);
    } catch {
      /* an address that cannot be written is left as it was */
    }
  }

  // ---- choosing ---------------------------------------------------------------
  function setMode(id) {
    S.modesOpen = false;
    S.boardsOpen = false;
    S.modeSettingsOpen = false;
    if (modeOf(id).id !== modeNow()) {
      notePlace();
      S.mode = modeOf(id).id;
      // Boards opens where it was left, whatever an old address said.
      if (S.mode === 'boards' && !boards().some((b) => b.id === S.board)) S.board = null;
      stepAddress();
    }
    requestRender();
  }

  function setBoard(id) {
    S.boardsOpen = false;
    notePlace();
    S.board = id;
    readPlace().board = id;
    keepPlace();
    stepAddress();
    requestRender();
  }

  /** Back or Forward landed on another address. */
  function modeFromHistory() {
    notePlace();
    readModeAddress();
    S.modesOpen = S.boardsOpen = S.modeSettingsOpen = false;
    requestRender();
  }

  /** Another blueprint: its boards are not this one's. */
  function forgetBoard() {
    S.board = null;
  }

  function closeModeMenus() {
    if (!S.modesOpen && !S.boardsOpen && !S.modeSettingsOpen) return false;
    S.modesOpen = S.boardsOpen = S.modeSettingsOpen = false;
    requestRender();
    return true;
  }

  // ---- what the bar draws -----------------------------------------------------
  /*
   * The switcher stands where the walkdown name stood, and is named for the
   * mode that is chosen: its icon, then its name. One button, so three modes
   * cost a narrow bar the width of one word (Topher, 2026-11-18).
   */
  function modeSwitcher() {
    const now = modeOf(modeNow());
    return b`<span class="relative shrink-0" data-mode-menu>
    <button type="button" class="btn btn-xs btn-ghost gap-1 px-1.5 font-bold tracking-tight ${S.modesOpen ? 'btn-active' : ''}"
      data-testid="panel.modes" data-mode="${now.id}" aria-haspopup="menu"
      aria-expanded=${String(Boolean(S.modesOpen))} aria-label="Mode: ${now.title}"
      title="${now.title}. Choose another mode."
      @click=${() => {
        S.modesOpen = !S.modesOpen;
        S.boardsOpen = S.modeSettingsOpen = false;
        requestRender();
      }}>${glyph(now.glyph)}<span>${now.title}</span>${icon('caret-down', 'size-3')}</button>
  </span>`;
  }

  /*
   * The switcher's list. Drawn by the bar itself and not inside the switcher:
   * on Walkdown the switcher sits in a group that clips what overflows it, and
   * a list hung from the button was cut off at the bar's own height.
   */
  function modeMenu() {
    const now = modeOf(modeNow());
    return S.modesOpen
      ? b`<div class="modes-pop modes-menu" data-mode-menu role="menu" aria-label="Modes" data-testid="modes.menu">
            ${MODES.map(
              (m) => b`<button type="button" class="row" role="menuitemradio" data-mode="${m.id}"
                aria-checked=${String(m.id === now.id)} @click=${() => setMode(m.id)}>
                ${glyph(m.glyph)}
                <span><span class="name">${m.title}</span><span class="line">${m.line}</span></span>
                <span class="tick" aria-hidden="true">${m.id === now.id ? '✓' : ''}</span></button>`,
            )}
            <p>Boards and Personas take the whole window. The app keeps running underneath, and Walkdown comes back as you left it.</p>
          </div>`
      : A;
  }

  /** Which board this is, where Walkdown names its screen. None to pick, none drawn. */
  function boardPicker() {
    if (modeNow() !== 'boards' || !boards().length) return A;
    const { board, missing } = boardNow();
    return b`<span class="relative min-w-0" data-mode-menu>
    <button type="button" class="btn btn-xs btn-ghost min-w-0 gap-1 px-1.5 font-normal ${S.boardsOpen ? 'btn-active' : ''}"
      data-testid="modes.board-picker" aria-haspopup="listbox" aria-expanded=${String(Boolean(S.boardsOpen))}
      title="Which board this is. Choose another."
      @click=${() => {
        S.boardsOpen = !S.boardsOpen;
        S.modesOpen = S.modeSettingsOpen = false;
        requestRender();
      }}><span class="max-w-56 truncate">${board?.title ?? (missing ? 'Choose a board' : '')}</span>${icon('caret-down', 'size-3')}</button>
    ${
      S.boardsOpen
        ? b`<div class="target-pop" role="listbox" aria-label="This blueprint's boards">
            ${boards().map(
              (b$1) => b`<button class="row" role="option" data-board="${b$1.id}"
                aria-selected=${String(b$1.id === board?.id)} @click=${() => setBoard(b$1.id)}>
                <span class="tick">${b$1.id === board?.id ? '✓' : ''}</span>
                <span><div class="name">${b$1.title}</div><div class="url">${b$1.cards.length} card${b$1.cards.length === 1 ? '' : 's'}</div></span></button>`,
            )}
          </div>`
        : A
    }
  </span>`;
  }

  /*
   * The gear on Boards and Personas. Each mode will have settings of its own;
   * neither has one yet, and the panel says so sooner than draw a dial that
   * turns nothing.
   */
  function modeGear() {
    const now = modeOf(modeNow());
    return b`<span class="relative shrink-0" data-mode-menu>
    <button class="btn btn-xs btn-ghost ${S.modeSettingsOpen ? 'btn-active' : ''}" data-testid="panel.desk-tuner"
      title="Settings for ${now.title}" aria-expanded=${String(Boolean(S.modeSettingsOpen))}
      @click=${() => {
        S.modeSettingsOpen = !S.modeSettingsOpen;
        S.modesOpen = S.boardsOpen = false;
        requestRender();
      }}>${icon('gear', 'size-3.5')}</button>
    ${
      S.modeSettingsOpen
        ? b`<div class="modes-pop" role="dialog" aria-label="Settings for ${now.title}" data-testid="modes.settings">
            <p class="head">${now.title} settings</p>
            <p>${now.title} has no settings yet.</p>
          </div>`
        : A
    }
  </span>`;
  }

  // ---- the page under the bar -------------------------------------------------
  const say = (title, ...lines) =>
    b`<div class="modes-say"><h2>${title}</h2>${lines.map((l) => b`<p>${l}</p>`)}</div>`;

  function paintView(el, v) {
    el.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.z})`;
    el.dataset.x = String(Math.round(v.x));
    el.dataset.y = String(Math.round(v.y));
    el.dataset.zoom = String(Math.round(v.z * 100));
    const pct = D.modePage?.querySelector('[data-zoom-now]');
    if (pct) pct.textContent = `${Math.round(v.z * 100)}%`;
  }

  function moveBoard(id, next) {
    const v = { ...viewOf(id), ...next };
    v.z = Math.min(2, Math.max(0.25, v.z));
    readPlace().views[id] = v;
    const el = D.modePage?.querySelector('[data-board-sheet]');
    if (el) paintView(el, v);
    keepPlace();
  }

  const zoomBy = (id, by) => moveBoard(id, { z: Math.round((viewOf(id).z + by) * 20) / 20 });

  function boardPage() {
    const { board, missing } = boardNow();
    if (missing)
      return say(
        b`There is no board called <code>${missing}</code> here.`,
        "It may have been renamed or removed since the link was made. Choose one of this blueprint's boards.",
        b`<span class="flex flex-wrap justify-center gap-1">${boards().map(
        (b$1) =>
          b`<button class="btn btn-xs btn-outline" @click=${() => setBoard(b$1.id)}>${b$1.title}</button>`,
      )}</span>`,
      );
    if (!board)
      return say(
        'This blueprint has no boards.',
        "A board puts the blueprint's stories in the order people meet them.",
        b`Add one as a file in the blueprint's <code>boards/</code> folder and it opens here.`,
      );
    const down = Boolean(readPlace().down);
    const phases = board.phases.length ? board.phases : [null];
    const drag = { on: false, x: 0, y: 0 };
    return b`<div class="modes-canvas" data-board="${board.id}"
      @pointerdown=${(e) => {
        if (e.target.closest('button')) return;
        drag.on = true;
        drag.x = e.clientX - viewOf(board.id).x;
        drag.y = e.clientY - viewOf(board.id).y;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      @pointermove=${(e) => drag.on && moveBoard(board.id, { x: e.clientX - drag.x, y: e.clientY - drag.y })}
      @pointerup=${() => (drag.on = false)}
      @pointercancel=${() => (drag.on = false)}
      @wheel=${(e) => {
        e.preventDefault();
        const v = viewOf(board.id);
        if (e.ctrlKey || e.metaKey)
          moveBoard(board.id, { z: v.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1) });
        else moveBoard(board.id, { x: v.x - e.deltaX, y: v.y - e.deltaY });
      }}>
      <div class="modes-board ${down ? 'down' : ''}" data-board-sheet aria-label="The board ${board.title}">
        ${phases.map(
          (phase) => b`<section>
            ${phase ? b`<h3>${phase}</h3>` : A}
            ${board.cards
              .filter((c) => !phase || c.phase === phase || (!c.phase && phase === phases[0]))
              .map(
                (c) => b`<article class="${c.story ? '' : 'outside'}" data-card="${c.id}"
                  title="${c.story ?? 'A step outside this blueprint'}">${c.title}</article>`,
              )}
          </section>`,
        )}
      </div>
      <div class="modes-float">
        <span class="pill" title="Which way time runs on the board">
          <span class="opacity-50">Time runs</span>
          <span class="join">
            <button class="btn btn-xs join-item ${down ? 'btn-ghost' : 'btn-active'}" aria-pressed=${String(!down)}
              @click=${() => turn(false)}>Across →</button>
            <button class="btn btn-xs join-item ${down ? 'btn-active' : 'btn-ghost'}" aria-pressed=${String(down)}
              @click=${() => turn(true)}>Down ↓</button>
          </span>
        </span>
        <span class="pill">
          <button class="btn btn-xs btn-ghost btn-square" title="Zoom out" @click=${() => zoomBy(board.id, -0.1)}>−</button>
          <span class="w-10 text-center opacity-60" data-zoom-now>100%</span>
          <button class="btn btn-xs btn-ghost btn-square" title="Zoom in" @click=${() => zoomBy(board.id, 0.1)}>+</button>
          <button class="btn btn-xs btn-ghost" title="Back to where the board opens"
            @click=${() => moveBoard(board.id, HOME_VIEW)}>Reset</button>
        </span>
      </div>
    </div>`;
  }

  function turn(down) {
    readPlace().down = down;
    keepPlace();
    requestRender();
  }

  /*
   * The five marks a story can carry (ADR 0018 §5), in the order a card counts
   * them. Warning yellow is this panel's "waiting on you", as on a rule's glyph.
   */
  const MARKS = [
    ['failing', '✕', 'failing', 'var(--color-error)'],
    ['not-built', '○', 'not built', 'inherit'],
    ['you', '●', 'waiting on you', 'var(--color-warning)'],
    ['agent', '◐', 'waiting on an agent', 'var(--color-info)'],
    ['passing', '✓', 'passing', 'var(--color-success)'],
  ];

  /* The first letters of a title's first two words: who a card is, at a glance. */
  const initials = (title) =>
    String(title)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');

  /* Boards, on this board: one step in the browser's history, as choosing a mode is. */
  function openBoard(id) {
    notePlace();
    S.board = id;
    readPlace().board = id;
    keepPlace();
    setMode('boards');
  }

  function userRow(u, first) {
    return b`<div class="user" data-user="${u.id}">
    <b>${u.title}</b>${first ? b` <i>· default</i>` : A}
    ${u.fixtures.map((k) => b`<br /><code>{fixtures.${k}}</code>`)}
    ${u.targets.map(
      (t) => b`<div class="tg ${t.set ? '' : 'none'}" data-target="${t.target}">
        <span>${t.target}</span><span>${
          t.set
            ? 'has a value'
            : 'no value, so nothing signed in as this user can be walked or pictured there'
        }</span></div>`,
    )}
  </div>`;
  }

  function personaCard(p) {
    const n = p.stories.total;
    return b`<article class="pcard" data-testid="personas.card" data-persona="${p.id}">
    <div class="top"><span class="av" aria-hidden="true">${initials(p.title)}</span>
      <div><b>${p.title}</b>${p.of ? b`<small>of ${p.of}</small>` : A}</div></div>
    ${p.blurb ? b`<p class="blurb">${p.blurb}</p>` : A}
    <dl>
      ${p.uses ? b`<dt>Uses</dt><dd>${p.uses}</dd>` : A}
      <dt>Users</dt>
      <dd data-testid="personas.users">${
        p.users.length
          ? p.users.map((u, i) => userRow(u, i === 0))
          : 'Nobody signs in as this persona.'
      }</dd>
      <dt>Stories</dt>
      <dd data-testid="personas.stories">${
        n
          ? b`${n} ${n === 1 ? 'story' : 'stories'} ${MARKS.filter(([id]) => p.stories[id]).map(
              ([id, mark, words, colour]) =>
                b`<span class="count" data-mark="${id}" style="color:${colour}"
                  title="${p.stories[id]} ${words}">${mark} ${p.stories[id]}</span>`,
            )}`
          : 'none yet'
      }</dd>
      <dt>On boards</dt>
      <dd class="bd" data-testid="personas.boards">${
        p.boards.length
          ? p.boards.map(
              (b$1) => b`<button data-board="${b$1.id}" title="Open the board, following ${p.title}"
                @click=${() => openBoard(b$1.id)}>${b$1.title} →</button>`,
            )
          : b`<span>none yet</span>`
      }</dd>
    </dl>
  </article>`;
  }

  function personasPage() {
    const { groups, personas: all, systems, unread } = people();
    if (unread)
      return say(
        b`This blueprint's personas could not be read.`,
        b`Its storyboard takes them from <code>${unread}</code>, which is not registered on this machine.`,
        b`Register that blueprint here and they are listed. <code>walkdown lint</code> says the same.`,
      );
    if (!all.length && !systems.length)
      return say(
        'This blueprint has no personas.',
        "A persona is someone who uses the app. A story is one persona's, and a board's lanes are the personas of its stories.",
        b`Declare them under <code>personas:</code> in the storyboard and they are listed here.`,
      );
    const named = new Set(groups.map((g) => g.id));
    // Personas of no declared group come first, under no heading: a storyboard with no groups is all of them.
    const loose = all.filter((p) => !named.has(p.group));
    return b`<div class="modes-people">
    <h1>Personas</h1>
    <p class="lede">Everyone who uses the app. A story is one persona's, a screen is signed in as one of its users,
      and a board's lanes are the personas of its stories.</p>
    <p class="key" aria-label="What the marks mean">${MARKS.map(
      ([id, mark, words, colour]) =>
        b`<span data-mark="${id}"><b style="color:${colour}">${mark}</b> ${words}</span>`,
    )}</p>
    ${loose.length ? b`<div class="pgrid loose">${loose.map(personaCard)}</div>` : A}
    ${groups.map(
      (g) => b`<h2 data-testid="personas.group" data-group="${g.id}">${g.title}</h2>
        <div class="pgrid">${all.filter((p) => p.group === g.id).map(personaCard)}</div>`,
    )}
    ${
      systems.length
        ? b`<h2 data-systems>Systems nobody signs in as</h2>
            <div class="sgrid">${systems.map(
              (
                s2,
              ) => b`<article class="scard" data-testid="personas.system" data-system="${s2.id}">
                <span class="sq" aria-hidden="true">${initials(s2.title)}</span>
                <div><b>${s2.title}</b>${s2.outside ? b` <small>(outside)</small>` : A}</div>
              </article>`,
            )}</div>`
        : A
    }
  </div>`;
  }

  /** Note where the mode being left stands, before another takes the page. */
  function notePlace() {
    if (modeNow() === 'personas' && D.modePage) {
      readPlace().personas = D.modePage.scrollTop;
      keepPlace();
    }
  }

  let painted = null;

  /**
   * Show or hide the page, and with it the side panel and the app's frame.
   * Hidden, never removed: a frame taken out of the document loads again when
   * it comes back, and what was typed into it is gone.
   */
  function paintModePage() {
    if (!D.modePage) return;
    const mode = modeNow();
    const whole = mode !== 'walkdown';
    D.modePage.style.display = whole ? '' : 'none';
    if (D.side) D.side.style.visibility = whole ? 'hidden' : '';
    if (D.appFrame) D.appFrame.style.visibility = whole ? 'hidden' : '';
    D.modePage.dataset.mode = mode;
    D.modePage.classList.toggle('scrolls', mode === 'personas');
    if (!whole) {
      painted = null;
      return;
    }
    D$1(mode === 'boards' ? boardPage() : personasPage(), D.modePage);
    if (mode === 'boards') {
      const { board } = boardNow();
      const sheet = D.modePage.querySelector('[data-board-sheet]');
      if (board && sheet) paintView(sheet, viewOf(board.id));
      if (board && readPlace().board !== board.id) {
        readPlace().board = board.id;
        keepPlace();
      }
    }
    // Personas comes back scrolled to where it was left, once, as it is shown.
    if (mode === 'personas' && painted !== 'personas')
      D.modePage.scrollTop = readPlace().personas ?? 0;
    painted = mode;
  }

  /** The page element, built once beside the bar and the side panel. */
  function buildModePage(top) {
    D.modePage = document.createElement('main');
    D.modePage.dataset.testid = 'modes.page';
    D.modePage.dataset.theme = 'blueprint';
    D.modePage.className = 'modes-page text-base-content';
    D.modePage.style.cssText = `position:absolute; top:${top}px; left:0; right:0; bottom:0; display:none; pointer-events:auto; z-index:2;`;
    D.modePage.addEventListener('scroll', () => {
      if (modeNow() !== 'personas') return;
      readPlace().personas = D.modePage.scrollTop;
      keepPlace();
    });
    D.host.appendChild(D.modePage);
  }

  /*
   * Projects: the two-level model, and the screen that asks which one.
   *
   * A PROJECT is a directory somebody imported - normally a repository. A
   * BLUEPRINT is a specification inside one. The panel had only the second word
   * for both, which is how "project" came to mean a blueprint everywhere in the
   * payload while meaning a repository everywhere in conversation (ADR 0001 §2).
   *
   * The modal here is the one screen for every case where the address cannot
   * decide on its own: nothing claims this page, several projects do, or there
   * is no page to route from at all because you are looking at the server's own
   * root. One screen rather than three, because they are one question - which
   * project am I working in - and three screens asking it were three places for
   * the answer to differ (ADR 0001 §7).
   */

  /** Which project a listed blueprint belongs to, by id. Server-supplied. */
  const projectIdOf = (bp) => bp?.project?.id ?? null;

  /** The blueprints this server holds for one project, in payload order. */
  const blueprintsOf = (id) => S.blueprints.filter((bp) => projectIdOf(bp) === id);

  /**
   * The projects this server holds, each with its blueprints and whichever of
   * them claim the page under review.
   *
   * Grouped here rather than by the server because the server answers two
   * questions - what it holds, and who claims an address - and the join between
   * them is the panel's own business.
   */
  function projectsHeld() {
    const byId = new Map();
    for (const bp of S.blueprints) {
      const id = projectIdOf(bp) ?? bp.key ?? bp.id;
      if (!byId.has(id))
        byId.set(id, { id, root: bp.project?.root ?? null, blueprints: [], claims: [] });
      const row = byId.get(id);
      row.blueprints.push(bp);
      if (S.claimants.some((m) => m.key === bp.key)) row.claims.push(bp);
    }
    return [...byId.values()];
  }

  /** Matching projects first; the rest keep the order the server listed them in. */
  const rankedProjects = () => {
    const all = projectsHeld();
    return [...all.filter((p) => p.claims.length), ...all.filter((p) => !p.claims.length)];
  };

  /*
   * What a person can do from here that is not "pick one of these". Two
   * commands and a sentence each, and they sit ABOVE the list on purpose: a
   * machine with twenty projects would push them off the bottom of the screen,
   * and they are the whole answer for somebody whose project is not listed yet
   * (Topher, 2026-09-09).
   *
   * Neither ever runs from the browser. `init` and `import` write to a person's
   * disk and to their personal config, and a button here would be walkdown
   * adopting a directory on the strength of a click in a web page
   * (ownership.writes.spec-never-implementation, ADR 0001 §4).
   */
  function commands(here) {
    return b`
    <div class="flex flex-col gap-3 border-b border-base-300 px-4 py-3" data-testid="project.commands">
      ${
        here
          ? b`<div class="flex flex-col gap-1.5">
              <p class="text-[11px] uppercase tracking-wider opacity-50">Make this page reviewable</p>
              <p class="text-[12.5px] leading-relaxed opacity-70">Add its address to a blueprint's
                storyboard as a screen's <span class="font-mono text-[11px]">app</span> path, or as a
                target's <span class="font-mono text-[11px]">base_url</span> — then walkdown knows
                this page is part of that blueprint.</p>
              <code class="rounded-box bg-base-200 px-2 py-1.5 text-[11px] break-all"
                >walkdown claims --url ${here}</code>
              <p class="text-[11px] leading-relaxed opacity-50">says which blueprints, if any, claim
                an address today.</p>
            </div>`
          : A
      }
      <!-- Starting comes first and reads as starting (n-0265): "or bring a
           project in" as the opening header read as the second half of a
           sentence nobody had begun. Choosing an existing one is its own
           header, over the list. -->
      <div class="flex flex-col gap-1.5" data-testid="project.new">
        <p class="text-[11px] uppercase tracking-wider opacity-50">${here ? 'Or start a project' : 'Start a project'}</p>
        <code class="rounded-box bg-base-200 px-2 py-1.5 text-[11px]">walkdown blueprints new</code>
        <p class="text-[11px] leading-relaxed opacity-50">starts a blueprint in the repository you are
          in. A repository that already has one joins this machine with
          <span class="font-mono">walkdown blueprints import &lt;path&gt;</span>. Both are commands you run —
          walkdown never adopts a directory from a browser.</p>
      </div>
    </div>`;
  }

  /**
   * The project modal. Drawn over everything, including the panel, because
   * until this is answered there is nothing behind it worth reading.
   *
   * The backdrop is a BLUR and nothing else. It was `bg-base-300/70` until
   * n-0276, which painted nothing at all - the scrim renders outside the
   * panel's themed subtree, so `--color-base-300` resolved empty, the
   * `color-mix()` was invalid at computed-value time, and the declaration was
   * dropped in silence. `backdrop-filter` depends on no custom property, so it
   * paints from exactly where the dim could not, and a blur says "suspended"
   * without a dim's cost of hiding what is behind it. At walkdown's own root
   * (`here` null) there is no frame, panel or bar behind the modal - only the
   * desk ruling - and the blur is skipped so the ruling stays crisp rather
   * than softening into blotches (n-0303).
   *
   * @param {{ here: string|null, closable: boolean }} opts
   */
  function projectModal({ here, closable }) {
    const rows = rankedProjects();
    const claimed = S.claimants.length;
    const projects = rows.filter((p) => p.claims.length).length;
    /*
     * Counted in both dimensions, since the count is the reason the question
     * is being asked. "1 blueprints claim this page, in more than one project"
     * was one number read as the other (n-0283).
     */
    const why =
      claimed === 0
        ? 'No blueprint claims this page.'
        : claimed === 1
          ? '1 blueprint claims this page.'
          : `${claimed} blueprints claim this page, in ${projects > 1 ? 'more than one project' : 'one project'}.`;
    return b`
    <div class="absolute inset-0 ${here === null ? '' : 'backdrop-blur-sm'}" @click=${(e) => closable && fire(e.currentTarget, 'close-projects')}></div>
    <div class="absolute left-1/2 top-12 flex max-h-[80vh] w-[min(560px,92vw)] -translate-x-1/2 flex-col
                overflow-hidden rounded-box border border-primary/45 bg-base-100 text-base-content shadow-2xl"
         data-theme="blueprint" data-testid="project.modal">
      <div class="flex items-start gap-3 px-4 pt-3.5 pb-2.5">
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div class="text-[15px] font-semibold">Which project?</div>
          ${
            here
              ? b`<p class="break-all font-mono text-[11px] opacity-55" data-testid="project.address">${here}</p>
                <p class="text-[12px] leading-relaxed opacity-60" data-testid="project.why">${why}</p>`
              : b`<p class="text-[12px] leading-relaxed opacity-60" data-testid="project.why">There is no page
                  to route from here — this is walkdown's own server. Pick what you are working on.</p>`
          }
        </div>
        ${
          closable
            ? b`<button class="btn btn-ghost btn-xs" data-testid="project.close"
                @click=${(e) => fire(e.currentTarget, 'close-projects')}>Close</button>`
            : A
        }
      </div>
      ${commands(here)}
      ${
        rows.length
          ? b`<p class="px-4 pt-3 pb-1 text-[11px] uppercase tracking-wider opacity-50" data-testid="project.choose">Or choose an existing project</p>
            <div class="min-h-0 flex-1 overflow-y-auto" data-testid="project.list">${rows.map(
              (p) => b`
              <button class="block w-full border-b border-base-300 px-4 py-2.5 text-left last:border-b-0 hover:bg-base-200"
                data-project="${p.id}" ?data-claims=${p.claims.length > 0}
                @click=${(e) => fire(e.currentTarget, 'pick-project', { id: p.id })}>
                <span class="flex items-center gap-2">
                  <span class="text-[13px] font-semibold ${p.id === S.project ? 'text-primary' : ''}">${p.id}</span>
                  ${
                    p.claims.length
                      ? b`<span class="badge badge-primary badge-xs" data-testid="project.claims"
                          >claims this page</span>`
                      : A
                  }
                  <span class="ml-auto shrink-0 text-[11px] opacity-45">${p.blueprints.length} blueprint${
                    p.blueprints.length === 1 ? '' : 's'
                  }</span>
                </span>
                ${
                  p.claims.length
                    ? b`<span class="mt-0.5 block text-[11.5px] leading-snug opacity-65">via ${p.claims
                        .map((b) => b.name)
                        .join(', ')}</span>`
                    : A
                }
                ${
                  p.root
                    ? b`<span class="mt-0.5 block font-mono text-[10.5px] opacity-35">${p.root}</span>`
                    : A
                }
              </button>`,
            )}</div>`
          : b`<p class="px-4 py-4 text-[12.5px] opacity-45" data-testid="project.none">This server holds no
              projects. Import one above.</p>`
      }
    </div>`;
  }

  /*
   * The Rules tab: the rail of rules, the box that filters it, and the marks
   * that say where each rule stands.
   */

  /**
   * Where a rule stands, in a sentence, for the row's own title.
   *
   * This used to also pick a GLYPH - □ designed, ✍︎ approved, ✎︎ refining, ○
   * built-unverified - drawn alone in the space a built rule fills with three
   * marks. That second display mode was the whole trouble: a lone yellow □ in a
   * column of ✓✓● read as an alarm about a rule whose only sin was not being
   * built yet, and the two pencils were indistinguishable at 12px anyway.
   *
   * There is one language now (see tierMarks). Lifecycle is not a mark of its
   * own; it is what the strip already says - nothing filled is designed, half a
   * dot is approved, owed glyphs are built-but-unwalked, all filled is verified.
   * So this returns only the words, and the shapes are somebody else's job.
   */
  function ruleWhy(row, mine) {
    if (row.verdict === 'pass') return 'verified';
    if (row.verdict === 'fail') return 'failing — the build was rejected';
    if (!row.built) {
      if (row.signoff === 'refining') return 'refining — sent back for spec rework';
      if (row.signoff === 'approved') return 'approved — spec signed off, awaiting build';
      return `designed — awaiting ${mine ? 'your ' : ''}sign-off`;
    }
    return mine ? 'built — awaiting your walkdown' : 'built — awaiting verification';
  }

  /*
   * The search box over the rule list.
   *
   * It is drawn OUTSIDE the scrolling wrapper, as a sibling above it, which is
   * the whole of the trick. `position: sticky` is the reflex here and it is
   * the wrong tool: the pane itself is what scrolls, so a sticky child sticks
   * to a scrollport that is moving with it, and the box either rides away or
   * needs a second scroller underneath it to have something to stick to. A
   * column with a fixed head and a growing body says the same thing with no
   * stacking, no offsets, and nothing to go wrong when the list is short.
   */
  function searchBox() {
    return b`<div class="shrink-0 border-b border-base-300 px-3.5 py-2">
    <input id="wdp-search" type="search" data-testid="panel.rules-search"
      class="input input-xs w-full" spellcheck="false" autocomplete="off"
      aria-label="Search rules" placeholder="Search rules…" value="${S.ruleQuery}"
      @input=${(e) => {
        S.ruleQuery = e.currentTarget.value;
        paintRules();
      }}
      @keydown=${(e) => {
        // Escape clears the box rather than reaching the page behind it, where
        // it would end pin mode and leave the list still filtered.
        if (e.key !== 'Escape' || !S.ruleQuery) return;
        e.stopPropagation();
        S.ruleQuery = '';
        e.currentTarget.value = '';
        paintRules();
      }}>
  </div>`;
  }

  /*
   * Which rules a query leaves standing.
   *
   * Matching is over three fields, and the choice is deliberate: the group
   * heading (the story id, which carries its feature as its first segment), the
   * rule id, and the rule's statement. So "panel" reaches every rule in the
   * panel feature because every story under it is named for it; "panel.rules"
   * reaches that story alone; and words nobody put in an id - "scroll",
   * "ghost" - still find the rule, because the statement is the part of a rule
   * written for people to read.
   *
   * A heading matching takes its whole group with it. A rule matching brings
   * only itself, but its headings are drawn anyway by the grouping below,
   * because a filtered list that loses the hierarchy stops saying where anything
   * lives.
   *
   * The screen is a heading too now, and searchable as one: typing a screen's
   * name gives you every rule judged on it. That is the question the grouping
   * invites, and a heading you can see but not search for reads as broken.
   */
  const matchesQuery = (s, q) =>
    String(s ?? '')
      .toLowerCase()
      .includes(q);
  function matchingRows() {
    const q = S.ruleQuery.trim().toLowerCase();
    if (!q) return S.data.rows;
    const groups = new Set(S.data.rows.map((r) => r.story).filter((story) => matchesQuery(story, q)));
    const screens = new Set(
      (S.data.storyboard ?? [])
        .filter((sc) => matchesQuery(sc.title, q) || matchesQuery(sc.id, q))
        .map((sc) => sc.id),
    );
    return S.data.rows.filter(
      (row) =>
        groups.has(row.story) ||
        screens.has(screenIdOf(row)) ||
        matchesQuery(row.rule, q) ||
        matchesQuery(row.statement, q),
    );
  }

  /*
   * The marks a BUILT rule wears: checks, then agent, then who has accepted it.
   * A rule verified by one tier and a rule verified by all of them both used to
   * read as a single ✓, which hid the thing worth seeing - how much of the
   * ledger is actually standing behind a green rule.
   *
   * The first two are machine results and stay glyphs. The third used to be a
   * glyph too - the human TIER - and is now a stack of dots, one per role,
   * because acceptance is a set of PEOPLE and "somebody signed" was never the
   * question. See signoffStack below.
   *
   * Every built rule, not only the verified ones. A rule reaches 'verified'
   * only when every tier it asks for holds a current pass, so on a verified
   * rule these marks can be nothing but green or grey - the red, the open
   * circle and the tilde were unreachable, and they are the ones that answer
   * the question the row is here to answer: which tiers is this rule missing.
   * A rule that is not built at all has no tiers to report and keeps its
   * lifecycle shape.
   *
   * Same vocabulary as the detail pane's evidence rows, so the panel says one
   * thing in one language: shape carries what happened, colour carries whether
   * it is owed. Grey · is "this rule never asked for that tier". The two
   * in-between states keep their own shapes rather than borrowing either end -
   * ○ for a tier that is required and has never run, ~ for a pass whose
   * statement has since moved - both in warning yellow when the rule is
   * waiting on YOU, quiet otherwise. Colour carries ownership here exactly as
   * it does for the single lifecycle glyph (panel.rules.lifecycle-legible),
   * and the shape carries what happened either way, so a tier nobody has run
   * is never read as one the rule never asked for.
   */
  const TIER_MARK = {
    pass: ['✓', 'text-success', 'passed'],
    fail: ['✗', 'text-error', 'failed'],
    stale: ['~', 'text-warning', 'stale — it passed, then the statement moved'],
    never: ['○', 'text-warning', 'required, but no run has touched it'],
    /*
     * `skipped` had the dash too, on the argument that it and `na` are the same
     * news to somebody scanning. An agent walkdown disagreed and was right
     * (n-0122): one glyph for two states meant the legend had to pick which one
     * to explain, and whichever it picked was a wrong answer for the other. A
     * run that went past this rule is not the same as a rule that never asked -
     * the first might run tomorrow.
     */
    skipped: ['⋯', 'opacity-40', 'skipped — a run went past this rule'],
    blocked: ['⊘', 'text-warning', 'blocked'],
    /*
     * The two ways a tier can have no verdict coming. They were one dot for a
     * while and that was too quiet to be worth drawing: at 12px a dot says
     * nothing at all, and it said the same nothing for both states.
     *
     * `unbuilt` is a tier with nothing to judge yet, and it wears a grey tick:
     * the rule is not waiting on this tier, and the shape it will eventually
     * wear is already the shape it wears now. `na` is a tier the rule has
     * declared it cannot honestly have, and it wears a dash: a line through
     * where a verdict would go, which is what an excuse is.
     */
    unbuilt: ['✓', 'opacity-25', 'nothing to judge yet — the rule is not built'],
    na: ['–', 'opacity-30', 'not applicable — this rule does not ask for it'],
  };

  /*
   * The checks tier is per target, and the marks are per rule, so the targets
   * have to come down to one state. Worst-news-first, the way the verdict
   * itself aggregates: a rule that fails anywhere has not passed.
   */
  function checksTier(row) {
    const states = (S.data?.targets ?? Object.keys(row.cells ?? {}))
      .map((t) => row.cells?.[t]?.state)
      .filter((state) => state && state !== 'na');
    if (!states.length) return 'na';
    for (const worse of ['fail', 'blocked', 'never', 'stale', 'skipped'])
      if (states.includes(worse)) return worse;
    return states.every((state) => state === 'pass') ? 'pass' : 'never';
  }

  /** Tier states that are work somebody still owes, rather than settled news. */
  const TIER_OWED = new Set(['never', 'stale', 'blocked']);

  /*
   * A stale mark has two causes now, and saying the wrong one is worse than
   * saying nothing: a verdict goes stale when the rule's wording moves under it,
   * and it goes stale when a sweep asks for the whole tier to be earned again.
   * The cell says which - a swept cell carries the marker's id - so the mark can
   * name the reason instead of guessing at the commoner one.
   */
  const whyStale = (cell) =>
    cell?.sweptBy
      ? `stale — a sweep asked for this tier again (${cell.sweptBy})`
      : TIER_MARK.stale[2];

  /*
   * And a third thing a cell can be: a pass that predates the fix claimed on its
   * rule. Not stale - the verdict was earned and stands - but it cannot have seen
   * the fix, and a green tick that says nothing about that is how n-0195 came to
   * be queued to a person for acceptance while nothing had judged it at all.
   */
  const preFix = (cell) =>
    `passed — but ${cell.unjudgedFix.thread} claims a fix newer than this verdict, and nothing has judged it since`;

  const tierSay = (state, cell) =>
    state === 'stale'
      ? whyStale(cell)
      : cell?.unjudgedFix
        ? preFix(cell)
        : (TIER_MARK[state] ?? TIER_MARK.na)[2];

  /*
   * Who has to accept a rule, and where each of them sits.
   *
   * A fixed slot per role, top to bottom, so the stack reads by POSITION and
   * colour is only a confirmation: product on top because it is the more final
   * signature, eng at the bottom because it is the one everything else stands
   * on, and any other role a team names in between - which is also the order
   * signoffList declares them in, eng last. Sorting is stable, so two middle
   * roles keep the order the rule wrote them in.
   *
   * The tints are a map keyed by role rather than a branch, because custom
   * roles are coming and a team adding "design" should be a line of data. A
   * role nobody has tinted draws in the panel's own ink instead of failing.
   */
  const ROLE_TINT = { eng: 'text-blue-400', product: 'text-purple-400' };
  const ROLE_RANK = { product: 0, eng: 2 };
  const stackOrder = (acceptance) =>
    [...(acceptance ?? [])].sort((a, b) => (ROLE_RANK[a.role] ?? 1) - (ROLE_RANK[b.role] ?? 1));

  /*
   * What each acceptance state says, in the tooltip's words. `signed` is the
   * built thing; `approved` is the wording only, which is a real answer to a
   * question nobody has built yet and not a half-hearted signature.
   */
  const SIGN_SAY = {
    signed: 'signed the build',
    approved: 'approved the wording, not the build',
    'sent-back': 'sent it back — not yet',
    stale: 'signed an older wording',
    none: 'has not signed',
  };

  /*
   * One role's slot. Every shape is legible at 5px, which rules out most of
   * the obvious ideas - a dashed ring is mush at this size and a faded disc is
   * hard to tell from a ring - so the four states differ by FILL and SIZE:
   *
   *   signed    a solid disc: their name is on the built thing
   *   approved  half a disc, filled from the bottom: half a signature, because
   *             approving the wording is not accepting the build
   *   stale     a hollow ring around a point: the signature is still there but
   *             no longer covers what the rule says, so it has pulled back from
   *             the edge without vanishing
   *   none      an outline ring: the slot is there and empty
   *   sent-back a red ✗, not a dot - somebody looked and disagreed, which is
   *             the one thing on this strip that is not an absence
   *
   * Stale was a smaller solid disc first, and that was wrong. Size alone needs
   * a neighbour to be read against, and the common case is one dot with nothing
   * beside it - so a stale signature read as a signature, which is the exact lie
   * `status.derived.stale-never-passes` exists to forbid. The ring differs from
   * a solid disc in kind, not degree, and needs no reference to be seen.
   *
   * The half fill and the ring's centre are inline gradients rather than
   * classes: each is one declaration used in one place, and a two-tone 5px box
   * is not something the utility vocabulary has a name for.
   */
  function signoffDot(a, mine) {
    const tint = ROLE_TINT[a.role] ?? 'text-base-content';
    if (a.state === 'sent-back')
      return b`<span class="text-[8px] leading-none text-error">✗</span>`;
    const shape =
      {
        signed: 'size-[6px] bg-current',
        approved: 'size-[6px] border border-current',
        stale: 'size-[6px] border border-current',
      }[a.state] ?? 'size-[6px] border border-current';
    // lit binds attribute VALUES, not attribute pairs, so the inline gradient
    // is a bound style value and `nothing` withholds the attribute entirely.
    const fill =
      {
        approved: 'background:linear-gradient(to top, currentColor 50%, transparent 50%)',
        stale: 'background:radial-gradient(currentColor 0 1.25px, transparent 1.25px)',
      }[a.state] ?? A;
    // Owed slots dim when the rule is not waiting on you, exactly as the tier
    // glyphs beside them do — the strip has one language for "your turn".
    const dim = a.state !== 'signed' && !mine ? ' opacity-60' : '';
    return b`<span class="block rounded-full ${shape} ${tint}${dim}" style=${fill}></span>`;
  }

  /*
   * Three slots is what fits beside a 12px glyph. A rule naming more roles than
   * that keeps the two that carry the most - product on top, eng at the bottom -
   * and collapses everything between them into a +N, which the tooltip then
   * spells out in full. Dropping from the middle rather than the end keeps the
   * two fixed slots fixed, which is the whole reason the stack reads.
   */
  /*
   * The signatures are a grid two dots tall (n-0118, Topher 2026-09-18): two
   * roles are one column, three or four are two columns, and only as many
   * dots as there are roles. An odd last dot spans both rows and sits centred
   * on the right, so three read as a triangle rather than as a column with a
   * hole. Columns flow first, so the strip never grows taller than two dots
   * and the eye can run down a list of ninety rules.
   */
  function signoffStack(acceptance, mine) {
    const all = stackOrder(acceptance);
    if (!all.length) return A;
    const cols = Math.ceil(all.length / 2);
    const lone = all.length % 2 === 1;
    return b`<span class="grid shrink-0 grid-flow-col grid-rows-2 items-center justify-center gap-x-[3px]"
    data-testid="panel.rule-signoff" data-signoff="${all.map((a) => `${a.role}:${a.state}`).join(' ')}"
    data-columns="${cols}"
    >${all.map(
      (a, i) =>
        b`<span class="flex h-[9px] w-[9px] items-center justify-center ${
          lone && i === all.length - 1 ? 'row-span-2' : ''
        }">${signoffDot(a, mine)}</span>`,
    )}</span>`;
  }

  /*
   * ONE tooltip for the whole strip, not one per mark.
   *
   * Six little native tooltips said six unrelated things and never the sentence
   * a reader actually wants — where does this rule stand. So the strip is the
   * hover target and the bubble answers for every tier and every role at once,
   * naming the signer where the ledger knows it.
   *
   * daisyUI rather than a title attribute, for the reason the footer counts use
   * one (n-0091): a native tooltip cannot hold four lines of explanation, and
   * the panel already says these words this way. It opens to the RIGHT because
   * the strip sits on the left edge of a pane as wide as the whole panel -
   * there is 340px of room that way and 14px the other, and a bubble opening up
   * or down would be centred on that same 14px. Kept to short lines anyway:
   * this one is read at a glance, on the way past.
   */
  function stripTip(tiers, acceptance) {
    const cells = tiers.map(([kind, state, cell]) => [kind, tierSay(state, cell)]);
    const signs = stackOrder(acceptance).map((a) => [
      a.role,
      `${SIGN_SAY[a.state] ?? a.state}${a.actor ? ` · ${a.actor}` : ''}${
      a.created ? ` · ${MSG.ago(a.created)}` : ''
    }`,
    ]);
    const line = ([label, said]) =>
      b`<span class="opacity-60">${label}</span><span>${said}</span>`;
    /*
     * z-20 clears the sticky screen band, which sits at z-10.
     *
     * This is the second time a z-index has been put on this bubble. The first
     * was wrong - it was fixing a fade caught mid-transition by a screenshot,
     * and measuring it at daisyUI's own z-index of 2 showed the bubble opaque
     * and on top. Nothing had changed by the time it came out again.
     *
     * What changed is the band, which sits at z-10. The row directly under it is
     * the one row whose tooltip extends up behind it, and at daisyUI's z-index
     * the band clips the bubble's first line off.
     *
     * Confirmed by looking, not by elementFromPoint - the bubble carries
     * `pointer-events: none`, so that call reports whatever is behind it and
     * would have said "covered" whichever z-index was set. Two screenshots of
     * the same hover, one at z-2 and one at z-20, are what settled it.
     */
    return b`<span class="tooltip-content z-20 w-60 whitespace-normal text-left text-[11px] leading-snug"
    data-testid="panel.rule-tiers-tip"><span class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">${cells.map(
      line,
    )}${
      signs.length
        ? b`<span class="col-span-2 mt-0.5 opacity-40">accepted by</span>${signs.map(line)}`
        : A
    }</span></span>`;
  }

  /**
   * @param {object} row
   * @param {boolean} [mine]
   * @param {{ tipDown?: boolean }} [opts] `tipDown`: the bubble hangs from the
   *   strip's top edge instead of centring on it. For the rule detail, where
   *   the strip is the first thing in a scrolling pane: centred, the bubble's
   *   top rows ran up out of the pane and under the Recording-as strip (n-0307).
   */
  function tierMarks(row, mine = false, opts = {}) {
    /*
     * An unbuilt rule has the same three slots as any other, both evidence
     * tiers reading "nothing to judge yet". It is not that the tiers are
     * absent - they are owed by the BUILD, which does not exist, and saying so
     * in the same three positions is what lets the eye run down the column.
     */
    /*
     * `unbuilt` stands in only for a tier that has NEVER run. Blanketing both
     * tiers with it the moment a rule was unbuilt threw away real news: a rule
     * can be unbuilt and still carry an agent run that came back blocked, and
     * that run is the reason it is not built. What the strip owes an unbuilt
     * rule is "nothing has judged this, and nothing could have" - which is what
     * `never` means here - not silence about what did happen.
     */
    const quiet = (state) => (!row.built && state === 'never' ? 'unbuilt' : state);
    const tiers = [
      ['checks', quiet(checksTier(row)), null],
      ['agent', quiet(row.agent?.state ?? 'na'), row.agent],
    ];
    // title="" is not a leftover: the row around this is a button carrying its
    // own native title, and a native tooltip is inherited from the nearest
    // ancestor that has one. An empty title stops that here, so hovering the
    // strip opens the strip's bubble and nothing else.
    // daisyUI's own placement variables, so the bubble keeps its side and
    // only its vertical anchor moves.
    const hang = opts.tipDown ? '--tt-inset:0 auto; --tt-trans:0; --tt-tail-inset:.35rem auto' : '';
    return b`<span class="tooltip tooltip-right flex w-13 shrink-0 items-center justify-center gap-0.5 text-[12px] leading-none"
    title="" style="${hang}" data-testid="panel.rule-tiers" data-tiers="${tiers.map((t) => `${t[0]}:${t[1]}`).join(' ')}"
    >${stripTip(tiers, row.acceptance)}${tiers.map(([, state, cell]) => {
      const [glyph, cls] = TIER_MARK[state] ?? TIER_MARK.na;
      // The panel's version of the terminal's star: the tick stays a tick,
      // because the pass is real, and it is warning-coloured because something
      // is owed on it. The tooltip says which of the two warnings it is.
      const paint = cell?.unjudgedFix ? 'text-warning' : cls;
      return b`<span class="inline-block w-4 text-center ${
        TIER_OWED.has(state) && !mine ? 'opacity-60' : paint
      }">${glyph}</span>`;
    })}${signoffStack(row.acceptance, mine)}</span>`;
  }

  /*
   * The header a screen's rules sit under.
   *
   * It carries the same icon the bar's screen picker does, because they name the
   * same thing and a reviewer should not have to learn that twice. The title is
   * allowed to wrap: a storyboard title says what state it is - "Rule detail
   * (state - open a rule on the Rules tab)" - and truncating that to an ellipsis
   * in a 384px rail throws away the half that distinguishes it.
   *
   * `data-screen-group`, not `data-screen`: the bar's screen picker already owns
   * that attribute, and giving it a second meaning in the list made
   * `[data-screen="rule-detail"]` resolve to a heading nobody could click
   * instead of the option it was written for.
   *
   * Sticky to the top of the list's own scrollport, so the screen you are
   * reading rules for is named however far down the group you are - forty-two
   * rules hang off the review page, and the heading scrolled away long before
   * you stopped needing it. The fill is opaque for the same reason: a
   * translucent band with rows sliding under it is unreadable exactly when it
   * is doing its job.
   */
  function screenHeader(id) {
    const sc = screenById(id);
    const title = sc ? (sc.title ?? sc.id) : id;
    return b`<div class="sticky top-0 z-10 flex items-start gap-2 border-b border-t border-base-300 bg-base-200 px-3.5 py-3 first:border-t-0"
    data-testid="panel.rules-screen" data-screen-group="${id ?? ''}">
    <span class="mt-0.5 shrink-0 ${id ? 'text-primary' : 'opacity-30'}">${icon('frame-corners', 'size-3.5')}</span>
    <span class="min-w-0 text-[12.5px] font-semibold leading-snug">${title || 'No screen'}${
      id ? A : b`<span class="ml-1.5 font-normal opacity-40">judged without looking</span>`
    }</span>
  </div>`;
  }

  /** One rule, as the rail draws it. */
  function ruleRow(row) {
    const mine = needsYou(row.rule);
    /*
     * A verdict picked this sitting is the one thing that still draws its own
     * mark instead of the strip, and deliberately: it is not in the ledger
     * yet. Standing outside the strip's vocabulary is how the row says the
     * judgment is yours and unfiled.
     */
    const picked = S.session?.verdicts[row.rule];
    const why = picked ? 'judged this session' : ruleWhy(row, mine);
    // What kind of ask, in a word: asks, fixed, sign or walk (ADR 0006 §4).
    const owes = mine && !picked ? askOf(row) : '';
    const thr = threadsFor(row.rule).length;
    /*
     * Two right-hand columns, always drawn, even when empty. What you owe and
     * how much is being said about a rule are different questions, and run
     * together in one warning-yellow string they read as one word - "walk 2"
     * looked like a quantity of walking. Fixed widths so both answers stack
     * into columns you can run an eye down; the thread count in plain ink at
     * half strength, because it is context rather than a claim on you. The
     * owed word is a badge in the colour of its kind of ask (ASK), so which
     * act the walk will take on the rule reads before the word does.
     */
    return b`<button class="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-[14px] hover:bg-base-200"
      data-rule="${row.rule}" title="${row.rule} — ${why}"
      @click=${(e) => fire(e.currentTarget, 'open-rule', { rule: row.rule })}>
      ${
        picked
          ? b`<span class="w-11 shrink-0 text-center ${
              {
                pass: 'text-success',
                fail: 'text-error',
                approved: 'text-success',
                refining: 'text-warning',
                skipped: 'opacity-50', // set aside, not judged
              }[picked]
            }">${{ pass: '✓', fail: '✗', approved: '✍︎', refining: '✎︎', skipped: '↷' }[picked]}</span>`
          : tierMarks(row, mine)
      }
      <span class="truncate">${shortName(row)}</span>
      <span class="ml-auto flex shrink-0 items-center gap-2 text-[11.5px] font-semibold">
        <span class="flex w-12 justify-end">${
          owes
            ? b`<span class="badge badge-xs ${ASK[owes][0]} font-semibold uppercase tracking-wide" data-ask="${owes}" title="${ASK[owes][1]}">${owes}</span>`
            : A
        }</span>
        <span class="w-7 text-right font-normal text-base-content/45">${thr ? `${thr}⚑` : ''}</span>
      </span>
    </button>`;
  }

  /*
   * The rail: screens, then the stories on them, then the rules.
   *
   * Grouping by story alone put `invites.batch` and `invites.list` next to each
   * other and never said where either was judged - so the reviewer held the
   * mapping from feature to screen in their head, on the one screen where it
   * matters most. The screen is the heading now, and the story keeps only what
   * the screen does not already say.
   */
  function listPane() {
    if (!S.data.rows.length)
      return b`<p class="p-3.5 text-[13.5px] opacity-40">No rules in this blueprint.</p>`;
    const rows = matchingRows();
    if (!rows.length)
      return b`<p class="p-3.5 text-[13.5px] opacity-40" data-testid="panel.rules-empty">No rule matches ${S.ruleQuery.trim()}.</p>`;
    return groupedRows(rows).map((group) => {
      const labels = storyLabels(group.stories.map((g) => g.story));
      return b`${screenHeader(group.screen)}${group.stories.map(
      ({ story, rows: within }) =>
        b`<div class="px-3.5 pb-1 pt-2.5 ${LBL}" data-story="${story}">${labels.get(story)}</div>
          ${within.map((row) => ruleRow(row))}`,
    )}`;
    });
  }

  /*
   * Filtering repaints the LIST and nothing else. A full render() would work -
   * the caret is put back either way - but the filter has to feel like the
   * letters are doing the work, and rebuilding the bar, the tabs and two other
   * panes on every keystroke is a lot of work to do behind a caret. Repainting
   * one element never touches the input, so there is no caret to restore and
   * no chance of restoring it a frame late.
   */
  /*
   * Filtering used to repaint the list element alone, because a wholesale
   * innerHTML render behind every keystroke would eat the caret. Under lit the
   * full render is a diff - the search box is the same element afterwards, so
   * the caret never moves - and rendering the list separately would put two
   * template managers on one container, which lit does not allow twice.
   */
  function paintRules() {
    requestRender();
    const list = D.host.querySelector('.wdp-list');
    if (list) list.scrollTop = 0; // a filtered list is a new list; showing its middle is not helpful
  }

  /*
   * The legend: what every mark on the rail means, in one hover.
   *
   * Built FROM the same maps the rail draws from - TIER_MARK for the glyphs,
   * signoffDot for the dots - rather than from a hand-written copy of them.
   * A legend that is a second description of the vocabulary is a legend that
   * goes quietly wrong the first time the vocabulary moves, and this one has
   * already moved twice this week.
   *
   * The role passed to signoffDot is deliberately one nobody has tinted, so the
   * shapes draw in the panel's own ink: the legend is teaching SHAPE, and a
   * blue dot beside "signed" would read as though blue were part of the answer.
   * Colour is explained in its own line instead.
   */
  /*
   * Ordered worst-news-first, then anything the map holds that this list has not
   * named. Spelling the states out by hand let one go missing - `skipped` was
   * absent while the rail could still draw it (n-0122) - and a legend that is
   * silently incomplete is worse than none, because a reader who consults it
   * and finds nothing concludes the mark means what the nearest row says.
   * Deriving the tail means a new state appears here the moment it exists.
   */
  const LEGEND_ORDER = ['pass', 'fail', 'stale', 'never', 'blocked', 'skipped', 'unbuilt', 'na'];
  const LEGEND_TIERS = [
    ...LEGEND_ORDER.filter((k) => k in TIER_MARK),
    ...Object.keys(TIER_MARK).filter((k) => !LEGEND_ORDER.includes(k)),
  ];
  const LEGEND_SIGNS = ['signed', 'approved', 'stale', 'none', 'sent-back'];

  function legendControl() {
    const head = (t) =>
      b`<span class="col-span-2 pt-1 text-[10px] font-bold uppercase tracking-widest opacity-40">${t}</span>`;
    const tierLine = (state) => {
      const [glyph, cls, why] = TIER_MARK[state];
      return b`<span class="text-center ${cls}">${glyph}</span><span>${why}</span>`;
    };
    const signLine = (state) =>
      b`<span class="flex justify-center">${signoffDot({ role: '_', state }, true)}</span>
      <span>${SIGN_SAY[state]}</span>`;
    // tooltip-end: the legend sits at the right edge of the footer, and a
    // bubble centred on it lost half its width off the pane (n-0308).
    return b`<span class="tooltip tooltip-top tooltip-end shrink-0" data-testid="panel.legend">
    <!-- z-50 here is load-bearing, and unlike the rule strip's bubble it was
         measured rather than assumed: this one opens UPWARD across the whole
         scrolling list from the last row in the panel, and at daisyUI's own
         z-index of 2 the rules paint over it. The rule strip opens sideways
         within the list and needs nothing. -->
    <span class="tooltip-content z-50 w-72 whitespace-normal text-left text-[11.5px] leading-snug"
      data-testid="panel.legend-tip"
      ><span class="grid grid-cols-[minmax(1.25rem,auto)_1fr] items-center gap-x-2 gap-y-0.5">
      <!-- The mark column grows to its widest occupant: it was sized for one
           glyph, and the ask badges added on 2026-09-18 drew over the first
           word of their own lines (n-0308). -->
      ${head('Evidence — checks, then agent')}${LEGEND_TIERS.map(tierLine)}
      ${head('Signatures — one slot per role')}${LEGEND_SIGNS.map(signLine)}
      ${head('And around them')}
      <span class="text-center text-warning">◆</span><span>Warning yellow anywhere means the rule is waiting on <b>you</b>.</span>
      ${Object.entries(ASK).map(
        ([word, [cls, why]]) =>
          b`<span class="flex justify-center"><span class="badge badge-xs ${cls} font-semibold uppercase tracking-wide">${word}</span></span><span>${why}.</span>`,
      )}
      <span class="text-center opacity-45">⚑</span><span>Open conversations on the rule.</span>
    </span></span>
    <span class="flex cursor-help items-center gap-1 opacity-50">${icon('info', 'size-3.5')}Legend</span>
  </span>`;
  }

  /*
   * The choices a question offers, drawn the same way wherever the question
   * is asked - on the rule's detail and on the question's own screen (n-0319:
   * an ask has to be answerable from either place). One pick at a time, held
   * in S.askChoice until Answer sends it.
   */

  const pickAsk = (label) => {
    S.askChoice = S.askChoice === label ? null : label;
    requestRender();
  };

  function askOptions(asked) {
    if (!asked?.options?.length) return A;
    return b`<div class="mt-1.5 flex flex-col gap-1" data-testid="detail.ask-options">${asked.options.map(
    (
      o,
    ) => b`<button type="button" class="flex items-start gap-2 rounded border px-2 py-1 text-left ${S.askChoice === o.label ? 'border-primary bg-primary/15' : 'border-base-300 bg-base-100/60'}"
        data-option="${o.label}" aria-pressed="${S.askChoice === o.label}" @click=${() => pickAsk(o.label)}>
        <span class="mt-[3px] inline-block h-3 w-3 shrink-0 rounded-full border ${S.askChoice === o.label ? 'border-primary bg-primary' : 'border-base-content/50'}"></span>
        <span><b class="block text-[11.5px]">${o.label}</b>${o.why ? b`<span class="block opacity-70">${o.why}</span>` : A}</span>
      </button>`,
  )}</div>`;
  }

  /*
   * One conversation, opened: the thread's own detail pane, and the card the
   * lists draw for it.
   */

  /*
   * Why the note exists, beside its status (ADR 0005 §1): a finding is a
   * judge's, feedback is yours, a decision is a record. Read at a glance,
   * because which of these it is decides who it is waiting on. A question
   * has none, and a legacy note with none reads as feedback everywhere else,
   * so nothing is drawn for it here either.
   */
  // The redline colour, as the embed's pin and popover wear it.
  const REDLINE = 'oklch(62% 0.17 25)';

  const reasonChip = (t) =>
    t.kind === 'note' && t.reason && t.reason !== 'feedback'
      ? b`<span class="badge badge-xs badge-outline opacity-70" data-testid="thread.reason">${t.reason}</span>`
      : A;

  /** Every name an anchor has had on a screen, oldest first - the filed name, then each rename. */
  const renameChain = (sc, element) => {
    const out = [element];
    const seen = new Set([element]);
    let cur = element;
    while (sc?.renames?.[cur] && !seen.has(sc.renames[cur])) {
      cur = String(sc.renames[cur]);
      seen.add(cur);
      out.push(cur);
    }
    return out;
  };

  /*
   * How the turn line is drawn, by whose move it is. A person's move is amber,
   * the agent's is blue and dashed like the agent's own face in the stream, an
   * ended thread is green: the colour is the party, not the reader, so the
   * same thread reads the same on both sides of the table.
   */
  const TURN$1 = {
    human: { line: 'border-warning', chip: 'bg-warning text-warning-content' },
    agent: { line: 'border-info', chip: 'bg-info text-info-content' },
    closed: { line: 'border-success', chip: 'bg-success text-success-content' },
  };

  /* The button for a tone: the primary is filled, the warning outlined in amber, the rest quiet. */
  const TONE = {
    primary: 'btn-primary',
    warn: 'btn-outline btn-warning',
    quiet: 'btn-outline border-base-300 text-base-content/70',
  };

  /*
   * A thread, collapsed: the opening message and the way into the rest of it.
   * It reads the way a message with replies reads anywhere - a face, a name, a
   * time, what was said, and under it the people in the thread, the number of
   * replies, and when it was last touched. The count is the door; opening it
   * slides the whole conversation in beside the rule.
   */
  function threadCard(t, where = null) {
    const who = MSG.displayName(t.author, names());
    const unread = unreadCount(t);
    // No card, no rail: threads share one surface with the pane, the way
    // messages share a channel. What is waiting on you is said in words - the
    // status chip and the unread count - rather than by tinting a box.
    //
    // `where` is passed only by the Threads tab, which is not scoped to a rule
    // and so has to say what each conversation is about. It also makes the
    // whole row the way in: under a rule the reply line is enough, because the
    // rule above it is already the context.
    return b`<div class="wd-row px-3.5 py-2${where ? ' cursor-pointer' : ''}"
    data-open-thread="${where ? t.id : A}">
    ${where ? b`<div class="mb-1 truncate text-[11px] opacity-45" data-testid="thread.where">${where}</div>` : A}
    <div class="wd-msg">
      ${o$1(MSG.avatar(who, 'wd-ava', Boolean(t.via)))}
      <div class="wd-col min-w-0">
        <div class="wd-head">
          <span class="wd-who">${who}</span>
          <!-- Provenance beside the name, here too. This is where a reader
               MEETS a thread, and an agent files under the person it acts
               for - so a list that shows only the name says a person wrote
               something a machine wrote (n-0147). -->
          ${t.via ? b`<span class="wd-via">via ${t.via}</span>` : A}
          <span class="wd-at" title="${MSG.stamp(t.created)}">${MSG.ago(t.created)}</span>
          <!-- The id stays visible, quietly: a conversation you can name is a
               conversation you can point at from a run record or a commit. -->
          <span class="wd-at font-mono">${t.id}</span>
          <span class="ml-auto flex shrink-0 items-center gap-1">
            ${unread ? b`<span class="badge badge-xs badge-error">${unread} new</span>` : A}
            ${t.reason === 'redline' ? A : reasonChip(t)}
            <!-- A redline reads closed in the list too, as everywhere a
                 reader meets it. -->
            <span class="badge badge-xs ${CHIP[t.status] ?? 'badge-ghost'}">${
              t.reason === 'redline' ? 'closed' : t.status
            }</span>
          </span>
        </div>
        <div class="wd-text wd-preview">${o$1(
          MSG.opening(t.kind, t.body, { rules: (S.data?.rows ?? []).map((r) => r.rule) }),
        )}</div>
        ${t.added ? o$1(MSG.addition(t.added, { rules: (S.data?.rows ?? []).map((r) => r.rule) })) : A}
        ${o$1(MSG.repliesLine(t, names()))}
      </div>
    </div>
  </div>`;
  }

  /*
   * The thread itself: its own screen, one slide to the right of the rule it
   * belongs to. A conversation deserves the width - reading and answering
   * should not happen in a card wedged between a rule's steps and its verify
   * list - and the way back is where you came from.
   */
  /**
   * What the way out of a thread is called. On the Threads tab the thread is
   * the tab's own detail, so the way back is the list of threads - naming a
   * rule there would offer a trip nobody took.
   */
  const backFromThread = (row) =>
    S.listTab === 'threads' ? 'All threads' : row ? shortName(row) : 'All rules';

  /*
   * Back where you came from: the rule, or the list for a pin that has none -
   * and on the Threads tab always the thread list, because that is where you
   * came from and no rule was ever opened.
   */
  function leaveThread() {
    const t = (S.data?.threads ?? []).find((x) => x.id === S.openThread);
    S.view = S.listTab !== 'threads' && t?.anchor?.rule && S.selected ? 'detail' : 'list';
    S.openThread = null;
    S.threadSay = '';
    requestRender();
  }

  function threadPane() {
    const t = (S.data?.threads ?? []).find((x) => x.id === S.openThread);
    // Whatever became of the thread — ended, reloaded away, never there — this
    // screen is never a dead end.
    if (!t)
      return b`
    <div class="flex items-center px-2 pt-2">
      <button class="wdp-thread-back btn btn-ghost btn-xs text-primary" @click=${leaveThread}>← ${backFromThread(S.selected)}</button>
    </div>
    <div class="px-3.5 pt-1 text-[12.5px] opacity-60">That thread is no longer open here.</div>`;
    const row = t.anchor?.rule ? S.data.rows.find((r) => r.rule === t.anchor.rule) : null;
    const sc = screenById(t.anchor?.screen);
    const where = [
      t.anchor?.rule ? '' : 'not attached to a rule',
      sc?.title ?? t.anchor?.screen,
      t.anchor?.element
        ? (() => {
            /*
             * The name it was filed under, always - a thread is a record of a
             * moment. When the storyboard says the anchor has since been
             * renamed, the record says so beside it, and resting on it lists
             * every name it has had (q-0252).
             */
            const chain = renameChain(sc, t.anchor.element);
            /*
             * The bubble opens down and to the right, from the left edge of
             * the name: centred on it, it ran off the pane's left edge, and
             * inside the line's own faded ink it was unreadable (n-0329). The
             * line is faded part by part below, so the bubble is not.
             */
            return chain.length > 1
              ? b`<span class="tooltip tooltip-bottom tooltip-start [--tt-trans:0]"
                ><span class="tooltip-content z-50 whitespace-nowrap font-mono text-[11px]" data-testid="thread.renames">${chain.join(' → ')}</span
                ><span class="font-mono opacity-45">${t.anchor.element}</span>
                <span class="badge badge-xs badge-outline align-middle opacity-45" data-testid="thread.renamed">renamed</span></span>`
              : b`<span class="font-mono opacity-45">${t.anchor.element}</span>`;
          })()
        : t.anchor?.position
          ? 'by position'
          : '',
      t.anchor?.viewport ? `${t.anchor.viewport.name} ${t.anchor.viewport.width}` : '',
    ].filter(Boolean);
    // A proposed design on the thread's screen: the thread offers to go there.
    const proposed = sc && proposedOf(sc) ? sc : null;
    const role = myRole();
    const acts = threadActions(t, role);
    /*
     * Who ended the thread: the record first, the guess second. verified_by /
     * waived_by name whoever accepted; only a thread from before those were
     * recorded falls back to the last reply's author, which once credited an
     * agent's evidence post with a human's acceptance (n-0127).
     */
    const lastReply = (t.replies ?? []).at(-1);
    const recordedBy =
      t.status === 'verified' ? t.verified_by : t.status === 'waived' ? t.waived_by : null;
    const ended =
      TERMINAL.includes(t.status) && (recordedBy || lastReply)
        ? { author: recordedBy ?? lastReply?.author, created: lastReply?.created }
        : null;
    // The person on the other side of the table, for the agent's reading of
    // the line: whoever opened the thread, unless a machine did.
    const opener = MSG.displayName(t.author, names());
    const redline = t.reason === 'redline';
    // Reopened, it is a note for the agent, and keeps what the gap was in
    // view: the pair is why it was reopened (q-0610, n-0612).
    const wasRedline = !redline && t.reopened_from === 'redline';
    const turn = turnLine(t, role, {
      person: /^agent$/i.test(t.author ?? '') ? 'the person' : opener,
      endedBy: ended?.author ? MSG.displayName(ended.author, names()) : null,
      endedAt: ended?.created ? MSG.ago(ended.created) : null,
    });
    /*
     * A redline is filed closed and waits on nobody, so its line says who
     * filed it and that nothing waits - not who ended it. Reply and Reopen
     * stay, as on any ended thread (Topher, 2026-10-19).
     */
    if (redline && turn.party === 'closed')
      turn.text = `Filed closed as a redline by ${opener}${
      t.created ? `, ${MSG.ago(t.created)}` : ''
    }. Nothing waits on this. A judge comparing the two sides reads it as an intended gap, not a fail.`;
    const leaveNote = redline && role === 'human' && t.anchor?.element ? t.anchor.element : null;
    // Enter sends what the box is for: the answer on a question that is
    // yours to answer, and a reply everywhere else.
    const enterAct = acts.some(([, act]) => act === '__answer') ? '__answer' : '__reply';
    /*
     * A picture dropped anywhere on the thread screen is taken, the way the
     * pin form takes one dropped anywhere on it. The box alone was the
     * target, two rows tall, and a drop that missed it by a finger went to
     * the browser, which opened the file in a new tab (Topher, 2026-09-21,
     * n-0328). Both handlers here, since the wrapper is what the drop lands on.
     */
    const zone = dropZone('thread', (e) => pasteShots(e));
    return b`
    <div class="relative flex h-full min-h-0 flex-col rounded-box ${dropZoneClass('thread')}" data-testid="thread.screen"
      @dragenter=${zone.enter} @dragleave=${zone.leave} @dragover=${zone.over} @drop=${zone.drop}>
    ${dropCover('thread', 'It goes with your next reply.')}
    <div class="flex items-center gap-1 px-2 pt-2">
      <button class="wdp-thread-back btn btn-ghost btn-xs text-primary" data-testid="thread.close" @click=${leaveThread}>← ${backFromThread(row)}</button>
      <span class="ml-auto flex items-center gap-1 pr-1.5 text-[11px]" data-testid="thread.provenance">
        <!-- No name up here. "as topher" stood under the composer, then
             here as a link into Settings; who a reply or a move is recorded
             under is chosen once, when a walkdown starts and each role is
             signed for, and is not re-offered at the action (Topher,
             2026-09-18; panel.identity.attribution-visible). -->
        ${
          redline
            ? b`<span class="inline-flex size-4 items-center justify-center rounded-full text-[10px] font-extrabold text-white" style="background:${REDLINE}">≠</span><b>Redline</b>`
            : A
        }
        <b class="opacity-60 ${redline ? 'font-mono' : ''}">${t.id}</b>
        ${redline ? A : reasonChip(t)}
        ${
          // A reopened redline says what it was: the gap is why it is open.
          wasRedline
            ? b`<span class="badge badge-xs badge-outline opacity-70" data-testid="thread.reason">reopened redline</span>`
            : A
        }
        <!-- A redline reads closed, as its popover and its design say:
             "recorded" is the store's word, not the reader's. -->
        <span class="badge badge-xs ${CHIP[t.status] ?? 'badge-ghost'}">${redline ? 'closed' : t.status}</span>
      </span>
    </div>
    ${
      where.length
        ? b`<div class="px-3.5 pb-1 text-[11px]">${where.map(
            (part, i) =>
              b`${i ? b`<span class="opacity-45"> · </span>` : A}${
                typeof part === 'string' ? b`<span class="opacity-45">${part}</span>` : part
              }`,
          )}</div>`
        : A
    }
    ${
      /*
       * A thread on a screen with a proposed design offers to go there, with
       * Proposed chosen, the way the picker goes (panel.threads.show-the-
       * sketch). It never lays the proposal over the page that is open: that
       * detour had no way back the bar could offer (q-0589).
       */
      proposed
        ? b`<div class="mx-3 mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[.45rem] border-[1.5px] border-dashed border-warning bg-warning/10 px-2 py-1.5"
            data-testid="thread.proposal">
            <span class="size-1.5 flex-none rounded-full bg-warning"></span>
            <span class="min-w-0 flex-[1_1_9rem] text-[11px] leading-snug">${proposed.title ?? proposed.id} has a proposed design.</span>
            <!-- Most titles are long: the button keeps one line and
                 clips, and its tooltip says the whole of where it goes. -->
            <button class="btn btn-xs btn-warning ml-auto max-w-full" data-open-proposed="${proposed.id}"
              title="Switch to ${proposed.title ?? proposed.id}, with Proposed chosen on the design side"
              @click=${(e) => fire(e.currentTarget, 'open-proposed', { screen: proposed.id })}><span class="truncate">Open ${proposed.title ?? proposed.id}</span></button>
          </div>`
        : A
    }
    <div class="min-h-0 flex-1 overflow-y-auto px-3.5 pb-2" data-testid="thread.body">
      ${
        /*
         * A redline reads as its popover does: what it is, then the Design
         * and Build pair, both rows always, a dash for a half the filer did
         * not give - so a missing half shows (embed.pin.redline-explains-a-gap).
         */
        redline || wasRedline
          ? b`<p class="mt-1 text-[11.5px] opacity-60">${
              redline
                ? 'The build leaves the design here on purpose.'
                : 'Filed as a redline: the build left the design here on purpose. Reopened, it waits on the agent.'
            }</p>
            <div class="mt-2 mb-1 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 border-l-[3px] pl-2 text-[12px]"
              style="border-color:${REDLINE}" data-testid="thread.redline-pair">
              <span class="opacity-50">Design</span><span>${t.design ?? '—'}</span>
              <span class="opacity-50">Build</span><span>${t.build ?? '—'}</span>
            </div>`
          : A
      }
      ${o$1(
        MSG.stream(t, {
          seenAt: seenAtOpen[t.id] ?? null,
          rules: (S.data?.rows ?? []).map((r) => r.rule),
          pending: pendingReplies.get(t.id) ?? [],
          names: names(),
        }),
      )}
      ${
        /*
         * An open question re-asks itself at the END of the stream, where
         * the rule's detail puts its ask card: the opening message with its
         * choices, however far up the replies have pushed it (Topher,
         * 2026-09-19). It sat in the fixed foot above the box first, and a
         * long question there left the stream a few lines to scroll in
         * (Topher, 2026-09-21). Here it scrolls with the rest, and the foot
         * keeps only the turn line, the box and the buttons.
         */
        t.kind === 'question' && t.status === 'open'
          ? b`<div class="mt-3 rounded border border-primary/60 bg-primary/5 px-2 pt-2.5 pb-2 text-[11px] leading-snug" data-testid="thread.ask">
              <div class="wd-stream">${o$1(
                MSG.stream(
                  { replies: [{ ...MSG.messages(t)[0], options: undefined }] },
                  { rules: (S.data?.rows ?? []).map((r) => r.rule), names: names() },
                ),
              )}</div>
              <!-- The choices, here too (n-0319): a question is answered
                   from wherever it is read, and Answer below sends the
                   pick with the words. -->
              ${askOptions(t)}
            </div>`
          : A
      }
    </div>
    <!-- The composer stays put at the foot of the screen: type, press Enter,
         the message is there. Above it, one line says whose move this is
         and what happens next; the buttons under it are only the moves this
         reader takes from here. -->
    <div class="shrink-0 border-t border-base-300 p-2">
      <!-- The label floats on the top edge, the way a material input's does,
           so the sentence takes the full width under it rather than sharing
           the row with the chip (Topher, 2026-09-17). The top padding leaves
           the chip room to sit on the border without touching the text. -->
      <div class="relative mt-2 mb-1.5 rounded border border-dashed px-2 pt-2.5 pb-1.5 text-[11px] leading-snug ${TURN$1[turn.party].line}"
        data-testid="thread.turn" data-party="${turn.party}">
        <span class="absolute -top-[7px] left-2 rounded px-1 text-[9px] font-bold uppercase leading-[14px] tracking-wider ${TURN$1[turn.party].chip}">${turn.label}</span>
        <span class="opacity-75">${turn.text}</span>
      </div>
      ${pastedShots()}
      <!-- The words are a live() property binding, as on the rule's composer,
           not child text: child text only seeds a textarea, and a plain
           .value binding compares against what lit last wrote rather than
           what the box holds - typing renders nothing, so a send that
           emptied the state found '' already committed and left the typed
           reply in the box for the next Enter to post again (n-0332). -->
      <textarea id="wdp-note" data-testid="thread.reply" rows="2" class="textarea textarea-xs w-full resize-none"
        placeholder="${composerPlaceholder(t, role)}"
        .value=${l(S.threadNote)}
        @input=${(e) => {
          S.threadNote = e.currentTarget.value;
        }}
        @paste=${(e) => pasteShots(e)}
        @keydown=${(e) => {
          // Enter sends, Shift+Enter breaks the line - the muscle memory
          // everyone already has. The buttons stay for the pointer.
          if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
          e.preventDefault();
          const text = e.currentTarget.value.trim();
          if (S.openThread && text) threadAct(S.openThread, enterAct);
        }}></textarea>
      <!-- Waive stands alone at the far left; the rest gather on the right. -->
      <div class="mt-1 flex flex-wrap items-center justify-end gap-1">
        ${
          leaveNote
            ? b`<button class="btn btn-xs btn-ghost mr-auto border-dashed border-base-content/30" data-testid="thread.leave-note"
                title="Open the note form on this element"
                @click=${(e) => fire(e.currentTarget, 'leave-note', { element: leaveNote })}>Leave a note on <span class="font-mono">${leaveNote}</span></button>`
            : A
        }
        ${acts.map(
          ([label, act, tone]) =>
            b`<button class="btn btn-xs ${TONE[tone]}${tone === 'warn' ? ' mr-auto' : ''}"
            data-testid="thread.actions" data-act="${act}" data-tid="${t.id}"
            @click=${() => threadAct(t.id, act)}>${label}</button>`,
        )}
      </div>
      ${
        S.threadSay
          ? b`<div class="mt-1 text-[11px] text-warning" data-testid="thread.say">${S.threadSay}</div>`
          : A
      }
    </div>
    </div>`;
  }

  /*
   * A picture pasted into the composer (n-0096): held until the reply is sent,
   * shown small above the box with a way to drop it, and sent with the words.
   * Paste is the door because that is where a screenshot already is.
   */
  /** Whether a drag carries files - the only kind of drag a drop zone answers to. */
  const dragFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');

  /*
   * A drop zone says it will take the picture (Topher, 2026-09-21): a dashed
   * primary outline the moment a file is in the air anywhere over the window,
   * and a solid one with a tint while the file is over the zone itself. Only
   * files - dragging text across the panel lights nothing. The window-level
   * half (S.dragFiles) is kept by the shell; each zone keeps its own
   * enter/leave depth, because dragenter and dragleave fire for every child
   * the pointer crosses.
   */
  const depth = {};
  const dropZoneClass = (key) =>
    S.dragOver === key
      ? 'outline outline-2 -outline-offset-2 outline-primary'
      : S.dragFiles
        ? 'outline-dashed outline-2 -outline-offset-2 outline-primary/50'
        : '';
  /*
   * The cover a zone wears while a file is in the air (n-0333): a translucent
   * ground over the conversation with a line saying what a drop here does,
   * denser while the file is over it. It sits inside the zone, so the zone's
   * own enter and leave count it like any child, and a drop on it is a drop
   * on the zone.
   */
  const dropCover = (key, line) =>
    S.dragFiles
      ? b`<div class="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center rounded-box backdrop-blur-[1.5px] ${
        S.dragOver === key ? 'bg-primary/25' : 'bg-primary/15'
      }" data-testid="${key === 'rule' ? 'detail.drop-cover' : 'thread.drop-cover'}">
      <!-- The words on a ground of their own: over the conversation's text
           they were unreadable (seen on the 2026-09-21 look). -->
      <div class="flex max-w-[26ch] flex-col items-center gap-0.5 rounded-box border border-primary/60 bg-base-100 px-3 py-2 text-center shadow-lg">
        <span class="text-[13px] font-semibold">${S.dragOver === key ? 'Drop it' : 'Drop the picture here'}</span>
        <span class="text-[11px] opacity-80">${line}</span>
      </div>
    </div>`
      : A;
  function dropZone(key, take, allowed = () => true) {
    const on = (e) => allowed() && dragFiles(e);
    return {
      enter: (e) => {
        if (!on(e)) return;
        depth[key] = (depth[key] ?? 0) + 1;
        if (S.dragOver !== key) {
          S.dragOver = key;
          requestRender();
        }
      },
      leave: (e) => {
        if (!on(e)) return;
        depth[key] = Math.max(0, (depth[key] ?? 0) - 1);
        if (!depth[key] && S.dragOver === key) {
          S.dragOver = null;
          requestRender();
        }
      },
      over: (e) => {
        if (on(e)) e.preventDefault();
      },
      drop: (e) => {
        depth[key] = 0;
        if (S.dragOver === key) S.dragOver = null;
        if (allowed()) take(e);
      },
    };
  }

  function pasteShots(e, key = 'threadShots') {
    // Paste and drop are the same door: a file from the clipboard, or one
    // dragged from the desk onto the box (n-0328). `key` says which box holds
    // them - the thread screen's, or the rule's (n-0328 again: a picture
    // dropped while failing a rule had nowhere to go).
    const files = [...(e.clipboardData?.files ?? e.dataTransfer?.files ?? [])].filter((f) =>
      /^image\//.test(f.type),
    );
    if (!files.length) return;
    e.preventDefault();
    for (const f of files.slice(0, 4 - S[key].length)) {
      const reader = new FileReader();
      reader.onload = () => {
        S[key] = [
          ...S[key],
          { name: f.name || 'pasted.png', type: f.type, data: String(reader.result) },
        ];
        requestRender();
      };
      reader.readAsDataURL(f);
    }
  }

  /** The pictures held on a box, small, each with a way to drop it. */
  function pastedShots(key = 'threadShots', testid = 'thread.shots') {
    if (!S[key].length) return A;
    return b`<div class="mb-1 flex flex-wrap gap-1" data-testid="${testid}">${S[key].map(
    (s, i) => b`<span class="relative inline-block">
      <img src="${s.data}" alt="${s.name}" class="h-12 rounded border border-base-300">
      <button type="button" class="btn btn-circle btn-ghost btn-xs absolute -right-1 -top-1 h-4 min-h-0 w-4 bg-base-100 p-0 text-[10px]"
        title="Drop this picture" @click=${() => {
          S[key] = S[key].filter((_, j) => j !== i);
          requestRender();
        }}>✕</button>
    </span>`,
  )}</div>`;
  }

  /*
   * A check's source, over the whole desk (n-0318).
   *
   * The rule detail used to fold the source into a disclosure under the
   * steps, in a pre eleven pixels tall; reading a forty-line check there was
   * scrolling a letterbox. It is the evidence layer's own shape instead: the
   * same backdrop, the same Close, Escape to dismiss - one way to read a
   * thing that is bigger than the pane. Each check carries a link to the same
   * lines on GitHub, opened in a new tab, when the tree has one.
   */

  let layer = null;
  const sourceOpen = () => Boolean(layer);
  function closeSource() {
    layer?.remove();
    layer = null;
  }

  /** GitHub's address for a check's lines, or null when the tree has no GitHub remote. */
  const sourceLink = (repo, c) => {
    if (!repo?.web || !repo.sha) return null;
    const file = c.ref.replace(/:\d+$/, '');
    const start = Number(c.startLine) || Number(c.ref.match(/:(\d+)$/)?.[1]) || 1;
    const lines = String(c.source ?? '').split('\n').length;
    return `${repo.web}/blob/${repo.sha}/${file}#L${start}-L${start + lines - 1}`;
  };

  async function openSource(rule) {
    closeSource();
    layer = document.createElement('div');
    layer.dataset.theme = 'blueprint';
    layer.dataset.testid = 'detail.source-modal';
    layer.style.cssText = `position:fixed; inset:0; z-index:10; pointer-events:auto;
    background:rgba(16,20,30,.78); backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);
    display:flex; flex-direction:column; gap:10px;
    align-items:center; justify-content:flex-start; overflow:auto; padding:20px;`;
    layer.innerHTML = `
    <!-- The head stands on its own ground, and reads above the file names
         under it: bare text over the blurred desk was the one line in the
         modal you could not read (Topher, 2026-09-21, n-0318). -->
    <div class="flex w-full max-w-4xl items-center gap-3 rounded bg-neutral px-3 py-2 text-neutral-content shadow" data-testid="detail.modal-head">
      <span class="text-[13px] font-bold uppercase tracking-widest">Check source</span>
      <span class="font-mono text-[12px] font-semibold">${esc(rule)}</span>
      <button class="btn btn-xs ml-auto" data-testid="detail.source-close">Close</button>
    </div>
    <div class="wdp-source w-full max-w-4xl text-base-100 opacity-80">Loading…</div>`;
    layer.onclick = (e) => {
      if (e.target === layer) closeSource();
    };
    layer.querySelector('[data-testid="detail.source-close"]').onclick = closeSource;
    D.sr.appendChild(layer);

    const box = layer.querySelector('.wdp-source');
    try {
      const res = await fetch(api(`/api/checks?rule=${encodeURIComponent(rule)}`));
      const out = await res.json();
      if (layer?.querySelector('.wdp-source') !== box) return; // closed, or another opened
      const checks = out.checks ?? [];
      box.innerHTML = checks.length
        ? checks
            .map((c) => {
              const link = sourceLink(out.repo, c);
              return `<figure class="mb-3 w-full" data-check="${esc(c.ref)}">
        <figcaption class="mb-1 flex items-center gap-2 rounded bg-neutral/90 px-2 py-1 font-mono text-[11px] text-neutral-content">
          <span>${esc(c.ref)}</span>${
            c.recorded
              ? `<span class="text-warning">· was ${esc(c.recorded)} when last recorded</span>`
              : ''
          }${
            link
              ? `<a class="link ml-auto font-sans text-[11px] no-underline" target="_blank" rel="noreferrer"
                 href="${esc(link)}" data-testid="detail.source-github">Open on GitHub ↗</a>`
              : ''
          }
        </figcaption>
        ${
          c.missing
            ? `<div class="rounded border border-warning bg-base-100 p-2 text-[12px] text-warning">No longer in the tree.</div>`
            : `<pre class="max-h-[70vh] w-full overflow-auto rounded border border-base-300 bg-base-100 p-2 text-[11.5px] leading-relaxed text-base-content">${esc(c.source ?? '')}</pre>`
        }
      </figure>`;
            })
            .join('')
        : '<div class="text-[12px]">No source recorded for this rule.</div>';
    } catch {
      if (layer?.querySelector('.wdp-source') === box)
        box.textContent = 'walkdown server unreachable.';
    }
  }

  /*
   * The rule detail: the whole of one rule — its statement, its steps, what each
   * tier has recorded, the check's own source behind a disclosure, and the
   * conversations anchored to it.
   */

  /*
   * The rule's conversation block is its drop zone (n-0333: it was the whole
   * pane, which lit from the statement down and read as nowhere in
   * particular). A picture dropped on it is held on the box, to go with the
   * next thing the box does - a fail's why most of all (n-0328).
   */
  const ruleZone = dropZone(
    'rule',
    (e) => pasteShots(e, 'ruleShots'),
    () => Boolean(S.selected),
  );

  /*
   * Where this rule's check source lives.
   *
   * The ledger is asked first, because a recorded ref is the truth about what
   * a run actually went through. But a rule whose checks have never been run
   * still HAS check source, and a disclosure that stays empty until the first
   * recorded run is a disclosure nobody ever finds - which is exactly what was
   * reported (n-0084). So the suite's own scan is the fallback.
   */
  /*
   * "This rule is on another screen." Lived in app.js while navigation wiring
   * did; the note is the detail pane's own sentence, and the trip it offers is
   * an event the shell answers.
   */
  function elsewhere$1(r) {
    // The screen being looked at, which is a proposal's when one is up over
    // the page: that is what the reader is comparing the rule with.
    const here = screenInHand();
    const want = ruleScreen(r);
    // A headless rule says so ONCE, in the Screen block below, which is where
    // a reader looks for the screen. This used to add a second sentence here
    // a line above the same fact (n-0321).
    if (!want || !here || want.id === here.id) return A;
    const can = Boolean(
      screenUrl(want, pageSurface()) ?? screenUrl(want, 'app') ?? screenUrl(want, 'prototype'),
    );
    return b`<div class="mt-1.5 text-[11.5px] opacity-60">This rule is on
    <b>${want.id}</b>; you are on <b>${here.id}</b>.
    ${
      can
        ? b`<button class="link link-primary" data-goscreen="${want.id}"
            @click=${(e) => fire(e.currentTarget, 'go-screen', { screen: want.id })}>Go there</button>`
        : A
    }</div>`;
  }

  const checkRefs = (row) => {
    const recorded = [
      ...new Set((S.data?.targets ?? []).flatMap((t) => row.cells?.[t]?.checks ?? [])),
    ];
    return recorded.length ? recorded : (S.data?.checkSource?.[row.rule] ?? []);
  };

  /*
   * Fetch the source behind a rule's checks, keep it, and repaint.
   *
   * Kept rather than written straight into the disclosure: the answer outlives
   * several rebuilds of the pane that asked for it. A request the reader has
   * moved on from is dropped on arrival rather than painted over whatever they
   * are reading now.
   */
  async function loadCheckSource(rule) {
    if (S.srcCache.rule === rule && S.srcCache.html) return;
    S.srcCache = { rule, view: null };
    let view;
    try {
      const res = await fetch(api(`/api/checks?rule=${encodeURIComponent(rule)}`));
      const out = await res.json();
      const checks = out.checks ?? [];
      /*
       * A drifted ref names its provenance: the server serves the source from
       * where the test sits NOW, and `recorded` is the stale address the last
       * run wrote before the file was edited above it. Shortened to ":NNN"
       * when the file is the same, which it nearly always is.
       */
      const wasAt = (c) =>
        c.recorded?.startsWith(c.ref.slice(0, c.ref.lastIndexOf(':') + 1))
          ? c.recorded.slice(c.recorded.lastIndexOf(':'))
          : c.recorded;
      view = checks.length
        ? checks.map((c) =>
            c.missing
              ? b`<div class="text-warning">${c.ref} — no longer in the tree</div>`
              : b`<div class="mb-1"><div class="font-mono text-[10.5px] opacity-60">${c.ref}${
                c.recorded
                  ? b` <span class="text-warning">· was ${wasAt(c)} when last recorded</span>`
                  : ''
              }</div>
          <pre class="overflow-x-auto whitespace-pre rounded bg-base-300/40 p-1.5 text-[10.5px] leading-snug">${c.source}</pre></div>`,
          )
        : 'No source recorded.';
    } catch {
      view = 'walkdown server unreachable.';
    }
    if (S.srcCache.rule !== rule) return;
    S.srcCache.view = view;
    requestRender();
  }

  /*
   * What the rule's standing rests on: the latest ledger result for each kind
   * of evidence it asks for, who or what produced it, and when. The chain of
   * trust belongs where the rule is judged - a verdict you cannot see the
   * basis of is a verdict you have to take on faith.
   */
  function evidenceRows(row) {
    const STATE = {
      pass: ['✓', 'text-success'],
      fail: ['✗', 'text-error'],
      stale: ['~', 'text-warning'],
      approved: ['✍︎', 'text-warning'],
      refining: ['✎︎', 'text-warning'],
      skipped: ['–', 'opacity-50'],
      blocked: ['⊘', 'text-warning'],
      never: ['○', 'opacity-50'],
      na: ['·', 'opacity-40'],
    };
    const line = (label, cell) => {
      const [glyph, cls] = STATE[cell?.state] ?? STATE.na;
      const who = cell?.actor ? ` · ${cell.actor}` : '';
      const when = cell?.created ? ` · ${MSG.ago(cell.created)}` : '';
      const said =
        cell?.state === 'never'
          ? 'never run'
          : cell?.state === 'na'
            ? 'not required'
            : `${cell.state}${who}${when}`;
      return b`<div class="evrow" title="${cell?.runId ?? ''}">
      <span class="src">${label}</span>
      <span class="${cls}">${glyph} ${said}</span></div>`;
    };
    /*
     * The files an agent's run attached. They are that run's evidence, not a
     * tier of their own, so they hang under the agent's row as a bullet rather
     * than standing beside it as a fourth kind of verdict (n-0100) - and they
     * are a link, because a count of files nobody can open is not evidence.
     *
     * "Screenshots" until n-0242: what a run attaches has not been only
     * pictures for a long time, and the word quietly told a reader that the
     * transcript sitting in the list did not belong there.
     */
    const attached = (cell) => {
      const files = cell?.evidence ?? [];
      if (!files.length) return '';
      return b`<div class="evrow evshot">
      <span class="src"></span>
      <span class="opacity-70">• Evidence —
        <button class="link link-hover text-primary" data-testid="detail.evidence-open"
          data-evidence="${JSON.stringify(files)}"
          title="Open the ${files.length} file${files.length > 1 ? 's' : ''} this run attached"
          @click=${() => openEvidence(files)}
          >open ${files.length}</button></span></div>`;
    };
    /*
     * A tier the rule declares it cannot honestly have, said in the row that
     * tier's evidence would have occupied. An excuse nobody can read is one
     * nobody can argue with, which is the whole reason it is written down
     * rather than left as an omission - so it is a line on the page, not a
     * tooltip and not a silence where a row used to be.
     */
    const excuse = (label, why) => b`<div class="evrow" data-testid="detail.excuse">
    <span class="src">${label}</span>
    <span class="opacity-70">— not checkable here: ${why}</span></div>`;
    /*
     * One row for each tier on each declared target that has a run (ADR 0017
     * §6): a rule that passes locally and fails on a review app reads as
     * passing when only one verdict is shown. The first target keeps its row
     * with nothing recorded, so "never run" is still said; any other target
     * gets a row once it has a run. What a check said hangs under its row.
     */
    const targets = S.data?.targets ?? [];
    const ran = (cell) => cell && !['never', 'na'].includes(cell.state);
    const said = (cell) =>
      cell?.detail
        ? b`<div class="evrow evline" data-testid="detail.evidence-line">
          <span class="src"></span>
          <span class="opacity-70">${
            cell.checks?.[0] ? b`<code>${cell.checks[0]}</code> ` : A
          }${cell.detail}</span></div>`
        : '';
    const rows = [
      ...(row.verify.includes('checks')
        ? targets
            .filter((t, i) => i === 0 || ran(row.cells?.[t]))
            .flatMap((t) => [line(`checks/${t}`, row.cells?.[t]), said(row.cells?.[t])])
        : []),
      row.excuses?.checks ? excuse('checks', row.excuses.checks) : '',
      ...(row.verify.includes('agent') ? [line('agent', row.agent), attached(row.agent)] : []),
      // The agent's verdicts on the other targets, each named by its target.
      ...(row.verify.includes('agent')
        ? Object.entries(row.agents ?? {}).flatMap(([t, cell]) => [
            line(`agent/${t}`, cell),
            attached(cell),
          ])
        : []),
      row.excuses?.agent ? excuse('agent', row.excuses.agent) : '',
      ...(row.verify.includes('human') ? [line('human', row.human)] : []),
    ].filter(Boolean);
    // A rule with nothing recorded says so, rather than showing an empty box.
    return rows.length ? rows : b`<div class="text-[13px] opacity-50">Nothing recorded yet.</div>`;
  }

  /*
   * A screen's setup steps, where its prose setup would be: what the panel runs
   * in the App pane before it loads the screen, how far it got, and a control
   * to run them again (screens.setup.runs-before-the-screen). Each step is a
   * row of its own - the sidebar has no room for them side by side (n-0632).
   */
  const STEP_KIND = { visit: 'Visit', post: 'Post', wait_for: 'Wait for' };
  function setupSteps(screen, run) {
    const st = setupState(screen);
    const done = isSetUp(screen);
    const failedAt = st?.state === 'failed' ? (st.failure.step ?? -1) : null;
    const state =
      st?.state === 'failed'
        ? st.failure.kind === 'fixture'
          ? 'not run'
          : `stopped at step ${st.failure.step + 1}`
        : st?.state === 'running'
          ? `step ${st.at + 1} of ${run.steps.length}`
          : `on ${targetNow()}`;
    const markOf = (i) => {
      if (failedAt !== null) return i < failedAt ? 'done' : i === failedAt ? 'failed' : 'todo';
      if (st?.state === 'running') return i < st.at ? 'done' : i === st.at ? 'now' : 'todo';
      return done || st?.state === 'done' ? 'done' : 'todo';
    };
    const GLYPH = { done: '✓', failed: '✗', now: '◌' };
    /*
     * Who the screen is signed in as, in one line above the steps (ADR 0018
     * §3). It reads Signing in as while the user's steps run and Signed in as
     * once they have passed, so the line never claims a sign-in that has not
     * happened. Each list of steps is headed by whose it is.
     */
    const who = screen.signedIn;
    const users = signInCount(run);
    const failedTheirs =
      st?.state === 'failed' &&
      (st.failure.needed !== undefined || (st.failure.step ?? users) < users);
    // A fixture with no value stops the setup before any step, the user's included.
    const neverRan = st?.state === 'failed' && st.failure.kind === 'fixture';
    const verb =
      failedTheirs || neverRan
        ? 'Signs in'
        : st?.state === 'running'
          ? st.at < users
            ? 'Signing in'
            : 'Signed in'
          : done || st?.state === 'done' || st?.state === 'failed'
            ? 'Signed in'
            : 'Signs in';
    const line = !who
      ? A
      : who.kind === 'user'
        ? b`<div class="signed-in" data-testid="detail.signed-in" data-state="${verb}" title="as: ${who.as}">
          <i class="face"></i>
          <span>${verb} as <b>${who.title}</b>, a ${who.persona}.${
            failedTheirs
              ? b`<span class="more">${st.failure.kind === 'fixture' ? 'The sign-in did not run.' : 'The sign-in did not finish.'}</span>`
              : A
          }</span></div>`
        : who.kind === 'nobody'
          ? b`<div class="signed-in nobody" data-testid="detail.signed-in" title="as: ${who.as}">
            <i class="face"></i>
            <span>Nobody signs in as <b>${who.persona}</b>.
              <span class="more">No sign-in runs.${run.steps.length ? " This screen's own steps still do." : ''}</span></span></div>`
          : b`<div class="signed-in unread" data-testid="detail.signed-in" role="status">
            <i class="face"></i>
            <span><code>${who.as}</code> could not be read, so nobody is signed in.
              <span class="more">Its personas are in the blueprint <code>${who.from}</code>, which is not registered on this machine. Register it, then run the setup again.</span>
              <code class="cmd">${who.register}</code></span></div>`;
    const group = (i) =>
      !who
        ? A
        : users && i === 0
          ? b`<li class="group">${who.title} signs in</li>`
          : i === users
            ? b`<li class="group">${users ? "Then this screen's own steps" : "This screen's own steps"}</li>`
            : A;
    return b`<div data-testid="detail.setup">
    <div class="${LBL} mb-1.5 flex items-baseline">
      <span>Setup</span><span class="ml-auto normal-case tracking-normal" data-testid="detail.setup-state">${state}</span></div>
    ${line}
    <ol class="setup-list" data-testid="detail.setup-steps">
      ${run.steps.map((step, i) => {
        const mark = markOf(i);
        return b`${group(i)}<li class="${mark}" data-step="${i + 1}" data-state="${mark}" data-whose="${step.whose ?? 'screen'}"><span class="mark">${GLYPH[mark] ?? i + 1}</span>
          <span class="body"><span class="kind">${STEP_KIND[step.kind] ?? step.kind}</span><code>${step.value}</code>
            ${Object.entries(step.fields ?? {}).map(
              ([k, v]) => b`<span class="field">${k} <code>${v}</code></span>`,
            )}</span></li>`;
      })}
      ${
        run.path
          ? b`<li class="then"><span class="mark">→</span>
        <span class="body">Then open <code title="${screen.app?.written ?? ''}">${run.path}</code></span></li>`
          : A
      }
    </ol>
    ${
      who && run.prose
        ? b`<div class="prose-note">This screen's own setup, shown and not run</div>
          <div class="rounded border border-warning/40 bg-warning/10 px-2 py-1.5 text-[12px] leading-relaxed"
            data-testid="detail.setup-prose">${run.prose}</div>`
        : A
    }
    <button class="btn btn-xs mt-1.5 w-full border-[1.5px] border-dashed border-base-content/25"
      data-testid="detail.setup-again" title="Run every step again, from step 1"
      @click=${(e) => fire(e.currentTarget, 'run-setup', { screen: screen.id })}>↻ Run setup again</button>
  </div>`;
  }

  function backToList() {
    S.view = 'list';
    requestRender();
  }

  /** Enter, on its own, in a composer: the send key. Shift+Enter is a line break and a composing IME is left alone. */
  function enterSends(e) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return false;
    e.preventDefault();
    return true;
  }

  /** Say the composer's text on the rule - into its conversation, or opening one - then refresh. */
  async function replyOnRule(button, rule) {
    const text = (S.verdictNote ?? '').trim();
    if (!text) return sayFiling('Write something first \u2014 a reply is what you have to say.');
    button.disabled = true;
    const tid = await sayOnRule(rule, text);
    button.disabled = false;
    if (!tid) return; // the refusal is on screen
    S.verdictNote = '';
    S.composerSay = '';
    await requestReload(); // pull the reply into the stream and repaint
  }

  /*
   * How the turn line is drawn, by whose move it is - the thread screen's
   * palette, so a rule's line reads the same as a thread's: a person's move
   * is amber, the agent's blue and dashed, nothing owed is green.
   */
  const TURN = {
    human: { line: 'border-warning', chip: 'bg-warning text-warning-content' },
    agent: { line: 'border-info', chip: 'bg-info text-info-content' },
    closed: { line: 'border-success', chip: 'bg-success text-success-content' },
  };

  /*
   * Whose move the RULE is, and what that party does next - read off the
   * attention items rather than re-derived, so the line under the rule agrees
   * with the badge on the tab and the list on the Threads tab by construction
   * (ADR 0006 §4). The rule is the unit: a claimed fix, an unanswered question
   * and an unjudged build are all "your move" here, and the sentence says
   * which.
   */
  function ruleTurn(r) {
    const items = (S.data?.attention ?? []).filter((i) => i.rule === r.rule);
    const mine = items.filter((i) => i.who === 'human' && !i.thread);
    const live = threadsFor(r.rule).filter((t) => t.kind !== 'question').length;
    if (mine.length) {
      const asks = mine.find((i) => i.action === 'answer');
      const fixed = mine.find((i) => i.action === 'verify');
      const parts = [];
      if (asks)
        parts.push(
          `The rule asks ${asks.threads.length === 1 ? 'a question' : `${asks.threads.length} questions`} \u2014 anything you say below is the answer, and the agent folds it in.`,
        );
      if (fixed) parts.push(`The agent says its fix is done.`);
      // Signed, and back because a fix landed on a thread they took part in (q-0517).
      const again = mine.find((i) => i.action === 'judge' && i.signed);
      if (again)
        parts.push(
          `A fix on ${again.after}, a thread you took part in, is judged since you signed; your signature stands while you look.`,
        );
      if (asks) return { party: 'human', label: 'Your move', text: parts.join(' ') };
      if (!S.session)
        parts.push(
          r.built
            ? 'Start a walkdown to judge the build.'
            : 'Start a walkdown to approve the wording, or send it back.',
        );
      else if (r.built)
        parts.push(
          `Pass ends this conversation${live ? ` (${live} note${live === 1 ? '' : 's'})` : ''}; Fail continues it with your why.`,
        );
      else
        parts.push(
          'No build yet: Approve signs the wording; Refine sends it back with what should change.',
        );
      return { party: 'human', label: 'Your move', text: parts.join(' ') };
    }
    const theirs = items.filter((i) => i.who === 'agent');
    if (theirs.length) {
      const what = {
        address: 'It has a note here to address.',
        settle: 'It settles an observation of its own here.',
        rejudge: 'It re-judges the claimed fix before you are asked to.',
        'judge-first': 'It judges the build first; you are asked to sign once it has.',
        cover: 'It owes this rule a check.',
        incorporate: 'It folds your answer into the rule and closes the question.',
      };
      return {
        party: 'agent',
        label: "Agent's move",
        text: [...new Set(theirs.map((i) => what[i.action]).filter(Boolean))].join(' '),
      };
    }
    return {
      party: 'closed',
      label: 'Nothing owed',
      text: 'Nothing waits on anyone here. Replies still land; a fail reopens the conversation.',
    };
  }

  /*
   * The rule asking, one question at a time. The agent files each decision
   * it needs as its own question, with the ways out as options when it knows
   * them; this draws the head of that queue - the question's first line, its
   * context, the choices as something to pick - above its own answer box,
   * with a count and a dot per ask on the rule. Answer moves the pick and
   * the words onto the question and draws the next; Later sends this one to
   * the back; Waive is never mind. The stream below stays in the order
   * things were said, so a week of settled notes after the ask no longer
   * buries it (q-0277), and the rule no longer reads as asking three
   * questions when one was a person's own thoughts (q-0019, 2026-09-19).
   */
  function askCard(r, asked, open) {
    const queue = asksOn(r.rule);
    // Done ones count for the dots, so "2 of 3" stays 3 as the asks go.
    const done = threadsFor(r.rule).filter(
      (t) => t.kind === 'question' && t.status === 'answered',
    ).length;
    const total = queue.length + done;
    const at = done + 1;
    const first = {
      ...MSG.messages(asked)[0],
      options: undefined,
      thread: asked.id,
      tag: `${asked.id} \u00b7 question \u00b7 open`,
    };
    return b`<div class="relative mt-3 mb-1.5 rounded border border-primary/60 bg-primary/5 px-2 pt-2.5 pb-2 text-[11px] leading-snug"
      data-testid="detail.ask" data-question="${asked.id}">
    <span class="absolute -top-[7px] left-2 rounded bg-primary px-1 text-[9px] font-bold uppercase leading-[14px] tracking-wider text-primary-content">The agent asks</span>
    <span class="absolute -top-[7px] right-2 flex items-center gap-1 rounded bg-base-100 px-1 text-[9px] leading-[14px] opacity-70" data-testid="detail.ask-count" title="${total} ask${total === 1 ? '' : 's'} on this rule">
      ${at} of ${total}
      ${Array.from({ length: total }, (_, i) => b`<i class="inline-block h-[6px] w-[6px] rounded-full ${i < done ? 'bg-success' : i === done ? 'bg-primary' : 'bg-base-300'}"></i>`)}
    </span>
    <div class="wd-stream max-h-56 overflow-y-auto" @click=${open}>${o$1(
      MSG.stream(
        { replies: [first] },
        { rules: (S.data?.rows ?? []).map((x) => x.rule), names: names() },
      ),
    )}</div>
    ${askOptions(asked)}
    <textarea id="wdp-answer" data-testid="detail.answer" rows="2" class="textarea textarea-xs mt-1.5 w-full resize-none"
      placeholder="${asked.options?.length ? 'Anything to add, or a different answer\u2026' : 'Your answer\u2026'}"
      .value=${l(S.verdictNote)}
      @input=${(e) => {
        S.verdictNote = e.currentTarget.value;
      }}
      @paste=${(e) => pasteShots(e, 'ruleShots')}
      @keydown=${(e) => {
        // Enter answers, as it does on the thread screen; Shift+Enter breaks the line.
        if (!enterSends(e)) return;
        answerOnRule(r.rule, e.currentTarget.value.trim(), S.askChoice);
      }}></textarea>
    <div class="mt-1 flex flex-wrap items-center gap-1" data-testid="detail.ask-actions">
      <button class="btn btn-xs btn-outline btn-warning" data-v="waived" title="Never mind: close this question with a reason"
        @click=${() => waiveOnRule(r.rule, (S.verdictNote ?? '').trim())}>Waive</button>
      ${
        queue.length > 1
          ? b`<button class="btn btn-xs btn-ghost" data-v="later" title="Put this one off: the next ask comes up, and this comes round again after it"
              @click=${() => laterOnRule(r.rule)}>Later</button>`
          : A
      }
      <button class="btn btn-xs btn-primary ml-auto" data-v="answer" data-question="${asked.id}"
        @click=${() => answerOnRule(r.rule, (S.verdictNote ?? '').trim(), S.askChoice)}>${queue.length > 1 ? 'Answer \u2192 next' : 'Answer'}</button>
    </div>
  </div>`;
  }

  /*
   * The rule's conversation: every thread ever filed on it, as ONE stream
   * (ADR 0006 §1). A rule used to draw its threads as cards and its verdict
   * box somewhere else, so the fail-why, the agent's fix and the pass that
   * accepted it were three places to read one exchange. Here each thread's
   * opening message carries a tag naming the thread and what it is; the tag
   * is the door to the thread's own screen, which is still where a pin's
   * sketch and a question's Answer live.
   */
  /*
   * Every message of every thread on the rule, oldest first, each tagged
   * with the thread it is on where a reader would lose track (see below).
   * Shared by the detail, which shows the last of them, and the history
   * screen, which shows them all (n-0319).
   */
  function ruleMessages(r) {
    const all = conversationOf(r.rule);
    /*
     * Which thread a message is on, said where a reader would lose track: a
     * reply following a message from another thread carries "↳ n-0271"; an
     * answer carries "↳ answer · q-0270" wherever it falls, cut to a few
     * lines, and its tag opens the question (q-0270; Topher, 2026-09-21).
     * Before this only opening messages were tagged, so an answer to a
     * question five threads up read as a message on nothing.
     */
    const answerOf = (t) =>
      (t.replies ?? []).find((m) => m.answer) ??
      (t.chosen ? [...(t.replies ?? [])].reverse().find((m) => !MSG.isAgent(m.author)) : null);
    const messages = all
      .flatMap((t) => {
        const answer = t.kind === 'question' ? answerOf(t) : null;
        return MSG.messages(t).map((m, i) =>
          i
            ? {
                ...m,
                on: t.id,
                thread: t.id,
                ...(m === answer ? { tag: `\u21b3 answer \u00b7 ${t.id}`, clamp: true } : {}),
              }
            : {
                ...m,
                on: t.id,
                thread: t.id,
                tag: `${t.id} \u00b7 ${t.kind === 'question' ? 'question' : (t.reason ?? 'feedback')} \u00b7 ${t.status}`,
              },
        );
      })
      .sort((a, b) => String(a.created ?? '').localeCompare(String(b.created ?? '')))
      .map((m, i, list) =>
        m.tag || i === 0 || list[i - 1].on === m.on ? m : { ...m, tag: `\u21b3 ${m.on}` },
      );
    return { all, messages };
  }

  /** A click on a thread tag anywhere in a stream opens that thread's screen. */
  const openTagged = (e) => {
    const tag = e.target?.closest?.('.wd-tag[data-thread]');
    if (tag) openThreadView(tag.dataset.thread);
  };

  /*
   * The whole conversation, one slide to the right of the rule (n-0319): the
   * detail shows only the last thing said, because a rule that has been
   * talked about for a fortnight is a page of scrolling before the box you
   * came to type in. This is the same trip a thread's own screen makes, and
   * the way back is the rule.
   */
  function historyPane() {
    const r = S.selected;
    if (!r) return A;
    const { all, messages } = ruleMessages(r);
    const known = (S.data?.rows ?? []).map((x) => x.rule);
    const note = liveNoteOn(r.rule);
    return b`<div class="flex items-center gap-2 px-2 pt-2">
      <button class="btn btn-ghost btn-xs text-primary" data-testid="history.back"
        @click=${() => {
          S.view = 'detail';
          requestRender();
        }}>\u2190 ${shortName(r)}</button>
    </div>
    <div class="px-3.5 pt-1 pb-2">
      <div class="${LBL} mb-1">Conversation \u00b7 ${all.length} thread${all.length === 1 ? '' : 's'} \u00b7 ${messages.length} message${messages.length === 1 ? '' : 's'}</div>
    </div>
    <div class="min-h-0 flex-1 overflow-y-auto px-3.5 pb-3">
      ${
        messages.length
          ? b`<div class="wd-stream" data-testid="history.stream" @click=${openTagged}>${o$1(
              MSG.stream(
                { replies: messages },
                {
                  rules: known,
                  pending: note ? (pendingReplies.get(note.id) ?? []) : [],
                  names: names(),
                },
              ),
            )}</div>`
          : b`<p class="text-[12.5px] opacity-50">Nothing said on this rule yet.</p>`
      }
    </div>`;
  }

  /*
   * What changed since you signed (panel.walkdown.what-changed-since-you-signed).
   * Asked of the server once per rule and signature: the wording you signed
   * lives only in git, and finding it again is a walk through a file's
   * history, so the answer is kept for as long as the panel is open.
   */
  const sinceAnswers = new Map();

  /** Your newest signature on the rule, when it was given on older words. */
  function yourOlderSignature(r) {
    const you = new Set(S.data?.identity?.handles ?? []);
    if (whoAmI()) you.add(whoAmI());
    const yours = (r.acceptance ?? [])
      .filter((a) => you.has(a.signer ?? a.actor) && a.statementHash)
      .sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
    return yours[0]?.state === 'stale' ? yours[0] : null;
  }

  function sinceAnswer(r, sig) {
    const key = `${S.data?.key}|${r.rule}|${sig.statementHash}|${sig.created}`;
    if (sinceAnswers.has(key)) return sinceAnswers.get(key);
    sinceAnswers.set(key, null);
    const q = new URLSearchParams({ rule: r.rule, hash: sig.statementHash, at: sig.created });
    fetch(api(`/api/since-signed?${q}`))
      .then((res) => res.json())
      .then((out) =>
        sinceAnswers.set(
          key,
          out?.error ? { signed: sig.created, found: false, changes: [], reasons: [] } : out,
        ),
      )
      .catch(() =>
        sinceAnswers.set(key, { signed: sig.created, found: false, changes: [], reasons: [] }),
      )
      .finally(requestRender);
    return null;
  }

  /*
   * "Oct 2". A reason's time is a UTC instant, read in the reader's zone. A
   * day alone (`at: 2026-10-20`), which only an old `reworded` entry carries,
   * is that calendar day rather than midnight in London, so it is read in UTC.
   */
  function onDay(at) {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(at));
    const t = new Date(day ? `${at}T12:00:00Z` : at);
    if (!Number.isFinite(t.getTime())) return String(at ?? '');
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: day ? 'UTC' : S.data?.identity?.timezone || undefined,
      }).format(t);
    } catch {
      return t.toISOString().slice(0, 10);
    }
  }

  const KIND = { added: 'Added', removed: 'Removed', reworded: 'Reworded' };

  function sinceSigned(r) {
    const sig = yourOlderSignature(r);
    if (!sig) return A;
    const out = sinceAnswer(r, sig);
    const step = (c) =>
      c.kind === 'reworded'
        ? c.runs.map((run) =>
            run.kind === 'went'
              ? b`<span class="line-through opacity-50">${run.text}</span>`
              : run.kind === 'came'
                ? b`<span class="rounded-sm bg-base-content/10 px-px">${run.text}</span>`
                : run.text,
          )
        : c.text;
    return b`<div class="mt-2 max-h-64 overflow-y-auto border-y border-dashed border-base-content/20 py-1.5 text-[11px] leading-snug" data-testid="detail.since-signed">
    <div class="opacity-70">This rule has changed since you signed it on ${onDay(sig.created)}.</div>
    ${
      !out
        ? b`<div class="mt-1 opacity-50">Finding the wording you signed\u2026</div>`
        : out.found
          ? b`<ul class="mt-1">${out.changes.map(
              (
                c,
              ) => b`<li class="grid grid-cols-[4.3rem_1fr] gap-1.5 py-0.5" data-kind="${c.kind}">
                <span class="pt-px text-[9px] uppercase tracking-wider opacity-45">${KIND[c.kind]}</span>
                <span class="opacity-80 ${c.kind === 'removed' ? 'line-through opacity-50' : ''}"><b>${c.phase}</b> ${step(c)}</span>
              </li>`,
            )}</ul>`
          : b`<div class="mt-1 opacity-60">The wording you signed is no longer on record, so the steps cannot be compared. Read them again below.</div>`
    }
    ${
      out?.reasons?.length
        ? b`<div class="mt-1.5 border-t border-dotted border-base-content/15 pt-1" data-testid="detail.since-signed-why">${out.reasons.map(
            (w) =>
              b`<div class="grid grid-cols-[3rem_1fr] gap-1.5 py-0.5 opacity-75"><span class="opacity-55">${onDay(w.at)}</span><span>${w.why}</span></div>`,
          )}</div>`
        : A
    }
  </div>`;
  }

  function conversation(r, picked) {
    const known = (S.data?.rows ?? []).map((x) => x.rule);
    const { all, messages } = ruleMessages(r);
    const note = liveNoteOn(r.rule);
    const asked = openQuestionOn(r.rule);
    // Answered and not yet folded in: the rule is the agent's, and a verdict
    // now would be on words about to move - so the pair waits with the rule
    // (status.attention.agent-queue; Topher, 2026-09-18).
    const folding = threadsFor(r.rule).some((t) => t.kind === 'question' && t.status === 'answered');
    const turn = ruleTurn(r);
    const placeholder = asked
      ? 'Reply\u2026'
      : folding
        ? 'Reply\u2026'
        : S.session
          ? r.built
            ? 'Reply, or say why \u2014 for Fail or Waive\u2026'
            : 'Reply, or say what should change \u2014 for Refine or Waive\u2026'
          : note
            ? 'Reply\u2026'
            : 'Start a conversation about this rule\u2026';
    const open = openTagged;
    /*
     * The last thing said, and a door to the rest (n-0319). The whole stream
     * used to sit here, and on a rule talked about for a fortnight the box
     * you came to type in was a page of scrolling away. The last message
     * keeps its tag, so it still says which thread it is on.
     */
    const last = messages.at(-1);
    return b`<div class="relative -mx-3.5 border-t border-base-300 px-3.5 pt-2 ${dropZoneClass('rule')}" data-testid="detail.conversation"
    @dragenter=${ruleZone.enter} @dragleave=${ruleZone.leave} @dragover=${ruleZone.over} @drop=${ruleZone.drop}>
    ${dropCover('rule', 'It goes with the next thing you say on this rule - a why, a reply, an answer.')}
    <div class="${LBL} mb-1 flex items-center">Conversation${all.length ? b` <span class="ml-1 font-normal normal-case tracking-normal opacity-70">\u00b7 ${all.length} thread${all.length === 1 ? '' : 's'}</span>` : A}${
      messages.length > 1
        ? b`<button class="btn btn-ghost btn-xs ml-auto h-5 min-h-0 px-1.5 font-normal normal-case tracking-normal text-primary" data-testid="detail.history-open"
            title="Every message of every thread on this rule, oldest first"
            @click=${() => {
              S.view = 'history';
              requestRender();
            }}>History \u00b7 ${messages.length} \u2192</button>`
        : A
    }</div>
    ${
      last
        ? b`<div class="wd-stream" data-testid="detail.stream" @click=${open}>${o$1(
            MSG.stream(
              { replies: [{ ...last, tag: last.tag ?? `\u21b3 ${last.on}` }] },
              {
                rules: known,
                pending: note ? (pendingReplies.get(note.id) ?? []) : [],
                names: names(),
              },
            ),
          )}</div>`
        : b`<p class="pb-1 text-[12.5px] opacity-50">Nothing said on this rule yet.</p>`
    }
    ${sinceSigned(r)}
    ${
      asked
        ? askCard(r, asked, open)
        : b`<div class="relative mt-3 mb-1.5 rounded border border-dashed px-2 pt-2.5 pb-1.5 text-[11px] leading-snug ${TURN[turn.party].line}"
      data-testid="detail.turn" data-party="${turn.party}">
      <span class="absolute -top-[7px] left-2 rounded px-1 text-[9px] font-bold uppercase leading-[14px] tracking-wider ${TURN[turn.party].chip}">${turn.label}</span>
      <span class="opacity-75">${turn.text}</span>
    </div>`
    }
    <!-- One box for everything said on the rule: a reply, a fail's why, a
         waive's reason. It rides ABOVE the buttons, so the why is typed
         where the verdict is pressed (Topher, 2026-09-18). -->
    ${pastedShots('ruleShots', 'detail.shots')}
    <textarea id="wdp-vnote" data-testid="detail.feedback" rows="2" class="textarea textarea-xs w-full resize-none"
      placeholder="${placeholder}"
      .value=${l(S.verdictNote)}
      @input=${(e) => {
        S.verdictNote = e.currentTarget.value;
      }}
      @paste=${(e) => pasteShots(e, 'ruleShots')}
      @keydown=${(e) => {
        /*
         * Enter says the words on the rule - a reply, never a verdict: a
         * pass or a fail is a press on its own button. The thread screen
         * sent on Enter and this box did not, so the same words in the
         * rule's box did nothing until Reply was found (Topher,
         * 2026-09-21, n-0332). Shift+Enter breaks the line.
         */
        if (!enterSends(e)) return;
        const reply = e.currentTarget.closest('.wdp-detail')?.querySelector('[data-v="reply"]');
        if (reply) replyOnRule(reply, r.rule);
      }}></textarea>
    <!-- Waive alone at the far left, the reach-for buttons on the right,
         the verdict last: the thread screen's row, on the rule. No "as
         <name>" beside them: who is recorded is chosen once, when a
         walkdown starts and each role is signed for, and never re-offered
         at the moment of an action (Topher, 2026-09-18). -->
    <div class="mt-1 flex flex-wrap items-center justify-end gap-1" data-testid="detail.verdict">
      ${
        // While the rule asks, Waive lives on the ask card with the answer;
        // here the row is Reply alone, because a reply is the only thing
        // this box does until the asks are answered.
        note && !asked
          ? b`<button class="btn btn-xs btn-outline btn-warning mr-auto" data-v="waived" title="Never mind: close the rule\u2019s conversation with a reason"
            @click=${() => waiveOnRule(r.rule, (S.verdictNote ?? '').trim())}>Waive</button>`
          : A
      }
      <button class="btn btn-xs btn-outline border-base-300 text-base-content/70" data-v="reply" data-note-rule="${r.rule}"
        @click=${(e) => replyOnRule(e.currentTarget, r.rule)}>Reply</button>
      ${
        !S.session || asked || folding
          ? A
          : r.built
            ? b`<button class="btn btn-xs ${picked === 'fail' ? 'btn-error' : 'btn-outline btn-error'}" data-v="fail" @click=${(e) => fire(e.currentTarget, 'verdict', { status: 'fail' })}>\u2717 Fail</button>
        <button class="btn btn-xs ${picked === 'pass' ? 'btn-success' : 'btn-outline btn-success'}" data-v="pass" @click=${(e) => fire(e.currentTarget, 'verdict', { status: 'pass' })}>\u2713 Pass</button>`
            : b`<button class="btn btn-xs ${picked === 'refining' ? 'btn-warning' : 'btn-outline btn-warning'}" data-v="refining" @click=${(e) => fire(e.currentTarget, 'verdict', { status: 'refining' })}>\u270e\ufe0e Refine</button>
        <button class="btn btn-xs ${picked === 'approved' ? 'btn-success' : 'btn-outline btn-success'}" data-v="approved" @click=${(e) => fire(e.currentTarget, 'verdict', { status: 'approved' })}>\u270d\ufe0e Approve</button>`
      }
    </div>
    ${
      S.verdictSay || S.composerSay
        ? b`<div data-testid="detail.say" class="mt-1 text-[11px] text-warning">${S.verdictSay || S.composerSay}</div>`
        : A
    }
  </div>`;
  }

  function detailPane() {
    const r = S.selected;
    // A pin with no rule has no rule screen: it opens on the thread screen
    // itself, and this slot is only what slides past on the way there.
    if (!r)
      return b`
    <div class="flex items-center px-2 pt-2">
      <button class="wdp-back btn btn-ghost btn-xs text-primary" data-testid="detail.back" @click=${backToList}>← All rules</button>
    </div>
    <div class="px-3.5 pt-1 text-[12.5px] opacity-60">This thread is not attached to a rule.</div>`;
    /*
     * The rule's own words - statement, because, history, and the steps - are
     * markdown, read through the same renderer a thread body is (n-0288): a
     * backticked path is code, a list is a list, and both sides of the panel
     * spell an anchor the same way (Topher, 2026-09-13). Most fields are one
     * paragraph and sit inline beside a label, so a lone <p> is unwrapped.
     *
     * A step writes the things it is about in backticks - anchors and screen
     * ids, the same tokens lint scans for. An anchor among them is a pointer:
     * hovering it lights the element up on the surface under review, so
     * reading a step and finding what it means are one act rather than a hunt
     * (n-0087). Only DECLARED anchors get the treatment; anything else in
     * backticks is a screen id or prose and stays plain type. The hover is
     * delegated from the field, since the code spans are rendered as HTML
     * rather than as templates.
     */
    const anchors = declaredAnchors();
    const known = (S.data?.rows ?? []).map((x) => x.rule);
    const prose = (text) => {
      const tpl = document.createElement('template');
      tpl.innerHTML = MSG.body(text, { rules: known });
      for (const c of tpl.content.querySelectorAll('code')) {
        const tok = c.textContent;
        if (!anchors.has(tok) || c.closest('pre')) continue;
        c.classList.add(
          'wdp-anchor',
          'cursor-help',
          'underline',
          'decoration-dotted',
          'underline-offset-2',
        );
        c.dataset.anchor = tok;
        c.title = 'Show this on the surface';
      }
      const kids = tpl.content.children;
      return o$1(
        kids.length === 1 && kids[0].tagName === 'P' ? kids[0].innerHTML : tpl.innerHTML,
      );
    };
    const anchorOf = (e) => e.target?.closest?.('code[data-anchor]');
    const hoverIn = (e) => {
      const c = anchorOf(e);
      if (c) fire(c, 'highlight', { anchor: c.dataset.anchor });
    };
    const hoverOut = (e) => {
      if (anchorOf(e)) fire(e.currentTarget, 'highlight', { anchor: null });
    };
    // The inherit variant keeps the field's own size; .wd-text alone is a chat line.
    const TEXT = 'wd-text wd-inherit';
    /*
     * Given and when are the situation and the act - read as prose beside
     * their label. Then is the list of things to look for: one bullet per
     * clause (a run-on paragraph hid where one ended, n-0235), dropped BELOW
     * its label rather than beside it, because the clauses are the long part
     * and a narrow column beside a label wraps every one of them (Topher,
     * 2026-09-13).
     */
    const steps = r.steps
      ? Object.entries(r.steps).map(([ph, items]) =>
          ph === 'then'
            ? b`<div class="col-span-2 pt-1"><div class="${LBL}">${ph}</div>
              <ul class="${TEXT} list-disc pl-4 pt-0.5" data-testid="detail.then" @mouseover=${hoverIn} @mouseenter=${hoverIn} @mouseout=${hoverOut}>${items.map(
                (s) => b`<li>${prose(s)}</li>`,
              )}</ul></div>`
            : b`<span class="${LBL} pt-1">${ph}</span><div class="${TEXT}" data-testid="detail.${ph}" @mouseover=${hoverIn} @mouseenter=${hoverIn} @mouseout=${hoverOut}>${items.map(
              (s, i) => b`${i ? b`<br />` : A}${prose(s)}`,
            )}</div>`,
        )
      : null;
    const picked = S.session?.verdicts[r.rule];
    // Step through the rules in the order the list shows them, without going
    // back to it. The back link keeps its word ("All rules") so the bare
    // arrows beside it read as the stepper rather than as a second way out.
    /*
     * The list groups by screen now, so blueprint order and rail order are two
     * different sequences. The stepper follows the RAIL - it exists to move
     * through the rules the way they are shown, and arrows that jumped to
     * whatever came next in a file would land somewhere the reviewer was not
     * looking.
     */
    const walk = orderedRows();
    const at = walk.findIndex((x) => x.rule === r.rule);
    const step = (row, cls, glyph, label) =>
      b`<div class="tooltip tooltip-left" data-tip="${row ? `${label} rule: ${shortName(row)}` : `No ${label.toLowerCase()} rule`}">
      <button class="${cls} btn btn-ghost btn-xs" data-testid="detail.stepper" data-goto="${row ? row.rule : A}" ?disabled=${!row}
        @click=${row ? (e) => fire(e.currentTarget, 'open-rule', { rule: row.rule }) : A}>${glyph}</button>
    </div>`;
    /*
     * A screen can be a STATE rather than an address - a filtered list, an open
     * drawer, the second time you submit the same form - and a state shares its
     * URL with the page it is a state of. Walking to a rule about one navigates
     * to that shared address and lands you on the page, not in the state, so
     * the storyboard's setup is the rest of the sentence: it says what to do on
     * arrival. Above the steps, because it happens before them.
     */
    const setupScreen = ruleScreen(r);
    const setupRun = runOf(setupScreen);
    // Steps the panel runs (ADR 0017 §2), or prose it shows and never runs.
    // A screen signed in as somebody shows its setup block whatever it runs, and its prose inside it.
    const signedIn = Boolean(setupScreen?.signedIn);
    const setup =
      setupRun?.steps.length || signedIn ? null : (setupRun?.prose ?? setupScreen?.app?.setup);
    /*
     * Which screen this rule is about, said plainly and above the steps.
     *
     * It was only ever implicit before - the surface moved when you opened the
     * rule, and if it moved somewhere wrong the rule looked wrong instead. A
     * rule pointed at the wrong screen is a common and quiet error in a
     * blueprint this size, and it cannot be corrected by somebody who cannot
     * see what was chosen.
     *
     * A flow is drawn as the chain it is, because the LAST screen of a flow is
     * the one the rule is judged on (ruleScreen) and a chain that did not show
     * its end would answer a different question.
     */
    const ids = r.flow?.length ? r.flow : (r.screens ?? []);
    const sep = r.flow?.length ? ' → ' : ', ';
    /*
     * A screen the storyboard does not carry says so IN WORDS, and wears the
     * error colour rather than the warning one (n-0123). It used to be the
     * bare id in warning yellow and nothing else - which a reader who did not
     * know the convention read as a screen that exists, and which borrowed the
     * panel's "waiting on you" colour to say something untrue about who was
     * blocked. Marked by colour is not marked as unknown.
     */
    const name = (id) => {
      const sc = screenById(id);
      if (!sc)
        return b`<span class="text-error">${id}</span>
            <span class="text-[11.5px] opacity-60">— not in the storyboard</span>`;
      return b`<span>${sc.title ?? id}</span>${
      sc.title
        ? b` <code class="rounded bg-base-200 px-1 text-[11px] opacity-70">${id}</code>`
        : A
    }`;
    };
    return b`
    <div class="flex items-center px-2 pt-2">
      <button class="wdp-back btn btn-ghost btn-xs text-primary" data-testid="detail.back" @click=${backToList}>← All rules</button>
      <div class="ml-auto flex gap-0.5">
        ${step(at > 0 ? walk[at - 1] : null, 'wdp-prev', '←', 'Previous')}
        ${step(at >= 0 && at < walk.length - 1 ? walk[at + 1] : null, 'wdp-next', '→', 'Next')}
      </div>
    </div>
    <div class="flex flex-col gap-3 px-3.5 pb-3.5 pt-1">
      <div>
        <!-- The same strip the list drew, in the same order, so opening a
             rule does not cost you the marks you opened it for. It is the
             list's own function, not a copy: two drawings of one vocabulary
             is how the CLI and the panel came to disagree about ✍︎ (n-0118). -->
        <div class="flex items-center gap-2">
          ${tierMarks(r, needsYou(r.rule), { tipDown: true })}
          <!-- The id is a button that copies itself (n-0320): an id you can
               name is an id you paste into a commit, a run record or a
               message, and selecting eleven-pixel text by hand is nobody's
               idea of naming it. -->
          <button type="button" class="cursor-pointer break-all text-left font-mono text-[11px] opacity-40 hover:opacity-80"
            data-testid="detail.rule-id" title="Copy the rule id"
            @click=${() =>
              navigator.clipboard
                ?.writeText(r.rule)
                .then(() => toast(`Copied <code>${r.rule}</code>`, { tone: 'success' }))
                .catch(() =>
                  toast('Could not reach the clipboard.', { tone: 'error' }),
                )}>${r.rule}</button>
        </div>
        <p class="${TEXT} text-[15px] leading-relaxed" data-testid="detail.statement" @mouseover=${hoverIn} @mouseenter=${hoverIn} @mouseout=${hoverOut}>${prose(r.statement)}</p>
        <!-- The reason and the story behind it, under the claim and quieter
             than it: read when you want to argue with the rule, skipped when
             you want to judge it. Neither is hashed, so neither is the rule. -->
        ${
          r.because
            ? b`<p class="${TEXT} pt-1.5 text-[13px] leading-relaxed opacity-70" data-testid="detail.because" @mouseover=${hoverIn} @mouseenter=${hoverIn} @mouseout=${hoverOut}><span class="${LBL}">because</span> ${prose(r.because)}</p>`
            : A
        }
        ${
          r.history
            ? b`<p class="${TEXT} pt-1 text-[12.5px] leading-relaxed opacity-55" data-testid="detail.history" @mouseover=${hoverIn} @mouseenter=${hoverIn} @mouseout=${hoverOut}><span class="${LBL}">history</span> ${prose(r.history)}</p>`
            : A
        }
        ${elsewhere$1(r)}
      </div>
      ${setupRun?.steps.length || signedIn ? setupSteps(setupScreen, setupRun) : A}
      ${
        typeof setup === 'string' && setup
          ? b`<div>
          <!-- "Setup" is the storyboard's own word for this field, and the
               panel calling it something else made a reviewer translate
               between the two (n-0099). -->
          <div class="${LBL} mb-1.5">Setup</div>
          <div class="rounded border border-warning/40 bg-warning/10 px-2 py-1.5 text-[13px] leading-relaxed"
            data-testid="detail.setup">${setup}</div>
        </div>`
          : A
      }
      <div>
        <div class="${LBL} mb-1.5">Screen</div>
        <div class="text-[13px] leading-relaxed" data-testid="detail.screen">${
          ids.length
            ? ids.map((id, i) => b`${i ? sep : A}${name(id)}`)
            : b`<span class="opacity-50">${
                isHeadless(r)
                  ? 'No screen — this rule is judged without one, by its checks and recorded behaviour rather than by looking; what is on the desk is beside the point.'
                  : 'No screen named.'
              }</span>`
        }</div>
      </div>
      ${
        steps
          ? b`<div><div class="${LBL} mb-1.5">Steps</div>
        <div class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-[13px] leading-relaxed"
          data-testid="detail.steps">${steps}</div></div>`
          : A
      }
      ${
        /*
         * The check source, which hangs off the rule's CHECK REFS and not off
         * its steps.
         *
         * It used to be drawn inside the Steps block, so a rule with no steps
         * had no disclosure at all - and the rules with no steps were exactly
         * the ones whose check IS the specification: screenless derivation
         * law, judged by reading a test rather than by looking at a screen.
         * The panel said "checks passed" and offered the one thing that says
         * what passed nowhere at all (n-0245). Steps are now required of every
         * rule, so this can no longer bite the same way, but the nesting was
         * wrong on its own terms: these are two different things about a rule.
         */
        checkRefs(r).length
          ? b`<!-- The steps are the rule; the source that checks them is a
             technical detail, so it waits until asked for - and then it
             opens over the whole desk rather than into a letterbox under the
             steps (n-0318), with a link to the same lines on GitHub. -->
        <button type="button" class="flex w-full items-center gap-1 rounded border border-base-300 bg-base-200/60 px-2 py-1 text-left text-[11.5px] hover:bg-base-200"
          data-testid="detail.technical-disclosure" data-checks="${r.rule}" title="Read the checks that verify this rule"
          @click=${() => openSource(r.rule)}>
          <span class="opacity-60">Check source · ${checkRefs(r).join(', ')}</span>
          <span class="ml-auto opacity-50">↗</span>
        </button>`
          : A
      }
      <div>
        <div class="${LBL} mb-1.5">Evidence</div>
        <div data-testid="detail.evidence">${evidenceRows(r)}</div>
      </div>
      <div>
        <div class="${LBL} mb-1.5">Verify</div>
        <div class="text-[13px]" data-testid="detail.verify">${r.verify.join(', ')}</div>
      </div>
      ${conversation(r, picked)}
    </div>`;
  }

  /*
   * The Screens tab: which screen this page is, and which screens have a design
   * on file to compare against at all.
   */


  /** Where the picker's view is remembered - this browser's, like a collapsed section. */
  const SCREENS_VIEW_KEY = 'walkdown:screens-view';
  async function loadScreensView() {
    const v = await store.get(SCREENS_VIEW_KEY).catch(() => null);
    if (v === 'board' || v === 'list') S.screensView = v;
  }

  /*
   * The picker has two views of the same storyboard (Topher, n-0095): the
   * list, which answers "which screen is this page" a row at a time, and the
   * board, which lays every screen out small so the whole product is taken in
   * at a glance. Same rows, same pick, same Detect; only the drawing differs.
   */
  function viewTabs() {
    const tab = (
      id,
      label,
    ) => b`<button role="tab" class="tab tab-xs ${S.screensView === id ? 'tab-active' : ''}"
    data-testid="panel.screens-view" data-view="${id}" aria-selected="${S.screensView === id}"
    @click=${(e) => fire(e.currentTarget, 'screens-view', { view: id })}>${label}</button>`;
    return b`<div role="tablist" class="tabs tabs-boxed tabs-xs mx-3.5 mb-1 w-fit" data-testid="panel.screens-views">
    ${tab('list', 'List')}${tab('board', 'Storyboard')}
  </div>`;
  }

  /*
   * The board: one card per screen in storyboard order, each a small picture
   * of the page - photographed by the server once and kept until Redraw asks
   * again (lib/screenshots.js). It was a live frame per screen first, and
   * seven pages rendering inside the page reviewing them wreaked havoc on the
   * host's CSS (Topher, 2026-09-21). The picture is of the build where the
   * screen has a path, the design otherwise; a screen with neither says so.
   */
  // 1280 x 800 scaled to a size the page can be READ at: the first cut was 196
  // wide, and at that size nothing on the card could be made out (Topher, 2026-09-21).
  /*
   * A page that redirected - most often to a sign-in, since the server's
   * browser has none of the reviewer's cookies - is not a picture of the screen
   * its card names. The card says where it landed instead of passing a login
   * page off as the dashboard (2026-09-23).
   */
  function landedMark(img, id) {
    fetch(api(`/api/screenshot?screen=${encodeURIComponent(id)}&meta=1`))
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        const frame = img.parentElement;
        if (!m?.landed || !frame || frame.querySelector('[data-testid="panel.screens-card-landed"]'))
          return;
        const tag = document.createElement('span');
        tag.dataset.testid = 'panel.screens-card-landed';
        tag.className =
          'absolute inset-x-0 bottom-0 truncate bg-warning px-1.5 py-0.5 text-[10.5px] font-semibold text-warning-content';
        let where = m.landed;
        try {
          const u = new URL(m.landed);
          where = u.pathname + u.search;
        } catch {
          /* keep the whole address */
        }
        tag.textContent = `landed on ${where}`;
        tag.title = `Asked for ${m.page}, and the page went to ${m.landed} - a sign-in, most likely. The server's browser is not signed in.`;
        frame.appendChild(tag);
      })
      .catch(() => {});
  }

  const CARD_W = 280;
  const CARD_H = 175;
  let redrawn = 0; // bumps the pictures' addresses so the browser asks again
  function board(screens, here) {
    return b`<div class="grid grid-cols-3 gap-2 px-3.5 pb-2" data-testid="panel.screens-board">
    ${screens.map((sc) => {
      const on = S.pickedScreen === sc.id;
      const is = !S.pickedScreen && here?.id === sc.id;
      const design = ghostSource(sc);
      const drawable = Boolean(sc.app?.path || design);
      const src = drawable
        ? api(
            `/api/screenshot?screen=${encodeURIComponent(sc.id)}${redrawn ? `&refresh=1&r=${redrawn}` : ''}`,
          )
        : null;
      return b`<button class="flex flex-col gap-1 rounded-box border p-1.5 text-left hover:bg-base-200 ${
        on || is ? 'border-primary' : 'border-base-300'
      }" data-screen="${sc.id}" data-testid="panel.screens-card" title="${sc.title ?? sc.id}"
        @click=${(e) => fire(e.currentTarget, 'pick-screen', { id: sc.id })}>
        <span class="relative block overflow-hidden rounded bg-base-200" style="width:${CARD_W}px;height:${CARD_H}px">
          ${
            src
              ? b`<img src="${src}" alt="${sc.title ?? sc.id}" loading="lazy" decoding="async" draggable="false"
                  class="block h-full w-full object-cover object-top"
                  @load=${(e) => landedMark(e.currentTarget, sc.id)}
                  @error=${(e) => {
                    const gone = document.createElement('span');
                    gone.className =
                      'flex h-full items-center justify-center px-2 text-center text-[10.5px] text-warning';
                    gone.dataset.testid = 'panel.screens-card-undrawn';
                    gone.textContent = 'could not draw it';
                    e.currentTarget.replaceWith(gone);
                  }}>`
              : b`<span class="flex h-full items-center justify-center text-[10.5px] opacity-40">nothing to draw</span>`
          }
          ${on || is ? b`<span class="absolute right-1 top-1 rounded bg-primary px-1 text-[9px] font-bold uppercase text-primary-content">${on ? 'picked' : 'here'}</span>` : A}
        </span>
        <span class="min-w-0" style="width:${CARD_W}px">
          <span class="block truncate text-[13px]">${sc.title ?? sc.id}</span>
          <span class="flex items-center gap-1 font-mono text-[10.5px] opacity-40">
            <span class="truncate">${sc.id}</span>
            <span class="ml-auto shrink-0 font-sans ${design ? '' : 'text-warning opacity-100'}">${
              design ? (design.proposed ? 'proposed' : 'design') : 'no design'
            }</span>
          </span>
        </span>
      </button>`;
    })}
    <!-- The pictures are kept until asked for again: a page that changed shape
         is redrawn from here, not by clearing anything. -->
    <div class="col-span-3 flex justify-end">
      <button class="btn btn-ghost btn-xs" data-testid="panel.screens-redraw" title="Photograph every screen again"
        @click=${(e) => {
          e.stopPropagation();
          redrawn = Date.now();
          fire(e.currentTarget, 'screens-view', { view: 'board' });
        }}>Redraw</button>
    </div>
  </div>`;
  }

  /**
   * Wire a rendered screen list. Lives apart from the list itself because the
   * two are now in different places: the rows are drawn into the bar's picker,
   * and picking one closes it - a chooser that stayed open over the screen it
   * just took you to would be covering its own result.
   */

  /* How a screen is set up, in a line: its recipe if it names one, then each step. */
  function howSetUp(sc) {
    const run = runOf(sc);
    if (!run?.steps.length) return b`No setup`;
    const said = run.steps.map((st, i) => {
      const lead = i ? ', then ' : '';
      const verb = st.kind === 'wait_for' ? 'wait for' : st.kind;
      const fields = Object.entries(st.fields ?? {});
      return b`${lead}${i || run.recipe ? verb : verb[0].toUpperCase() + verb.slice(1)} <code>${st.value}</code>${
      fields.length
        ? b` with ${fields.map(([k, v], j) => b`${j ? ', ' : ''}${k} <code>${v}</code>`)}`
        : A
    }`;
    });
    return run.recipe ? b`Recipe <code>${run.recipe}</code>: ${said}` : said;
  }

  /*
   * Two states of one page, and nothing to say which this is (ADR 0017 §4).
   * The picker opens by itself on this, above its ordinary list: the address
   * alone cannot answer, so the person does.
   */
  function tiedNote() {
    const tied = tiedScreens();
    if (!tied.length) return A;
    const count = ['Two', 'Three', 'Four'][tied.length - 2] ?? String(tied.length);
    return b`<div class="tied" data-testid="panel.screen-tied">
    <div class="note">${count} screens share <code>${tied[0].app?.path ?? ''}</code>. They differ only in how they are set up,
      so the address cannot say which one this is. Pick the one you are on.</div>
    ${tied.map(
      (
        sc,
      ) => b`<button class="row" role="option" data-screen="${sc.id}" data-testid="panel.screen-tied-row"
        @click=${(e) => fire(e.currentTarget, 'pick-screen', { id: sc.id })}>
        <div class="name">${sc.title ?? sc.id}</div>
        <div class="how">${howSetUp(sc)}</div>
      </button>`,
    )}
    <div class="foot">Picking one runs its setup here. Nothing is filed under either until you do.</div>
  </div>`;
  }

  function screensPane() {
    const screens = S.data.storyboard ?? [];
    if (!screens.length)
      return b`<p class="p-3.5 text-[12.5px] opacity-40">No screens in this blueprint — headless rules only.</p>`;
    const here = currentScreen();
    const auto = !S.pickedScreen;
    return b`
    ${tiedNote()}
    ${viewTabs()}
    <button class="flex w-full items-center gap-2 px-3.5 py-2 text-left text-[12.5px] hover:bg-base-200"
      data-screen="" @click=${(e) => fire(e.currentTarget, 'pick-screen', { id: null })}>
      <span class="w-3.5 shrink-0 text-center ${auto ? 'text-primary' : 'opacity-30'}">${auto ? '\u25c9' : '\u25cb'}</span>
      <span>Detect from the page</span>
      ${auto && here ? b`<span class="ml-auto text-[11px] opacity-50">${here.id}</span>` : A}
    </button>
    <div class="mx-3.5 my-1 border-t border-base-300"></div>
    ${
      S.screensView === 'board'
        ? board(screens, here)
        : screens.map((sc) => {
            const on = S.pickedScreen === sc.id;
            const design = ghostSource(sc);
            return b`<button class="flex w-full items-start gap-2 px-3.5 py-2 text-left hover:bg-base-200"
        data-screen="${sc.id}" @click=${(e) => fire(e.currentTarget, 'pick-screen', { id: sc.id })}>
        <span class="w-3.5 shrink-0 pt-0.5 text-center ${on ? 'text-primary' : 'opacity-30'}">${on ? '\u25c9' : '\u25cb'}</span>
        <span class="min-w-0">
          <span class="block truncate text-[13px]">${sc.title ?? sc.id}</span>
          <span class="block truncate font-mono text-[10.5px] opacity-40">${sc.id}</span>
        </span>
        <span class="ml-auto shrink-0 pt-0.5 text-[10.5px] ${design ? 'opacity-50' : 'text-warning'}">${
          design ? (design.proposed ? 'proposed' : 'design') : 'no design'
        }</span>
      </button>`;
          })
    }`;
  }

  /*
   * The Threads tab: every conversation on this blueprint, filtered the three
   * ways `walkdown threads` filters them, in the same words.
   */

  /*
   * ---- the Threads tab -------------------------------------------------
   *
   * A conversation used to be reachable only through the rule it was anchored
   * to, and once it ended it was reachable nowhere at all - the panel filters
   * terminal threads out of the rule list, the pins and the counts, and gave
   * nobody a way to ask for them back. `walkdown threads --all` could show
   * them; the panel could not. This is that view (n-0094).
   *
   * The three filters are the three questions the command line already
   * answers, in the same words, so the two never disagree about what "active"
   * means.
   */
  function threadsMatching(filter) {
    const all = S.data?.threads ?? [];
    if (filter === 'all') return all;
    if (filter === 'you') {
      /*
       * Whose turn it is, taken from the server's attention queue rather than
       * re-derived here. A note awaiting verification and a question awaiting
       * an answer are both work for a person, and the rules for that live in
       * status.js beside every other queue - a second copy in the panel is a
       * second thing to get wrong.
       */
      const owed = new Set(
        (S.data?.attention ?? []).filter((i) => i.who === 'human' && i.thread).map((i) => i.thread),
      );
      return all.filter((t) => owed.has(t.id));
    }
    /*
     * Active is every live thread that is NOT a rule's conversation: a thread
     * on a rule the walk can reach lives under that rule (ADR 0006 §3), and
     * listing it here too made the tab a second, longer copy of the walk. What
     * is left is the rare thread with no rule to walk - a pin on a page, a
     * question about the blueprint, a note on a retired rule.
     */
    return all.filter((t) => !TERMINAL.includes(t.status) && !onWalkableRule(t));
  }

  /** Where a thread is anchored, in words, for a list that is not scoped to one rule. */
  function threadWhere(t) {
    const a = t?.anchor ?? {};
    const sc = screenById(a.screen);
    return (
      [a.rule, a.element ?? (sc ? (sc.title ?? sc.id) : a.screen)].filter(Boolean).join(' · ') ||
      'not attached to anything'
    );
  }

  /*
   * The three questions over the thread list, with the one the tab's badge
   * counts - what waits on you - first and open by default, so the number on
   * the tab and the list under it are the same list (Topher, 2026-09-18).
   * They are drawn OUTSIDE the scrolling
   * wrapper as a sibling above it - the same shape as the rule list's search
   * box, and for the same reason. `position: sticky` is the reflex and the
   * wrong tool: the pane itself is what scrolls, so a sticky child sticks to a
   * scrollport that is already moving with it. A column with a fixed head and
   * a growing body needs no stacking, no offsets, and nothing to go wrong when
   * the list is short (n-0103).
   */
  function threadFilterBar() {
    const counts = {
      active: threadsMatching('active').length,
      you: threadsMatching('you').length,
      all: (S.data?.threads ?? []).length,
    };
    const pick = (id, label, hint) =>
      b`<button class="btn btn-xs join-item gap-1 ${S.threadFilter === id ? 'btn-primary' : 'btn-outline btn-primary'}"
      data-tfilter="${id}" title="${hint}"
      @click=${() => {
        // Changing which threads are listed is not opening one: back to the
        // list, or the filter would quietly re-answer a question about the
        // thread you are reading rather than about the list behind it.
        S.threadFilter = id;
        S.view = 'list';
        requestRender();
      }}>${label}<span class="opacity-60">${counts[id]}</span></button>`;
    return b`<div class="flex shrink-0 justify-center border-b border-base-300 px-3.5 py-2">
    <div class="join" data-testid="panel.thread-filter">
      ${pick('you', 'Awaiting you', 'A question unanswered, or a fix to verify, on nothing the walk can reach — the same queue walkdown status shows')}
      ${pick('active', 'Active', "Every live thread that is not a rule's conversation — those live under their rule")}
      ${pick('all', 'All', 'Every thread ever filed on this blueprint, rule conversations and ended ones included')}
    </div>
  </div>`;
  }

  function threadsPane() {
    const list = [...threadsMatching(S.threadFilter)].sort((a, b) =>
      threadTouched(b).localeCompare(threadTouched(a)),
    );
    const EMPTY = {
      active: b`No live thread outside a rule. A rule's conversation lives under the rule — <b>All</b> has every thread.`,
      you: b`Nothing is waiting on you.`,
      all: b`No threads yet. Drop a pin on the page, or leave a note on a rule, to start one.`,
    };
    /*
     * The redlines on the screen in hand, apart from what still waits: they
     * are not something to do, they are why something is the way it is (ADR
     * 0015 §4). Under All they are in the list like any thread.
     */
    const here = screenInHand()?.id;
    const redlines =
      S.threadFilter === 'all' || !here
        ? []
        : (S.data?.threads ?? []).filter((t) => t.reason === 'redline' && t.anchor?.screen === here);
    const waiting = list.length
      ? list.map((t) => threadCard(t, threadWhere(t)))
      : b`<p class="p-3.5 text-[12.5px] opacity-40">${EMPTY[S.threadFilter]}</p>`;
    return redlines.length
      ? b`${waiting}<div data-testid="panel.redlines">
        <div class="px-3.5 pb-0.5 pt-3 text-[10px] font-bold uppercase tracking-widest opacity-40">Where the build leaves the design</div>
        ${redlines.map((t) => threadCard(t, threadWhere(t)))}
      </div>`
      : waiting;
  }

  /*
   * The loading veil: what the panel says while the frame is fetching.
   *
   * It lives in the HOST document beside the frame rather than in the shadow
   * root, which is why it carries its styles inline, and it is marked as
   * walkdown's own chrome so pin mode ignores it.
   */

  /*
   * While the frame is fetching, say so. A page that takes its time leaves the
   * PREVIOUS screen on display, and a reviewer reads that as a walkdown that
   * went somewhere wrong rather than one still on its way - the slower the app,
   * the longer it lies (n-0071).
   *
   * Held back by a short delay, because a veil that flashes on every quick load
   * is its own kind of noise. Lives in the host document beside the frame, so
   * it carries its styles inline, and it is marked as walkdown's own chrome so
   * pin mode ignores it.
   */
  const VEIL_DELAY = 180;
  let veil = null;
  let veilTimer = null;

  /** Whether a veil is currently up — the frame's placement asks before it schedules. */
  const veilIsUp = () => Boolean(veil);

  function placeVeil() {
    if (!veil || !D.appFrame) return;
    const r = D.appFrame.getBoundingClientRect();
    veil.style.top = `${r.top}px`;
    veil.style.left = `${r.left}px`;
    veil.style.width = `${r.width}px`;
    veil.style.height = `${r.height}px`;
  }

  function showVeil(label) {
    if (!D.appFrame) return;
    if (!veil) {
      veil = document.createElement('div');
      veil.dataset.walkdownChrome = '';
      veil.dataset.testid = 'panel.frame-loading';
      veil.dataset.theme = 'blueprint';
      veil.style.cssText = `position:fixed; z-index:2147483004; border-radius:10px;
      display:flex; align-items:center; justify-content:center; gap:.55rem;
      background:rgba(255,255,255,.82); backdrop-filter:blur(1.5px);
      font:500 13px/1.4 ui-sans-serif, system-ui, sans-serif; color:#334155;
      pointer-events:none; transition:opacity .15s ease;`;
      veil.innerHTML = `<span style="width:14px;height:14px;border:2px solid currentColor;
        border-right-color:transparent;border-radius:50%;display:inline-block;
        animation:wdspin .7s linear infinite;opacity:.65"></span><span class="wd-veil-label"></span>
      <style>@keyframes wdspin{to{transform:rotate(360deg)}}</style>`;
      document.body.appendChild(veil);
    }
    veil.querySelector('.wd-veil-label').textContent = label;
    placeVeil();
  }

  function hideVeil() {
    clearTimeout(veilTimer);
    veilTimer = null;
    veil?.remove();
    veil = null;
  }

  /** The frame is going somewhere: promise a veil if it does not arrive fast. */
  /*
   * Short enough to read at a glance. Screen titles carry a parenthetical
   * saying which state they are - useful in a list, too long for a veil.
   */
  function screenLabel(screen) {
    const name = String(screen?.title ?? screen?.id ?? 'the page');
    const plain = name.split('(')[0].trim() || name;
    return plain.length > 38 ? `${plain.slice(0, 37)}…` : plain;
  }

  function frameLoading(url, label) {
    if (!D.appFrame) return;
    hideVeil();
    veilTimer = setTimeout(() => showVeil(label), VEIL_DELAY);
  }

  /* walkdown panel — the reviewer's chrome around the app under review.
   *
   * Loaded into walkdown's own page: the browser extension's, or the one
   * `walkdown serve` puts at /. The application lives in a frame inside it,
   * because a frame is a viewport of its own — the app's modals lay out against
   * the sheet rather than over the tool, and the `inert` a native <dialog>
   * imposes stops at the frame's edge. The prototype has no permanent seat; it
   * ghosts over the frame on demand.
   *
   * Until 2026-08-26 there was a second layout, docked into the application's own
   * document by a script tag. It is gone, and so is everything it needed to
   * survive in a page it did not own: the climb into the browser's top layer, the
   * reset for inherited host CSS, the inset-and-restore of somebody else's body.
   *
   * Everything the panel draws still lives in a SHADOW ROOT, because the panel is
   * not the only thing in this document — Tailwind's preflight would restyle the
   * host page's own markup, and the extension's page is not always bare. The few
   * elements that must sit outside it — the shell, the reopen tab, the ghost
   * stage — carry inline styles.
   */


  /** Set once the shell is up: the frame's word that a file is in the air over the application (n-0333). */
  let fileDragFromFrame = null;

  /*
   * Two layouts, one panel.
   *
   * DOCKED: injected into the application's own document, which is inset by a
   * margin to leave room for the chrome. Cheap, works from a script tag — and
   * bounded by the fact that the application owns the viewport. Anything it
   * positions against that viewport ignores the margin, and a native
   * <dialog showModal()> makes everything outside it inert.
   *
   * walkdown owns the document and the application is a frame inside
   * it. A frame is a viewport of its own, so the app's modals are laid out
   * against the sheet, nothing it draws can paint over the tool, and inert
   * stops at the frame boundary. The extension delivers this one, because
   * putting a page in a frame it refuses is something only an extension can do.
   */
  /*
   * The blueprint rides along as a query parameter — and it has to go BEFORE
   * any fragment, or the fragment swallows it: "#invite-batch?bp=..." is one
   * fragment named that, not a query, so the server never sees the blueprint
   * and the screen never sees its own fragment.
   */

  // ---- chrome ---------------------------------------------------------------
  function buildChrome() {
    D.shell = document.createElement('div');
    // The embed reads this to know the panel is walkdown's own chrome and not a
    // place to drop a pin. A click inside the shadow root retargets to this host
    // element, so marking the shell covers everything the panel draws.
    D.shell.dataset.walkdownChrome = '';
    // One shadow root over the whole viewport now that chrome runs along the top
    // as well as down the side. It is transparent and click-through; only the bar
    // and the panel take pointer events, so the page under it stays live.
    /*
     * A z-index is enough now. The application is framed, so its own
     * <dialog showModal()> and popovers are promoted to the FRAME's top layer
     * and cannot paint over this document. It was not enough while walkdown
     * docked into the application's own page: the shell had to be a manual
     * popover to sit in that page's top layer above the app's modals, and
     * that went with the docked layout (32fadf3, 2026-08-26). The sizes,
     * margins and background are still stated outright below - the
     * transparent full-viewport sheet this has always been.
     */
    D.shell.style.cssText = `position:fixed; inset:0; z-index:2147483000; pointer-events:none;
    width:100%; height:100%; max-width:none; max-height:none; margin:0; border:0; padding:0;
    background:transparent; overflow:visible;`;
    D.sr = D.shell.attachShadow({ mode: 'open' });
    document.body.appendChild(D.shell);

    // A transparent frame over the viewport. It must NOT carry data-theme:
    // daisyUI paints background-color on every [data-theme] element, so a
    // full-viewport carrier would cover the page it is supposed to be framing.
    // The theme goes on the two opaque surfaces instead, which is where the
    // background belongs anyway.
    D.host = document.createElement('div');
    D.host.className = 'h-full w-full text-sm';
    /*
     * The one thing a shadow root does NOT keep out: inheritance. A host page
     * with `* { letter-spacing: 3px }` - or a text-transform, or a word-spacing -
     * sets it on our shell element like any other, and it flows down into every
     * word walkdown draws. Styling `:host` cannot fix it either: for the host
     * element, the document's own rules win. So the reset lives here, on our
     * first element INSIDE the boundary, where the host page has no reach.
     */
    D.host.style.cssText =
      'letter-spacing:normal; word-spacing:normal; text-transform:none; font-variant:normal; font-style:normal; text-indent:0; text-shadow:none; white-space:normal; word-break:normal; text-align:left; direction:ltr; text-decoration:none;';
    D.sr.appendChild(D.host);

    // The two pieces of chrome are built once and filled by render(): the docking
    // transforms live on them, and a rebuild must never throw the panel back on
    // screen after you have put it away.
    // The bar carries no surface of its own — background:transparent overrides
    // the one daisyUI paints on every [data-theme] element — so the drafting
    // grid runs unbroken behind the controls and under the panel beside them.
    D.bar = document.createElement('header');
    D.bar.dataset.testid = 'panel.bar';
    D.bar.dataset.theme = 'blueprint'; // walkdown's own skin — see styles/walkdown.css
    D.bar.style.cssText = `position:absolute; top:0; left:0; right:0; height:${TOP}px;
    pointer-events:auto; transition:transform .2s ease; background:transparent;`;
    D.bar.className = 'flex items-center gap-2 px-3 text-base-content';
    // Above the page Boards and Personas fill, so a list opened from the bar
    // hangs over that page and not under it.
    D.bar.style.zIndex = '4';

    // The panel is a card lying on the same desk as the page, inset by the same
    // margin — two sheets side by side rather than a sheet and a wall.
    D.side = document.createElement('aside');
    D.side.dataset.theme = 'blueprint';
    D.side.style.cssText = `position:absolute; top:${HEAD}px; right:${GAP}px; bottom:${GAP}px;
    width:${W}px; pointer-events:auto; transition:transform .22s ease; border-radius:10px;
    box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);`;
    D.side.className =
      'flex flex-col overflow-hidden border border-primary/45 bg-base-100 text-base-content';
    D.host.append(D.bar, D.side);
    buildModePage(TOP);

    /*
     * The desk tuner. A separate element rather than part of the bar's innerHTML
     * for the same reason the fade slider needed `dragging`: the bar is rebuilt
     * wholesale, and rebuilding an input mid-drag kills the drag. This panel is
     * built once and only shown or hidden, so its sliders survive anything.
     */
    D.deskPanel = document.createElement('div');
    D.deskPanel.dataset.testid = 'settings.panel';
    D.deskPanel.dataset.theme = 'blueprint';
    D.deskPanel.className =
      'w-64 rounded-box border border-primary/45 bg-base-100 p-3 text-base-content shadow-xl';
    // Offset past the app's own top-left corner on purpose — flush against it
    // read as though the tuner belonged to the app's layout rather than to the
    // desk it sits on. One GAP beyond the corner on each axis, so it stands off
    // evenly rather than drifting further from one side than the other.
    D.deskPanel.style.cssText = `position:absolute; top:${TOP + GAP}px; left:${GAP * 2}px; display:none; pointer-events:auto;`;
    D.host.appendChild(D.deskPanel);

    /*
     * Who is signing this sitting. Built once and shown, like the tuner, and
     * for the same reason: it holds inputs somebody is typing into.
     *
     * It is asked at the START of a sitting rather than kept in Settings,
     * because it is a claim about this walk rather than a fact about the
     * person - Topher signs eng for himself and product for Sam on one call,
     * and next week signs only his own (panel.walkdown.who-signs-is-declared).
     * Settings kept a copy of this once; nothing ever sent it, so the ticks
     * said product while the ledger said engineering (q-0225).
     */
    D.signPanel = document.createElement('div');
    D.signPanel.dataset.testid = 'walkdown.signing';
    D.signPanel.dataset.theme = 'blueprint';
    // A stated width, because without one the dialog grows to whatever its
    // longest sentence is — which is how it came out nearly as wide as the
    // panel itself. Two columns of content (a role and who signs it) want
    // about this much and no more.
    D.signPanel.className =
      'w-96 rounded-box border border-primary/45 bg-base-100 p-3 text-base-content shadow-xl';
    D.signPanel.style.cssText = `position:absolute; top:${TOP + GAP}px; left:50%; transform:translateX(-50%); display:none; pointer-events:auto; z-index:3;`;
    D.host.appendChild(D.signPanel);

    /*
     * Which screen this page is. It used to be a third tab in the sidebar and it
     * was never at home there: Blueprints and Rules answer "what did we agree to
     * build", and this answers "where am I standing", which is a session control
     * with a current value - the same kind of thing as the surface dial and the
     * viewport, which live in the bar. Moved there it also stops hiding its own
     * answer: the control is labelled with the screen you are on, so reading it
     * no longer costs a tab switch and a trip back.
     *
     * Built once and shown or hidden, like the tuner beside it, and positioned
     * under its own button at open time rather than at a guessed offset - the
     * bar's left side changes width with the project's name.
     */
    D.screenPanel = document.createElement('div');
    D.screenPanel.dataset.testid = 'panel.screens-list';
    D.screenPanel.dataset.theme = 'blueprint';
    D.screenPanel.className =
      'w-72 overflow-hidden rounded-box border border-primary/45 bg-base-100 py-1 text-base-content shadow-xl';
    D.screenPanel.style.cssText = `position:absolute; top:${TOP + GAP}px; left:${GAP * 2}px; display:none; pointer-events:auto; max-height:60vh; overflow-y:auto;`;
    D.host.appendChild(D.screenPanel);

    /*
     * Which project. Over the whole of walkdown's own chrome - the bar and the
     * side panel included - because until it is answered there is nothing
     * behind it worth reading, and because crossing projects from inside one
     * project's board would read as something that board was doing.
     *
     * Above the sign panel's z-index, and it takes pointer events for the whole
     * viewport: the backdrop behind the card is what makes it modal - it
     * swallows the clicks, and blurs what it covers so that is visible.
     */
    D.projectModal = document.createElement('div');
    D.projectModal.style.cssText =
      'position:absolute; inset:0; display:none; pointer-events:auto; z-index:5;';
    D.host.appendChild(D.projectModal);
  }

  const DESK_DIALS = [
    { k: 'tilt', label: 'Tilt', min: 0, max: 45, unit: '°' },
    { k: 'tip', label: 'Tip', min: 0, max: 60, unit: '°' },
    { k: 'depth', label: 'Depth', min: 400, max: 3000, unit: 'px' },
    { k: 'gap', label: 'Spacing', min: 16, max: 64, unit: 'px' },
    { k: 'ink', label: 'Ink', min: 2, max: 24, unit: '%' },
  ];

  /*
   * "See the full effect" means seeing the app out of the way without it
   * being gone — 10%, not 0, so the ruling is judged against the thing it
   * actually sits behind rather than against nothing. Deliberately not saved:
   * the checkbox is a way of looking, not a preference, and it always starts
   * unchecked because leaving it on would mean a reviewer opening the tuner
   * to a half-invisible application without having asked for that.
   */
  function hideApp(on) {
    S.hideAppOn = on;
    const app = D.appFrame;
    // The aside goes with the app rather than staying — it sits on the desk
    // over the page, so leaving it at full strength would still hide most of
    // the ruling behind it. So does the headless cover, which is opaque by
    // design. The bar stays: its buttons have to keep working while you're
    // peeking, and it draws no surface of its own to cover the desk with.
    for (const el of [app, D.side, S.headlessCover]) if (el) el.style.opacity = on ? '0.1' : '';
  }

  /** A dial's number, click-to-edit: text until clicked, then a real input. */
  function editDialValue(dial) {
    const cell = D.deskPanel.querySelector(`#wdp-desk-${dial.k}`);
    if (!cell || cell.querySelector('input')) return;
    const range = D.deskPanel.querySelector(`input[type=range][data-k="${dial.k}"]`);
    cell.innerHTML = `<input type="number" class="input input-xs w-12 px-1 text-right font-mono text-[10.5px]"
    min="${dial.min}" max="${dial.max}" value="${S.desk[dial.k]}">`;
    const inp = cell.querySelector('input');
    inp.focus();
    inp.select();
    const commit = () => {
      const v = Math.min(dial.max, Math.max(dial.min, Number(inp.value) || 0));
      S.desk[dial.k] = v;
      range.value = v;
      store.set(DESK_KEY, { ...S.desk });
      if (S.docked) paintDesk(true);
      cell.textContent = `${v}${dial.unit}`;
    };
    inp.onblur = commit;
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') inp.blur();
      if (e.key === 'Escape') {
        // Cancel the edit rather than the tuner — the outer Escape handler
        // would otherwise close the whole panel from under an open edit.
        e.stopPropagation();
        cell.textContent = `${S.desk[dial.k]}${dial.unit}`;
      }
    };
  }

  /*
   * The roles somebody could sign in. eng and product are always offered - they
   * are the two the ledger itself knows about - and anything else this
   * blueprint's rules ask for joins them, so a team that names a third role
   * sees it here rather than in a patch to this file.
   */
  const knownRoles = () => [
    ...new Set([
      'eng',
      'product',
      ...(S.data?.rows ?? []).flatMap((r) => (r.acceptance ?? []).map((a) => a.role)),
    ]),
  ];

  /** The gear panel is Settings: who you record as, then the desk ruling. */
  function openActorSettings() {
    S.deskOpen = true;
    syncDeskPanel();
    D.deskPanel.querySelector('#wdp-set-actor')?.focus();
  }

  function buildDeskPanel() {
    D.deskPanel.innerHTML = `
    <!-- The username, shown and not editable. It used to be a text box whose
         value rode up on every write, and the server wrote records under
         whatever arrived: a POST recorded a verify under a name it invented,
         and the panel itself offered the same click under a login name nobody
         had typed (n-0142, n-0143). This server has no authentication and
         never will, so a name in a request is asserted and never proved -
         records are written under the machine's own configured identity, and
         this says which one that is and where to change it. -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Record as</span>
      <span data-testid="settings.actor" class="ml-auto w-36 truncate text-right text-[12px] ${
        S.data?.identity?.declared ? 'font-mono' : 'font-mono italic opacity-60'
      }" title="${
        S.data?.identity?.declared
          ? `Records are written under this username, from identity: in ${whereIdentityLives()}`
          : 'This machine has not been told who you are — it is guessing from ' +
            esc(S.data?.identity?.source ?? 'this machine') +
            `. Add identity: to ${whereIdentityLives()} to accept work.`
      }">${esc(S.data?.identity?.username ?? '')}</span>
    </div>
    <div class="mb-2 text-[11px] leading-snug opacity-60" data-testid="settings.actor-source">
      ${
        S.data?.identity?.declared
          ? `Set in <code>${esc(whereIdentityLives())}</code>, where <code>walkdown init</code> wrote it.`
          : `Not written down — this is a guess, and accepting work is refused until <code>identity:</code> names you in <code>${esc(whereIdentityLives())}</code>.`
      }
    </div>
    <!-- The display name. Shown everywhere in the UI, recorded nowhere - so
         someone whose git has no full name loses nothing but the nicety, and
         someone who has one is not silently filed under it. This one stays
         editable from empty precisely BECAUSE it is recorded nowhere: it is
         how you are shown, and the username above is what you are (n-0104,
         status.attribution.username-is-the-record). -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Full name</span>
      <input id="wdp-set-name" data-testid="settings.display-name" class="input input-xs ml-auto w-36" placeholder="optional"
        value="${esc(identityOverride.name ?? S.data?.identity?.name ?? '')}"
        title="How you are shown in the panel. Records still carry the username.">
    </div>
    <!-- The zone times are read in. Records carry UTC; this is the reader's
         clock, said once in the personal config beside the name, and the
         machine's own until it is said (n-0290). Shown, not edited, for the
         same reason the username is: one answer, written where it lives. -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Times in</span>
      <span data-testid="settings.timezone" class="ml-auto w-36 truncate text-right font-mono text-[12px] ${
        S.data?.identity?.timezone_source === 'config' ? '' : 'italic opacity-60'
      }" title="${
        S.data?.identity?.timezone_problem
          ? esc(S.data.identity.timezone_problem)
          : S.data?.identity?.timezone_source === 'config'
            ? `Set as identity.timezone in ${esc(whereIdentityLives())}`
            : `The server's own zone. Set identity.timezone in ${esc(whereIdentityLives())} to read times in yours.`
      }">${esc(S.data?.identity?.timezone ?? '')}</span>
    </div>
    <!-- Which hats you sign in is NOT a setting: it is answered when a
         sitting begins, where it can also be handed to somebody else for one
         walk (panel.walkdown.who-signs-is-declared). This is the same shape
         as the username above it - what your config says, and where to change
         it - because a second editable copy of one answer is how the browser
         came to hold a signing value nothing ever recorded (q-0225). -->
    <div class="mb-2 flex items-center gap-2">
      <span class="text-[12px] font-semibold">Signs as</span>
      <span data-testid="settings.roles" class="ml-auto w-36 truncate text-right font-mono text-[12px]"
        title="Offered when a sitting begins, and changeable there. Set in ${esc(whereIdentityLives())}."
        >${esc((S.data?.identity?.roles ?? []).join(', ') || 'nothing said')}</span>
    </div>
    <p class="mb-1 text-[10.5px] leading-relaxed opacity-40">Records carry the
      username; the full name is only how you are shown. Clear either to go
      back to what git says. A sign-off recorded without a role is read as
      eng.</p>
    <div class="mb-2 mt-3 flex items-center gap-2 border-t border-base-300 pt-2">
      <span class="text-[12px] font-semibold">Desk ruling</span>
      <button class="btn btn-xs btn-ghost ml-auto" id="wdp-desk-reset">Reset</button>
    </div>
    ${DESK_DIALS.map(
      (d) => `
      <label class="mb-1.5 flex items-center gap-2 text-[11.5px]">
        <span class="w-14 shrink-0 opacity-60">${d.label}</span>
        <input type="range" class="range range-xs range-primary" data-testid="settings.dials" data-k="${d.k}"
          min="${d.min}" max="${d.max}" value="${S.desk[d.k]}" aria-label="${d.label}">
        <span class="w-12 shrink-0 cursor-text text-right font-mono text-[10.5px] opacity-60 hover:opacity-100"
          id="wdp-desk-${d.k}" title="Click to type a value">${S.desk[d.k]}${d.unit}</span>
      </label>`,
    ).join('')}
    <label class="mt-1 flex items-center gap-2 text-[11.5px]">
      <input type="checkbox" class="checkbox checkbox-xs" data-testid="settings.hide" id="wdp-desk-hide" ${S.hideAppOn ? 'checked' : ''}>
      <span>Hide app temporarily</span>
    </label>
    <p class="mt-2 text-[10.5px] leading-relaxed opacity-40">Yours alone — how the paper
      lies changes nothing about what gets verified.</p>`;
    D.deskPanel.querySelectorAll('input[type=range]').forEach((inp) => {
      const dial = DESK_DIALS.find((d) => d.k === inp.dataset.k);
      // input repaints live under the drag; change is when the value is kept.
      inp.oninput = () => {
        S.desk[dial.k] = Number(inp.value);
        D.deskPanel.querySelector(`#wdp-desk-${dial.k}`).textContent =
          `${S.desk[dial.k]}${dial.unit}`;
        if (S.docked) paintDesk(true);
      };
      inp.onchange = () => store.set(DESK_KEY, { ...S.desk });
    });
    DESK_DIALS.forEach((d) => {
      D.deskPanel.querySelector(`#wdp-desk-${d.k}`).onclick = () => editDialValue(d);
    });
    D.deskPanel.querySelector('#wdp-desk-reset').onclick = () => {
      S.desk = { ...DESK_DEFAULTS };
      store.set(DESK_KEY, { ...S.desk });
      buildDeskPanel();
      if (S.docked) paintDesk(true);
    };
    D.deskPanel.querySelector('#wdp-desk-hide').onchange = (e) => hideApp(e.target.checked);
    /*
     * No handler for the username: it is not a field any more. It was one, and
     * an emptied box was an answer meaning "nobody" - which was a real piece of
     * design for a value the browser owned. The browser does not own it. The
     * server writes every record under its own configured identity and ignores
     * what a request says, so a box here could only ever have lied about what
     * would be recorded (n-0142, n-0143).
     */
    const nam = D.deskPanel.querySelector('#wdp-set-name');
    nam.onchange = () => {
      // Emptied here means "show me by my username" - the honest answer for
      // someone who does not want a full name on screen.
      identityOverride.name = nam.value.trim();
      saveIdentity();
      render(); // nothing recorded moves: this name is only ever shown
    };
  }

  function syncDeskPanel() {
    if (S.deskOpen) buildDeskPanel();
    else hideApp(false); // closing the tuner ends the peek, not just hides the checkbox
    D.deskPanel.style.display = S.deskOpen ? '' : 'none';
  }

  const closeDeskPanel = () => {
    S.deskOpen = false;
    syncDeskPanel();
  };

  /*
   * The screen picker's contents are the list the Screens tab used to draw,
   * unchanged - the same radio rows, the same "Detect from the page" reset at
   * the top. It is placed under its own button because the bar's left side is
   * as wide as the project's name, and clamped to the stage so a long
   * storyboard cannot run the list off the right edge.
   *
   * Called on every repaint of the bar as well as on opening, because the list
   * is an answer and not a snapshot: in Detect mode both the button's label and
   * the row the list marks are reporting which screen the page IS, and a page
   * that moves under an open list has to move the list with it (n-0107).
   */
  function syncScreenPanel() {
    if (S.screensOpen) {
      // Rebuilt in place, so a long storyboard keeps its scroll: this now runs
      // on every repaint, and a list that jumped back to the top whenever the
      // panel drew would be worse than one that lagged.
      const wasAt = D.screenPanel.scrollTop;
      // The board is three cards wide (280px each, plus their frames and the
      // gutters); the list is a column. Sized before it is placed, so the
      // clamp below measures the shape it will have.
      D.screenPanel.classList.toggle('w-72', S.screensView !== 'board');
      D.screenPanel.classList.toggle('w-[930px]', S.screensView === 'board');
      D$1(screensPane(), D.screenPanel);
      D.screenPanel.scrollTop = wasAt;
      const btn = D.bar.querySelector('#wdp-screen-btn');
      if (btn) {
        const at = btn.getBoundingClientRect();
        const wide = D.screenPanel.offsetWidth || 288;
        D.screenPanel.style.left = `${Math.max(GAP * 2, Math.min(at.left, innerWidth - wide - GAP * 2))}px`;
      }
    }
    D.screenPanel.style.display = S.screensOpen ? '' : 'none';
  }

  const closeScreenPanel = () => {
    S.screensOpen = false;
    syncScreenPanel();
  };

  /*
   * The two popovers the bar opens — the screen picker and the desk tuner —
   * dismiss on the same gesture, so they dismiss through the same function.
   * `path` is the event's composedPath rather than e.target, because e.target
   * of an event crossing into a shadow root is retargeted to the shadow's host
   * and would see every click in the panel as "the panel", popover included.
   * Each popover's own button is excluded on purpose: its onclick already
   * toggles the flag, and closing here first would just have that reopen it a
   * moment later.
   *
   * A click on the page under review arrives with no path at all — a
   * pointerdown inside the frame never reaches this document, so the embed
   * posts `walkdown:page-click` instead (see the message handler). Nothing in
   * this document is on that path, which is exactly right: a click in the
   * application is outside both popovers.
   */
  function dismissPopovers(path = []) {
    if (S.screensOpen) {
      const btn = D.bar.querySelector('#wdp-screen-btn');
      const mine = path.includes(D.screenPanel) || (btn && path.includes(btn));
      if (!mine) closeScreenPanel();
    }
    if (S.deskOpen) {
      const gear = D.bar.querySelector('#wdp-desk-btn');
      const mine = path.includes(D.deskPanel) || (gear && path.includes(gear));
      if (!mine) closeDeskPanel();
    }
  }

  /*
   * The stylesheet, split in two on purpose:
   *
   *   – the whole thing goes into the shadow root, where it styles us alone;
   *   – its @property rules are ALSO copied into the host document, because
   *     the CSS Properties API only registers @property at document level.
   *     Unregistered, Tailwind's --tw-border-style and friends have no initial
   *     value and borders, transforms and rings silently stop working. The
   *     copy declares custom-property types and paints nothing, so it is the
   *     one thing we add to the host page.
   */
  function loadStylesheet() {
    fetch(STYLESHEET)
      .then((r) => r.text())
      .then((css) => {
        const sheet = document.createElement('style');
        // The conversation's own rules ride with the stylesheet: one shared
        // block, so a thread looks the same in the panel and in the embed.
        sheet.textContent = css + MSG.css;
        D.sr.insertBefore(sheet, D.host);
        // The desk was painted from fallbacks before the theme existed; now that
        // the tokens resolve, paint it in walkdown's actual colours.
        if (S.docked) paintDesk(true);
        const props = css.match(/@property\s+--[\w-]+\s*\{[^}]*\}/g);
        if (props) {
          const doc = document.createElement('style');
          doc.setAttribute('data-walkdown-property-registrations', '');
          doc.textContent = props.join('');
          document.head.appendChild(doc);
        }
      })
      .catch(() => {
        /* unstyled beats absent; the panel still works */
      });
  }

  /*
   * The two controls that survive the chrome being put away: the pull tab
   * that brings it back, and the prototype/app cross beside it.
   */
  function buildPutAwayControls() {
    D.tab = document.createElement('button');
    D.tab.dataset.walkdownChrome = '';
    D.tab.textContent = 'WALKDOWN';
    D.tab.style.cssText = `position:fixed; right:0; top:50%; z-index:2147483000; transform:translateY(-50%);
    background:#16181d; color:#fff; border:0; border-radius:8px 0 0 8px; padding:11px 7px; cursor:pointer;
    font:600 11px/1 -apple-system, sans-serif; writing-mode:vertical-rl; letter-spacing:.08em; display:none;`;
    D.tab.onclick = () => setDocked(true);
    document.body.appendChild(D.tab);

    /*
     * Beside the tab, a way to cross between the design and what shipped without
     * opening anything (n-0072). Comparing the two is the most frequent gesture
     * there is, and with the panel put away it otherwise costs re-opening the
     * whole thing to reach the fade control - the cheapest comparison behind the
     * most expensive move. It says the surface it will take you TO, because a
     * control that names where you already are gives you nothing to act on.
     */
    D.swap = document.createElement('button');
    D.swap.dataset.walkdownChrome = '';
    D.swap.dataset.testid = 'panel.tab-swap';
    D.swap.style.cssText = `position:fixed; right:0; top:50%; z-index:2147483000;
    background:#2b303a; color:#fff; border:0; border-radius:8px 0 0 8px; padding:9px 7px; cursor:pointer;
    font:600 10px/1 -apple-system, sans-serif; writing-mode:vertical-rl; letter-spacing:.08em; display:none;`;
    D.swap.onclick = () => {
      const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
      setFade(share === 1 ? 0 : 1);
      paintTabs();
    };
    document.body.appendChild(D.swap);
  }

  /*
   * The put-away controls, kept in step: the swap only appears when there is a
   * design on file to cross to, and it is stacked clear of the tab rather than
   * centred on top of it.
   */
  function paintTabs() {
    // Called from setDocked, which runs at boot before any blueprint is in
    // hand. Nothing here is worth an exception on the way up.
    if (!S.data) {
      D.swap.style.display = 'none';
      return;
    }
    if (!S.docked) {
      const tabH = D.tab.getBoundingClientRect().height || 96;
      D.tab.style.transform = `translateY(calc(-50% - ${Math.round(tabH / 2) + 4}px))`;
      const sides = surfaceSides(screenInHand());
      const canGhost = Boolean(ghostSource(screenInHand())) && Boolean(sides.design && sides.build);
      D.swap.style.display = canGhost ? 'block' : 'none';
      const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
      // Named for the side it takes you to, as the bar's buttons are.
      const goingTo = (share === 1 ? sides.build?.label : sides.design?.label) ?? '';
      D.swap.textContent = goingTo.toUpperCase();
      D.swap.title = `Show the ${goingTo.toLowerCase()} instead`;
      const swapH = D.swap.getBoundingClientRect().height || 80;
      D.swap.style.transform = `translateY(calc(-50% + ${Math.round(swapH / 2) + 4}px))`;
    } else {
      D.tab.style.transform = 'translateY(-50%)';
      D.swap.style.display = 'none';
    }
  }

  /*
   * Framed: the application is a frame of ours, laid on the desk exactly where
   * the docked layout lays the host page. Everything downstream — the ghost's
   * geometry, the fade, the pin plumbing — measures the same rectangle either
   * way, so only this differs.
   */
  function buildAppFrame() {
    D.appFrame = document.createElement('iframe');
    D.appFrame.dataset.testid = 'panel.app-frame';
    D.appFrame.setAttribute('title', 'the application under review');
    // Named from the start, so a setup step's form can be posted into it
    // (ADR 0017 §1): a name given after the frame has loaded is not found, and
    // the form opens a tab of its own.
    D.appFrame.name = APP_FRAME_NAME;
    // Whatever the frame lands on - our navigation or the app's own - the wait
    // is over. Errors never fire load, and a frame that never arrives is still
    // loading, which is what the veil should keep saying.
    D.appFrame.addEventListener('load', hideVeil);
    document.body.appendChild(D.appFrame);
    // At the server root there is nothing to frame yet; a null src would be
    // asked for as the address "null", which the server would 404.
    if (S.frameUrl) loadFrame(S.frameUrl);
  }

  /*
   * The desk starts under the bar, and under the strip that says the app is
   * not answering while it is not: the strip pushes the page down rather than
   * lying over its top, the lesson of the proposal banner (2026-10-10).
   */
  const stageTop = () => HEAD + (stripShown() ? stripHeight() : 0);

  /*
   * The line is one row, or more where the hub offers to start the app: the
   * command wraps rather than being cut short, and a failed start shows its
   * output under it (ADR 0019 §5). The page goes down by whatever it takes.
   */
  const stripHeight = () =>
    Math.max(DOWN_H, Math.ceil(D.appDownStrip?.getBoundingClientRect().height ?? 0) + 6);

  /*
   * The strip is about the screen in hand: a screen whose app answers says
   * nothing about another origin that does not, and put away there is no bar
   * for it to hang off (edges the judge found, 2026-10-10).
   */
  const stripShown = () => Boolean(S.docked && S.data && appDownFor(screenInHand()));

  /*
   * Whether anything answers at an address. An opaque answer is an answer: a
   * cross-origin page cannot be read, only reached. A slow one counts as
   * answering, because slow is the app's business and the veil says so; only
   * a refusal is "not answering".
   */
  async function answers(url) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 2500);
    try {
      await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctl.signal });
      return true;
    } catch (e) {
      return e?.name === 'AbortError';
    } finally {
      clearTimeout(timer);
    }
  }

  /** An address walkdown does not serve itself: the application's. */
  const isAppAddress = (url) => {
    const o = originOf(url);
    return Boolean(o) && o !== originOf(S.SERVER) && o !== location.origin;
  };

  /*
   * Every trip the frame takes goes through here. An application address is
   * asked first, so a stopped dev server never puts the browser's "refused to
   * connect" page in the frame where the design should be
   * (panel.dock.app-not-answering, issue #22).
   */
  async function loadFrame(url) {
    if (!D.appFrame) return;
    if (isAppAddress(url) && !(await answers(url))) {
      if (S.frameUrl !== url) return; // moved on while asking
      D.appFrame.src = 'about:blank';
      return appWentDown(originOf(url));
    }
    if (S.frameUrl !== url) return;
    if (S.appDown && originOf(url) === S.appDown) appCameBack({ reload: false });
    D.appFrame.src = url;
  }

  let downPoll = null;
  function appWentDown(origin) {
    const was = S.appDown;
    S.appDown = origin;
    hideVeil();
    placeAppFrame(S.docked);
    placeGhost(S.docked);
    render();
    if (was === origin && downPoll) return;
    clearInterval(downPoll);
    downPoll = setInterval(async () => {
      if (S.appDown && (await answers(`${S.appDown}/`))) appCameBack({ reload: true });
      // Still down: ask the hub again, so a command confirmed on its page offers
      // Start here without a reload (panel.apps.unconfirmed-sends-to-the-hub).
      else if (S.appDown) askHub(S.appDown);
    }, 3000);
    askHub(origin);
  }

  /** A start reported the app up: look now, rather than at the next check. */
  async function startedUp() {
    const origin = S.appDown;
    if (origin && (await answers(`${origin}/`)) && S.appDown === origin)
      appCameBack({ reload: true });
  }

  /*
   * The app answering again brings the App side back without a reload of
   * walkdown: the frame loads the page it was meant to hold, and the design
   * stays in front until the person chooses the App side.
   */
  function appCameBack({ reload }) {
    clearInterval(downPoll);
    downPoll = null;
    const origin = S.appDown;
    S.appDown = null;
    forgetHub();
    placeAppFrame(S.docked);
    placeGhost(S.docked);
    if (reload && S.frameUrl && originOf(S.frameUrl) === origin) D.appFrame.src = S.frameUrl;
    render();
  }

  /** Watches the line's height while it is up. */
  let stripWatch = null;

  /** The line under the bar, there exactly while the app does not answer. */
  function syncAppDownStrip() {
    const show = stripShown();
    const was = Boolean(D.appDownStrip);
    if (!show) {
      stripWatch?.disconnect();
      stripWatch = null;
      D.appDownStrip?.remove();
      D.appDownStrip = null;
      if (was) {
        placeAppFrame(S.docked);
        placeGhost(S.docked);
      }
      return;
    }
    if (!was) {
      queueMicrotask(() => {
        placeAppFrame(S.docked);
        placeGhost(S.docked);
      });
    }
    if (!D.appDownStrip) {
      D.appDownStrip = document.createElement('div');
      D.appDownStrip.dataset.theme = 'blueprint';
      D.appDownStrip.className =
        'flex flex-col items-center justify-center bg-transparent pointer-events-auto';
      D.host.appendChild(D.appDownStrip);
      // A line that grows or shrinks (a command wrapping, a start's output)
      // moves the page under it, never over it.
      stripWatch = new ResizeObserver(() => {
        if (!D.appDownStrip) return;
        placeAppFrame(S.docked);
        placeGhost(S.docked);
      });
      stripWatch.observe(D.appDownStrip);
    }
    D.appDownStrip.style.cssText = `position:absolute; top:${HEAD}px; left:${GAP}px;
    right:${W + GAP * 2}px; min-height:${DOWN_H - 6}px; padding-bottom:2px;`;
    // The accepted line, word for word, unless this machine's hub knows how to
    // start the app (src/panel/app-start.js).
    D$1(appLine(S.appDown, startedUp), D.appDownStrip);
  }

  /** The desk space the frame may occupy, and the scale a preset needs. */
  function frameSpace() {
    /*
     * Put away, the panel occupies nothing and the stage is the whole window.
     * Measuring as though it were still there left the design floating in a
     * box the size of the old stage, with the app showing along the edges it
     * no longer covered - which is the thing the swap beside the tab exists to
     * make easy (n-0072).
     */
    const availW = S.docked ? innerWidth - (W + GAP * 3) : innerWidth;
    const availH = S.docked ? innerHeight - (stageTop() + GAP) : innerHeight;
    const scale = S.viewportW ? Math.min(1, availW / S.viewportW) : 1;
    return { availW, availH, scale };
  }

  /*
   * The ghost lies exactly where the app frame lies - it is the same sheet,
   * showing the other surface - so it is placed by the same rules and at the
   * same moments. Only the frame used to be, which is how the design ended up
   * inset over a full-bleed app.
   */
  function placeGhost(on) {
    if (!S.ghost) return;
    Object.assign(
      S.ghost.style,
      on
        ? {
            top: `${stageTop()}px`,
            left: `${GAP}px`,
            right: `${W + GAP * 2}px`,
            bottom: `${GAP}px`,
            borderRadius: '10px',
          }
        : { top: '0px', left: '0px', right: '0px', bottom: '0px', borderRadius: '0px' },
    );
    sizeGhost();
  }

  function placeAppFrame(on) {
    if (!D.appFrame) return;
    /*
     * Bare at the root: nothing framed and nothing picked, so there is no sheet
     * to draw - the desk ruling alone under the modal. Once a project is picked
     * the sheet appears, empty, because choosing between that project's
     * blueprints happens on the panel beside a frame with nothing in it yet.
     */
    if (bareRoot()) {
      D.appFrame.style.cssText = 'display:none';
      return;
    }
    // The veil is pinned to the frame's box, so it follows every move of it.
    if (veilIsUp()) requestAnimationFrame(placeVeil);
    if (coverIsUp()) requestAnimationFrame(placeCover);
    const { availW, availH, scale } = frameSpace();
    // An iframe is a replaced element: four insets alone leave it at its
    // intrinsic 300x150, so the size has to be said outright. A viewport
    // preset sizes the frame like a real device: the app lays out at that
    // width, and a viewport wider than the space scales down WHOLE - a
    // desktop layout seen as a desktop layout, never reflowed to a column.
    D.appFrame.style.cssText = on
      ? S.viewportW
        ? `position:fixed; top:${stageTop()}px;
         left:${GAP + Math.max(0, (availW - S.viewportW * scale) / 2)}px;
         width:${S.viewportW}px; height:${availH / scale}px;
         transform:scale(${scale}); transform-origin:top left;
         border:0; border-radius:${10 / scale}px; background:#fff;
         box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);
         transition:width .22s ease, height .22s ease, top .22s ease, left .22s ease;`
        : `position:fixed; top:${stageTop()}px; left:${GAP}px;
         width:calc(100vw - ${W + GAP * 3}px); height:calc(100vh - ${stageTop() + GAP}px);
         border:0; border-radius:10px; background:#fff; transform:none;
         box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);
         transition:width .22s ease, height .22s ease, top .22s ease, left .22s ease;`
      : `position:fixed; top:0; left:0; width:100vw; height:100vh;
       border:0; border-radius:0; background:#fff;
       transition:width .22s ease, height .22s ease, top .22s ease, left .22s ease;`;
  }

  /** The little pill naming the preset and, when the frame is scaled, by how much. */
  let zoomBadge = null;
  function syncZoomBadge() {
    const show = S.docked && S.viewportW;
    if (!show) {
      zoomBadge?.remove();
      zoomBadge = null;
      return;
    }
    if (!zoomBadge) {
      zoomBadge = document.createElement('div');
      zoomBadge.dataset.testid = 'panel.zoom';
      document.body.appendChild(zoomBadge);
    }
    const { scale } = frameSpace();
    zoomBadge.textContent =
      scale < 1 ? `${S.viewportW}px · fit ${Math.round(scale * 100)}%` : `${S.viewportW}px`;
    zoomBadge.style.cssText = `position:fixed; right:${W + GAP * 2 + 10}px; bottom:${GAP + 10}px;
    z-index:2147482001; padding:4px 9px; border-radius:99px;
    font:600 10.5px/1 -apple-system, system-ui, sans-serif;
    background:rgba(20,25,40,.75); color:#fff; pointer-events:none;`;
  }

  /** Size the frame like a real device; the ghost always follows. */
  function setViewport(w) {
    S.viewportW = w;
    S.ghostWidth = w;
    if (S.docked) paintDesk(true);
    syncZoomBadge();
    /*
     * The ghost renders at the same viewport or the comparison lies. A preset
     * changes how the page lays out, not just how big its box is, so this is
     * one of the few things that genuinely reloads it - and the dial has to be
     * put back where it was, by its own value. Restoring from the ghost's
     * opacity instead reads the wrong number: on a page standing on the
     * prototype, full opacity means the dial is at the APP end, so handing
     * that back as the share tore the rebuilt ghost straight down again.
     */
    if (S.ghost) {
      const share = S.protoShare ?? (pageSurface() === 'prototype' ? 0 : 1);
      setGhost(false);
      setFade(share);
    }
    /*
     * Say the peek again, because this function just wiped it.
     *
     * Placement writes style.cssText wholesale - it has to, for the transition -
     * and that drops the inline opacity the peek set. paintDesk already knew
     * this and re-asserted afterwards, so dragging a dial kept the peek; every
     * OTHER route through here did not, so using any control in the bar put the
     * app back to full strength while the checkbox stayed ticked. The control
     * that means "a way of looking" was left lying about what you were looking
     * at (found by an agent walkdown, 2026-08-28).
     *
     * Re-asserting here rather than at each caller because the wipe happens
     * here: a new caller should not have to know it owes the peek a repair.
     */
    if (S.hideAppOn) hideApp(true);
    renderBar();
  }

  /*
   * Our own document: there is no host page to inset or to put back, only a
   * desk to paint and a frame to place on it. Until 2026-08-26 this function
   * had a second half that inset the host page and restored it on the way
   * out; the docked-into-the-application layout it served is gone, and with
   * it the only caller that could ever reach that code.
   */
  function paintDesk(on) {
    const root = document.documentElement,
      page = document.body;
    const cs = getComputedStyle(D.side);
    const token = (n, fallback) => cs.getPropertyValue(n).trim() || fallback;
    const ink = token('--color-base-content', '#dbe7f3');
    root.style.background = token('--color-base-200', '#12283f');
    drawDesk(on, ink);
    // Whatever the page painted on <body> to avoid a white flash would sit
    // on top of the desk, so it stands down now that the desk is real.
    page.style.background = 'transparent';
    placeAppFrame(on);
    placeGhost(on);
    // placeAppFrame replaces the frame's whole style attribute wholesale (it
    // needs to, for the transition), which silently drops any opacity the
    // peek checkbox had set — and every dial edit repaints the desk, so a
    // peek that survived one repaint would be undone by the very next drag.
    // Re-asserting is cheap and idempotent, unlike trying to make the two
    // writers share one attribute.
    if (S.hideAppOn) hideApp(true);
    syncHeadlessCover();
  }

  /** Server address and blueprint choice, wired the same wherever they appear. */
  /*
   * Offered rather than decided: a sitting is somebody's work in progress, and
   * a picker that silently discarded it - or silently carried it - would be
   * making that call for them.
   */
  function askAboutSitting(nextBp) {
    const name = S.blueprints.find((p) => p.key === nextBp)?.name ?? nextBp;
    toast(
      `A walkdown is running on <b>${esc(S.data.blueprint)}</b>, with <b>${
      Object.keys(S.session.verdicts).length
    } judged</b>. It cannot come with you to ${esc(name)}.` +
        ` <button class="link" data-sitting="keep">Keep it as a draft</button>` +
        ` · <button class="link" data-sitting="discard">Discard it</button>`,
      {
        sticky: true,
        tone: 'warning',
        on: {
          keep: () => crossTo(nextBp), // the draft is already on disk
          discard: async () => {
            await discardSitting();
            crossTo(nextBp);
          },
        },
      },
    );
  }

  /** End the sitting and take nothing with it. */
  async function discardSitting() {
    S.session = null;
    dropLoadsInFlight();
    saveSession();
    await fetch(api('/api/draft'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ discard: true }),
    }).catch(() => {});
  }

  /*
   * The address says what you are looking at: `?bp=` the blueprint, `?rule=`
   * or `?thread=` the thing open on it, `#` the page in the frame. Written
   * whenever any of them settles, so a reload of this tab comes back to the
   * same board, the same view and the same page instead of the chooser and the
   * page you started on - and nothing else is written anywhere. ADR 0001 §9
   * still holds: the browser stores no choice. A fresh open (the extension's
   * button, walkdown's bare root) carries no `?bp=` and asks.
   *
   * The view is written on every render, not only when it is opened: a
   * `?rule=` that arrived by link stayed in the address after "All rules",
   * so a reload went back to the rule you had just left (Topher, 2026-09-18).
   * Back to the list clears it; a thread names the thread, not the rule it
   * sits on, because the thread is what you are reading.
   *
   * Only on walkdown's OWN page - framed, or at the server's root. Docked
   * inside somebody's application the address is theirs, and the tab already
   * stands where the application put it.
   */
  function sayAddress() {
    /*
     * Walkdown's own page is a fact about the delivery, not about whether a
     * page is framed yet: judged by atServerRoot(), which is "no frame AND at
     * the root", the very first trip from the root set the frame and every
     * write after it returned here - so the address a reload came back to
     * never carried the page (Topher, 2026-09-18).
     */
    if (!cfg.frame?.url && originOf(S.SERVER) !== location.origin) return;
    try {
      const url = new URL(location.href);
      if (S.BP) url.searchParams.set('bp', S.BP);
      else url.searchParams.delete('bp');
      const rule = S.view === 'detail' && S.selected?.rule;
      const thread = S.view === 'thread' && S.openThread;
      if (rule) url.searchParams.set('rule', rule);
      else url.searchParams.delete('rule');
      if (thread) url.searchParams.set('thread', thread);
      else url.searchParams.delete('thread');
      if (S.designVersion === 'accepted') url.searchParams.set('design', 'accepted');
      else url.searchParams.delete('design');
      // Which mode, and on Boards which board (panel.modes.address-names-the-mode).
      if (S.phase === 'ready') modeParams(url);
      if (S.frameUrl) url.hash = encodeURIComponent(S.frameUrl);
      if (url.href !== location.href) history.replaceState(history.state, '', url.href);
    } catch {
      /* an address that cannot be written is left as it was */
    }
  }

  function crossTo(nextBp) {
    S.session = null; // left behind, on disk, waiting to be resumed
    S.BP = nextBp;
    /*
     * A blueprint picked here is the one this panel now records against. Kept
     * at the old one, the next reload read the pick as the server swapping
     * blueprints underneath it, dropped the sitting just begun and said so in
     * an error (Topher, 2026-10-10, filing a refinement after crossing to cli).
     */
    S.openedBlueprint = null;
    forgetBoard();
    sayAddress();
    // The blueprint carries its project with it: picking one from another
    // project's list is how you cross, and the bar must say where you landed.
    S.project = projectIdOf(S.blueprints.find((pr) => pr.key === nextBp)) ?? S.project;
    // Nothing is written down. A pick was remembered per site once, which is
    // the second kind of memory ADR 0001 §9 deleted rather than migrated.
    S.listTab = 'rules';
    S.view = 'list';
    selectRow(null);
    S.phase = 'loading';
    S.jumpOnLoad = true;
    start();
  }

  /*
   * Pin mode has one owner. Docked, that is the embed sharing this document.
   * Framed, there is no embed here — it is inside the frames — so the panel
   * owns the flag and tells them, which is the arrangement the viewer had.
   */
  let framedPinMode = false;
  /*
   * Pin mode has one owner and it is this panel: the embed lives in the framed
   * document and is told, never asked. (Docked, the embed shared our document
   * and owned it instead - that is gone with the layout.)
   */
  const PIN = {
    isOn: () => framedPinMode,
    set(on) {
      framedPinMode = on;
      pushContexts();
      paintGhostReach();
      renderBar();
    },
    watch() {
      /* the panel is the owner; there is nobody to hear from */
    },
  };

  function setDocked(on) {
    S.docked = on;
    D.bar.style.transform = on ? 'none' : `translateY(-${TOP}px)`;
    D.side.style.transform = on ? 'none' : `translateX(calc(100% + ${GAP}px))`;
    D.tab.style.display = on ? 'none' : 'block';
    // Nothing the bar opens outlives the bar: put away, neither the tuner nor
    // the screen picker has anything left to hang off.
    if (!on) {
      S.deskOpen = false;
      syncDeskPanel();
      closeScreenPanel();
    }
    paintDesk(on);
    // The not-answering strip hangs off the bar, so it goes where the bar goes.
    syncAppDownStrip();
    // How much of the right edge the panel is occupying. The embed's badge
    // reads this so it comes to rest beside the panel instead of under it.
    // Docked, the embed's badge reads this so it comes to rest beside the panel
    // rather than under it. Framed, the embed is in another document and the
    // panel is not over it at all.
    /*
     * The surface you were looking at survives being put away, because the
     * swap beside the tab is there to change it. Tearing the ghost down here
     * used to mean the panel decided for you the moment you got it out of the
     * way, and put a page load between you and getting back.
     */
    paintTabs();
  }

  /*
   * Screen identity, shared verbatim with the embed and the server so a pin
   * cannot land on one screen here and a different one there.
   */
  /**
   * Which of the two surfaces this page already is. Without it the control is
   * asymmetric: on a prototype page, "show me the prototype" would ghost the
   * prototype over itself and do nothing visible.
   */
  /*
   * Where the surface under review is. Docked that is this document's own URL;
   * framed it is the frame's, which we cannot read across origins — the copy
   * of walkdown inside it says so instead, as it loads and whenever it moves.
   */
  /*
   * The URL can change without the page reloading, and a modal or a drawer or
   * an SPA route is its own screen (docs/06 §2) — so the panel has to notice.
   *
   * Two of the three ways it changes announce themselves: hashchange and
   * popstate. history.pushState announces nothing, and the extension runs in an
   * isolated world where patching the page's own History object is not
   * possible — its History is not ours. So the events keep the ordinary cases
   * instant, and a slow poll catches the rest rather than pretending pushState
   * is covered.
   */
  /*
   * Both overrides answered a question about the page you were on — "this page
   * is that screen", "show me that screen's art". Carrying them across a
   * navigation would have the panel describing somewhere you have left.
   */
  /*
   * Which target the App pane shows (ADR 0017 §5), set against the App button
   * it qualifies. Only where the blueprint declares more than one target with
   * a base URL: with one there is nothing to choose, and every other
   * blueprint's bar is as it was.
   */
  function targetPicker() {
    const targets = appTargets();
    if (targets.length < 2) return A;
    const now = targetNow();
    return b`<span class="relative" data-testid="panel.target">
    <button class="btn btn-xs btn-ghost gap-1 font-normal ${S.targetsOpen ? 'btn-active' : ''}"
      aria-expanded=${String(Boolean(S.targetsOpen))} title="Which target the App pane shows"
      @click=${() => {
        S.targetsOpen = !S.targetsOpen;
        renderBar();
      }}>${now}${icon('caret-down', 'size-3')}</button>
    ${
      S.targetsOpen
        ? b`<div class="target-pop" role="listbox" aria-label="Which target the App pane shows">
            ${targets.map(
              (t) => b`<button class="row" role="option" data-target="${t.name}"
                aria-selected=${String(t.name === now)} @click=${() => pickTarget(t.name)}>
                <span class="tick">${t.name === now ? '✓' : ''}</span>
                <span><div class="name">${t.name}</div><div class="url">${t.base}</div></span></button>`,
            )}
            <div class="foot">Choosing a target runs this screen's setup there, then opens it. The choice is yours alone and stays after a reload.</div>
          </div>`
        : A
    }
  </span>`;
  }

  /* Point the App pane at a target: the screen in hand is set up there, then opened. */
  function pickTarget(name) {
    S.targetsOpen = false;
    const screen = screenInHand();
    if (name !== targetNow()) {
      chooseTarget(name);
      // Wherever the frame was, it was the other target's.
      if (screen && goTo(screenById(screen.id), 'app', S.pickedScreen)) return;
    }
    render();
  }

  /**
   * Run a screen's setup again from its first step, as the rule's own control
   * asks (screens.setup.runs-before-the-screen).
   */
  function setUpAgain(screenId) {
    const screen = screenById(screenId);
    if (screen) goTo(screen, 'app', S.pickedScreen, { again: true });
  }

  /*
   * Two states of one page, and nothing to say which this is: the picker opens
   * by itself, once per address, and nothing is filed under either until one is
   * picked (ADR 0017 §4, screens.identity.setup-tells-states-apart).
   */
  function askWhichScreen() {
    if (!D.screenPanel) return;
    if (!tiedScreens().length) {
      // Answered, by a pick or by a setup: a picker this opened is closed
      // again, or it sat over the App pane with nothing left to ask (n-0633).
      if (S.askedOpen) {
        S.askedOpen = false;
        S.screensOpen = false;
        syncScreenPanel();
      }
      return;
    }
    if (S.askedAt === S.frameUrl) return;
    S.askedAt = S.frameUrl;
    S.askedOpen = true;
    S.screensOpen = true;
    syncScreenPanel();
  }

  function hereChanged() {
    /*
     * Arriving at the screen someone picked is not leaving it. The frame
     * announces every landing, including the one the picker asked for, so a
     * blanket reset here threw the choice away between the click and the load
     * and the radio list snapped back to Detect (n-0098). A pick survives
     * exactly as long as the page still IS that screen.
     */
    const arrived =
      S.pickedScreen &&
      matchScreen(
        (S.data?.storyboard ?? []).filter((s) => s.id === S.pickedScreen),
        hereLocation(),
      )?.screen;
    S.pickedScreen = arrived ? S.pickedScreen : null;
    S.ghostOverride = null;
    if (S.phase !== 'ready') return;
    if (S.protoShare === null) setGhost(false);
    else setFade(S.protoShare);
    render();
  }

  /*
   * This document never moves - the frame does, and the copy of walkdown inside
   * it says so, which is what the `walkdown:ready` handler acts on. The docked
   * layout had to watch its own location three ways because it lived in the
   * page it was reviewing; nothing here does.
   */

  /*
   * The last load wins. A skip reloads the board without waiting for the
   * answer, and one that landed after Finish had cleared the draft carried
   * the draft it had just cleared - so the sitting just recorded stood again
   * (n-0331). A load that a later one has overtaken drops its answer.
   */
  let loadGen = 0;
  /*
   * Ending a sitting is later than any load already on its way, too. Finish
   * clears the session, then waits for the discard to land before loading
   * again - and a skip's load arriving in that wait was not yet overtaken by
   * anything, so it restored the sitting from the draft it had fetched before
   * Finish. The next CI-slow machine lost that every so often; counting the
   * end as a load makes every answer fetched before it drop (2026-09-29).
   */
  const dropLoadsInFlight = () => {
    loadGen++;
  };

  async function load() {
    const gen = ++loadGen;
    const res = await fetch(api('/api/blueprint'));
    const data = await res.json();
    if (gen !== loadGen) return;
    S.data = data;
    // The App pane's target is the viewer's own choice (ADR 0017 §5): read
    // once, then every answer is pointed at it before anything reads a screen.
    if (S.target === undefined) await restoreTarget();
    applyTarget();
    /*
     * The blueprint this panel opened is the only one it records against (q-0301).
     * The key is the blueprint's home on disk, so a server restarted on the
     * same port serving another copy answers with a different one - and a
     * shared browser can hand a judge exactly that (n-0202). The sitting is
     * dropped here, before anything else reads it, and the panel says so
     * rather than carrying a draft across to a blueprint nobody chose.
     */
    if (S.openedBlueprint && S.data?.key && S.data.key !== S.openedBlueprint) {
      /*
       * This browser's copy of the sitting goes too, and only that copy -
       * the draft on the server is some other blueprint's business now. Left
       * standing, restoreSession could find it under the same key once
       * start() re-read the blueprint from the address, and carry the
       * sitting across after all (2026-09-28).
       */
      store.set(SESSION_KEY(), null);
      S.session = null;
      S.openedBlueprint = null;
      S.BP = null;
      sayAddress();
      // Start over on whatever is there now - and say so AFTER, because
      // starting over rebuilds the shell the toast would have hung off.
      await start();
      toast(
        'This server is no longer answering for the blueprint this panel opened — the sitting was dropped, and nothing is recorded here until you pick a blueprint on it.',
        { tone: 'error', sticky: true },
      );
      return;
    }
    S.openedBlueprint ??= S.data?.key ?? null;
    MSG.zone = S.data?.identity?.timezone ?? null;
    // Re-resolve against the reloaded data: the old object is a stale copy, so
    // holding it would show yesterday's verdict and threads.
    if (S.selected) selectRow(S.data.rows.find((r) => r.rule === S.selected.rule) ?? null);
    await loadSeen();
    await restoreSession();
    render();
    // The surfaces carry the pins, so they have to hear about a thread that
    // has just ended - a verified note leaves the page it was pinned to,
    // rather than sitting there until something else happens to refresh it.
    if (S.phase === 'ready') pushContexts();
  }

  /**
   * Bring back an unfinished session the last page or extension unload ate.
   * The project's draft wins over the browser's copy: it is the one another
   * window, another browser, or `walkdown status` can also see, so trusting it
   * is what makes "the sitting is on disk" true rather than nearly true.
   */
  async function restoreSession() {
    if (S.session) return;
    const local = await store.get(SESSION_KEY()).catch(() => null);
    const saved = (S.data?.draft?.verdicts && S.data.draft) || local;
    const carried = sitting(saved ?? {});
    if (carried.verdicts)
      S.session = {
        // Defaults first, what was saved over the top of them — so a field the
        // draft carries always wins, and one it does not have falls back here.
        // Who it is being signed by was answered when the sitting began; a
        // reload must not quietly turn a walk signed for two people into one
        // signed for whoever is at the keyboard now.
        threads: {},
        signatures: [{ role: 'eng', signer: saved.actor ?? whoAmI() }],
        started: new Date().toISOString(),
        ...carried,
        actor: saved.actor ?? whoAmI(),
      };
  }

  // ---- render ---------------------------------------------------------------
  function render() {
    if (!S.data) return;
    syncProjectModal();
    syncBareRoot();
    syncAppDownStrip();
    // The storyboard may arrive after the page has said where it is, so the
    // question of which state this is gets asked here as well.
    askWhichScreen();
    // While the app is out, the design takes the frame's place at full
    // strength. Asked on every render, because the frame can be found out
    // before the storyboard has said which screen this is.
    if (appDownFor(screenInHand()) && !S.ghost && ghostSource(screenInHand())) return setFade(1);
    // A screen with nothing on the other side has nothing to put there. The
    // design of the screen before it, left up, would be judged as this
    // screen's (n-0686), whether or not its app answers. Asked only once the
    // screen is known: between pages there is none, and the copy is kept.
    if (S.ghost && screenInHand() && !ghostSource(screenInHand())) return setGhost(false);
    // A rule just opened on a screen with a proposed version: up it comes.
    if (S.raiseProposed && S.raiseProposed === screenInHand()?.id) {
      S.raiseProposed = null;
      if (ghostSource(screenInHand())?.proposed && S.ghostOpacity !== 1) return setFade(1);
    }
    // The thread screen without a thread is not a screen.
    if (S.view === 'thread' && !S.openThread) S.view = S.selected ? 'detail' : 'list';
    // The address follows the view, so a reload lands where you are.
    if (S.phase === 'ready') sayAddress();
    /*
     * Boards and Personas take the whole window. What Walkdown had open over
     * the app (the screen picker, Settings) is put away with it, and the side
     * panel and the frame are hidden, never closed (panel.modes.whole-window).
     */
    if (wholeWindow()) {
      if (S.screensOpen) closeScreenPanel();
      if (S.deskOpen) closeDeskPanel();
    }
    paintModePage();
    /*
     * Two ceremonies used to open this function: noting every pane's scrollTop
     * to put back after the repaint, and saving the focused composer's caret to
     * restore it. Both existed because innerHTML replaced every element; lit
     * updates them in place, so the scroll positions and the caret were never
     * lost to begin with. Removed on measurement, not faith - the browser suite
     * covers the composer surviving a repaint and the panes holding position.
     */
    const total = S.data.rows.length;
    const verified = S.data.rows.filter((r) => r.verdict === 'pass').length;
    /*
     * A sitting's verdicts are not in the ledger until Finish, so the footer
     * used to sit frozen through the very work it is meant to be counting -
     * "23 of 83 verified" three inches under "34 judged", which reads as a
     * broken number rather than as two different facts. The work in hand is
     * now counted separately and marked as not yet recorded, and a rule judged
     * this sitting stops being listed as owed, because it is not.
     */
    const judged = new Set(Object.keys(S.session?.verdicts ?? {}));
    const owed = owedRows();
    const toSign = owed.filter((r) => !r.built).length;
    const toWalk = owed.filter((r) => r.built).length;
    /*
     * Threads waiting on a person - counted the way the server counts them, so
     * the badge and `walkdown status` can never disagree. It rides on the tab
     * rather than in the rules footer: it is a count of conversations, and the
     * footer beneath the rule list counts rules.
     */
    const toVerify = threadsMatching('you').length;
    renderBar();
    const onThreads = S.listTab === 'threads';
    const TAB_ICON = { blueprints: 'bounding-box', rules: 'checks', threads: 'chats-circle' };
    /*
     * A tab's badge is what that tab is holding for you, and the colour ranks
     * it. Warning yellow is this panel's "waiting on you" - the rule glyphs,
     * their badges and the footer all say it in that colour
     * (panel.rules.lifecycle-legible) - and it belongs to the rules a walkdown
     * would take you through, which is the work the whole tool exists to get
     * done. Threads are blue: real work, answered when you get to it, and a
     * second yellow beside the first would flatten the two into one call on
     * the eye. Nothing is drawn at zero - a badge saying none is a claim on
     * the eye that turns out to be about nothing.
     */
    const tab = (id, label, badge = 0, why = '', tone = 'badge-warning') =>
      // px-3 sits mid-list on purpose. Tailwind scans this file as text, and a
      // utility written flush against a \${…} is not a candidate it can see -
      // a px-4 sat here for months and never reached the built sheet at all,
      // so the tabs ran on daisyUI's own padding and read as squished
      // (n-0102). Once the class was real, px-4 turned out to be too much:
      // three tabs, two of them carrying a count badge, wrap at 384px.
      b`<button role="tab" class="tab px-3 gap-1${S.listTab === id ? ' tab-active' : ''}" data-tab="${id}"
      @click=${() => {
        // Back to the list as well as to the tab: the detail pane is a rule's,
        // and a rule is a thing on the Rules tab. Leaving the track slid over
        // showed the open rule sitting on top of whichever tab you picked.
        S.listTab = id;
        S.view = 'list';
        render();
      }}>
      ${icon(TAB_ICON[id], 'size-4')}${label}${
        badge ? b`<span class="badge badge-xs ${tone}" title="${why}">${badge}</span>` : A
      }</button>`;
    const side = b`
    <div role="tablist" class="tabs tabs-box tabs-sm m-2 shrink-0 self-center" data-testid="panel.tabs">
      ${tab('blueprints', 'Blueprints')}${
        /*
         * What a walkdown would take you through, counted the same way
         * Continue walkdown picks the next one - rules owing you a verdict,
         * less the ones you have already judged this sitting. So the badge
         * empties as you walk, and reaching zero and the button saying there
         * is nothing left are the same fact rather than two.
         */
        tab(
          'rules',
          'Rules',
          toSign + toWalk,
          `${toSign + toWalk} rule${toSign + toWalk === 1 ? '' : 's'} a walkdown would take you through` +
            `${toSign ? ` — ${toSign} to sign` : ''}${toWalk ? ` — ${toWalk} to walk` : ''}`,
        )
      }${tab(
        'threads',
        'Threads',
        toVerify,
        `${toVerify} thread${toVerify === 1 ? '' : 's'} awaiting your judgment`,
        'badge-info',
      )}
    </div>
    <!-- The name stays on screen while a session runs (nobody is attributed
         silently) but editing it lives in Settings - the strip only shows it.

         Only over the Rules tab, because everything in the strip is about
         the rules: whose name the verdicts go under, how many of them are
         judged, and which rule is next. Over the thread list or the
         blueprint picker it was a header describing a list you were not
         looking at, and Continue would have walked you off the tab you had
         just opened (n-0101). -->
    ${
      S.session && S.listTab === 'rules'
        ? b`<div class="flex items-center gap-2 border-b border-base-300 bg-warning/10 px-3.5 py-2 text-xs" data-testid="panel.actor">
      <!-- Two facts, because they are two fields now (n-0104): the name you
           go by, and the username the ledger will actually carry. The handle
           stays on screen rather than only in Settings, because a defaulted
           identity has to be visible BEFORE it is used - that is
           panel.identity.attribution-visible, and showing only a full name
           while recording a handle would quietly break it. With no full name
           anywhere the two are the same string and only one is drawn. -->
      <!-- The name you go by, alone (n-0309): the username the ledger
           carries is a hover away and read in Settings, where it was shown
           before the sitting began. With no full name the two are one
           string and the username is what is drawn. -->
      <span class="flex flex-col"><span>Recording as
        <button id="wdp-actor" data-testid="panel.actor-name" class="link font-semibold"
          title="${
            recordingHandle() && recordingHandle() !== recordingDisplay()
              ? `Recorded under the username ${recordingHandle()} — change the name in Settings (the gear)`
              : 'Change the name in Settings (the gear)'
          }"
          @click=${openActorSettings}>${recordingDisplay() || 'set your name…'}</button></span>
      ${signingNote()}</span>
      <!-- Both halves of the same fact: how many you have judged, and how
           many the sitting has in it. The denominator is what you have done
           plus what is still owed, so it holds steady as you walk and reads
           7/7 when there is nothing left. Judging a rule that was not owed -
           one opened off the list that already passed - moves both numbers,
           which is honest: it was work the sitting did not set out to do. -->
      <!-- And who it is being signed by, when that is not simply you. A
           sitting where you are accepting on somebody else's behalf must say
           so for its whole length: forgetting half way through is how a
           signature ends up under the wrong name (panel.walkdown.who-signs-is-declared). -->
      <!-- The tally moved to the footer beside the verified count (n-0309):
           one place says how far the sitting has got, and it is the place
           that already counts rules. What stays here is the way onward.

           Two ways onward. Continue opens the next rule still owing a
           verdict - a pass already advances on its own; a fail parks you on
           the rule so you can pin it, and this is the way out of that. Skip
           sets the OPEN rule aside for this sitting: it leaves the count,
           the run records it as skipped, and it comes round next sitting.
           Quieter than Continue on purpose - the plain outline Reply wears -
           because stepping past is the exception, not the act.

           Continue is warning yellow, outlined: the same family as the walk
           counts and the control that ends the sitting - the colour this
           panel already uses for the work you owe. Outlined rather than
           filled because Finish walkdown is the solid one, and two solid
           yellows in view would argue about which is the act. -->
      <!-- With nothing left owing a verdict, both controls are disabled and
           one bubble over the pair says what is left to do: Finish. A
           disabled button takes no hover, so the bubble is on the span
           around them. -->
      <span class="ml-auto flex items-center gap-1 ${
        owedRows().length ? '' : 'tooltip tooltip-top tooltip-end [--tt-trans:0]'
      }" data-testid="panel.onward" ?data-done=${!owedRows().length}
        data-tip="Nothing left owing a verdict — finish the walkdown to record it">
        <button class="btn btn-xs btn-outline border-base-300 text-base-content/70" data-testid="panel.skip" id="wdp-skip"
          ?disabled=${!(S.view === 'detail' && S.selected) || !owedRows().length}
          title="${
            S.view === 'detail' && S.selected
              ? 'Set this rule aside for this sitting — recorded as skipped, still owed, back next time'
              : 'Open a rule to skip it'
          }" @click=${() => giveVerdict('skipped')}>Skip</button>
        <button class="btn btn-xs btn-outline btn-warning" data-testid="panel.continue" id="wdp-continue"
          ?disabled=${Boolean(unjudgedHere()) || !owedRows().length}
          title="${
            !owedRows().length
              ? ''
              : unjudgedHere()
                ? 'This rule owes you a verdict — pass, fail or skip it to carry on'
                : 'Open the next rule still owing you a verdict'
          }" @click=${continueWalkdown}>Continue</button>
      </span>
    </div>`
        : A
    }
    <!-- Three screens on one track — the list, the rule, and the thread, each
         one slide to the right of the last. The slot clips it, or an
         offscreen pane paints over the app instead of sliding within the
         panel. flex-[0_0_300%], not flex-1: inside a row flex slot, flex-1
         means basis 0 and collapses every pane. The thread pane manages its
         own scrolling, so its composer can stay pinned to the foot.
         min-w-0 on the track as well: a flex item's floor is its content,
         and one unwrappable line anywhere in a pane - a note's first line
         cut short with nowrap - otherwise sets the track's width, every
         pane grows to match, and the whole screen runs off the right edge
         (seen 2026-09-16 on a rule whose answered note was long). -->
    <div class="flex min-h-0 flex-1 overflow-hidden">
      <div class="wdp-track flex min-h-0 min-w-0 flex-[0_0_300%] transition-transform duration-300 ease-out">
        <!-- The first seat is a column, not a scroller: the search box sits
             ABOVE the scrolling part rather than inside it. Sticky was tried
             and is the wrong tool here - the pane itself is what scrolls, so
             a sticky child sticks to a viewport that is already moving with
             it. Taking the box out of the scrolling wrapper is the whole
             trick, and it costs nothing. One .wdp-pane in this seat either
             way, so scroll restoration still lines up by index. -->
        <div class="flex min-h-0 w-1/3 flex-[0_0_33.3333%] flex-col overflow-hidden"
             data-testid="${onThreads ? 'panel.threads-list' : S.listTab === 'rules' ? 'panel.rules-list' : 'panel.blueprints-list'}">
          ${onThreads ? threadFilterBar() : S.listTab === 'rules' ? searchBox() : A}
          <!-- The scroller, named: the pane above it is a column with a fixed
               head, so THIS is the element that scrolls and the one a sticky
               heading sticks to. It carries an anchor because checks select by
               anchor, never by class. -->
          <div class="wdp-pane wdp-list flex min-h-0 flex-1 flex-col overflow-y-auto"
               data-testid="panel.list-scroll">${
                 onThreads
                   ? threadsPane()
                   : S.listTab === 'blueprints'
                     ? blueprintsPane()
                     : listPane()
}</div>
        </div>
        <!-- The second pane is whatever THIS tab opens: a rule from the rule
             list, a conversation from the thread list. A tab's detail belongs
             to that tab (panel.rules.one-pane-per-tab), so the thread list
             opens into the seat beside it rather than sliding two panes over
             and flying past a rule detail nobody asked for. -->
        <div class="wdp-pane wdp-detail flex min-h-0 w-1/3 flex-[0_0_33.3333%] flex-col ${
          onThreads ? 'overflow-hidden' : 'overflow-y-auto'
        }" data-testid="${onThreads ? 'thread.panel' : A}">${
          onThreads ? threadPane() : detailPane()
        }</div>
        <!-- Third seat: the thread reached FROM a rule, which is a different
             trip - it keeps the rule behind it to come back to. -->
        <div class="flex min-h-0 w-1/3 flex-[0_0_33.3333%] flex-col overflow-hidden"
          data-testid="${onThreads ? A : S.view === 'history' ? 'history.panel' : 'thread.panel'}">${
            onThreads ? A : S.view === 'history' ? historyPane() : threadPane()
          }</div>
      </div>
    </div>
    <!-- Every number here is derived from something, and a bare number told a
         newcomer nothing about how it got there or what is left (n-0091). So
         each one carries a tooltip saying what it counts, in the same words
         the rule detail uses. daisyUI tooltips rather than a title attribute:
         the footer is the last row in the panel and a native tooltip opens
         below the window edge, where nobody can read it.

         Upwards, and aligned to its label rather than centred on it: this is
         the last row in the panel, so a bubble opening downwards or sideways
         is cut off by the bottom of the window, and a bubble centred on a
         short label at either end of a 384px panel hangs off the side.
         daisyUI's own tooltip-start / tooltip-end do the aligning; the
         --tt-trans they leave at -50% has to be zeroed with them, or the
         bubble is pinned to the edge and then dragged half its width back
         over it.

         The row no longer dims as a whole - opacity on the container dimmed
         the tooltips it opens with it, and opacity cannot be undone by a
         child. The label carries its own. -->
    ${
      S.listTab === 'rules'
        ? b`<div class="flex shrink-0 items-center justify-between gap-2 border-t border-base-300 px-3.5 py-2 text-xs" data-testid="panel.counts">
      <span class="flex items-center gap-2">
      <span class="tooltip tooltip-top tooltip-start [--tt-trans:0] shrink-0 whitespace-nowrap">
        <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
          >Rules holding a current pass on every tier they ask for. The rest are what a walkdown is for.</span>
        <span class="opacity-70"><b>${verified}/${total}</b> verified</span></span>${
          /*
           * The sitting's tally, as a fraction: judged this sitting over
           * judged plus still owed, so the denominator holds steady as you
           * walk and reads n/n when nothing is left. Drawn for the whole
           * sitting, from +0, because the denominator is news before the
           * first verdict. It used to sit in the strip as "8/45 judged" with
           * a lone "+8" here; one number, one place (n-0309).
           */
          S.session
            ? b`<span class="tooltip tooltip-top tooltip-start [--tt-trans:0] shrink-0 text-primary">
        <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
          >Judged by you in this sitting, of the rules owing you a verdict. Nothing reaches the ledger until you press Finish walkdown.</span>
        <b data-testid="panel.judged">+${judged.size}/${judged.size + toSign + toWalk}</b></span>`
            : A
        }</span>
      <!-- The right edge holds the Legend, and the sign count when there is
           one. The walk count went (n-0309): the rows say it themselves now,
           each with its ask. Every mark the rail uses is explained in the
           Legend rather than in six tooltips nobody assembles into a picture. -->
      <span class="flex shrink-0 items-center gap-2">
        ${
          toSign
            ? b`<span class="tooltip tooltip-top tooltip-end [--tt-trans:0]">
          <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
            >${toSign} rule${toSign === 1 ? '' : 's'} designed but not built. Your sign-off on the spec is what they wait for.</span>
          <span class="badge badge-xs badge-warning badge-outline">${toSign} sign</span></span>`
            : A
        }
        ${legendControl()}
      </span>
    </div>`
        : A
    }`;
    D$1(side, D.side);

    const track = D.host.querySelector('.wdp-track');
    if (track) {
      /*
       * Just set the destination. This used to be a five-step dance - kill the
       * transition, paint the OLD position, flush, restore, then move - because
       * a rebuilt element had no state to transition from. lit keeps the track,
       * so the old transform is still on it and the browser animates from where
       * it actually is.
       */
      const AT = {
        list: '0%',
        detail: '-33.3333%',
        thread: onThreads ? '-33.3333%' : '-66.6667%',
        history: '-66.6667%',
      };
      track.style.transform = `translateX(${AT[S.view] ?? '0%'})`;
    }
    /*
     * The panes carry their own handlers now (lit template bindings and
     * wd-* events) - the per-render querySelector wiring this block held is
     * gone with them. Two effects remain the shell's to make after a paint:
     * an anchor highlight cleared, because a pane rebuilt while the pointer
     * was over a token never gets the mouseleave that would have put the
     * surface back; and the headless cover, which reads the selected rule.
     */
    // Only a ring a hover drew: the one opening a rule draws (ADR 0016) stays
    // until a hover takes its place - or until no rule is open, when it is
    // about nothing on the screen any more (n-0584).
    const focusGone = S.focusTarget && S.view !== 'detail';
    if (focusGone) S.focusTarget = null;
    if (hoverLit || focusGone) {
      hoverLit = false;
      highlightAnchor(null);
    }
    syncHeadlessCover();
  }

  /*
   * The bar across the top: which project, which surface you are looking at,
   * and pin mode. These are the controls that are about the whole session
   * rather than about the rule in front of you, which is why they sit apart
   * from the panel.
   *
   * Prototype/App is the ghost at full strength — one idea, not two. There is
   * no Split here on purpose: the app is the actual page at its actual size,
   * and half of it would be a worse view of it than ghosting.
   */
  /*
   * The bar across the top: the surface you are looking at, and the two actions
   * that are about the whole session. Prototype and App are the ends of one
   * slider rather than two separate ideas — the slider IS the ghost, so
   * "compare them" and "show me the design" are one control, not three.
   */
  /*
   * A drag holds the slider element itself. Rebuilding the bar mid-drag
   * replaces the very input the pointer is on, and the drag dies on its first
   * move — which is the whole of the "the slider will not drag" bug. So while
   * a drag is live the bar is painted in place instead of rebuilt, and rebuilt
   * once when the drag ends.
   */

  const PIN_MID =
    'Slide fully to the prototype or the app first — half-faded, a pin has no surface to belong to';
  const PIN_UNREACHABLE =
    'walkdown is not running inside this surface, so a pin here would land on the page underneath it';
  const PIN_TIED = 'Pick a screen first, so the pin is filed under the right one';
  const pinHint = () => {
    const where = pinSurface();
    if (!where) return midFade() ? PIN_MID : tiedScreens().length ? PIN_TIED : PIN_UNREACHABLE;
    return `Click anything to attach a note — it lands on the ${where}`;
  };

  /**
   * Half-way through the fade you are looking at both surfaces at once, so a
   * pin cannot answer which one it is about. Rather than record a guess, the
   * control closes until you commit to an end.
   */
  const midFade = () => S.protoShare !== null && S.ghostOpacity > 0 && S.ghostOpacity < 1;

  /** Where the ghost's surface lives right now, as a URL — or null if nowhere. */
  function ghostUrlNow() {
    const src = ghostSource(screenInHand());
    return src ? (src.url ?? api(src.path)) : null;
  }

  /** The surface the ghost carries: always the one the page itself is not. */
  const ghostSurface = () => (pageSurface() === 'prototype' ? 'app' : 'prototype');

  /**
   * Which surface a pin would land on right now, or null if it has no honest
   * answer. Fully ghosted, you are looking at the OTHER surface, so that is
   * where a pin belongs — which means the ghost has to stop being scenery and
   * take the click. It can only do that if walkdown is running inside it,
   * which is what `ghostReady` records.
   */
  function pinSurface() {
    if (midFade()) return null;
    // Two states of one page and neither picked: a pin would be filed under no
    // screen at all (screens.identity.setup-tells-states-apart).
    if (tiedScreens().length) return null;
    if (S.ghost && S.ghostOpacity === 1) return S.ghostReady ? ghostSurface() : null;
    return pageSurface();
  }

  /** Repaint the bar's state without rebuilding it — see `dragging`. */
  function paintBar() {
    const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
    D.bar.querySelectorAll('[data-surface]').forEach((b) => {
      const on = b.dataset.surface === 'prototype' ? share === 1 : share === 0;
      b.classList.toggle('btn-outline', !on);
    });
    const pin = D.bar.querySelector('#wdp-pin');
    if (!pin) return;
    const pinning = PIN.isOn();
    pin.disabled = !pinSurface();
    const why = pinHint();
    pin.title = why;
    // The wrapper carries the same sentence (see the tooltip in the bar), and a
    // paint that skipped it would leave the reason describing the fade the
    // slider was at before this drag. Safe to write because the render binds
    // that same property rather than a child node - see the tooltip's own note.
    const tip = pin.closest('[data-testid="panel.pin-why"]')?.querySelector('.tooltip-content');
    if (tip) tip.textContent = why;
    pin.classList.toggle('btn-warning', pinning);
    pin.classList.toggle('btn-outline', !pinning);
    pin.classList.toggle('btn-primary', !pinning);
  }

  const GEAR = () =>
    b`<button class="btn btn-xs btn-ghost" id="wdp-desk-btn" data-testid="panel.desk-tuner" title="Settings"
    @click=${() => {
      S.deskOpen = !S.deskOpen;
      syncDeskPanel();
    }}>${icon('gear', 'size-3.5')}</button>`;

  /* The two stale warnings, for the bar Boards and Personas share. They never give way. */
  const staleBadges = () =>
    b`${
    STALE_COPY()
      ? b`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
        data-testid="panel.stale"
        title="walkdown was updated — reload the extension at chrome://extensions, then reload this page, to run the current build.">
        ${icon('warning-fill', 'size-3.5')}Stale — reload the extension</span>`
      : A
  }${
    STALE_SERVER()
      ? b`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
        data-testid="panel.stale-server"
        title="The server is running code older than this tree — restart it (npm run dev, or stop and re-run walkdown serve). Until then a verdict may be recorded against yesterday's rules.">
        ${icon('warning-fill', 'size-3.5')}Stale server — restart it</span>`
      : A
  }`;

  /*
   * The project, as a control rather than a label (ADR 0001 §11). It opens the
   * modal, which is the only way to reach another project without changing the
   * address or going back to the server's root - so the bar reads project /
   * blueprint / screen, three answers narrowing from left to right.
   *
   * Drawn before there is a board as well as after: choosing a project is
   * exactly what a person standing at a gate is trying to do.
   */
  function projectButton() {
    return b`<button class="btn btn-xs min-w-0 gap-1 px-1.5 font-normal ${
    S.project ? 'btn-ghost' : 'btn-outline btn-primary'
  }" data-testid="panel.project" id="wdp-project-btn"
    title="Which project you are working in — open to switch"
    @click=${async () => {
      // The switcher names the page and says who claims it, so it asks about
      // the page as it is now - the frame may have moved since boot (n-0282).
      if (!atServerRoot()) await askWhose(S.frameUrl ?? location.href);
      S.picking = true;
      S.phase === 'ready' ? render() : renderGate();
    }}>
    ${icon('bounding-box', 'size-3.5')}<span class="max-w-24 truncate">${
      S.project ?? 'Pick a project'
    }</span>${icon('caret-down', 'size-3')}</button>`;
  }

  function renderBar() {
    if (S.dragging) return paintBar();
    if (S.phase !== 'ready') {
      D$1(
        b`${GEAR()}<span class="font-bold tracking-tight">walk<span class="text-primary">down</span></span>
      ${S.phase === 'connect' ? A : projectButton()}`,
        D.bar,
      );
      return;
    }
    /*
     * Each button is named for what its side shows on this screen, and a side
     * with nothing to show is disabled and says what is missing
     * (panel.dock.surfaces-say-what-they-show). On a page that is no screen
     * there is nothing to compare, so all three are, and none of them opens
     * another page.
     */
    /*
     * On Boards and Personas the bar holds what is true of every mode and no
     * more: the settings, the switcher, where you are working, and on Boards
     * which board. What acts on the app, and what ends the sitting, stay with
     * Walkdown (panel.modes.finish-only-on-walkdown).
     */
    if (wholeWindow()) {
      D$1(
        b`<span class="flex min-w-0 items-center gap-2">
        ${modeGear()}${modeSwitcher()}${staleBadges()}${projectButton()}
        <span class="min-w-0 truncate text-[11.5px] opacity-50" data-testid="panel.blueprint">${S.data.blueprint}</span>
        ${boardPicker()}
      </span>${modeMenu()}`,
        D.bar,
      );
      return;
    }
    const inHand = screenInHand();
    const sides = surfaceSides(inHand);
    const canGhost = Boolean(ghostSource(inHand)) && Boolean(sides.design && sides.build);
    const designLabel = sides.design?.label ?? 'Design';
    const buildLabel = sides.build?.label ?? 'App';
    const noScreen =
      'This page is no screen in the storyboard — pick one in the screen picker to compare';
    const designTip = !inHand
      ? noScreen
      : !sides.design
        ? 'No design or proposal on file for this screen — a design request is how one gets drawn'
        : sides.design.proposed
          ? 'Show the proposed design, waiting on your acceptance'
          : 'Show the design';
    const down = appDownFor(inHand);
    const buildTip = !inHand
      ? noScreen
      : down
        ? appDownTip(down)
        : !sides.build
          ? inHand.app?.path
            ? 'The storyboard names no app for this screen'
            : 'Nothing is built for this screen yet'
          : `Show the ${buildLabel.toLowerCase()}`;
    const fadeTip = !inHand
      ? noScreen
      : canGhost
        ? `Fade between the ${designLabel.toLowerCase()} and the ${buildLabel.toLowerCase()}`
        : !sides.design
          ? designTip
          : buildTip;
    // Left is the design side and right the build side, matching the buttons on either side —
    // so the slider reads 100 at the App end and the value is inverted here.
    const share = S.protoShare ?? (pageSurface() === 'prototype' ? 1 : 0);
    const value = Math.round((1 - share) * 100);
    const pinning = PIN.isOn();
    const atScreen = (S.pickedScreen && screenById(S.pickedScreen)) || currentScreen();
    /*
     * Starting wears the same warning colour as finishing when there is
     * something to walk - the blueprint asking before you have asked it. With
     * nothing owed it drops back to primary: an invitation, not a summons,
     * because a control that is always loud says nothing.
     */
    const owedNow = owedRows().length;
    const bar = b`
    <!-- The left cluster: who you are working on, narrowing left to right -
         project, blueprint, screen. It is CAPPED, and that is load-bearing:
         the surface control below is centred absolutely, so a left side free
         to grow runs under it and swallows the clicks meant for the screen
         picker. Everything in here that can be shortened truncates; the gear,
         the wordmark and the screen picker keep their size, and the cap
         leaves the centre a clear 8.5rem on this side. -->
    <!-- Stops short of the centre group, which is wider by the Accepted /
         Proposed switch on a screen that offers one: the picker ran under
         it (judges, 2026-10-19). -->
    <span class="flex min-w-0 ${
      offersVersions(inHand) ? 'max-w-[calc(50%-13.5rem)]' : 'max-w-[calc(50%-8.5rem)]'
    } items-center gap-2 overflow-hidden">
    ${GEAR()}
    ${modeSwitcher()}
    <!-- A stale copy sits BESIDE the project name, never instead of it.
         It belongs beside the logo because it is about walkdown itself, not
         about the project - and the sidebar could be put away, while a stale
         panel is stale whether you are looking at it or not. Loud on purpose:
         everything it draws underneath is being judged against code that is
         not what shipped.

         It used to take the name's place, so the bar stopped naming the
         project this session is against at exactly the moment a reviewer most
         needed to know which board they were reading. Topher's decision on
         n-0117: a stale panel gives up neither slot, and the rule stands as
         written.

         And it never gives way: shrink-0, because the one thing in this
         cluster that must be read whole is the warning. With the project
         button in the group, a truncating badge was the element that lost
         width, and at 1440 it read "tale — reload the extensi" (n-0292). The
         project name and the blueprint give way instead - they are named
         again in the sidebar - and the cluster clips (overflow-hidden) so a
         badge that will not shrink can never push the group under the
         centred surface control, which is what the cap is for. -->
    ${
      STALE_COPY()
        ? b`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
           data-testid="panel.stale"
           title="walkdown was updated — reload the extension at chrome://extensions, then reload this page, to run the current build.">
           ${icon('warning-fill', 'size-3.5')}Stale — reload the extension</span>`
        : null
    }
    ${
      STALE_SERVER()
        ? b`<span class="badge badge-sm badge-error badge-dash shrink-0 gap-1 whitespace-nowrap font-semibold"
           data-testid="panel.stale-server"
           title="The server is running code older than this tree — restart it (npm run dev, or stop and re-run walkdown serve). Until then a verdict may be recorded against yesterday's rules.">
           ${icon('warning-fill', 'size-3.5')}Stale server — restart it</span>`
        : null
    }
    ${projectButton()}
    <span class="min-w-0 truncate text-[11.5px] opacity-50" data-testid="panel.blueprint">${S.data.blueprint}</span>
    <!-- Which screen this page is. It reads as the answer, not as a way to
         ask the question: the button is labelled with the screen you are on,
         so the common case costs no click at all. Outlined once a screen has
         been picked by hand, because a hand-picked screen outranks detection
         and the difference has to be visible from the bar. -->
    <button class="btn btn-xs min-w-0 gap-1 px-1.5 font-normal ${
      S.pickedScreen ? 'btn-outline btn-primary' : 'btn-ghost'
    }"
      id="wdp-screen-btn" data-testid="panel.screen-picker"
      @click=${() => {
        S.screensOpen = !S.screensOpen;
        syncScreenPanel();
      }}
      title="${
        S.pickedScreen
          ? 'Screen picked by hand — open to change it, or go back to detecting from the page'
          : 'Which screen this page is, detected from its address — open to pick one by hand'
      }">
      ${icon('frame-corners', 'size-3.5')}<span class="${
        // The switcher is wider than the name it replaced, and on a screen
        // with two design versions the title gives that width back.
        offersVersions(inHand) ? 'max-w-24' : 'max-w-32'
      } truncate">${
        atScreen
          ? (atScreen.title ?? atScreen.id)
          : tiedScreens().length
            ? 'Which screen?'
            : 'No screen'
      }</span>${icon('caret-down', 'size-3')}</button>
    </span>

    <span class="absolute left-1/2 flex -translate-x-1/2 items-center gap-2"
      title="${fadeTip}">
      ${
        /*
         * Which design the Design side shows, set against the label it
         * qualifies (ADR 0015 §6). Only on a screen with a proposed version
         * beside an accepted one, so every other screen's bar is as it was.
         * Proposed carries the warning dot while it waits on a person.
         */
        offersVersions(inHand)
          ? b`<span class="inline-flex gap-px rounded-md border-[1.5px] border-dashed border-base-content/25 p-px"
              data-testid="panel.design-version" role="group" aria-label="Which design to show">
              <button type="button" data-version="accepted"
                class="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] leading-none ${S.designVersion === 'accepted' ? 'bg-base-content text-base-100' : 'hover:bg-base-200'}"
                aria-pressed=${String(S.designVersion === 'accepted')}
                title="The design this proposal would replace"
                @click=${() => setDesignVersion('accepted')}>Accepted</button>
              <button type="button" data-version="proposed"
                class="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] leading-none ${S.designVersion !== 'accepted' ? 'bg-base-content text-base-100' : 'hover:bg-base-200'}"
                aria-pressed=${String(S.designVersion !== 'accepted')}
                title="The version up for judgment, waiting on your acceptance${inHand.proposed?.request ? ` (design request ${inHand.proposed.request})` : ''}"
                @click=${() => setDesignVersion('proposed')}><span class="size-1.5 rounded-full bg-warning"></span>Proposed</button>
            </span>`
          : A
      }
      <button class="btn btn-xs ${sides.design?.proposed ? 'btn-warning' : 'btn-primary'}${share === 1 ? '' : ' btn-outline'}"
        data-surface="prototype" data-testid="panel.surface-design" title="${designTip}"
        ?disabled=${!sides.design}
        @click=${() => pickSurface('prototype')}>${designLabel}</button>
      <!-- The value goes through the live directive as a PROPERTY, not as a
           value= attribute: once a person has dragged a range input the
           element is dirty, and re-rendering the attribute leaves the thumb
           exactly where they left it. So pressing App or Prototype moved the
           surface and not the slider, which then disagreed with what was on
           screen (n-0222). -->
      <input type="range" min="0" max="100" .value=${l(String(value))} id="wdp-fade" data-testid="panel.fade"
        class="range range-xs range-primary w-28" ?disabled=${!canGhost}
        aria-label="${fadeTip}"
        @input=${(e) => {
          // input fires all through the drag and must not disturb the element;
          // change is when the pointer lets go, and that is where the bar is
          // rebuilt and a ghost at zero is finally torn down.
          S.dragging = true;
          setFade(1 - e.currentTarget.value / 100);
        }}
        @change=${(e) => {
          S.dragging = false;
          setFade(1 - e.currentTarget.value / 100);
        }}>
      <button class="btn btn-xs btn-primary${share === 0 ? '' : ' btn-outline'}" data-surface="app"
        data-testid="panel.surface-build" title="${buildTip}"
        ?disabled=${!sides.build}
        @click=${() => pickSurface('app')}>${buildLabel}</button>
      ${targetPicker()}
    </span>

    <span class="ml-auto flex items-center gap-2">
      <!-- Icons, not numbers: a width in the button reads as a promise about
           the pixels on screen, and the frame is usually scaled to fit. The
           tooltip names the layout width, and the zoom pill says what the
           scale actually is while a preset is on. -->
      <span class="join" data-testid="panel.viewport-toggle">
        <button class="btn btn-xs join-item ${S.viewportW === 0 ? 'btn-primary' : 'btn-outline btn-primary'}"
          data-vp="0" @click=${() => setViewport(0)} title="Fit the frame to the space">Fit</button>
        <button class="btn btn-xs join-item ${S.viewportW === 1440 ? 'btn-primary' : 'btn-outline btn-primary'}"
          data-vp="1440" @click=${() => setViewport(1440)} title="Desktop — lay the page out at 1440px">${icon('desktop', 'size-3.5')}</button>
        <button class="btn btn-xs join-item ${S.viewportW === 390 ? 'btn-primary' : 'btn-outline btn-primary'}"
          data-vp="390" @click=${() => setViewport(390)} title="Mobile — lay the page out at 390px">${icon('device-mobile', 'size-3.5')}</button>
      </span>
      <!-- The reason rides on a WRAPPER, not on the button. A disabled button
           computes pointer-events: none, so a title on it is unreachable by
           the only means anybody would try - the pointer - and the reviewer
           gets a greyed control and no sentence (n-0247). The wrapper still
           takes the pointer, so the tooltip opens whether or not the control
           beneath it can be pressed. -->
      <span class="tooltip tooltip-bottom tooltip-end [--tt-trans:0] shrink-0"
        data-testid="panel.pin-why">
        <!-- The sentence is set as a PROPERTY, not written as a child. A
             child is a text node lit owns, and paintBar rewrites this text
             during a drag - so the next full render committed into a node
             that no longer existed and threw, mid-drag, leaving pin mode
             armed while the button still read as off (n-0249). Bound this
             way, paintBar and lit are doing the same thing to the same
             property and neither can surprise the other. -->
        <span class="tooltip-content w-52 whitespace-normal text-left text-[11.5px] leading-snug"
          .textContent=${pinHint()}></span>
        <button class="btn btn-xs gap-1 ${pinning ? 'btn-warning' : 'btn-outline btn-primary'}" id="wdp-pin" data-testid="panel.pin-mode"
          ?disabled=${!pinSurface()} @click=${() => PIN.set(!PIN.isOn())}
          title="${pinHint()}">${icon('map-pin', 'size-3.5')}Pin mode</button>
      </span>
      <!-- One control owns the sitting from end to end: it starts one, and
           while one runs it is how you end it. Starting in the bar and
           finishing somewhere else made the two halves of one act look like
           two unrelated buttons - and left the bar holding "Continue", which
           is not about the sitting as a whole but about the next rule in it,
           and belongs beside the count of the ones already judged. -->
      <!-- Start it, or end it: the same button, because it is the same sitting. -->
      <button class="btn btn-xs ${S.session || owedNow ? 'btn-warning' : 'btn-primary'}" id="wdp-walk" data-testid="panel.walk"
        @click=${() => (S.session ? finishWalkdown() : openSigning())}
        title="${
          S.session
            ? 'Record this sitting to the runs ledger under your name'
            : owedNow
              ? `Begin a sitting — ${owedNow} rule${owedNow === 1 ? '' : 's'} owe you a verdict`
              : 'Begin a sitting on this blueprint'
        }">${S.session ? 'Finish walkdown' : 'Start walkdown'}</button>
      <button class="btn btn-xs btn-ghost" id="wdp-undock" title="Put walkdown away" @click=${() => setDocked(false)}>\u00d7</button>
    </span>${modeMenu()}`;
    D$1(bar, D.bar);

    /*
     * The button and the list are one control saying one thing, so they are
     * repainted together. The label above was rebuilt from the page just now;
     * an open list drawn before the page moved would still be marking the
     * screen we left, and in Detect mode still naming it beside "Detect from
     * the page" - the control reporting one answer in the bar and a staler one
     * an inch below it (n-0107). Cheap when it is shut: syncScreenPanel builds
     * nothing unless the list is open.
     */
    syncScreenPanel();
  }

  /*
   * A screen picked from the bar's list. Picking one closes the chooser - a
   * chooser that stayed open over the screen it just took you to would be
   * covering its own result.
   */
  function pickScreen(id) {
    S.ghostOverride = null;
    closeScreenPanel();
    const reghost = () => {
      if (S.ghost) {
        setGhost(false);
        setFade(S.ghostOpacity || 1);
      } else render();
    };
    // "Detect from the page" is a reset, not a destination.
    if (!id) {
      S.pickedScreen = null;
      return reghost();
    }
    // Picked by hand, so the pick rides along and survives the arrival.
    if (goTo(screenById(id), pageSurface(), id)) return;
    // Nowhere to go: a screen with no URL on either surface. Then the picker
    // records that this page is that screen, and shows its proposal if it has
    // one.
    S.pickedScreen = id;
    if (showProposal(screenById(id))) return;
    reghost();
  }

  /*
   * A screen with only a proposal has no page to go to, but it does have
   * something to look at. Left where it was, the frame kept showing the last
   * screen and the bar compared that one, so the proposal under judgment was
   * nowhere (Topher, 2026-10-09, judging embed.pin.asks-its-kind). It comes up
   * on the design side at full strength, which is what lets it take the
   * pointer and the pins; the sketch banner says what it is.
   *
   * Whatever the frame holds, a design page included: a proposal is what is
   * up for judgment, so it comes first (Topher, 2026-10-10). Naming the screen
   * before anything else is what lets it - the page then reads as the build
   * side of that screen, and the ghost carries the design side.
   */
  function showProposal(screen) {
    if (!proposedShown(screen)) return false;
    if (screenUrl(screen, 'prototype') || screenUrl(screen, 'app')) return false;
    if (S.ghostOverride !== screen.id) {
      if (S.ghost) setGhost(false);
      S.ghostOverride = screen.id;
    }
    // The page is now that screen, however we got here: opening a rule left
    // the picker naming the last one while the proposal showed (n-0577).
    S.pickedScreen = screen.id;
    setFade(1);
    // Built fresh, the ghost repaints only the bar; the rule says where you are.
    render();
    return true;
  }

  /*
   * Choosing which version the design side shows (ADR 0015 §6). The ghost is
   * rebuilt on the other version where one is up, at the strength it was; the
   * address says the choice, so a reload or a link opens on it.
   */
  function setDesignVersion(v) {
    if (S.designVersion === v) return;
    S.designVersion = v;
    if (S.ghost) setGhost(true);
    sayAddress();
    render();
  }

  /*
   * Off a screen entirely, fading is meaningless - there is no design of THIS
   * page to fade to. So the control takes you to the blueprint's front door on
   * the surface you asked for, which is what someone pressing Prototype from
   * nowhere in particular actually wants.
   */
  function pickSurface(want) {
    // A page that is no screen has nothing to compare, and the buttons are
    // disabled there; nothing here takes the reviewer to another page.
    if (!screenInHand()) return;
    setFade(want === 'prototype' ? 1 : 0);
  }

  /**
   * One dial, expressed as how much PROTOTYPE is on screen. The ghost carries
   * whichever surface the page is not, so the same 1 means "ghost fully on"
   * standing on the app and "ghost fully off" standing on the prototype.
   */
  function setFade(share) {
    S.protoShare = Math.max(0, Math.min(1, share));
    // The put-away swap names the surface it will take you to, so it follows
    // every crossing however it was made.
    if (!S.docked) queueMicrotask(paintTabs);
    const wanted = pageSurface() === 'prototype' ? 1 - S.protoShare : S.protoShare;
    S.ghostOpacity = wanted;
    // Mid-fade, both surfaces are on screen at once and a pin cannot say which
    // it belongs to. Closing pin mode is the honest move; leaving it open and
    // recording a guess is not.
    if (wanted > 0 && wanted < 1 && PIN.isOn()) PIN.set(false);
    if (wanted === 0) {
      // Mid-drag the ghost stays, emptied: tearing it down calls render(), and
      // sliding back off the end would then have nothing to fade up.
      if (S.dragging && S.ghost) {
        S.ghost.style.opacity = 0;
        paintGhostReach();
        return paintBar();
      }
      /*
       * Landing on the page's own surface hides the copy rather than throwing
       * it away, so coming back is instant. The one thing that must still end
       * here is a detour to a proposal sketch: looking at a sketch is
       * temporary by rule, and a kept one would quietly return.
       */
      if (!S.ghost || S.ghostOverride) return setGhost(false);
      S.ghost.style.opacity = 0;
      paintGhostReach();
      pushContexts();
      return render();
    }
    // The kept copy is only reusable while it is showing what the ghost should
    // be showing. When the screen moved under it, this falls through to a
    // rebuild rather than fading up yesterday's page.
    if (S.ghost && S.ghostSrc === ghostUrlNow()) {
      S.ghost.style.opacity = wanted;
      paintGhostReach();
      pushContexts();
      renderBar();
    } else setGhost(true);
  }

  // An unfinished session is real judging work, so it is written down from the
  // first verdict: to the project as a draft on disk - where `walkdown status`
  // can see it and another window can pick it up - and to browser storage as
  // the copy that still works when the server is not there. Neither is the
  // ledger: a run is appended once, at Finish, and never edited.
  const SESSION_KEY = () => `walkdown:session:${S.BP}`;
  /*
   * What travels: the session's own fields, taken from the one list in
   * lib/sitting.js rather than spelled out here. Spelled out here, this object
   * was the first of four places a new field had to be added by hand, and the
   * three sittings that recorded something nobody chose all began with one of
   * the four not being told (n-0226, n-0230).
   *
   * `actor` rides along for the browser's own copy only. The server never reads
   * it — writes.js stamps who is acting from the machine — so it is not part of
   * the shape, and sending it changes nothing about what is filed.
   */
  const sessionDraft = () => S.session && { actor: S.session.actor, ...sitting(S.session) };
  /*
   * The last refusal said out loud, so a sitting that the server will never
   * keep says so once rather than on every verdict.
   */
  let draftRefused = null;

  /*
   * The draft writes, in the order they were asked for. A browser opens
   * several sockets and a later POST can land first - so a verdict's draft
   * could arrive after the Finish that cleared it, and the reload after Finish
   * found a sitting on disk and brought it straight back. One chain keeps the
   * order, and Finish waits on it before it reads the ledger again.
   */
  let draftWrites = Promise.resolve();

  function saveSession() {
    const draft = sessionDraft();
    store.set(SESSION_KEY(), draft);
    /*
     * Fire and forget where the NETWORK is concerned: a verdict must never wait
     * on it, and the local copy already holds it if this write does not land.
     *
     * A refusal is not a hiccup, though, and swallowing it was a lie the strip
     * told - under an identity the ledger will not sign for, every verdict was
     * counted on screen while drafts/ stayed empty and POST /api/draft answered
     * 400 to each one (n-0248). The server has read the write and declined it;
     * no retry changes that, so the only honest thing left is to say so.
     */
    draftWrites = draftWrites.then(() =>
      fetch(api('/api/draft'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ target: 'local', ...(draft ?? { discard: true }) }),
      })
        .then(async (res) => {
          if (res.ok) {
            draftRefused = null;
            return;
          }
          const said = await res
            .json()
            .then((o) => o?.error)
            .catch(() => null);
          const why = said ?? `the server answered ${res.status}`;
          if (why === draftRefused) return; // said once, not once per rule
          draftRefused = why;
          toast(`Nothing is being kept on disk - ${esc(why)}`, { tone: 'error', sticky: true });
        })
        .catch(() => {}),
    );
    return draftWrites;
  }

  /*
   * The signing question, and the answer while it is being given.
   *
   * `signing` is the draft answer: one row per role this blueprint knows, each
   * either signed or not, and by whom. It starts from the config - which is
   * what makes agreeing the one-click case - and every proxy is forgotten when
   * the sitting ends, because a remembered "also signing for Sam" is how an
   * absent person gets signed for next month.
   */
  /** Where the last sitting's proxies are kept, per blueprint - offered, never assumed (q-0314). */
  const PROXY_KEY = () => `walkdown:proxies:${S.BP}`;

  async function openSigning() {
    const mine = whoAmI();
    const configured = S.data?.identity?.roles ?? [];
    /*
     * The last proxy is OFFERED, not assumed (q-0314): the name is filled in
     * and the box is left unticked, so signing for Sam again is one tick and
     * signing for Sam by accident is impossible. Your own roles still pre-tick
     * from config; a role you last signed for somebody else does not, even if
     * config grants it to you, because last time's answer was theirs.
     */
    const offered = (await store.get(PROXY_KEY()).catch(() => null)) ?? [];
    const lastFor = (role) =>
      offered.find((o) => o?.role === role && o.signer && o.signer !== mine)?.signer ?? null;
    S.signing = knownRoles().map((role) => {
      const proxy = lastFor(role);
      return proxy
        ? { role, on: false, signer: proxy, offered: true }
        : { role, on: configured.includes(role), signer: mine };
    });
    buildSignPanel();
    D.signPanel.style.display = '';
    D.signPanel.querySelector('#wdp-sign-go')?.focus();
  }

  const closeSigning = () => {
    S.signing = null;
    D.signPanel.style.display = 'none';
  };

  /** The rows that would be written, or an empty list while nothing is ticked. */
  const signingAnswer = () =>
    (S.signing ?? [])
      .filter((r) => r.on && r.signer.trim())
      .map((r) => ({ role: r.role, signer: r.signer.trim() }));

  function buildSignPanel() {
    const mine = whoAmI();
    const rows = (S.signing ?? [])
      .map(
        (r, i) => `
      <label class="flex items-center gap-2 py-1 text-[12px]">
        <input type="checkbox" class="checkbox checkbox-xs" data-testid="walkdown.signing.role"
          data-i="${i}" data-role="${esc(r.role)}" ${r.on ? 'checked' : ''}>
        <span class="w-16 font-semibold">${esc(r.role)}</span>
        ${
          r.offered && !r.on
            ? `<span class="text-[10px] opacity-50" data-testid="walkdown.signing.offered" title="Who signed this role last time - tick it to sign for them again">last time</span>`
            : ''
        }
        <input class="input input-xs ml-auto w-40 ${r.on && r.signer.trim() && r.signer.trim() !== mine ? 'input-warning' : ''}"
          data-testid="walkdown.signing.signer" data-i="${i}" ${r.on ? '' : 'disabled'}
          value="${esc(r.signer)}" placeholder="who signs ${esc(r.role)}"
          title="Who accepts in this role. Somebody else's name records their acceptance, with you as who typed it.">
      </label>`,
      )
      .join('');
    const answer = signingAnswer();
    const proxies = answer.filter((a) => a.signer !== mine);
    D.signPanel.innerHTML = `
    <div class="mb-1 text-[12px] font-semibold">Who is signing this walkdown?</div>
    <p class="mb-2 text-[10.5px] leading-relaxed opacity-60">
      Filled in from <code>${esc(whereIdentityLives())}</code>. Change a name to
      record somebody else's acceptance — the run still says you typed it.</p>
    ${rows}
    <p class="mt-1 min-h-[14px] text-[10.5px] leading-relaxed ${proxies.length ? 'text-warning' : 'opacity-50'}"
      data-testid="walkdown.signing.summary">${
        answer.length
          ? proxies.length
            ? `Signing for ${proxies.map((pr) => `${esc(pr.signer)} (${esc(pr.role)})`).join(', ')}, recorded by you.`
            : 'Signing for yourself.'
          : 'Pick at least one role — a walkdown is somebody accepting something.'
      }</p>
    <div class="mt-2 flex justify-end gap-2">
      <button class="btn btn-xs btn-ghost w-28" id="wdp-sign-cancel" data-testid="walkdown.signing.cancel">Cancel</button>
      <button class="btn btn-xs btn-primary w-28" id="wdp-sign-go" data-testid="walkdown.signing.start"
        ${answer.length ? '' : 'disabled'}>Start walkdown</button>
    </div>`;
    D.signPanel.querySelectorAll('input[data-testid="walkdown.signing.role"]').forEach((box) => {
      box.onchange = () => {
        S.signing[Number(box.dataset.i)].on = box.checked;
        buildSignPanel();
      };
    });
    D.signPanel.querySelectorAll('input[data-testid="walkdown.signing.signer"]').forEach((inp) => {
      inp.oninput = () => {
        S.signing[Number(inp.dataset.i)].signer = inp.value;
      };
      // Repainted on blur rather than per keystroke: the summary and the tint
      // would otherwise rebuild the field somebody is still typing into.
      inp.onblur = () => buildSignPanel();
    });
    D.signPanel.querySelector('#wdp-sign-cancel').onclick = closeSigning;
    D.signPanel.querySelector('#wdp-sign-go').onclick = () => {
      const signatures = signingAnswer();
      if (!signatures.length) return;
      closeSigning();
      startWalkdown(signatures);
    };
  }

  function startWalkdown(signatures) {
    // No role, no sitting (q-0312): the question was asked, and an empty
    // answer is no answer - never engineering's by default.
    if (!signatures?.length) return openSigning();
    // Remembered only to OFFER next time (q-0314); the sitting itself carries
    // the answer that was given.
    store.set(
      PROXY_KEY(),
      signatures.filter((sig) => sig.signer !== whoAmI()),
    );
    // `started` marks the session so pins dropped during it can count as a
    // fail's why and ride into the run record; `threads` collects the notes
    // the feedback box files, per rule. `signatures` is who the sitting is
    // being signed by, answered before it began and carried to the record.
    S.session = {
      verdicts: {},
      threads: {},
      actor: whoAmI(),
      signatures,
      started: new Date().toISOString(),
    };
    saveSession();
    render();
  }

  /*
   * What this sitting is signing, in a phrase. Silent when it is the ordinary
   * case - your own roles, your own name - because a strip that always says
   * something says nothing; loud when a role is being signed for somebody else,
   * which is the case worth interrupting for.
   */
  function signingNote() {
    const sigs = S.session?.signatures ?? [];
    if (!sigs.length) return A;
    const mine = recordingHandle();
    const proxied = sigs.some((sig) => sig.signer !== mine);
    // One line under the name, the roles separated by commas (n-0327): a
    // column of roles took more of the strip than the sitting did. A role
    // signed for somebody else says so in its own words.
    return b`<span data-testid="panel.actor-signing" class="block text-[11px] leading-tight ${
    proxied ? 'rounded bg-warning/30 px-1.5 py-0.5 font-semibold' : 'opacity-60'
  }" title="${proxied ? 'Recorded under their name, with yours as who typed it' : 'The roles this sitting signs for'}">${sigs
    .map((sig) => `${sig.role}${sig.signer !== mine ? ` for ${sig.signer}` : ''}`)
    .join(', ')}</span>`;
  }

  /** The username a sitting's records will carry: the one it was started under. */
  const recordingHandle = () => (S.session?.actor ?? '').trim() || whoAmI();
  /** And how to read that handle - the same fallback, one place. */
  const recordingDisplay = () => {
    const full = (identityOverride.name ?? S.data?.identity?.name ?? '').trim();
    return full || recordingHandle();
  };
  /*
   * Point at an element on the surface under review, by the anchor that names
   * it. Both surfaces are told and each answers for itself: the design is what
   * you are usually reading a step against, but the same step is about the
   * built page too, and the frame that has no such element simply draws
   * nothing. `null` puts the surfaces back.
   */
  /*
   * Where opening a rule takes you on its screen (ADR 0016): its focus, else
   * the first anchor its steps name, else nowhere - the top, as before.
   */
  function focusOf(row) {
    if (!row) return null;
    if (row.focus) return row.focus;
    // The rule's own screens first: an anchor of another screen is not on the
    // page opening the rule goes to, so it would ring nothing.
    const own = new Set(row.screens ?? []);
    const mine = (S.data?.storyboard ?? [])
      .filter((s) => own.has(s.id))
      .flatMap((s) => s.anchors ?? []);
    const declared = mine.length ? new Set(mine) : declaredAnchors();
    for (const phase of ['given', 'when', 'then'])
      for (const step of row.steps?.[phase] ?? [])
        for (const m of String(step).matchAll(/`([^`]+)`/g)) if (declared.has(m[1])) return m[1];
    return null;
  }

  /** Centre the rule's element on both surfaces and ring it, as pin mode does. */
  function focusAnchor(element) {
    S.focusTarget = element ?? null;
    // No element still says so: the last rule's ring and scroll are not this one's.
    const msg = { type: 'walkdown:focus', element: element ?? null };
    ghostFrame()?.contentWindow?.postMessage(msg, '*');
    D.appFrame?.contentWindow?.postMessage(msg, '*');
  }

  let hoverLit = false;
  function highlightAnchor(element, scroll = false) {
    const msg = { type: 'walkdown:highlight', element: element ?? null, scroll };
    ghostFrame()?.contentWindow?.postMessage(msg, '*');
    D.appFrame?.contentWindow?.postMessage(msg, '*');
  }

  /**
   * Take the surface under review to a screen.
   *
   * Framed, walkdown owns the frame and simply navigates it. Docked, the page
   * belongs to the browser and this is a real navigation, which is why the
   * docked layout used to only ever offer the trip rather than make it.
   *
   * Staying on the surface you are on matters: asking for a screen while
   * looking at the design should show you the design of it. Only when that
   * surface has no URL for the screen does it cross over.
   */
  /*
   * Whether two addresses are the same page. `bp` is walkdown's own, added on
   * the way out so a prototype page can tell which blueprint it belongs to; it
   * never distinguishes one page from another.
   */
  function sameAddress(a, b) {
    if (!a || !b) return false;
    const strip = (u) => {
      try {
        const parsed = new URL(u, location.href);
        parsed.searchParams.delete('bp');
        return parsed.href;
      } catch {
        return String(u);
      }
    };
    return strip(a) === strip(b);
  }

  /*
   * Whether going from one address to the other only moves within the page.
   * A browser handed the same document with a fragment on it scrolls instead
   * of loading, and fires no load event - so a veil promised for that trip was
   * never taken down, and a hash screen picked from beside its page sat behind
   * "Loading…" for good. Compared raw, `bp` and all, because that is how the
   * browser decides: a different `bp` is a different document and does load.
   */
  function withinPage(from, to) {
    if (!from || !to || !String(to).includes('#')) return false;
    try {
      const a = new URL(from, location.href);
      const b = new URL(to, location.href);
      a.hash = '';
      b.hash = '';
      return a.href === b.href;
    } catch {
      return false;
    }
  }

  /*
   * Is the copy we are running the one the server ships? Only the extension
   * can be stale — a script tag fetches the panel afresh every load — so a
   * delivery that publishes no build hash never claims to be current or not.
   */
  const STALE_COPY = () =>
    Boolean(cfg.buildHash && S.data?.panelHash && cfg.buildHash !== S.data.panelHash);

  /*
   * And the same question about the other half. The server holds the modules it
   * imported when it started, so an edit to lib/ reaches nobody until it is
   * restarted - and the symptom is never "the server is old", it is a field the
   * running door has never heard of being dropped on the floor and a record
   * saying something nobody chose (n-0227). The server answers it, because it
   * is the only one who can see both its own start and the tree.
   */
  const STALE_SERVER = () => Boolean(S.data?.server?.stale);

  /*
   * Go to a screen. `pick` is what the screen override should say once we are
   * there: null for every trip walkdown makes on its own (a rule's screen, the
   * blueprint's front door), and the screen's own id when a person chose it in
   * the picker - that choice outranks detection and has to survive arriving,
   * or the radio list snaps back to "Detect from the page" the moment the
   * frame lands (n-0098).
   */
  function goTo(screen, surface = pageSurface(), pick = null, { again = false } = {}) {
    const url =
      screenUrl(screen, surface) ?? screenUrl(screen, surface === 'app' ? 'prototype' : 'app');
    if (!url) return false;
    /*
     * A screen with setup steps is set up before it is loaded (ADR 0017 §2):
     * when the frame is going to its app side and the panel has not already
     * set it up on this target, or when the person asks for it again. A trip
     * anywhere else leaves whatever setup was running, and forgets the last
     * one, because setup runs again whenever the screen being shown changes.
     */
    const toApp = url === screenUrl(screen, 'app');
    const run = toApp ? runOf(screen) : null;
    const setUpFirst =
      Boolean(run) && (again ? run.steps.length + run.missing.length > 0 : needsSetup(screen));
    // A setup that stopped part-way left the frame on a step, not on a screen.
    const astray = Boolean(S.setup && S.setup.state !== 'done');
    /*
     * A screen with nothing to run was never set up, so it keeps nothing: a
     * screen signed in as nobody has a run and no steps (ADR 0018 §3), and
     * arriving on one left the last screen's progress or failure standing
     * over its page.
     */
    const nothingToRun = Boolean(run) && !run.steps.length && !run.missing.length;
    if (setUpFirst || !toApp || !run || nothingToRun) {
      leaveSetup();
      if (!setUpFirst) S.setupFor = null;
    }
    if (setUpFirst) {
      S.frameUrl = url;
      sayAddress();
      hideVeil();
      runSetup(screen, { answers, paint: render }).then((how) => {
        // Stopped, or the person moved on: the cover says why, or nothing is owed.
        if (how === 'failed' || how === 'left' || S.frameUrl !== url) return;
        frameLoading(url, `Loading ${screenLabel(screen)}…`);
        loadFrame(url);
      });
      S.pickedScreen = pick;
      S.ghostOverride = null;
      if (S.protoShare === null) setGhost(false);
      else setFade(S.protoShare);
      render();
      return true;
    }
    /*
     * Already there. Assigning the same address is still a navigation - the
     * page reloads, scroll position and form state go, and on a slow app you
     * watch it rebuild for nothing.
     *
     * Compared without walkdown's own `bp` parameter, which we append so a
     * prototype page knows which blueprint it belongs to. It is bookkeeping,
     * not part of the page's identity, and comparing raw strings made the same
     * page look like a different one the first time we asked for it - so the
     * frame reloaded for a screen it was already showing.
     */
    if (astray || !sameAddress(S.frameUrl, url)) {
      const first = !S.frameUrl;
      const scrollOnly = !astray && withinPage(S.frameUrl, url);
      S.frameUrl = url;
      sayAddress();
      if (!scrollOnly) frameLoading(url, `Loading ${screenLabel(screen)}…`);
      loadFrame(url);
      // The root's first page: the sheet was not drawn until now.
      if (first) syncBareRoot();
    }
    /*
     * The screen override describes where we are going, not where we have
     * been: null for a trip walkdown decided on, and the picked id when a
     * person named the screen. The sketch override always describes the page
     * being left, so it goes either way.
     */
    S.pickedScreen = pick;
    S.ghostOverride = null;
    if (S.protoShare === null) setGhost(false);
    else setFade(S.protoShare);
    render();
    return true;
  }

  /*
   * Opening a headless rule clears the desk: an opaque cover in walkdown's
   * own colors takes the sheet's place, so the previous screen cannot keep
   * masquerading as the rule's. Covering rather than navigating keeps the
   * application's state intact underneath.
   */
  function syncHeadlessCover() {
    const show = S.docked && S.view !== 'list' && isHeadless(S.selected);
    if (!show) {
      S.headlessCover?.remove();
      S.headlessCover = null;
      return;
    }
    if (!S.headlessCover) {
      S.headlessCover = document.createElement('div');
      document.body.appendChild(S.headlessCover);
    }
    const cs = getComputedStyle(D.side);
    S.headlessCover.style.cssText = `position:fixed; top:${stageTop()}px; left:${GAP}px;
    width:calc(100vw - ${W + GAP * 3}px); height:calc(100vh - ${stageTop() + GAP}px);
    z-index:2147482000; border-radius:10px; overflow:hidden;
    background:${cs.backgroundColor}; color:${cs.color};
    box-shadow:0 1px 2px rgba(0,0,0,.28), 0 12px 32px rgba(0,0,0,.34);
    display:flex; align-items:center; justify-content:center; text-align:center;
    font:13px/1.6 system-ui, sans-serif;`;
    // cssText above is wholesale, so the peek's dimming must be re-said here
    // or a repaint mid-peek snaps the cover back to full strength.
    S.headlessCover.style.opacity = S.hideAppOn ? '0.1' : '';
    S.headlessCover.innerHTML = `<div style="max-width:26rem; padding:2rem; opacity:.9">
    <div style="font-size:15px; font-weight:700; margin-bottom:.5rem">No screen belongs to this rule</div>
    It is judged by its checks and recorded behavior, not by looking.<br>
    The page you were reviewing is untouched underneath.</div>`;
  }

  function elsewhere(r) {
    const here = currentScreen();
    const want = ruleScreen(r);
    // A headless rule must say so - otherwise whatever is on the desk reads
    // as the rule's screen, and it is not.
    if (!want && isHeadless(r))
      return b`<div class="mt-1.5 text-[11.5px] opacity-60">Headless — no screen belongs to
      this rule, so what is on the desk is beside the point. It is judged by its
      checks and recorded behavior, not by looking.</div>`;
    if (!want || !here || want.id === here.id) return A;
    const can = Boolean(
      screenUrl(want, pageSurface()) ?? screenUrl(want, 'app') ?? screenUrl(want, 'prototype'),
    );
    return b`<div class="mt-1.5 text-[11.5px] opacity-60">This rule is on
    <b>${want.id}</b>; you are on <b>${here.id}</b>.
    ${can ? b`<button class="link link-primary" data-goscreen="${want.id}">Go there</button>` : A}</div>`;
  }

  /*
   * A refusal, put where the person who triggered it is looking. Two composers
   * can file a note now, each with its own line to say why one was refused, and
   * a message printed into the box you are not looking at is a message nobody
   * reads. Falls through to a toast when neither box is on screen.
   */
  /** A pin dropped on this rule since the session began — the other way to say why. */
  const pinnedThisSession = (rule) =>
    (S.data?.threads ?? []).some(
      (t) =>
        t.anchor?.rule === rule && S.session?.started && duringSession(t.created, S.session.started),
    );

  /*
   * One verdict, from either pair of buttons. Lives in the shell rather than
   * the pane because a verdict moves the session and can move the surface -
   * pass advances to the next rule owed, which is a trip.
   */
  async function giveVerdict(status) {
    {
      {
        const rule = S.selected?.rule;
        if (!rule) return; // Skip is only offered on an open rule
        /*
         * Not `trim()`: it leaves the format characters, and a single U+200B
         * looked exactly like an empty box while opening the gate (n-0203).
         * `saysSomething` asks whether a reader could see anything; the text
         * that gets filed is still every character the person typed.
         */
        const text = saysSomething(S.verdictNote) ? String(S.verdictNote).trim() : '';
        // A refusal is work nobody can act on until it says why. Refine's why
        // is the text itself; a fail's may also be a pin on the page.
        if (status === 'refining' && !text)
          return sayVerdict('Refine is the feedback — write what should change first.');
        if (status === 'fail' && !text) {
          await load(); // a pin may have landed since the last paint
          if (!pinnedThisSession(rule)) {
            /*
             * The refusal names both ways to give a why and switches neither
             * on. Arming pin mode here made the panel decide how you were
             * going to answer - and for a reviewer who writes rather than
             * pins, every fail left a mode behind to notice and turn off,
             * which is a tax on the commonest verdict in a hard sitting.
             */
            sayVerdict(
              'A fail needs a why — write it in the box, or turn on Pin mode and drop it on the page.',
            );
            return;
          }
        }
        if (text) {
          /*
           * The why goes into the rule's conversation (ADR 0006 §2): a reply
           * on the live note if there is one - reopened, since a fail or a
           * send-back means the agent is owed it again - and a fresh note
           * only when nothing is live. A pass with words is a reply too.
           */
          const tid = await sayOnRule(rule, text, {
            reopen: status === 'fail' || status === 'refining',
          });
          if (!tid) return; // the refusal is on screen; verdict stays unrecorded
          if (!(S.session.threads[rule] ??= []).includes(tid)) S.session.threads[rule].push(tid);
          saveSession();
        }
        S.session.verdicts[rule] = status;
        saveSession();
        S.verdictNote = '';
        S.verdictSay = '';
        // A pass or approval moves you on; fail and refine keep you here, so
        // the reason can be written or pinned where the rule is. Staying put
        // is the whole of it - pin mode is a tool you reach for, not a mode a
        // verdict puts you in.
        // A skip moves you on too: it is stepping past, said out loud.
        if (status === 'pass' || status === 'approved' || status === 'skipped') {
          const next = nextOwed();
          if (next) {
            open(next.rule);
            load();
            return;
          }
          S.view = 'list';
        }
        await load(); // pull the new thread into the lists and repaint
      }
    }
  }

  /*
   * `sticky` for a toast that asks something: a question that disappears after
   * four seconds is worse than no question. `on` wires its buttons by their
   * data-sitting name, so the caller says what each choice does rather than
   * reaching back into the DOM for it.
   */
  /*
   * Carry on where the sitting left off: the next rule still owing a verdict.
   * A sitting resumed from disk lands here too - the draft survives crossing to
   * another blueprint and back, so "continue" is a real offer rather than a
   * word for "start over".
   */
  /*
   * The next rule still owing a verdict AFTER the one you are on, wrapping to
   * the top - never simply the first. The first was a trap: step past a rule
   * you cannot judge yet, judge the one after it, and the pass carried you
   * straight back to the one you stepped over, every time (q-0237, Topher,
   * 2026-09-07). Nothing is skipped by this - an owed rule stays owed and
   * comes round again - it just comes round after the others.
   */
  function nextOwed() {
    const owed = owedRows();
    if (!owed.length) return null;
    const here = S.view === 'detail' ? (S.selected?.rule ?? null) : null;
    const order = orderedRows().map((r) => r.rule);
    const at = here ? order.indexOf(here) : -1;
    const after = owed.find((r) => order.indexOf(r.rule) > at);
    return after ?? owed[0];
  }

  /*
   * The open rule still owing a verdict, with none given this sitting - the
   * one Continue must not walk past. A fresh sitting opened on the first owed
   * rule, and Continue pressed a few times walked the whole board with
   * nothing recorded, which read as skipping without Skip (n-0327). Now the
   * only ways past such a rule are a verdict and Skip.
   */
  const unjudgedHere = () =>
    S.view === 'detail' &&
    S.selected &&
    needsYou(S.selected.rule) &&
    !S.session?.verdicts?.[S.selected.rule]
      ? S.selected.rule
      : null;

  function continueWalkdown() {
    if (unjudgedHere()) return; // the control is disabled; a stray call stays put too
    const next = nextOwed();
    if (!next) {
      S.view = 'list';
      render();
      // Nothing owed is the good end of a walk, not an error.
      return toast(
        'Nothing left owing a verdict in this blueprint — <b>Finish walkdown</b> records the sitting.',
        { tone: 'success' },
      );
    }
    open(next.rule);
  }

  /** Append the session to the runs ledger — the same write the viewer makes. */
  async function finishWalkdown() {
    // A double-click on Finish must not append the same record twice - but a
    // refused or failed attempt must hand the button back, or one hiccup
    // silently bricks Finish for the rest of the session.
    if (S.session.posting) return;
    S.session.posting = true;
    // Each verdict carries its why: the notes the feedback box filed, plus
    // any pins dropped on the rule during this session.
    const results = Object.entries(S.session.verdicts).map(([rule, status]) => {
      const pins = (S.data?.threads ?? [])
        .filter((t) => t.anchor?.rule === rule && duringSession(t.created, S.session.started))
        .map((t) => t.id);
      const threads = [...new Set([...(S.session.threads?.[rule] ?? []), ...pins])];
      return { rule, status, ...(threads.length && { threads }) };
    });
    if (!results.length) {
      S.session = null;
      dropLoadsInFlight();
      saveSession();
      render();
      return;
    }
    const actor = (S.session.actor ?? '').trim();
    if (!actor || actor === 'agent') {
      S.session.posting = false;
      toast('A walkdown is recorded under a person’s name — set it in Settings (the gear).', {
        tone: 'error',
      });
      openActorSettings();
      return;
    }
    try {
      const res = await fetch(api('/api/walkdowns'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          actor,
          target: 'local',
          results,
          signatures: S.session.signatures ?? null,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        S.session.posting = false;
        return toast(`Not recorded: ${esc(out.error ?? 'request failed')}`, { tone: 'error' });
      }
      S.session = null;
      dropLoadsInFlight();
      // The discard has landed before the ledger is read again: otherwise the
      // reload can find the draft this Finish just cleared, written late by
      // the verdict before it, and restore the sitting that just ended.
      await saveSession();
      S.view = 'list';
      selectRow(null);
      await load();
      /*
       * What LANDED, not what was sent. The door answers with the signatures it
       * actually filed for exactly this reason, and the panel used to throw
       * that away and report a count - so three sittings recorded something
       * nobody chose and each was found later by reading JSON on disk
       * (n-0226). A signature missing from this sentence is a signature
       * missing from the ledger, in the second it happens.
       */
      const filed = out.signatures?.length
        ? out.signatures.map((sig) => `${esc(sig.role)} (${esc(sig.signer)})`).join(', ')
        : out.roles?.length
          ? out.roles.map((r) => esc(r)).join(', ')
          : 'no role stated — the ledger reads it as engineering';
      // And the threads those passes closed on your behalf (ADR 0005): said
      // here, in the same breath as the verdicts, so nothing was accepted
      // that you did not hear about.
      const closed =
        Array.isArray(out.closed) && out.closed.length
          ? ` — verified ${out.closed.length} thread${out.closed.length === 1 ? '' : 's'} (${out.closed.map((id) => esc(id)).join(', ')})`
          : '';
      const accepted =
        Array.isArray(out.accepted) && out.accepted.length
          ? ` — accepted the design on ${out.accepted.map((id) => esc(id)).join(', ')}, since every rule on its screen is approved`
          : '';
      toast(
        `Recorded ${results.length} verdict${results.length === 1 ? '' : 's'} as <b>${esc(out.run_id)}</b> — ${filed}${closed}${accepted}`,
        { tone: 'success' },
      );
    } catch {
      S.session.posting = false;
      toast('walkdown server unreachable — nothing recorded.', { tone: 'error' });
    }
  }

  function selectRow(row) {
    if ((row?.rule ?? null) !== (S.selected?.rule ?? null)) {
      S.verdictNote = '';
      S.verdictSay = '';
      S.composerSay = '';
      S.ruleShots = [];
    }
    S.selected = row ?? null;
  }

  function open(ruleId) {
    selectRow(S.data.rows.find((r) => r.rule === ruleId) ?? S.selected);
    S.view = 'detail';
    /*
     * A walkdown is a sequence of deep links, so opening a rule goes to the
     * screen it is about — but only framed, where walkdown owns the surface
     * and moving it costs nothing. Docked, every move is a real page load that
     * takes the panel down with it, so browsing the rule list would mean
     * reloading the application on every click; there the trip stays something
     * you ask for, on the rule itself.
     *
     * Either way, never when the rule is about the screen you are already on:
     * re-navigating throws away the page's state for nothing.
     */
    /*
     * A new rule starts at its top. lit updates the pane in place, which is what
     * keeps a repaint from throwing away where you were reading - and is exactly
     * why a DIFFERENT rule arrived scrolled to the last one's position, so
     * pressing Pass after reading the steps left you looking at the middle of a
     * rule you had not read (n-0233).
     */
    const toTop = () => {
      const pane = D.host?.querySelector('.wdp-detail');
      if (pane) pane.scrollTop = 0;
    };
    const want = ruleScreen(S.selected);
    // Told now for a screen already in the frame; a page still on its way is
    // told when it says it is ready.
    focusAnchor(focusOf(S.selected));
    // A proposed version is what the rule is judged against (ADR 0015 §6), so
    // it comes up once the screen is in hand.
    S.raiseProposed = want && proposedShown(want) ? want.id : null;
    if (want && want.id !== currentScreen()?.id && (goTo(want) || showProposal(want))) return toTop();
    render();
    toTop();
  }

  /** The prototype for this screen, laid over the running app. */
  /**
   * The ghost's geometry, said outright in pixels — the stage and the framed
   * copy inside it. Kept apart from building the ghost so a window resize
   * re-measures rather than reloading the page in there.
   */
  function sizeGhost() {
    const frame = ghostFrame();
    if (!S.ghost || !frame) return;
    const { availW, availH } = frameSpace();
    // At a preset the ghost lays out at that width too, scaling down whole
    // when the stage is narrower - the same rule the app frame follows.
    const gs = S.ghostWidth ? Math.min(1, availW / S.ghostWidth) : 1;
    const pageH = availH;
    S.ghost.style.width = `${availW}px`;
    S.ghost.style.height = `${availH}px`;
    S.ghost.style.alignItems = S.ghostWidth ? 'flex-start' : 'center';
    frame.style.width = `${S.ghostWidth || availW}px`;
    frame.style.height = `${gs < 1 ? pageH / gs : pageH}px`;
    frame.style.transform = gs < 1 ? `scale(${gs})` : '';
    frame.style.transformOrigin = 'top center';
    /*
     * The same corner as the app frame, at the same size on screen: the app
     * frame says 10px in its own scaled pixels (10 / scale) and this sheet
     * lies exactly over it, so a square-cornered ghost mid-fade showed a
     * notch of the other sheet at every corner (Topher, 2026-09-18).
     */
    frame.style.borderRadius = `${10 / gs}px`;
    frame.style.maxWidth = 'none';
    frame.style.maxHeight = 'none';
    frame.style.flex = 'none';
  }

  function setGhost(on) {
    if (!on) {
      S.ghost?.remove();
      S.ghost = null;
      S.ghostSrc = null;
      S.ghostReady = false; // whatever was in there is gone with it
      S.ghostOverride = null; // the detour ends with the overlay
      S.protoShare = null; // and the dial goes back to following the page
      paintGhostReach(); // the page takes the pointer back
      render();
      return;
    }
    const screen = screenById(S.ghostOverride) ?? currentScreen();
    const src = ghostSource(screen);
    if (!src) return;
    const url = src.url ?? api(src.path);
    /*
     * The copy is kept between looks. Swapping surfaces used to tear the ghost
     * down and load it again on the way back, which is a fresh page load - and
     * a visible flash - every time you compare. What actually invalidates it is
     * the source changing: another screen, another surface, a viewport preset
     * that lays the page out differently. Those all arrive here as a different
     * url or through a deliberate teardown; a plain toggle does not, so a
     * plain toggle is now instant. The page in there is as old as the last
     * load, which is the trade: a reload of walkdown refreshes it.
     */
    if (S.ghost && S.ghostSrc === url) {
      sizeGhost();
      S.ghost.style.opacity = S.ghostOpacity;
      paintGhostReach();
      render();
      return;
    }
    S.ghost?.remove();
    S.ghostReady = false;
    S.ghostSrc = url;
    // The stage owns the opacity so the backdrop fades with the prototype: at
    // full strength the app is properly covered, not blended into. The
    // checkerboard says "nothing is here" where the prototype does not reach,
    // so an uncovered strip never reads as design. Inline styles: this element
    // is in the host document, where our stylesheet has no reach.
    S.ghost = document.createElement('div');
    // Named so a probe can measure the element the fade is actually set on -
    // opacity is not inherited, and the iframe inside reads 1 forever.
    S.ghost.dataset.walkdownGhost = '';
    if (src.proposed) S.ghost.dataset.walkdownProposed = '';
    /*
     * The box is stated in pixels, not left to the four insets to work out.
     * An inset-sized box has collapsed before - back when this rode in the
     * browser's top layer, whose popover rules size to fit-content - and a
     * collapsed ghost shows a corner of the design over a full-size app,
     * which reads as the design being cut off. The app frame has always said
     * its size outright; so does this.
     */
    const box = frameSpace();
    /*
     * No z-index of its own, on purpose. It used to carry one from when it was
     * an overlay in the host document, and inside the shadow root that number
     * stopped meaning "above the app" - the app frame is in the page, and the
     * shell that holds this is above all of it - and started
     * meaning "above walkdown's own chrome". The bar's popovers (the screen
     * picker, the desk tuner) hang off an unpositioned wrapper and paint at
     * z-index auto and a ghost at 2147482000 buried them: the picker opened
     * under the design and reads as a button that does nothing (n-0107).
     * Left to auto, painting follows DOM order inside the root - ghost first,
     * chrome after - which is the ordering the insert below is written for.
     */
    S.ghost.style.cssText = `position:fixed; top:${stageTop()}px; left:${GAP}px; bottom:${GAP}px;
    right:${W + GAP * 2}px; border-radius:10px; overflow:hidden;
    width:${box.availW}px; height:${box.availH}px; max-width:none; max-height:none;
    min-width:0; min-height:0; margin:0; border:0; padding:0;
    pointer-events:none; display:flex; align-items:center; justify-content:center;
    background-color:#e9ecf0;
    background-image:
      linear-gradient(45deg, #d5dae1 25%, transparent 25%),
      linear-gradient(-45deg, #d5dae1 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #d5dae1 75%),
      linear-gradient(-45deg, transparent 75%, #d5dae1 75%);
    background-size:22px 22px; background-position:0 0, 0 11px, 11px -11px, -11px 0;
    opacity:${S.ghostOpacity};`;
    // An iframe is a replaced element: insets alone leave it at its intrinsic
    // 300x150, so the size is explicit.
    const frame = document.createElement('iframe');
    frame.style.cssText = `border:0; background:#fff;
    box-shadow:0 0 0 1px rgba(20,25,40,.14), 0 10px 40px rgba(20,25,40,.18);`;
    frame.src = url;
    /*
     * A surface carrying walkdown announces itself while it parses, so by the
     * time the frame has loaded the answer is in. Nobody there means the ghost
     * cannot be pinned, and pin mode must not stay armed over it — a pin would
     * land on the page hidden underneath the one being looked at.
     */
    frame.addEventListener('load', () => {
      if (S.ghostReady) return;
      if (S.ghostOpacity === 1) PIN.set(false);
      renderBar();
    });
    S.ghost.appendChild(frame);
    // Built while the panel is put away, it must be built full-bleed: the box
    // stated at creation is the docked one.
    placeGhost(S.docked);
    /*
     * A proposed version is a person's to accept, so it wears the colour of a
     * person's turn (ADR 0015 §6): a dashed ring of the warning yellow round
     * the page - dashed, so it is never read as the solid ring that means
     * "this is the build" - and a corner label that opens the screen's design
     * request, the one place it is accepted or sent back.
     */
    if (src.proposed) {
      // Read off the bar: the ghost sits outside the element the theme is set
      // on, so a var() here would find nothing and fall back.
      const themed = getComputedStyle(D.bar);
      const warn = themed.getPropertyValue('--color-warning').trim() || '#d97706';
      const onWarn = themed.getPropertyValue('--color-warning-content').trim() || '#fff';
      const ring = document.createElement('div');
      ring.dataset.testid = 'panel.proposed-frame';
      ring.setAttribute('aria-hidden', 'true');
      ring.style.cssText = `position:absolute; inset:4px; z-index:1; pointer-events:none;
      border:2px dashed ${warn}; border-radius:10px;`;
      const label = document.createElement('a');
      label.dataset.testid = 'panel.proposed-label';
      label.textContent = 'Proposed \u2014 yours to accept';
      label.title = src.request
        ? `Open design request ${src.request} to accept it or send it back`
        : 'No design request names this version yet';
      label.href = '#';
      label.style.cssText = `position:absolute; left:0; bottom:0; z-index:2; pointer-events:auto;
      padding:3px 10px; font:700 10.5px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      letter-spacing:.08em; text-transform:uppercase; color:${onWarn}; background:${warn};
      border-top-right-radius:6px; text-decoration:none; cursor:pointer;`;
      label.addEventListener('click', (e) => {
        e.preventDefault();
        if (src.request) openThreadView(src.request);
      });
      S.ghost.append(ring, label);
    }
    /*
     * Into the panel's own shadow root, ahead of the chrome, rather than into
     * the page beside it. The shell already sits above the framed app, so
     * riding inside it puts the design over the app for free, and plain DOM
     * order inside one shadow root keeps the chrome above the design it is
     * ghosting. It used to be an ordering in the browser's top layer instead,
     * and promoting two elements there in sequence left the panel's rule list
     * unable to receive a wheel event at all until a reload (n-0086); a fade
     * slider dying mid-drag was the same failure (n-0068).
     */
    D.sr.insertBefore(S.ghost, D.host);
    paintGhostReach();
    render();
  }

  /*
   * ---- the ghosted surface, when it is the one you are looking at ---------
   *
   * A ghost at full strength is not an overlay any more, it is the view. So
   * when pin mode is on and the fade has landed there, the ghost stops being
   * click-through and the copy of walkdown inside it does the pinning — the
   * same framed conversation the old viewer had with its two panes, which is
   * why the embed already speaks it and nothing in there needed changing.
   */
  const ghostFrame = () => S.ghost?.querySelector('iframe') ?? null;

  function pinsForScreen(id) {
    if (!id) return [];
    return (
      (S.data?.threads ?? [])
        // A redline is filed closed and is drawn all the same: it says why the
        // build leaves the design at this element (ADR 0015 §4).
        .filter(
          (t) => t.anchor?.screen === id && (!TERMINAL.includes(t.status) || t.reason === 'redline'),
        )
        .map((t) => ({
          id: t.id,
          kind: t.kind,
          reason: t.reason ?? null,
          author: t.author ?? null,
          created: t.created ?? null,
          design: t.design ?? null,
          build: t.build ?? null,
          status: t.status,
          element: t.anchor?.element,
          offset: t.anchor?.offset,
          position: t.anchor?.position,
          surface: t.anchor?.surface,
          viewport: t.anchor?.viewport,
          // What it is about, for the tooltip: a pin should say where it belongs
          // before you spend a click finding out.
          rule: t.anchor?.rule ?? null,
          screen: t.anchor?.screen ?? null,
          body: t.body,
          replies: t.replies ?? [],
        }))
    );
  }

  /*
   * Whether the ghost currently takes the pointer instead of passing it through.
   *
   * Fully faded to the ghost, it does - whether or not pin mode is on. The
   * surface in front is the one you are looking at, and looking at a surface
   * includes resting on its pins and clicking one open; pin mode only decides
   * whether a click PLACES a pin. It used to take the pointer only while pin
   * mode was armed, so at full fade the prototype's pins were scenery and the
   * pointer fell through to an app you could not see (q-0285, n-0306).
   */
  const ghostHasReach = () => Boolean(S.ghost) && S.ghostOpacity === 1;

  /*
   * Who takes the pointer, both sheets at once. Part-way between, neither
   * does: the two surfaces are on screen together and a hover or a click
   * cannot say which one it meant (n-0306). The app frame is in the host
   * document, so this is an inline style the way the ghost's is.
   */
  function paintGhostReach() {
    if (S.ghost) S.ghost.style.pointerEvents = ghostHasReach() ? 'auto' : 'none';
    if (D.appFrame) D.appFrame.style.pointerEvents = midFade() ? 'none' : '';
  }

  /*
   * What the copy inside the ghost needs in order to behave: which screen it
   * is showing, which surface it counts as, whether pinning is live, and the
   * pins already on that screen. Same message the viewer sent its panes.
   */
  function pushContext(frame, surface, pinMode) {
    const sc = screenById(S.ghostOverride) ?? currentScreen();
    frame?.contentWindow?.postMessage(
      {
        type: 'walkdown:context',
        screen: sc?.id ?? null,
        surface,
        pinMode,
        pins: pinsForScreen(sc?.id),
        // Who is recording, so the pin form knows whether a redline is theirs to file.
        identity: S.data?.identity ?? null,
        /*
         * Which blueprint a pin from this surface files against. The embed in a
         * frame is on somebody else's page - there is no script tag there to
         * carry a blueprint - so the panel tells it, and the server no longer
         * has to work it out from the address (ADR 0001 §12). It always has an
         * answer by the time it draws anything.
         */
        bp: S.BP || null,
      },
      '*',
    );
  }

  /*
   * Both surfaces are told, and only one of them is armed: whichever is in
   * front. Two live pin modes would mean a click landing twice, or landing on
   * the one you are not looking at.
   */
  function pushContexts() {
    // Placing needs walkdown running inside the copy; reaching its pins does not.
    pushContext(ghostFrame(), ghostSurface(), PIN.isOn() && ghostHasReach() && S.ghostReady);
    if (D.appFrame) pushContext(D.appFrame, pageSurface(), PIN.isOn() && !ghostHasReach());
  }

  /** Which surface a message came from, or null if it is not one of ours. */
  function surfaceOfSource(src) {
    if (!src) return null;
    if (src === ghostFrame()?.contentWindow) return ghostSurface();
    if (D.appFrame && src === D.appFrame.contentWindow) return pageSurface();
    return null;
  }

  /*
   * Is the keystroke going somewhere that wants letters? e.target is retargeted
   * to the shadow host for anything typed inside the panel, so a tagName test
   * on it sees a DIV and every "g" in a reply body used to flash the ghost.
   * composedPath()[0] is the element actually being typed into, on either side
   * of the boundary.
   */
  const typing = (e) => {
    const el = e.composedPath?.()[0] ?? e.target;
    return /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? '') || el?.isContentEditable === true;
  };

  /*
   * Whose page is this? By key, never by id: two listed blueprints may share a
   * name, and the one this page belongs to is one directory, not one name
   * (n-0173). False when the server could not say.
   */
  async function askWhose(here) {
    let whose;
    try {
      whose = await (await fetch(api(`/api/whose?url=${encodeURIComponent(here)}`))).json();
    } catch {
      return false;
    }
    S.claimants = (whose?.matches ?? []).filter((m) => S.blueprints.some((pr) => pr.key === m.key));
    return true;
  }

  /*
   * Three questions, asked once each and then not again: is there a server,
   * whose page this is, and then the actual work. A script tag has already
   * answered the second, so it goes straight past both gates.
   */
  async function start() {
    let payload;
    try {
      let res = await fetch(api('/api/blueprint'));
      /*
       * A blueprint key belongs to the server that answered with it. walkdown's
       * own served review page bakes in the key of the server that served it,
       * so typing a second server's address carried the first one's key across:
       * that server answered 404, and the panel fell back to the screen for
       * having no server at all while a live one held two blueprints (n-0265).
       * A key this server does not have is not a reason to say there is no
       * server - it is a reason to ask this one without it.
       */
      if (!res.ok && S.BP) {
        S.BP = null;
        sayAddress();
        res = await fetch(api('/api/blueprint'));
      }
      payload = await res.json();
    } catch {
      S.phase = 'connect';
      return renderGate();
    }
    S.blueprints = payload.blueprints ?? [];
    S.servedRoot = payload.root ?? null;
    // The blueprint this panel opened, remembered from the first answer (q-0301);
    // load() compares every later answer against it.
    S.openedBlueprint ??= payload.key ?? null;
    /*
     * Named by key from here on. A short id in the address answers the same
     * as its key while it is unambiguous, but everything below - the marks on
     * the Blueprints tab, the project it belongs to, the address itself -
     * compares by key, and the key is the one spelling that never becomes
     * ambiguous when a second project brings the same id.
     */
    if (S.BP && payload.key && S.BP !== payload.key) {
      S.BP = payload.key;
      sayAddress();
    }
    /*
     * Framed, the page under review is the one in the frame, not walkdown's own
     * address - asking about ourselves would answer about nothing.
     */
    const here = S.frameUrl ?? location.href;
    /*
     * Standing at the walkdown server's own root, with nothing framed, there is
     * no page to route from: what is on screen is walkdown, not an application.
     * That is the modal's sixth case, and it is the same modal (ADR 0001 §7).
     */
    const atRoot = atServerRoot();
    /*
     * Ask the page. A blueprint that claims this address is a fact about where
     * you are, and it is the ONLY thing that decides on its own - the count of
     * what a folder holds never was evidence (n-0256, n-0258, n-0260, n-0261),
     * and a remembered pick is a fact about what you chose somewhere else.
     *
     * The answer is a LIST. Several blueprints may claim one page since ADR
     * 0001, and the panel never narrows a list to one by ranking: that is
     * walkdown deciding whose page you are on, which is the fault four judgings
     * removed this week.
     */
    /*
     * Asked whenever there is a page, not only when nothing is open yet. The
     * list is a fact about the address; what changes once a blueprint is set is
     * only that nothing below ROUTES on it. Asked only at boot, a cross dropped
     * it and the switcher then named the page it had just been asked about and
     * said nothing claimed it (n-0282), and the Blueprints tab lost its marks
     * after a pick (n-0281).
     */
    S.claimants = [];
    if (!atRoot && !(await askWhose(here))) {
      /*
       * It answered /api/blueprint a moment ago and cannot answer this, so it
       * is not a server the panel can work through. There is no second way to
       * find out whose page this is, and no honest screen to draw without an
       * answer - every one of them would be asserting the thing that could
       * not be found out. So this is the server's problem, and it says so.
       */
      S.phase = 'connect';
      return renderGate();
    }
    /*
     * The routing table, in the order ADR 0001 §7 sets it out. Each row here is
     * one line of that table, and there is no row where the panel picks between
     * two projects' claims for you.
     */
    if (!S.BP) {
      const projectsClaiming = [
        ...new Set(S.claimants.map((m) => projectIdOf(S.blueprints.find((pr) => pr.key === m.key)))),
      ];
      if (S.claimants.length === 1) {
        // One claimant: open it, activate its project, say nothing.
        S.BP = S.claimants[0].key;
        S.project = projectsClaiming[0] ?? null;
        sayAddress();
      } else if (S.claimants.length > 1 && projectsClaiming.length === 1) {
        /*
         * Several, all in one project. The project is not in doubt, so the panel
         * loads it and shows its blueprints with a notice saying how many claim
         * this page - a question worth asking, and asked where the answer is.
         */
        S.project = projectsClaiming[0];
        S.phase = 'choose';
        return renderGate();
      } else {
        /*
         * Nothing claims it, or several projects do, or there is no page to
         * route from. One modal for all three: they are one question - which
         * project am I working in - and three screens asking it were three
         * places for the answer to differ.
         */
        S.project = null;
        S.picking = true;
        S.phase = 'choose';
        return renderGate();
      }
    } else {
      S.project = projectIdOf(S.blueprints.find((pr) => pr.key === S.BP)) ?? S.project;
    }
    S.phase = 'ready';
    S.data = S.BP ? await (await fetch(api('/api/blueprint'))).json() : payload;
    if (S.target === undefined) await restoreTarget();
    applyTarget();
    // Every clock in the panel reads in the zone the person declared (n-0290).
    MSG.zone = S.data?.identity?.timezone ?? null;
    await loadSeen();
    await loadScreensView();
    await restoreSession();
    /*
     * The address named a rule or a thread (`?rule=`, `?thread=` on
     * walkdown's own page): open it, once. A link from outside the panel - an
     * id beside a pin, a run record pasted somewhere - has nowhere else to
     * arrive. A thread opens on its rule's detail so Back lands somewhere
     * sensible; an id the board does not know says so rather than opening
     * nothing.
     */
    const asked = cfg.open;
    if (asked && !S.openedFromAddress) {
      S.openedFromAddress = true;
      if (asked.thread) {
        const th = (S.data?.threads ?? []).find((x) => x.id === asked.thread);
        if (th?.anchor?.rule) open(th.anchor.rule);
        openThreadView(asked.thread);
      } else if (asked.rule) {
        if (S.data?.rows?.some((r) => r.rule === asked.rule)) open(asked.rule);
        else toast(`No rule ${esc(asked.rule)} here.`, { tone: 'error' });
      }
    }
    /*
     * At walkdown's own root with a blueprint named and no page framed, the
     * board is up and the sheet is empty. A pick from the modal lands on the
     * front door; an address that already names the blueprint - a reload of
     * that same tab - came back to the empty sheet instead, because only the
     * pick asked for the trip (Topher, 2026-09-18). Both name a blueprint and
     * no page, so both go.
     */
    if (atServerRoot() && !S.frameUrl && S.BP) S.jumpOnLoad = true;
    if (S.jumpOnLoad) {
      S.jumpOnLoad = false;
      /*
       * Only when the blueprint you have just chosen says nothing about the
       * page you are on. If it does cover this page, you are already where the
       * choice meant to put you, and moving would be the panel overruling you.
       * The front door is the storyboard's `default_screen`, or failing that
       * the first screen with a page.
       */
      const first = defaultScreen();
      if (first && !currentScreen()) {
        /*
         * Three deliveries, two answers. Framed, walkdown owns the frame and
         * can simply take you there. Docked BY THE EXTENSION it can go too:
         * the content script matches every URL, so walkdown is waiting on the
         * other side. Docked by a script tag it cannot - navigating unloads
         * the very script drawing this panel, and you would arrive at the
         * other site with no walkdown at all, which is what used to happen.
         * Only that last case offers the trip instead of taking it.
         */
        if (goTo(first)) return;
      }
    }
    render();
    /*
     * And tell the surfaces, exactly as a reload does. The frame announces
     * itself the moment it lands, which is well before this first fetch comes
     * back - so every context pushed from that announcement carried no
     * storyboard, no screen, and therefore no pins, and nothing pushed one
     * again. The page under review sat there with its pins invisible until
     * something unrelated happened to repaint them.
     */
    pushContexts();
  }

  /*
   * What the panel draws before there is a blueprint: no server, or a project whose
   * blueprints you have not picked between yet. The third screen - the project
   * modal - is drawn over the top of whatever this leaves behind, so it is not
   * a phase and does not belong here.
   */
  function renderGate() {
    renderBar();
    syncProjectModal();
    syncBareRoot();
    if (S.phase === 'connect') {
      D$1(
        b`
      <div class="flex flex-1 flex-col justify-center gap-3 p-5">
        <div class="flex flex-col gap-3" data-testid="start.message">
          <div class="text-[15px] font-semibold">No blueprints open</div>
          <p class="text-[12.5px] leading-relaxed opacity-60">A browser tab cannot read your
            filesystem, and walkdown both reads blueprints and writes threads and run records back
            to them. So it works through a small local server, which answers for every blueprint
            registered on this machine.</p>
          <!-- The build's words won over the drawing's (q-0266), brought up
               to date with ADR 0003: nothing is served from a directory any
               more. Register once, from the project; serve from anywhere. -->
          <p class="text-[12.5px] leading-relaxed opacity-60">Register a blueprint once, from its
            project — <code>walkdown blueprints new</code> for a new one, <code>walkdown blueprints import &lt;path&gt;</code>
            for one that exists — and then, from anywhere:</p>
        </div>
        <code class="rounded-box bg-base-200 px-3 py-2 text-[12px]">walkdown serve</code>
        <!-- The Blueprints tab's row, drawn here too. It used to be a second
             copy of the markup with the same ids and no handler, so the
             button on the one screen whose job is reaching a server did
             nothing at all (n-0236). -->
        ${serverRow('sm', { caption: true })}
        <p class="text-[11.5px] opacity-40">Every blueprint registered on this machine is listed here.</p>
      </div>`,
        D.side,
      );
      return;
    }
    /*
     * The modal is up and nothing is chosen yet. The panel has nothing true to
     * say until it is, and a panel reciting a state it is not in - "not
     * connected" while connected, "which blueprint?" while the modal asks which
     * project - is worse than an empty one (n-0276). So one line, no tabs. It
     * is a fallback rather than the design: what a reviewer reads if the blur
     * over it does not paint.
     */
    if (S.picking && !S.project) {
      D$1(
        b`<div class="flex flex-1 items-center justify-center p-6 text-center text-[12.5px] opacity-50"
        data-testid="start.pick-a-project">Please select a project…</div>`,
        D.side,
      );
      return;
    }
    /*
     * Several blueprints in one project claim this page, or you crossed to a
     * project holding more than one. Either way the question is which of THIS
     * project's blueprints, and the Blueprints tab is where that is answered -
     * so this is that pane, with the reason it is being shown said out loud.
     *
     * Counted within THIS project, not across the page. Crossing to another
     * project once kept the old count and the pane said "2 blueprints in this
     * project claim this page" over a list where none did (n-0273). The count
     * is only a reason when it is about the blueprints being listed.
     */
    const claimed = S.claimants.filter(
      (m) => projectIdOf(S.blueprints.find((pr) => pr.key === m.key)) === S.project,
    ).length;
    D$1(
      b`
    <div class="p-4 pb-1">
      <div class="text-[15px] font-semibold">Which blueprint?</div>
    </div>
    <div class="flex-1 overflow-y-auto">${blueprintsPane({
      server: false,
      // One claimant is never the reason: the panel opens that one unasked
      // (n-0293), so the question here is which of the project's several -
      // the same sentence as none claiming (n-0273).
      notice:
        claimed > 1
          ? `${claimed} blueprints in this project claim this page. Nothing is remembered — walkdown asks each time rather than choosing for you.`
          : 'This project holds more than one blueprint. Pick the one you are reviewing against.',
    })}</div>`,
      D.side,
    );
  }

  /*
   * The project modal, drawn over everything the panel has. It is an element of
   * its own rather than a pane inside the sidebar because it must cover the
   * chrome as well as the page (Topher, 2026-09-09): crossing projects is not a
   * thing that happens in a corner of a board belonging to the project you are
   * leaving.
   */
  function syncProjectModal() {
    if (!D.projectModal) return;
    D.projectModal.style.display = S.picking ? 'block' : 'none';
    if (!S.picking) return D$1(A, D.projectModal);
    const framed = S.frameUrl ?? null;
    const here = !framed && originOf(S.SERVER) === location.origin ? null : (framed ?? location.href);
    D$1(projectModal({ here, closable: projectModalClosable() }), D.projectModal);
  }

  /*
   * The modal can be put away only when there is a board to give back: opened
   * as the switcher from the bar, or over a project already chosen. At the
   * root, or on a page nothing claims, it is the whole screen and stays.
   */
  function projectModalClosable() {
    return S.phase === 'ready' || Boolean(S.project);
  }

  function closeProjects() {
    S.picking = false;
    if (S.phase === 'ready') return render();
    renderGate();
  }

  /*
   * Standing at the walkdown server's own root, with nothing framed: what is on
   * screen is walkdown, not an application, so there is no page to route from.
   * Every delivery that frames a page says so before boot; only walkdown's own
   * review page, opened with no fragment, arrives here.
   */
  function atServerRoot() {
    return !S.frameUrl && originOf(S.SERVER) === location.origin;
  }

  /*
   * The root before anything is picked. The rule draws nothing here but the
   * desk ruling and the modal - no bar, no panel, no sheet - and the moment a
   * project is chosen the chrome comes back so the choice can continue on it.
   */
  function bareRoot() {
    return atServerRoot() && !S.project;
  }

  /** Hide the chrome at the bare root, and show it again the moment it is owed. */
  function syncBareRoot() {
    const bare = bareRoot();
    for (const el of [D.bar, D.side, D.tab]) if (el) el.style.visibility = bare ? 'hidden' : '';
    placeAppFrame(S.docked);
  }

  /** Its origin, or nothing at all where the address is not one. */
  function originOf(url) {
    try {
      return new URL(url).origin;
    } catch {
      return null;
    }
  }

  /*
   * Every listener the panel hangs on the document or the window.
   *
   * They used to sit where each one was relevant, at the top level of the
   * IIFE, which was safe because the once-per-page guard returned before them.
   * With the wrapper gone the guard cannot reach them, and a second injection
   * would have registered every one of these twice — so they are gathered here
   * and boot() calls this once, after the guard has had its say.
   */
  function wireGlobals() {
    /*
     * The panes' requests, caught once at the panel root. A pane offers "open
     * this rule" as a bubbling wd-* event (util.js `fire`) instead of importing
     * the module that owns navigation - which is what finally let the panes
     * stop importing app.js back, and the rollup cycle whitelist go.
     */
    const on = (verb, handle) => D.host.addEventListener(`wd-${verb}`, (e) => handle(e.detail));
    // A press anywhere but on the switcher, the board picker or their lists
    // closes them.
    D.host.addEventListener('pointerdown', (e) => {
      if (!e.composedPath().some((n) => n instanceof Element && n.hasAttribute('data-mode-menu')))
        closeModeMenus();
    });
    // Back and Forward move between the modes chosen.
    addEventListener('popstate', () => {
      const q = new URLSearchParams(location.search);
      const mode = q.get('mode') ?? 'walkdown';
      if (mode !== S.mode || (q.get('board') ?? null) !== (S.board ?? null)) modeFromHistory();
    });
    on('open-rule', ({ rule }) => open(rule));
    on('run-setup', ({ screen }) => setUpAgain(screen));
    on('go-screen', ({ screen }) => goTo(screenById(screen)));
    // A step's anchor under the pointer: brought into view, then ringed.
    on('highlight', ({ anchor }) => {
      hoverLit = Boolean(anchor);
      highlightAnchor(anchor, true);
    });
    on('verdict', ({ status }) => giveVerdict(status));
    on('pick-screen', ({ id }) => pickScreen(id));
    // List or storyboard: a way of looking, kept for this viewer (n-0095).
    on('screens-view', ({ view }) => {
      S.screensView = view === 'board' ? 'board' : 'list';
      store.set(SCREENS_VIEW_KEY, S.screensView);
      syncScreenPanel();
    });
    on('pick-blueprint', ({ id }) => {
      /*
       * A walkdown belongs to the blueprint it was started in - its verdicts
       * name that blueprint's rules and nothing else. Carrying a sitting
       * across would either write those verdicts into a project they do not
       * describe or drop them on the floor, so the crossing has to be settled
       * first. The draft is already on disk, which is what makes "keep it and
       * come back" a real offer rather than a promise.
       */
      if (S.session && id !== S.BP) return askAboutSitting(id);
      crossTo(id);
    });
    /*
     * A project chosen from the modal. One blueprint in it is not a question,
     * so it opens; several is the Blueprints tab, which is where that question
     * belongs (ADR 0001 §7).
     */
    on('pick-project', ({ id }) => {
      S.picking = false;
      S.project = id;
      const held = blueprintsOf(id);
      if (held.length === 1) {
        const only = held[0].key ?? held[0].id;
        if (S.session && only !== S.BP) return askAboutSitting(only);
        return crossTo(only);
      }
      S.BP = null;
      sayAddress();
      S.listTab = 'blueprints';
      S.phase = 'choose';
      renderGate();
    });
    on('close-projects', closeProjects);
    on('connect', ({ server }) => {
      if (server) {
        const next = server.replace(/\/+$/, '');
        // Crossing to another server leaves its blueprint behind with it: a key
        // is one server's directory, and carrying it over is how a live server
        // came to look like no server at all (n-0265).
        if (next !== S.SERVER) {
          S.BP = null;
          S.project = null;
        }
        S.SERVER = next;
        store.set(CHOICE + ':server', S.SERVER);
      }
      S.phase = 'loading';
      start();
    });
    // The thread's screen, with Proposed chosen, reached as the picker reaches
    // a screen (panel.threads.show-the-sketch, q-0589).
    /*
     * Open shows the proposal, whichever side you were on. It used to keep
     * the side, so from As-built the frame went on showing the build and the
     * proposal was a second click away (Topher, 2026-10-19).
     */
    /*
     * "Leave a note on" a redline: pin mode on, then the note form on the
     * redline's element, on whichever surface took the pin mode. Disagreeing
     * with a redline is a new note, which waits on someone as any note does.
     */
    on('leave-note', ({ element }) => {
      if (!pinSurface()) return;
      PIN.set(true);
      for (const f of [ghostFrame(), D.appFrame])
        f?.contentWindow?.postMessage({ type: 'walkdown:pin-at', element }, '*');
    });
    on('open-proposed', ({ screen }) => {
      setDesignVersion('proposed');
      pickScreen(screen);
      pickSurface('prototype');
    });
    /*
     * Ids written into MESSAGE BODIES are links - thread ids open that thread,
     * rule ids open that rule. The bodies are rendered by MSG, which is shared
     * with the string-rendered embed, so its markup cannot carry lit handlers;
     * one delegated listener at the root answers for whatever it prints.
     */
    D.host.addEventListener('click', (e) => {
      const ref = e.target.closest?.(
        '[data-thread-ref], [data-rule-ref], [data-open-thread], [data-evidence-ref], [data-attachment]',
      );
      if (!ref) return;
      e.stopPropagation();
      e.preventDefault();
      if (ref.dataset.ruleRef) return open(ref.dataset.ruleRef);
      // An evidence key in a body opens the file, the way the detail's own
      // evidence rows do - the server resolves the key for this machine.
      if (ref.dataset.evidenceRef) return openEvidence([ref.dataset.evidenceRef]);
      // A picture on a message opens the same way (n-0096).
      if (ref.dataset.attachment) return openEvidence([ref.dataset.attachment]);
      // The replies line a card draws is MSG markup too, and it is the door
      // into a thread listed under a rule.
      if (ref.dataset.openThread) return openThreadView(ref.dataset.openThread);
      const id = ref.dataset.threadRef;
      const th = (S.data?.threads ?? []).find((x) => x.id === id);
      // Follow it to its own rule, so going back from the thread lands
      // somewhere that makes sense rather than on the rule you came from.
      if (th?.anchor?.rule)
        selectRow(S.data.rows.find((r) => r.rule === th.anchor.rule) ?? S.selected);
      openThreadView(id);
    });
    // And under the cursor, before the click: what the id names (n-0298).
    // Read from state at show time, so a card never describes a stale row.
    MSG.hoverCards(D.host, {
      rows: () => S.data?.rows ?? [],
      threads: () => S.data?.threads ?? [],
      names,
    });

    document.addEventListener(
      'pointerdown',
      (e) => {
        if (S.screensOpen || S.deskOpen) dismissPopovers(e.composedPath());
      },
      true,
    );
    /*
     * One Escape handler, doing the most local thing first: the screen picker,
     * then the desk tuner, then pin mode. Three of them side by side would each
     * fire on the same keystroke and close everything at once - and pin mode had
     * no handler here at all, which is why Escape stopped leaving it (n-0077).
     * Docked, the embed shared this document and owned that key; framed, the
     * embed is inside the frame and only hears Escape when the frame has focus,
     * so the panel has to answer for the keystrokes typed at its own chrome.
     * (A dial being edited cancels itself first - it stops the event, see above.)
     */
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (closeModeMenus()) return;
      // The switcher covers everything else, so it answers first - and only
      // when it is a switcher; at the root or on an unclaimed page it is the
      // whole screen and Escape leaves it standing (n-0279).
      if (S.picking) return projectModalClosable() ? closeProjects() : undefined;
      if (evidenceOpen()) return closeEvidence();
      if (S.screensOpen) return closeScreenPanel();
      if (S.deskOpen) return closeDeskPanel();
      if (PIN.isOn()) PIN.set(false);
    });
    /*
     * A file in the air anywhere over the window: every drop zone shows it
     * will take it (Topher, 2026-09-21). dragleave with no relatedTarget is
     * the pointer leaving the window; drop and dragend end it either way.
     */
    // Two witnesses: this window, and the application's frame, which says so
    // by message because a file over the frame is over its document and not
    // this one (n-0333). Either lights the zones; both quiet clears them.
    const air = { window: false, frame: false };
    const airborne = (who, yes) => {
      air[who] = yes;
      const now = air.window || air.frame;
      if (S.dragFiles === now) return;
      S.dragFiles = now;
      if (!now) S.dragOver = null;
      requestRender();
    };
    fileDragFromFrame = (yes) => airborne('frame', yes);
    // Counted, not read off relatedTarget: enter and leave fire for every
    // element the pointer crosses, and Chrome leaves relatedTarget null on a
    // dragleave inside the window too, so "the pointer left the window" is
    // when the leaves have caught up with the enters.
    let inAir = 0;
    addEventListener('dragenter', (e) => {
      if (!dragFiles(e)) return;
      inAir++;
      airborne('window', true);
    });
    addEventListener('dragleave', (e) => {
      if (!dragFiles(e)) return;
      if (--inAir <= 0) {
        inAir = 0;
        airborne('window', false);
      }
    });
    const landed = () => {
      inAir = 0;
      airborne('window', false);
      airborne('frame', false);
    };
    addEventListener('drop', landed);
    addEventListener('dragend', landed);
    addEventListener('resize', () => {
      placeAppFrame(S.docked);
      placeGhost(S.docked);
      if (!S.docked) return;
      // The ghost states its size in pixels, so it has to be told about a resize
      // rather than being carried along by percentages - re-measured, not
      // rebuilt, or every drag of the window edge reloads the page inside it.
      sizeGhost();
      if (S.hideAppOn) hideApp(true);
      syncHeadlessCover();
      syncZoomBadge();
    });
    /*
     * Only the ghost gets to speak. This script runs inside somebody else's
     * application, which may have iframes of its own, and a message is not
     * evidence of who sent it — so anything that is not one of our own frames is
     * not walkdown talking.
     */
    addEventListener('message', async (e) => {
      const msg = e.data;
      if (!msg || typeof msg !== 'object') return;
      const surface = surfaceOfSource(e.source);
      if (!surface) return;
      const fromGhost = e.source === ghostFrame()?.contentWindow;

      if (msg.type === 'walkdown:ready') {
        // A page that arrived after its rule was opened still goes to the
        // rule's element.
        if (S.focusTarget && S.view === 'detail')
          e.source?.postMessage({ type: 'walkdown:focus', element: S.focusTarget }, '*');
        if (fromGhost) {
          S.ghostReady = true;
          paintGhostReach();
          pushContexts();
          return renderBar();
        }
        /*
         * The application saying where it is. Framed we cannot read that across
         * origins, and this is also how an SPA reports moving — so a hash route
         * or a pushState inside the frame re-answers which screen this is.
         */
        /*
         * Arriving where we asked is the end of the wait, whether or not a load
         * event says so - the page reporting its address is the surer word.
         */
        // A setup is running, or stopped part-way: the frame is on a step,
        // not on a screen, and where it is is the setup's to read.
        if (setupHeard(msg)) return;
        if (msg.href && sameAddress(msg.href, S.frameUrl)) hideVeil();
        const moved = msg.href && msg.href !== S.frameUrl;
        S.frameUrl = msg.href ?? S.frameUrl;
        if (moved) sayAddress();
        pushContexts();
        askWhichScreen();
        return moved ? hereChanged() : render();
      }
      if (msg.type === 'walkdown:waited' || msg.type === 'walkdown:loaded') return setupAnswered(msg);
      // The ghosted surface can leave pin mode too (Escape). Pin mode has one
      // owner, so it is told rather than each side keeping its own answer.
      if (msg.type === 'walkdown:pin-mode' && msg.on === false) return PIN.set(false);

      /*
       * A pointer went down on the page under review. That event is the frame's
       * and never reaches this document, so the embed relays it; from here it is
       * an outside click like any other, and goes through the same dismissal.
       * Pin mode is deliberately untouched: it is a mode you work in, and every
       * click while pinning happens on the page.
       */
      if (msg.type === 'walkdown:page-click') return dismissPopovers();
      // A file in the air over the application: the frame's word for it (n-0333).
      if (msg.type === 'walkdown:file-drag') return fileDragFromFrame?.(msg.files === true);

      if (msg.type === 'walkdown:open-thread') {
        S.openThread = msg.id;
        S.threadSay = '';
        markSeen(msg.id);
        S.view = 'thread';
        const t = (S.data?.threads ?? []).find((x) => x.id === msg.id);
        const row = t?.anchor?.rule ? S.data.rows.find((r) => r.rule === t.anchor.rule) : null;
        // The rule behind it, when it has one, so going back from the thread
        // lands on it. A pin with no rule still opens - the thread screen is
        // about the thread, not about what it happens to be attached to.
        selectRow(row ?? null);
        return render();
      }

      if (msg.type === 'walkdown:new-pin') {
        const sc = screenById(S.ghostOverride) ?? currentScreen();
        /*
         * A pin is a thread, so it is attributed work, so it needs a name that
         * has been on screen. The embed sends none - it has no identity of its
         * own - and this spread let the key fall out of the JSON, after which
         * lib/serve.js filled it from the machine's username. Third path
         * tonight with the same shape after postRuleNote and postReply, and the
         * one that mattered most: the panel drew the resulting thread under a
         * name an inch above its own composer offering "set your name...".
         *
         * That reading of the message is gone: since n-0139/n-0142 no name
         * arrives from outside at all - the door takes no author, and the
         * server records under its own resolved identity - so a fallback to
         * whoAmI() was standing in for a field nobody sends and nothing reads.
         * What is left is the GATE, which still earns its place: a pin is
         * attributed work, and the panel is the thing that can tell you your
         * machine has no name on it before you write one (n-0121).
         */
        const pinAuthor = whoAmI();
        if (!pinAuthor || pinAuthor === 'agent') {
          toast(
            'A pin is recorded under a person\u2019s name \u2014 set it in Settings (the gear).',
            { tone: 'error' },
          );
          openActorSettings();
          return;
        }
        await fetch(api('/api/threads'), {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            kind: msg.kind,
            // A redline says so in its reason (ADR 0015 §4).
            ...(msg.reason && { reason: msg.reason }),
            // and what the design and the build show, where the person said.
            ...(msg.design && { design: msg.design }),
            ...(msg.build && { build: msg.build }),
            body: msg.body,
            // The pictures pasted into the pin form ride along (n-0096).
            ...(msg.attachments?.length && { attachments: msg.attachments }),
            anchor: {
              ...(msg.element && { element: msg.element }),
              // The spot within the element, and the spot on the surface: both
              // travel, so an anchored pin still draws where it was put.
              ...(msg.offset && { offset: msg.offset }),
              ...(msg.position && { position: msg.position }),
              ...(msg.viewport && { viewport: msg.viewport }),
              surface,
              ...(sc && { screen: sc.id }),
              // A pin dropped while a rule is open is feedback on that rule -
              // the linkage the fail gate and the rule's thread list live on.
              ...(S.view !== 'list' && S.selected && { rule: S.selected.rule }),
            },
          }),
        }).catch(() => {});
        await load();
        pushContexts();
      }
    });
    // Hold G to peek at the prototype at full strength.
    addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'g' && S.ghost && !e.metaKey && !e.ctrlKey && !typing(e))
        S.ghost.style.opacity = 1;
    });
    addEventListener('keyup', (e) => {
      if (e.key.toLowerCase() === 'g' && S.ghost) S.ghost.style.opacity = S.ghostOpacity;
    });
  }

  function boot() {
    // Pictures on messages are fetched from the server this panel talks to.
    MSG.href = (file) => api(`/${file}`);
    /*
     * Once per page, across BOTH JavaScript worlds. A page can carry walkdown by
     * script tag while the extension injects it too, and those run in separate
     * globals — so a window flag cannot see the other copy and you get two of
     * everything. The DOM is the one thing the two worlds share. The script tag
     * wins when both are present: it runs at parse time, and an app that
     * declares its own blueprint should keep it.
     */
    if (document.documentElement.dataset.walkdownPanel) return;
    document.documentElement.dataset.walkdownPanel = '1';
    window.__walkdownPanel = true;

    /*
     * The panel reviews a page by framing it, and a page cannot frame itself - so
     * whoever started us normally said which. The one place there is honestly
     * nothing to frame is walkdown's own server root, where the page on screen
     * IS walkdown: that is the modal's own case (ADR 0001 §7), and refusing it
     * here left the case unreachable from every door (n-0272). The extension
     * always names a frame, and its origin is never the server's, so a missing
     * frame anywhere else is still a bootstrap that forgot.
     */
    if (!cfg.frame?.url && !atServerRoot()) {
      console.warn('[walkdown] no page to review — the panel needs a frame url');
      return;
    }

    /*
     * The shell interface, provided before anything below could ask: repaint,
     * refetch, Settings. This is the registration half of shell.js - the one
     * inversion that let the panes and conversation.js stop importing this
     * module back.
     */
    provideShell({ render, reload: load, settings: openActorSettings });
    readModeAddress();
    /*
     * Boot, in the one order that works: the chrome exists, then the stylesheet
     * is asked for (it lands in the shadow root whenever it arrives), then the
     * frame, then the panel is put out.
     *
     * This sequence is the reason nothing above it may READ D at module level.
     * Writing D from a builder is fine and is the point of the holder; reading
     * it while the file is still evaluating is not, because after the split an
     * import graph decides who evaluates first and no shard should have to know
     * the answer. (One statement did read it — the frame's load listener, which
     * asked `if (D.appFrame)` at module level and would have quietly registered
     * nothing once the frame stopped existing that early. It moved into
     * buildAppFrame, which is where it belongs.)
     */
    buildChrome();
    // After the chrome: wireGlobals hangs the wd-* listeners off D.host, which
    // buildChrome has only just created.
    wireGlobals();
    loadStylesheet();
    buildPutAwayControls();
    buildAppFrame();
    setDocked(true);
    // Pin mode has one owner — the embed. The bar mirrors it rather than keeping
    // a second copy that Escape would have to remember to update.
    PIN.watch(() => {
      paintGhostReach();
      pushContexts();
      if (S.phase === 'ready') renderBar();
    });

    store.get(IDENTITY_KEY).then(async (v) => {
      const saved =
        typeof v === 'string'
          ? (() => {
              try {
                return JSON.parse(v);
              } catch {
                return null;
              }
            })()
          : v;
      if (saved && typeof saved === 'object') {
        /*
         * An emptied field is an answer, and it has to survive the reload.
         *
         * These two lines used to require a NON-EMPTY string, so the empty pair
         * the panel had just written was read back and thrown away: whoAmI fell
         * through to git, and somebody who had deliberately removed their name
         * got it silently reinstated by the next refresh - along with the
         * ability to attribute work under it, which the emptied state exists to
         * refuse. The comment on this feature already said "clearing a box is
         * how you undo"; the code only honoured that until the tab closed.
         *
         * The distinction the null-coalescing in whoAmI relies on is between
         * ABSENT (no override, fall through to what the server derived) and
         * EMPTY (an override that says nobody), so an empty string has to be
         * restored as an empty string rather than skipped.
         */
        // The username is deliberately NOT restored: a browser cannot decide who
        // a record is written under any more, and a leftover override from
        // before that changed would show a name the server would not use.
        if (typeof saved.name === 'string') identityOverride.name = saved.name.trim();
        // A `roles` key here is from before signing moved onto the sitting. It
        // is left where it lies and never read: what a record says is answered
        // when the walk begins, not by what this browser remembers (q-0225).
        return;
      }
      /*
       * The single field this replaced becomes the FULL NAME, not the username.
       * It was seeded from `git config user.name` and in practice held a
       * person's name, so that is the box it belongs in; the username goes back
       * to being derived. Whatever was already recorded under the old value
       * stays recorded under it - the ledger is history, and history does not
       * get edited to match a later opinion about field names.
       */
      const legacy = await store.get(ACTOR_KEY).catch(() => null);
      if (typeof legacy === 'string' && legacy.trim()) {
        identityOverride.name = legacy.trim();
        saveIdentity();
      }
    });
    store.get(DESK_KEY).then((v) => {
      try {
        const saved = typeof v === 'string' ? JSON.parse(v) : v;
        if (!saved || typeof saved !== 'object') return;
        S.desk = { ...DESK_DEFAULTS, ...saved };
        if (S.docked) paintDesk(true);
      } catch {
        /* a malformed save loses to the defaults */
      }
    });
    store
      .get(CHOICE + ':server')
      .then((at) => {
        if (at) S.SERVER = at;
      })
      .finally(start);
  }

  boot();

  /*
   * The panel's entry point, and deliberately nothing else.
   *
   * The graph below is a DAG now. The panes used to import the behaviour they
   * triggered — render, open, goTo — from app.js while app.js imported them
   * back, a cycle rollup had to be told to excuse. Today a pane renders
   * templates and either calls a module that owns the action (conversation.js,
   * shell.js) or fires a wd-* event the shell catches at the root; nothing
   * imports app.js. The entry holds one import and no code of its own; app.js
   * calls boot() at the foot of its own body, where it always did.
   */

})();
