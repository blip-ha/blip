// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, _ = g ? g.emptyScript : "", ee = h.reactiveElementPolyfillSupport, v = (e, t) => e, y = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? _ : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, b = (e, t) => !l(e, t), x = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	useDefault: !1,
	hasChanged: b
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var S = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = x) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? x;
	}
	static _$Ei() {
		if (this.hasOwnProperty(v("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(v("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(v("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? y : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? y : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? b)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
S.elementStyles = [], S.shadowRootOptions = { mode: "open" }, S[v("elementProperties")] = /* @__PURE__ */ new Map(), S[v("finalized")] = /* @__PURE__ */ new Map(), ee?.({ ReactiveElement: S }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var C = globalThis, w = (e) => e, T = C.trustedTypes, te = T ? T.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, E = "$lit$", D = `lit$${Math.random().toFixed(9).slice(2)}$`, O = "?" + D, ne = `<${O}>`, k = document, A = () => k.createComment(""), j = (e) => e === null || typeof e != "object" && typeof e != "function", M = Array.isArray, re = (e) => M(e) || typeof e?.[Symbol.iterator] == "function", N = "[ 	\n\f\r]", P = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ie = /-->/g, ae = />/g, F = RegExp(`>|${N}(?:([^\\s"'>=/]+)(${N}*=${N}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), oe = /'/g, se = /"/g, ce = /^(?:script|style|textarea|title)$/i, le = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), I = le(1), L = le(2), R = Symbol.for("lit-noChange"), z = Symbol.for("lit-nothing"), ue = /* @__PURE__ */ new WeakMap(), B = k.createTreeWalker(k, 129);
function de(e, t) {
	if (!M(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return te === void 0 ? t : te.createHTML(t);
}
var fe = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = P;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === P ? c[1] === "!--" ? o = ie : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = F) : (ce.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = F) : o = ae : o === F ? c[0] === ">" ? (o = i ?? P, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? F : c[3] === "\"" ? se : oe) : o === se || o === oe ? o = F : o === ie || o === ae ? o = P : (o = F, i = void 0);
		let d = o === F && e[t + 1].startsWith("/>") ? " " : "";
		a += o === P ? n + ne : l >= 0 ? (r.push(s), n.slice(0, l) + E + n.slice(l) + D + d) : n + D + (l === -2 ? t : d);
	}
	return [de(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, V = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = fe(t, n);
		if (this.el = e.createElement(l, r), B.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = B.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(E)) {
					let t = u[o++], n = i.getAttribute(e).split(D), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? me : r[1] === "?" ? he : r[1] === "@" ? ge : W
					}), i.removeAttribute(e);
				} else e.startsWith(D) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ce.test(i.tagName)) {
					let e = i.textContent.split(D), t = e.length - 1;
					if (t > 0) {
						i.textContent = T ? T.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], A()), B.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], A());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === O) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(D, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += D.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = k.createElement("template");
		return n.innerHTML = e, n;
	}
};
function H(e, t, n = e, r) {
	if (t === R) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = j(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = H(e, i._$AS(e, t.values), i, r)), t;
}
var pe = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? k).importNode(t, !0);
		B.currentNode = r;
		let i = B.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new U(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new _e(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = B.nextNode(), a++);
		}
		return B.currentNode = k, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, U = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = z, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = H(this, e, t), j(e) ? e === z || e == null || e === "" ? (this._$AH !== z && this._$AR(), this._$AH = z) : e !== this._$AH && e !== R && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? re(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== z && j(this._$AH) ? this._$AA.nextSibling.data = e : this.T(k.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = V.createElement(de(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new pe(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = ue.get(e.strings);
		return t === void 0 && ue.set(e.strings, t = new V(e)), t;
	}
	k(t) {
		M(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(A()), this.O(A()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = w(e).nextSibling;
			w(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, W = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = z, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = z;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = H(this, e, t, 0), a = !j(e) || e !== this._$AH && e !== R, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = H(this, r[n + o], t, o), s === R && (s = this._$AH[o]), a ||= !j(s) || s !== this._$AH[o], s === z ? e = z : e !== z && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === z ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, me = class extends W {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === z ? void 0 : e;
	}
}, he = class extends W {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== z);
	}
}, ge = class extends W {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = H(this, e, t, 0) ?? z) === R) return;
		let n = this._$AH, r = e === z && n !== z || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== z && (n === z || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, _e = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		H(this, e);
	}
};
(0, C.litHtmlPolyfillSupport)?.(V, U), (C.litHtmlVersions ??= []).push("3.3.3");
var ve = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new U(t.insertBefore(A(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, G = globalThis, K = class extends S {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ve(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return R;
	}
};
K._$litElement$ = !0, K.finalized = !0, G.litElementHydrateSupport?.({ LitElement: K }), (0, G.litElementPolyfillSupport)?.({ LitElement: K }), (G.litElementVersions ??= []).push("4.2.2");
// src/fan.ts
var q = 200, ye = 222, be = 192, xe = (e) => e * 3.28084, J = (e, t) => Array.from({ length: t }, (t, n) => (e >>> n & 1) == 1), Y = (e) => e.reduce((e, t, n) => t ? e | 1 << n : e, 0) >>> 0;
function Se({ band: e, angleDeg: t, enabled: n, presence: r, active: i, lost: a, editing: o, selected: s, metric: c, ariaLabel: l }) {
	let u = t / 2, d = be / e.count, f = (e, t) => {
		let n = t * Math.PI / 180;
		return [q + e * Math.sin(n), ye - e * Math.cos(n)];
	}, p = (e, t) => {
		let [n, r] = f(t, -u), [i, a] = f(t, u), [o, s] = f(e, u), [c, l] = f(e, -u);
		return `M${n} ${r}A${t} ${t} 0 0 1 ${i} ${a}L${o} ${s}A${e} ${e} 0 0 0 ${c} ${l}Z`;
	}, m = n.map((e, t) => {
		let n = p(t * d + .7, (t + 1) * d - .7);
		return o && t === s ? L`<path d=${n} class="sel-glow" /><path d=${n} class=${e ? "sel" : "sel sel-off"} />` : t === i && a ? L`<path d=${n} class="lost-glow" /><path d=${n} class=${e ? "lost" : "lost off-lost"} />` : e ? t === i ? L`<path d=${n} class="glow3" /><path d=${n} class="glow2" /><path d=${n} class="active" />` : L`<path d=${n} class=${r ? "on present" : "on"} />` : L`<path d=${n} class="off" />`;
	}), h = e.count * e.size_m, g = h > 8 ? 2 : 1, _ = Array.from({ length: Math.floor(h / g) }, (e, t) => (t + 1) * g).map((t) => {
		let n = Math.round(xe(t)), r = (c ? t : n / 3.28084) / e.size_m * d, [i, a] = f(r, u + 4);
		return L`<text x=${i} y=${a + 4} class="lbl">${c ? `${t} m` : `${n} ft`}</text>`;
	});
	return L`<svg viewBox="0 0 400 244" role="img" aria-label=${l ?? `Sensor detection fan, ${e.count} bands`} class=${o ? "editing" : ""}>
    ${m}${_}
    <circle cx=${q} cy=${ye} r="9" class="halo" />
    <circle cx=${q} cy=${ye} r="5" class="dot" />
    <text x=${q} y="240" text-anchor="middle" class="lbl">sensor</text>
  </svg>`;
}
// src/i18n.ts
var Ce = [
	"en",
	"nl",
	"de",
	"fr",
	"es"
], we = {
	connecting: "Connecting to Home Assistant…",
	openSidebar: "Open sidebar",
	reportProblem: "Report a problem",
	noSensor: "No supported sensor found",
	worksWith: "Blip works with:",
	foundOn: "Blip found {name} ({model}) on {integration}. Blip needs Zigbee2MQTT for now.",
	foundNoEntities: "Blip found {name} ({model}), but not the entities it needs. Check that the sensor is paired in Zigbee2MQTT and its entities are turned on.",
	sensor: "Sensor",
	aimTest: "Aim test",
	aimBands: "See which band responds as you walk the room.",
	aimRegions: "See which regions respond as you walk the room.",
	coverageActive: "Coverage test active",
	bandLights: "The band you're in lights up as you move.",
	activeRegions: "Active regions: {list}",
	none: "None",
	detectionGrid: "Detection grid",
	sensorPosition: "Sensor position",
	gridInfo: "{cols} × {rows} cells · Up to {max} regions",
	gridLit: "Lit cells show live region occupancy while Aim test is active.",
	noEvents: "Blip can't see this sensor's region events, so the Aim test can't light regions. In Zigbee2MQTT, open Settings → Home Assistant integration, turn on Home Assistant experimental event entities, then restart Zigbee2MQTT.",
	offline: "Sensor offline",
	presenceDetected: "Presence detected",
	noPresence: "No presence detected",
	someoneHere: "Someone's here",
	noOne: "No one detected",
	mmwave: "mmWave {state}",
	mmwavePir: "mmWave {mm} · PIR {pir}",
	on: "on",
	off: "off",
	unavailable: "unavailable",
	battery: "Battery {pct}%",
	looksReset: "Your sensor looks reset",
	resetBands: "All {count} bands are back on, but you last saved {saved} of {count} in Blip. Use Edit bands to set them again.",
	resetOutages: "Its power outage count started over, which happens when it's paired again. Check its settings below.",
	dismiss: "Dismiss",
	sensorSetup: "Sensor setup",
	needsChange: "Needs a change",
	tip: "Tip",
	missingOne: "Blip can't find the {names} entity. If it's disabled, turn it on from the sensor's device page in Home Assistant.",
	missingMany: "Blip can't find the {names} entities. If they're disabled, turn them on from the sensor's device page in Home Assistant.",
	and: "and",
	noTracking: "This sensor doesn't expose distance tracking.",
	tapButton: "Tap your sensor's button once",
	tapHint: "Quick tap, don't hold (holding can reset it). Waiting for sensor… {s}s",
	waiting: "Waiting for sensor…",
	seconds: "{s}s",
	stillNothing: "Still nothing? Walk in front of the sensor, then send again. If {entity} never changes on the sensor's device page, the sensor isn't seeing you.",
	sendAgain: "Send again",
	editBands: "Edit bands",
	savedPending: "Saved. Tap your sensor's button once to apply it now, or it applies on the sensor's next check-in.",
	legendHere: "you're here",
	legendLost: "lost you",
	legendOn: "band on",
	legendOff: "band off",
	outline: "Outline is the rated {deg}°. Edges may be shorter.",
	editHelp: "Tap a band to switch it on or off. Band 1 is closest to the sensor.",
	bandAria: "Band {n}, {from} to {to} {unitLong}, {state}",
	distancesIn: "Distances in {unitLong}",
	allOn: "All on",
	cancel: "Cancel",
	save: "Save",
	oneBand: "Turn on at least one band.",
	saveFailed: "Couldn't save. Check your connection and try again.",
	fanAria: "Sensor detection fan, {count} bands",
	gridAria: "Sensor detection grid, {cols} by {rows} cells",
	region: "Region {ids}",
	pillEditing: "Editing · {on} of {count} bands on",
	pillPending: "Saved · waiting for sensor to confirm",
	pillBands: "{on}/{count} bands · {max} {unit}",
	pillReading: "Reading bands…",
	pillWaiting: "Waiting for sensor…",
	pillOut: "Out of range · nobody detected",
	pillOff: "Band {n} is off · not detecting here",
	pillQuiet: "Lost you · keep moving to confirm",
	pillNoOne: "No one in range",
	pillBand: "Band {n} · {from}–{to} {unit}",
	feet: "feet",
	meters: "meters",
	"setup.aqara_fp300.detection_mode": "Radar is off. Set Presence detection options to Both or mmWave so the bands and the aim test work.",
	"setup.aqara_fp300.sensitivity": "Motion sensitivity is Low, so the sensor may miss someone sitting still."
}, Te = {
	en: we,
	nl: {
		connecting: "Verbinden met Home Assistant…",
		openSidebar: "Zijbalk openen",
		reportProblem: "Een probleem melden",
		noSensor: "Geen ondersteunde sensor gevonden",
		worksWith: "Blip werkt met:",
		foundOn: "Blip heeft {name} ({model}) gevonden via {integration}. Blip heeft voorlopig Zigbee2MQTT nodig.",
		foundNoEntities: "Blip heeft {name} ({model}) gevonden, maar niet de entiteiten die het nodig heeft. Controleer of de sensor gekoppeld is in Zigbee2MQTT en of de entiteiten aan staan.",
		sensor: "Sensor",
		aimTest: "Richttest",
		aimBands: "Zie welke zone reageert terwijl je door de kamer loopt.",
		aimRegions: "Zie welke regio's reageren terwijl je door de kamer loopt.",
		coverageActive: "Dekkingstest actief",
		bandLights: "De zone waarin je staat licht op terwijl je beweegt.",
		activeRegions: "Actieve regio's: {list}",
		none: "Geen",
		detectionGrid: "Detectieraster",
		sensorPosition: "Positie van de sensor",
		gridInfo: "{cols} × {rows} vakken · Tot {max} regio's",
		gridLit: "Verlichte vakken tonen live bezetting zolang de richttest aan staat.",
		noEvents: "Blip ziet de regio-gebeurtenissen van deze sensor niet, dus de richttest kan geen regio's laten oplichten. Open in Zigbee2MQTT Settings → Home Assistant integration, zet Home Assistant experimental event entities aan en herstart Zigbee2MQTT.",
		offline: "Sensor offline",
		presenceDetected: "Aanwezigheid gedetecteerd",
		noPresence: "Geen aanwezigheid gedetecteerd",
		someoneHere: "Er is iemand",
		noOne: "Niemand gedetecteerd",
		mmwave: "mmWave {state}",
		mmwavePir: "mmWave {mm} · PIR {pir}",
		on: "aan",
		off: "uit",
		unavailable: "niet beschikbaar",
		battery: "Batterij {pct}%",
		looksReset: "Je sensor lijkt gereset",
		resetBands: "Alle {count} zones staan weer aan, maar je had er {saved} van {count} opgeslagen in Blip. Stel ze opnieuw in met Zones bewerken.",
		resetOutages: "De teller van stroomonderbrekingen is opnieuw begonnen, wat gebeurt als de sensor opnieuw gekoppeld wordt. Controleer de instellingen hieronder.",
		dismiss: "Sluiten",
		sensorSetup: "Sensorinstellingen",
		needsChange: "Moet aangepast",
		tip: "Tip",
		missingOne: "Blip vindt de entiteit {names} niet. Staat ze uit, zet ze dan aan via de apparaatpagina van de sensor in Home Assistant.",
		missingMany: "Blip vindt de entiteiten {names} niet. Staan ze uit, zet ze dan aan via de apparaatpagina van de sensor in Home Assistant.",
		and: "en",
		noTracking: "Deze sensor biedt geen afstandsmeting.",
		tapButton: "Druk één keer op de knop van je sensor",
		tapHint: "Kort drukken, niet vasthouden (vasthouden kan hem resetten). Wachten op de sensor… {s}s",
		waiting: "Wachten op de sensor…",
		stillNothing: "Nog steeds niets? Loop voor de sensor langs en stuur opnieuw. Verandert {entity} nooit op de apparaatpagina van de sensor, dan ziet de sensor je niet.",
		sendAgain: "Opnieuw sturen",
		editBands: "Zones bewerken",
		savedPending: "Opgeslagen. Druk één keer op de knop van je sensor om het nu toe te passen, anders gebeurt het bij de volgende check-in van de sensor.",
		legendHere: "jij bent hier",
		legendLost: "kwijt",
		legendOn: "zone aan",
		legendOff: "zone uit",
		outline: "De omtrek is de opgegeven {deg}°. De randen kunnen korter zijn.",
		editHelp: "Tik op een zone om ze aan of uit te zetten. Zone 1 is het dichtst bij de sensor.",
		bandAria: "Zone {n}, {from} tot {to} {unitLong}, {state}",
		distancesIn: "Afstanden in {unitLong}",
		allOn: "Alles aan",
		cancel: "Annuleren",
		save: "Opslaan",
		oneBand: "Zet minstens één zone aan.",
		saveFailed: "Opslaan mislukt. Controleer je verbinding en probeer opnieuw.",
		fanAria: "Detectiewaaier van de sensor, {count} zones",
		gridAria: "Detectieraster van de sensor, {cols} bij {rows} vakken",
		region: "Regio {ids}",
		pillEditing: "Bewerken · {on} van {count} zones aan",
		pillPending: "Opgeslagen · wachten op bevestiging van de sensor",
		pillBands: "{on}/{count} zones · {max} {unit}",
		pillReading: "Zones lezen…",
		pillWaiting: "Wachten op de sensor…",
		pillOut: "Buiten bereik · niemand gedetecteerd",
		pillOff: "Zone {n} staat uit · hier geen detectie",
		pillQuiet: "Kwijt · blijf bewegen om te bevestigen",
		pillNoOne: "Niemand binnen bereik",
		pillBand: "Zone {n} · {from}–{to} {unit}",
		feet: "voet",
		meters: "meter",
		"setup.aqara_fp300.detection_mode": "De radar staat uit. Zet Presence detection options op Both of mmWave zodat de zones en de richttest werken.",
		"setup.aqara_fp300.sensitivity": "Motion sensitivity staat op Low, dus de sensor kan iemand missen die stilzit."
	},
	de: {
		connecting: "Verbindung zu Home Assistant…",
		openSidebar: "Seitenleiste öffnen",
		reportProblem: "Problem melden",
		noSensor: "Kein unterstützter Sensor gefunden",
		worksWith: "Blip funktioniert mit:",
		foundOn: "Blip hat {name} ({model}) über {integration} gefunden. Blip braucht vorerst Zigbee2MQTT.",
		foundNoEntities: "Blip hat {name} ({model}) gefunden, aber nicht die nötigen Entitäten. Prüfe, ob der Sensor in Zigbee2MQTT gekoppelt ist und seine Entitäten aktiviert sind.",
		sensor: "Sensor",
		aimTest: "Ausrichtungstest",
		aimBands: "Sieh, welcher Bereich reagiert, während du durch den Raum gehst.",
		aimRegions: "Sieh, welche Regionen reagieren, während du durch den Raum gehst.",
		coverageActive: "Abdeckungstest aktiv",
		bandLights: "Der Bereich, in dem du stehst, leuchtet auf, wenn du dich bewegst.",
		activeRegions: "Aktive Regionen: {list}",
		none: "Keine",
		detectionGrid: "Erfassungsraster",
		sensorPosition: "Position des Sensors",
		gridInfo: "{cols} × {rows} Felder · Bis zu {max} Regionen",
		gridLit: "Leuchtende Felder zeigen die Belegung live, solange der Ausrichtungstest läuft.",
		noEvents: "Blip sieht die Regionsereignisse dieses Sensors nicht, daher kann der Ausrichtungstest keine Regionen anzeigen. Öffne in Zigbee2MQTT Settings → Home Assistant integration, aktiviere Home Assistant experimental event entities und starte Zigbee2MQTT neu.",
		offline: "Sensor offline",
		presenceDetected: "Anwesenheit erkannt",
		noPresence: "Keine Anwesenheit erkannt",
		someoneHere: "Jemand ist da",
		noOne: "Niemand erkannt",
		mmwave: "mmWave {state}",
		mmwavePir: "mmWave {mm} · PIR {pir}",
		on: "an",
		off: "aus",
		unavailable: "nicht verfügbar",
		battery: "Akku {pct}%",
		looksReset: "Dein Sensor scheint zurückgesetzt",
		resetBands: "Alle {count} Bereiche sind wieder an, aber du hattest in Blip {saved} von {count} gespeichert. Stelle sie mit Bereiche bearbeiten neu ein.",
		resetOutages: "Sein Stromausfall-Zähler hat neu begonnen. Das passiert, wenn er neu gekoppelt wird. Prüfe unten seine Einstellungen.",
		dismiss: "Ausblenden",
		sensorSetup: "Sensoreinstellungen",
		needsChange: "Muss geändert werden",
		tip: "Tipp",
		missingOne: "Blip findet die Entität {names} nicht. Ist sie deaktiviert, aktiviere sie auf der Geräteseite des Sensors in Home Assistant.",
		missingMany: "Blip findet die Entitäten {names} nicht. Sind sie deaktiviert, aktiviere sie auf der Geräteseite des Sensors in Home Assistant.",
		and: "und",
		noTracking: "Dieser Sensor bietet keine Entfernungsmessung.",
		tapButton: "Drücke einmal die Taste am Sensor",
		tapHint: "Kurz drücken, nicht halten (Halten kann ihn zurücksetzen). Warte auf den Sensor… {s}s",
		waiting: "Warte auf den Sensor…",
		stillNothing: "Immer noch nichts? Geh vor dem Sensor entlang und sende erneut. Ändert sich {entity} auf der Geräteseite des Sensors nie, sieht der Sensor dich nicht.",
		sendAgain: "Erneut senden",
		editBands: "Bereiche bearbeiten",
		savedPending: "Gespeichert. Drücke einmal die Taste am Sensor, um es jetzt zu übernehmen, sonst übernimmt er es bei seiner nächsten Meldung.",
		legendHere: "du bist hier",
		legendLost: "verloren",
		legendOn: "Bereich an",
		legendOff: "Bereich aus",
		outline: "Der Umriss zeigt die angegebenen {deg}°. Die Ränder können kürzer sein.",
		editHelp: "Tippe auf einen Bereich, um ihn ein- oder auszuschalten. Bereich 1 ist dem Sensor am nächsten.",
		bandAria: "Bereich {n}, {from} bis {to} {unitLong}, {state}",
		distancesIn: "Entfernungen in {unitLong}",
		allOn: "Alle an",
		cancel: "Abbrechen",
		save: "Speichern",
		oneBand: "Schalte mindestens einen Bereich ein.",
		saveFailed: "Speichern fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.",
		fanAria: "Erfassungsfächer des Sensors, {count} Bereiche",
		gridAria: "Erfassungsraster des Sensors, {cols} mal {rows} Felder",
		region: "Region {ids}",
		pillEditing: "Bearbeiten · {on} von {count} Bereichen an",
		pillPending: "Gespeichert · warte auf Bestätigung des Sensors",
		pillBands: "{on}/{count} Bereiche · {max} {unit}",
		pillReading: "Bereiche werden gelesen…",
		pillWaiting: "Warte auf den Sensor…",
		pillOut: "Außer Reichweite · niemand erkannt",
		pillOff: "Bereich {n} ist aus · hier keine Erfassung",
		pillQuiet: "Verloren · bleib in Bewegung zur Bestätigung",
		pillNoOne: "Niemand in Reichweite",
		pillBand: "Bereich {n} · {from}–{to} {unit}",
		feet: "Fuß",
		meters: "Metern",
		"setup.aqara_fp300.detection_mode": "Das Radar ist aus. Stelle Presence detection options auf Both oder mmWave, damit die Bereiche und der Ausrichtungstest funktionieren.",
		"setup.aqara_fp300.sensitivity": "Motion sensitivity steht auf Low, daher kann der Sensor jemanden übersehen, der still sitzt."
	},
	fr: {
		connecting: "Connexion à Home Assistant…",
		openSidebar: "Ouvrir la barre latérale",
		reportProblem: "Signaler un problème",
		noSensor: "Aucun capteur compatible trouvé",
		worksWith: "Blip fonctionne avec :",
		foundOn: "Blip a trouvé {name} ({model}) via {integration}. Blip a besoin de Zigbee2MQTT pour l'instant.",
		foundNoEntities: "Blip a trouvé {name} ({model}), mais pas les entités dont il a besoin. Vérifiez que le capteur est appairé dans Zigbee2MQTT et que ses entités sont activées.",
		sensor: "Capteur",
		aimTest: "Test de visée",
		aimBands: "Voyez quelle bande réagit pendant que vous marchez dans la pièce.",
		aimRegions: "Voyez quelles régions réagissent pendant que vous marchez dans la pièce.",
		coverageActive: "Test de couverture actif",
		bandLights: "La bande où vous êtes s'allume quand vous bougez.",
		activeRegions: "Régions actives : {list}",
		none: "Aucune",
		detectionGrid: "Grille de détection",
		sensorPosition: "Position du capteur",
		gridInfo: "{cols} × {rows} cases · Jusqu'à {max} régions",
		gridLit: "Les cases allumées montrent l'occupation en direct pendant le test de visée.",
		noEvents: "Blip ne voit pas les événements de région de ce capteur, donc le test de visée ne peut pas allumer les régions. Dans Zigbee2MQTT, ouvrez Settings → Home Assistant integration, activez Home Assistant experimental event entities, puis redémarrez Zigbee2MQTT.",
		offline: "Capteur hors ligne",
		presenceDetected: "Présence détectée",
		noPresence: "Aucune présence détectée",
		someoneHere: "Quelqu'un est là",
		noOne: "Personne détecté",
		mmwave: "mmWave {state}",
		mmwavePir: "mmWave {mm} · PIR {pir}",
		on: "activé",
		off: "désactivé",
		unavailable: "indisponible",
		battery: "Batterie {pct} %",
		looksReset: "Votre capteur semble réinitialisé",
		resetBands: "Les {count} bandes sont toutes réactivées, mais vous en aviez enregistré {saved} sur {count} dans Blip. Utilisez Modifier les bandes pour les régler à nouveau.",
		resetOutages: "Son compteur de coupures de courant est reparti de zéro, ce qui arrive quand il est appairé à nouveau. Vérifiez ses réglages ci-dessous.",
		dismiss: "Masquer",
		sensorSetup: "Réglages du capteur",
		needsChange: "À modifier",
		tip: "Astuce",
		missingOne: "Blip ne trouve pas l'entité {names}. Si elle est désactivée, activez-la depuis la page de l'appareil dans Home Assistant.",
		missingMany: "Blip ne trouve pas les entités {names}. Si elles sont désactivées, activez-les depuis la page de l'appareil dans Home Assistant.",
		and: "et",
		noTracking: "Ce capteur ne fournit pas de mesure de distance.",
		tapButton: "Appuyez une fois sur le bouton du capteur",
		tapHint: "Appui court, sans maintenir (maintenir peut le réinitialiser). En attente du capteur… {s} s",
		waiting: "En attente du capteur…",
		seconds: "{s} s",
		stillNothing: "Toujours rien ? Passez devant le capteur, puis renvoyez. Si {entity} ne change jamais sur la page de l'appareil, le capteur ne vous voit pas.",
		sendAgain: "Renvoyer",
		editBands: "Modifier les bandes",
		savedPending: "Enregistré. Appuyez une fois sur le bouton du capteur pour l'appliquer maintenant, sinon il s'appliquera au prochain réveil du capteur.",
		legendHere: "vous êtes ici",
		legendLost: "perdu",
		legendOn: "bande activée",
		legendOff: "bande désactivée",
		outline: "Le contour correspond aux {deg}° annoncés. Les bords peuvent être plus courts.",
		editHelp: "Touchez une bande pour l'activer ou la désactiver. La bande 1 est la plus proche du capteur.",
		bandAria: "Bande {n}, de {from} à {to} {unitLong}, {state}",
		distancesIn: "Distances en {unitLong}",
		allOn: "Tout activer",
		cancel: "Annuler",
		save: "Enregistrer",
		oneBand: "Activez au moins une bande.",
		saveFailed: "Échec de l'enregistrement. Vérifiez votre connexion et réessayez.",
		fanAria: "Éventail de détection du capteur, {count} bandes",
		gridAria: "Grille de détection du capteur, {cols} sur {rows} cases",
		region: "Région {ids}",
		pillEditing: "Modification · {on} sur {count} bandes activées",
		pillPending: "Enregistré · en attente de confirmation du capteur",
		pillBands: "{on}/{count} bandes · {max} {unit}",
		pillReading: "Lecture des bandes…",
		pillWaiting: "En attente du capteur…",
		pillOut: "Hors de portée · personne détecté",
		pillOff: "La bande {n} est désactivée · pas de détection ici",
		pillQuiet: "Perdu · continuez à bouger pour confirmer",
		pillNoOne: "Personne à portée",
		pillBand: "Bande {n} · {from}–{to} {unit}",
		feet: "pieds",
		meters: "mètres",
		"setup.aqara_fp300.detection_mode": "Le radar est désactivé. Réglez Presence detection options sur Both ou mmWave pour que les bandes et le test de visée fonctionnent.",
		"setup.aqara_fp300.sensitivity": "Motion sensitivity est sur Low, le capteur peut donc manquer quelqu'un assis sans bouger."
	},
	es: {
		connecting: "Conectando con Home Assistant…",
		openSidebar: "Abrir la barra lateral",
		reportProblem: "Informar de un problema",
		noSensor: "No se encontró ningún sensor compatible",
		worksWith: "Blip funciona con:",
		foundOn: "Blip encontró {name} ({model}) en {integration}. Por ahora Blip necesita Zigbee2MQTT.",
		foundNoEntities: "Blip encontró {name} ({model}), pero no las entidades que necesita. Comprueba que el sensor esté emparejado en Zigbee2MQTT y que sus entidades estén activadas.",
		sensor: "Sensor",
		aimTest: "Prueba de orientación",
		aimBands: "Mira qué franja responde mientras caminas por la habitación.",
		aimRegions: "Mira qué regiones responden mientras caminas por la habitación.",
		coverageActive: "Prueba de cobertura activa",
		bandLights: "La franja en la que estás se ilumina al moverte.",
		activeRegions: "Regiones activas: {list}",
		none: "Ninguna",
		detectionGrid: "Cuadrícula de detección",
		sensorPosition: "Posición del sensor",
		gridInfo: "{cols} × {rows} celdas · Hasta {max} regiones",
		gridLit: "Las celdas iluminadas muestran la ocupación en vivo mientras la prueba de orientación está activa.",
		noEvents: "Blip no ve los eventos de región de este sensor, así que la prueba de orientación no puede iluminar regiones. En Zigbee2MQTT, abre Settings → Home Assistant integration, activa Home Assistant experimental event entities y reinicia Zigbee2MQTT.",
		offline: "Sensor sin conexión",
		presenceDetected: "Presencia detectada",
		noPresence: "No se detecta presencia",
		someoneHere: "Hay alguien",
		noOne: "No se detecta a nadie",
		mmwave: "mmWave {state}",
		mmwavePir: "mmWave {mm} · PIR {pir}",
		on: "activado",
		off: "desactivado",
		unavailable: "no disponible",
		battery: "Batería {pct}%",
		looksReset: "Tu sensor parece restablecido",
		resetBands: "Las {count} franjas vuelven a estar activadas, pero guardaste {saved} de {count} en Blip. Usa Editar franjas para ajustarlas de nuevo.",
		resetOutages: "Su contador de cortes de corriente empezó de nuevo, lo que pasa cuando se vuelve a emparejar. Revisa sus ajustes abajo.",
		dismiss: "Ocultar",
		sensorSetup: "Ajustes del sensor",
		needsChange: "Hay que cambiarlo",
		tip: "Consejo",
		missingOne: "Blip no encuentra la entidad {names}. Si está desactivada, actívala desde la página del dispositivo en Home Assistant.",
		missingMany: "Blip no encuentra las entidades {names}. Si están desactivadas, actívalas desde la página del dispositivo en Home Assistant.",
		and: "y",
		noTracking: "Este sensor no ofrece medición de distancia.",
		tapButton: "Pulsa una vez el botón del sensor",
		tapHint: "Pulsación corta, sin mantener (mantenerlo puede restablecerlo). Esperando al sensor… {s} s",
		waiting: "Esperando al sensor…",
		seconds: "{s} s",
		stillNothing: "¿Sigue sin pasar nada? Camina delante del sensor y vuelve a enviar. Si {entity} nunca cambia en la página del dispositivo, el sensor no te ve.",
		sendAgain: "Enviar de nuevo",
		editBands: "Editar franjas",
		savedPending: "Guardado. Pulsa una vez el botón del sensor para aplicarlo ya, o se aplicará cuando el sensor se vuelva a conectar.",
		legendHere: "estás aquí",
		legendLost: "perdido",
		legendOn: "franja activada",
		legendOff: "franja desactivada",
		outline: "El contorno es el ángulo nominal de {deg}°. Los bordes pueden ser más cortos.",
		editHelp: "Toca una franja para activarla o desactivarla. La franja 1 es la más cercana al sensor.",
		bandAria: "Franja {n}, de {from} a {to} {unitLong}, {state}",
		distancesIn: "Distancias en {unitLong}",
		allOn: "Activar todo",
		cancel: "Cancelar",
		save: "Guardar",
		oneBand: "Activa al menos una franja.",
		saveFailed: "No se pudo guardar. Comprueba tu conexión e inténtalo de nuevo.",
		fanAria: "Abanico de detección del sensor, {count} franjas",
		gridAria: "Cuadrícula de detección del sensor, {cols} por {rows} celdas",
		region: "Región {ids}",
		pillEditing: "Editando · {on} de {count} franjas activadas",
		pillPending: "Guardado · esperando confirmación del sensor",
		pillBands: "{on}/{count} franjas · {max} {unit}",
		pillReading: "Leyendo franjas…",
		pillWaiting: "Esperando al sensor…",
		pillOut: "Fuera de alcance · no se detecta a nadie",
		pillOff: "La franja {n} está desactivada · aquí no detecta",
		pillQuiet: "Perdido · sigue moviéndote para confirmar",
		pillNoOne: "Nadie al alcance",
		pillBand: "Franja {n} · {from}–{to} {unit}",
		feet: "pies",
		meters: "metros",
		"setup.aqara_fp300.detection_mode": "El radar está apagado. Pon Presence detection options en Both o mmWave para que funcionen las franjas y la prueba de orientación.",
		"setup.aqara_fp300.sensitivity": "Motion sensitivity está en Low, así que el sensor puede no detectar a alguien sentado quieto."
	}
};
function Ee(e) {
	let t = (e ?? "en").toLowerCase().split(/[-_]/)[0];
	return Ce.includes(t) ? t : "en";
}
function De(e) {
	let t = Te[e];
	return (e, n) => {
		let r = t[e] ?? we[e] ?? e;
		return n ? r.replace(/\{(\w+)\}/g, (e, t) => t in n ? String(n[t]) : e) : r;
	};
}
var Oe = (e) => e in we, ke = De("en"), Ae = {
	metric: !1,
	unit: "ft",
	fmt: (e) => (e * 3.28084).toFixed(1)
}, je = {
	metric: !0,
	unit: "m",
	fmt: (e) => e.toFixed(2)
}, Me = (e) => e === "km" ? je : Ae, Ne = (e, t, n, r, i) => {
	let a = (e) => e * Math.PI / 180, o = e + n * Math.cos(a(r)), s = t + n * Math.sin(a(r)), c = e + n * Math.cos(a(i)), l = t + n * Math.sin(a(i)), u = +(((i - r) % 360 + 360) % 360 > 180);
	return `M${o.toFixed(2)} ${s.toFixed(2)}A${n} ${n} 0 ${u} 1 ${c.toFixed(2)} ${l.toFixed(2)}`;
}, Pe = 38, X = 64, Fe = `M4 6L4 ${X} ${Ne(Pe, X, 34, 180, 450)}`, Ie = [
	[12, 1],
	[17, .75],
	[22, .55],
	[27, .4]
], Le = (e, t = "blip") => I`<svg
  width=${Math.round(e * 80 / 106)}
  height=${e}
  viewBox="-2 0 80 106"
  role=${t ? "img" : "presentation"}
  aria-label=${t || z}
  aria-hidden=${t ? z : "true"}
>
  <g fill="none" stroke-linecap="round">
    <path d=${Fe} stroke="#c2410c" stroke-width="8" />
    ${Ie.map(([e, t]) => L`<path d=${Ne(Pe, X, e, 270, 360)} stroke="#c084fc" stroke-opacity=${t} stroke-width="3.2" />`)}
  </g>
  <circle cx=${Pe} cy=${X} r="6.5" fill="#f3e8ff" />
</svg>`, Re = L`<svg viewBox="0 0 28 28" class="radar" aria-hidden="true">
  <g fill="none" stroke-linecap="round">
    ${[
	[8, 1],
	[12.5, .7],
	[17, .45]
].map(([e, t]) => L`<path d=${Ne(6, 22, e, -85, -5)} stroke="#c084fc" stroke-opacity=${t} stroke-width="2.4" />`)}
  </g>
  <circle cx="6" cy="22" r="4.6" fill="#a78bfa" />
</svg>`, ze = () => I`<span class="wordmark" role="img" aria-label="blip"
  ><span class="b">b</span><span>l</span><span class="i">ı<span class="dot">${Re}</span></span
  ><span>p</span></span
>`, Be = "\n  .wordmark { display: inline-flex; align-items: baseline; font-family: Inter, system-ui, sans-serif; font-weight: 700; line-height: 1; letter-spacing: -0.035em; color: #f4f0ff; }\n  .wordmark .b { color: #c2410c; }\n  .wordmark .i { position: relative; display: inline-block; margin-right: 0.03em; }\n  .wordmark .dot { position: absolute; left: 50%; margin-left: -0.075em; top: -0.075em; }\n  .wordmark .radar { height: 0.35em; width: auto; display: block; overflow: visible; }\n", Z = {
	band: { required: ["range", "presence"] },
	regions: { required: ["presence"] }
}, Ve = (e, t) => !!e && !!t && e.trim().toLowerCase() === t.trim().toLowerCase();
function He(e, t) {
	return Object.keys(t).every((n) => Ve(e[n], t[n]));
}
function Ue(e, t, n) {
	return !e.startsWith(n.domain + ".") || !e.endsWith(n.suffix) ? !1 : n.max === void 0 || Number(t?.attributes.max) === n.max;
}
var We = (e) => e.toLowerCase().replace(/[_\s]+/g, " ").trim();
function Ge(e, t, n, r) {
	if (!e.startsWith(n.domain + ".") || n.max !== void 0 && Number(t?.attributes.max) !== n.max) return !1;
	if (e.replace(/_\d+$/, "").endsWith(n.suffix)) return !0;
	let i = We(n.suffix), a = We(String(r ?? t?.attributes.friendly_name ?? ""));
	return !!a && (a === i || a.endsWith(" " + i));
}
function Ke(e, t, n, r, i) {
	let a = {}, o = /* @__PURE__ */ new Set();
	for (let [i, s] of Object.entries(e.entities)) {
		let e = t.filter((e) => Ue(e, n[e], s));
		a[i] = r && e.find((e) => e === `${s.domain}.${r}${s.suffix}`) || e[0], a[i] && o.add(a[i]);
	}
	if (i) for (let [r, s] of Object.entries(e.entities)) {
		if (a[r]) continue;
		let e = t.find((e) => !o.has(e) && Ge(e, n[e], s, i[e]?.name));
		e && (a[r] = e, o.add(e));
	}
	return (Z[e.mode]?.required ?? []).every((e) => a[e]) ? a : void 0;
}
function qe(e, t, { loose: n = !0 } = {}) {
	let r = t.filter((e) => !!Z[e.mode]), { states: i } = e, a = e.entities ?? {}, o = e.devices ?? {}, s = /* @__PURE__ */ new Map();
	for (let e of Object.values(a)) {
		if (!e.device_id) continue;
		let t = s.get(e.device_id) ?? [];
		t.push(e.entity_id), s.set(e.device_id, t);
	}
	for (let [e, t] of s) s.set(e, t.filter((e) => i[e]));
	let c = [], l = /* @__PURE__ */ new Set(), u = (e) => o[e]?.name_by_user || o[e]?.name || "";
	for (let [e, t] of Object.entries(o)) {
		let o = r.find((e) => e.match.devices.some((e) => He(t, e)));
		if (!o) continue;
		let d = Ke(o, s.get(e) ?? [], i, void 0, n ? a : void 0);
		d && (c.push({
			key: e,
			name: u(e) || o.name,
			profile: o,
			entities: d,
			matchedBy: "model"
		}), l.add(e));
	}
	for (let e of r) {
		if (!e.entities.range) continue;
		let t = Z[e.mode].required[0], r = e.entities[t], o = Object.keys(i).filter((e) => Ue(e, i[e], r)).sort(), d = o.map((e) => e.slice(r.domain.length + 1, -r.suffix.length));
		o.forEach((t, r) => {
			let o = a[t]?.device_id ?? null;
			if (o && l.has(o)) return;
			let f = d[r], p;
			if (o) p = s.get(o) ?? [];
			else {
				let e = d.filter((e) => e !== f && e.startsWith(f + "_"));
				p = Object.keys(i).filter((t) => {
					let n = t.split(".")[1] ?? "";
					return n.startsWith(f + "_") && !e.some((e) => n.startsWith(e + "_"));
				});
			}
			let m = Ke(e, p, i, o ? void 0 : f, o && n ? a : void 0);
			if (!m) return;
			let h = o ?? f;
			if (c.some((e) => e.key === h)) return;
			let g = String(i[t].attributes.friendly_name ?? "").replace(/\s*Detection range$/i, "");
			c.push({
				key: h,
				name: o && u(o) || g || f,
				profile: e,
				entities: m,
				matchedBy: "entities"
			}), o && l.add(o);
		});
	}
	return Ze(c, e), c.sort((e, t) => e.name.localeCompare(t.name) || (e.detail ?? "").localeCompare(t.detail ?? "") || e.key.localeCompare(t.key));
}
function Je(e, t) {
	let n = t.areas ?? {}, r = t.devices?.[e.key]?.area_id || Object.values(e.entities).map((e) => e ? t.entities?.[e]?.area_id : void 0).find(Boolean);
	return r && n[r]?.name?.trim() || void 0;
}
function Ye(e, t) {
	return t ? e.toLowerCase().startsWith(t.toLowerCase()) ? e : `${t} ${e}` : e;
}
function Xe(e, t) {
	let n = t.devices?.[e.key];
	if (n?.name && n.name_by_user && n.name !== n.name_by_user) return n.name;
	let r = e.entities.range ?? e.entities.presence, i = r ? e.profile.entities[r === e.entities.range ? "range" : "presence"] : void 0, a = r?.split(".")[1];
	return a && i && a.endsWith(i.suffix) ? a.slice(0, -i.suffix.length) : r ?? e.key;
}
function Ze(e, t) {
	for (let n of e) n.name = Ye(n.name, Je(n, t));
	let n = /* @__PURE__ */ new Map();
	for (let t of e) n.set(t.name.toLowerCase(), (n.get(t.name.toLowerCase()) ?? 0) + 1);
	for (let r of e) n.get(r.name.toLowerCase()) > 1 && (r.detail = Xe(r, t));
}
function Qe(e, t, n) {
	let r = e.devices ?? {}, i = new Set(n.map((e) => e.key)), a = [];
	for (let [e, n] of Object.entries(r)) {
		if (i.has(e)) continue;
		let r = t.find((e) => {
			if (e.match.devices.some((e) => He(n, e))) return !0;
			let t = e.name.split(/\s+/).filter((e) => /\d/.test(e)), r = [
				n.model,
				n.model_id,
				n.name,
				n.name_by_user
			].filter(Boolean).join(" ");
			return t.some((e) => RegExp(`(^|[^a-z0-9])${e}([^a-z0-9]|$)`, "i").test(r));
		});
		r && a.push({
			key: e,
			name: n.name_by_user || n.name || r.name,
			profile: r,
			integration: n.identifiers?.[0]?.[0]
		});
	}
	return a.sort((e, t) => e.name.localeCompare(t.name));
}
// src/profile.ts
var $e = /* #__PURE__ */ Object.assign({
	"../../profiles/aqara_fp1.json": {
		$schema: "./schema.json",
		id: "aqara_fp1",
		name: "Aqara FP1",
		manufacturer: "Aqara",
		integration: "zigbee2mqtt",
		mode: "regions",
		match: { devices: [{
			manufacturer: "Aqara",
			model: "Presence sensor FP1"
		}, { model_id: "RTCZCGQ11LM" }] },
		entities: {
			presence: {
				domain: "binary_sensor",
				suffix: "_presence"
			},
			action: {
				domain: "event",
				suffix: "_action"
			},
			configured_regions: {
				domain: "sensor",
				suffix: "_configured_regions"
			}
		},
		field_of_view: {
			angle_deg: 120,
			range_m: 5
		},
		behavior: { sleepy: !1 },
		regions: {
			columns: 4,
			rows: 7,
			max_regions: 10
		}
	},
	"../../profiles/aqara_fp300.json": {
		$schema: "./schema.json",
		id: "aqara_fp300",
		name: "Aqara FP300",
		manufacturer: "Aqara",
		integration: "zigbee2mqtt",
		mode: "band",
		match: { devices: [{
			manufacturer: "Aqara",
			model: "Presence sensor FP300"
		}, { model_id: "PS-S04D" }] },
		entities: {
			range: {
				domain: "number",
				suffix: "_detection_range",
				max: 0xffffff
			},
			presence: {
				domain: "binary_sensor",
				suffix: "_presence"
			},
			pir: {
				domain: "binary_sensor",
				suffix: "_pir_detection"
			},
			distance: {
				domain: "sensor",
				suffix: "_target_distance"
			},
			battery: {
				domain: "sensor",
				suffix: "_battery"
			},
			track: {
				domain: "button",
				suffix: "_track_target_distance"
			},
			detection_mode: {
				domain: "select",
				suffix: "_presence_detection_options"
			},
			sensitivity: {
				domain: "select",
				suffix: "_motion_sensitivity"
			},
			outages: {
				domain: "sensor",
				suffix: "_power_outage_count"
			}
		},
		field_of_view: {
			angle_deg: 120,
			range_m: 6
		},
		band: {
			count: 24,
			size_m: .25,
			encoding: "bitmask_nearest_first"
		},
		behavior: {
			sleepy: !0,
			track_rearm_min: 10,
			lost_after_s: 3
		},
		setup: [{
			role: "detection_mode",
			ok: ["both", "mmwave"],
			level: "warn",
			message: "Radar is off. Set Presence detection options to Both or mmWave so the bands and the aim test work."
		}, {
			role: "sensitivity",
			ok: ["medium", "high"],
			level: "hint",
			message: "Motion sensitivity is Low, so the sensor may miss someone sitting still."
		}]
	}
});
function et(e) {
	try {
		let t = e;
		if (!t || typeof t.id != "string" || typeof t.name != "string") return !1;
		let n = Z[t.mode];
		if (!n || !t.entities || !t.match?.devices?.length || !t.match.devices.every((e) => e && (e.model || e.model_id)) || !n.required.every((e) => t.entities[e]?.domain && t.entities[e]?.suffix) || !(t.field_of_view?.angle_deg > 0 && t.field_of_view.angle_deg <= 180) || t.setup !== void 0 && !Array.isArray(t.setup)) return !1;
		if (t.mode === "band") {
			let e = t.band;
			if (!e || !Number.isInteger(e.count) || e.count < 1 || e.count > 32 || !(e.size_m > 0) || e.encoding !== "bitmask_nearest_first") return !1;
		}
		if (t.mode === "regions") {
			let e = t.regions;
			if (!e || ![
				e.columns,
				e.rows,
				e.max_regions
			].every((e) => Number.isInteger(e) && e >= 1 && e <= 32)) return !1;
		}
		return !0;
	} catch {
		return !1;
	}
}
var tt = Object.values($e).filter((e) => {
	let t = et(e);
	return t || console.warn("Blip: skipping an invalid sensor profile", e?.id), t;
}).sort((e, t) => e.name.localeCompare(t.name) || e.id.localeCompare(t.id));
// src/aim.ts
function nt({ band: e, lostMs: t, aimOn: n, aimStart: r, now: i, presence: a, enabled: o, distance: s }) {
	let c = Math.max(0, Math.round((i - r) / 1e3)), l = n && !!s && s.seenAt >= r;
	if (!l) return {
		live: !1,
		waitedS: c
	};
	let u = s.meters, d = u > 0 ? Math.min(e.count - 1, Math.floor(u / e.size_m)) : void 0;
	return {
		live: l,
		active: d,
		lost: a ? d !== void 0 && !o[d] ? "off" : i - s.seenAt > t ? "quiet" : void 0 : "out",
		waitedS: c
	};
}
function rt({ band: e, editing: t, draftOn: n, pending: r, aimOn: i, known: a, onCount: o, maxM: s, view: c, t: l = ke, units: u = Ae }) {
	if (t) return l("pillEditing", {
		on: n,
		count: e.count
	});
	if (r) return l("pillPending");
	if (!i) return a ? l("pillBands", {
		on: o,
		count: e.count,
		max: u.fmt(s),
		unit: u.unit
	}) : l("pillReading");
	if (!c.live) return l("pillWaiting");
	if (c.lost === "out") return l("pillOut");
	if (c.lost === "off") return l("pillOff", { n: c.active + 1 });
	if (c.lost === "quiet") return l("pillQuiet");
	if (c.active === void 0) return l("pillNoOne");
	let d = c.active;
	return l("pillBand", {
		n: d + 1,
		from: u.fmt(d * e.size_m),
		to: u.fmt((d + 1) * e.size_m),
		unit: u.unit
	});
}
// src/styles.ts
var it = [a(Be), o`
    :host {
      --bg: #160b29;
      --card: #22143d;
      --line: #534ab7;
      --line-2: #7f77dd;
      --text: #eeedfe;
      --muted: #afa9ec;
      --soft: #cecbf6;
      --accent: #a855f7;
      display: block;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    main { max-width: 440px; margin: 0 auto; padding: 20px 16px calc(28px + env(safe-area-inset-bottom)); box-sizing: border-box; }
    .center { min-height: 70vh; display: grid; place-items: center; }
    .card { box-sizing: border-box; background: var(--card); border: 0.5px solid var(--line); border-radius: 16px; padding: 14px 16px; margin-bottom: 12px; }
    h1 { margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.4px; }
    h2 { margin: 0; font-size: 17px; font-weight: 600; }
    p { margin: 0; }
    .muted { color: var(--muted); font-size: 13px; line-height: 1.5; }
    .err { color: #f7c1c1; font-size: 13px; margin-top: 8px; }

    .title { font-size: 44px; margin: 0; }
    .ver { text-align: center; font-size: 11px; color: var(--muted); opacity: 0.7; margin-top: 8px; }
    .report { text-align: center; font-size: 12px; margin-top: 6px; }
    .report a { color: var(--soft); text-decoration: underline; text-underline-offset: 2px; }
    .report a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }
    .pill-row { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 4px 0 8px; flex-wrap: nowrap; }
    .pill-row .pill { white-space: nowrap; padding: 7px 14px; }
    .pill-row .pill { margin: 0; }
    .editbtn { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; padding: 7px 14px; border-radius: 999px; min-height: 36px; }
    .editbtn svg { width: 16px; height: 16px; }
    .chips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 12px; }
    .chip { min-height: 52px; padding: 6px 2px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; font: inherit; }
    .chip strong { font-size: 17px; line-height: 1.1; }
    .chip span { font-size: 11px; opacity: 0.85; }
    .chip.on { background: #5b4a86; color: #fff; border: 1.5px solid var(--line-2); }
    .chip.off { background: transparent; color: var(--muted); border: 1.5px dashed var(--muted); }
    .chip.sel { outline: 2px solid #f5d0fe; outline-offset: 1px; }
    .chip-unit { text-align: right; font-size: 11px; color: var(--muted); margin: 4px 2px 0; }
    .pending { text-align: center; max-width: 320px; }
    .fan .sel { fill: #f5d0fe; stroke: #fff; stroke-width: 1; }
    .fan .sel-off { fill: transparent; stroke-dasharray: 3 2; stroke-width: 1.4; }
    .fan .sel-glow { fill: none; stroke: #f5d0fe; stroke-opacity: 0.35; stroke-width: 6; }
    .edit-actions { display: grid; grid-template-columns: 1fr 1fr 1.3fr; gap: 8px; margin-top: 12px; }
    .edit-actions button { min-height: 46px; margin: 0; }
    .primary:disabled { opacity: 0.45; cursor: default; }
    .fan svg.editing .on { fill-opacity: 0.8; stroke-opacity: 0.8; }
    .footmark { display: flex; justify-content: center; margin-top: 28px; opacity: 0.9; }
    header { position: relative; display: flex; justify-content: center; align-items: center; margin: 4px 0 18px; min-height: 48px; }
    .menu { position: absolute; left: -4px; top: 50%; margin-top: -22px; width: 44px; height: 44px; padding: 0; display: grid; place-items: center; background: transparent; border: none; color: var(--soft); border-radius: 50%; }
    .menu svg { width: 24px; height: 24px; }
    .menu:focus-visible { outline: 2px solid var(--accent); }
    .sensor { display: block; margin-bottom: 14px; }
    .sensor-label { display: block; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin: 0 0 6px 2px; }
    .select-wrap { position: relative; display: block; }
    .picker { -webkit-appearance: none; appearance: none; box-sizing: border-box; width: 100%; min-height: 52px; background: var(--card); color: var(--text); border: 1.5px solid var(--line-2); border-radius: 14px; padding: 12px 48px 12px 16px; font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; }
    .picker:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .picker.single { display: flex; align-items: center; cursor: default; }
    .picker-detail { display: block; margin: 6px 0 0 4px; font-size: 13px; color: var(--muted); }
    .chev { position: absolute; right: 16px; top: 50%; width: 22px; height: 22px; margin-top: -11px; color: var(--soft); pointer-events: none; }
    .batt { margin-top: 2px; }
    .supported { margin: 8px 0 0; padding-left: 20px; font-size: 14px; line-height: 1.6; }

    button { font: inherit; cursor: pointer; border-radius: 12px; padding: 12px 16px; }
    .primary { background: #7f77dd; color: #fff; border: none; font-weight: 600; margin-top: 8px; }
    .ghost { background: var(--card); color: var(--text); border: 0.5px solid var(--line-2); }

    .status { display: flex; align-items: center; gap: 12px; }
    .status .icon { width: 44px; height: 44px; border-radius: 12px; background: #3c3489; display: grid; place-items: center; color: var(--soft); font-size: 18px; flex-shrink: 0; }
    .status.present { border-color: var(--accent); }
    .status.present .icon { background: var(--accent); color: #fff; }

    .pill { width: fit-content; margin: 4px auto 8px; border: 0.5px solid var(--line-2); border-radius: 999px; padding: 7px 16px; font-size: 14px; font-weight: 600; color: var(--soft); background: var(--card); }

    .fan svg { width: 100%; display: block; }
    .fan .on { fill: #5b4a86; fill-opacity: 0.55; stroke: var(--line-2); stroke-opacity: 0.5; stroke-width: 0.5; }
    .fan .on.present { fill: #7c5cc4; fill-opacity: 0.75; }
    .fan .off { fill: var(--bg); stroke: var(--muted); stroke-opacity: 0.5; stroke-width: 0.6; stroke-dasharray: 3 2; }
    .fan .active { fill: var(--accent); stroke: #e9d5ff; stroke-width: 0.8; }
    .fan .glow2 { fill: none; stroke: var(--accent); stroke-opacity: 0.35; stroke-width: 5; }
    .fan .lost { fill: #c2410c; stroke: #fdba74; stroke-width: 0.8; }
    .fan .off-lost { fill-opacity: 0.55; stroke-dasharray: 3 2; }
    .fan .lost-glow { fill: none; stroke: #ea580c; stroke-opacity: 0.3; stroke-width: 7; }
    .fan .glow3 { fill: none; stroke: var(--accent); stroke-opacity: 0.18; stroke-width: 10; }
    .fan .lbl { font-size: 11px; fill: var(--soft); }
    .fan .dot { fill: var(--muted); }
    .fan .halo { fill: var(--line-2); opacity: 0.25; }

    .legend { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; font-size: 12px; color: var(--soft); margin: 8px 0 4px; }
    .sw { display: inline-block; width: 11px; height: 11px; border-radius: 3px; vertical-align: -1px; }
    .sw.present { background: #7c5cc4; }
    .sw.on { background: #5b4a86; }
    .sw.here { background: var(--accent); }
    .sw.lost { background: #c2410c; }
    .sw.off { border: 1px dashed var(--muted); }
    .note { text-align: center; font-size: 12px; color: var(--muted); margin-bottom: 14px; }
    .aim-row { display: flex; align-items: center; gap: 12px; justify-content: space-between; }
    .switch { width: 54px; height: 32px; border-radius: 16px; background: #3c3489; border: none; padding: 0; position: relative; flex-shrink: 0; }
    .switch i { position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%; background: var(--text); transition: left 0.2s; }
    .switch.on { background: var(--accent); }
    .switch.on i { left: 26px; }
    .switch:disabled { opacity: 0.4; }
    .switch:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .aim-state { margin-top: 12px; padding: 10px 12px; border-radius: 12px; display: flex; flex-direction: column; gap: 2px; font-size: 13px; line-height: 1.45; }
    .aim-state strong { font-size: 15px; }
    .aim-state.wait { background: #3c3489; color: var(--soft); }
    .aim-state.live { background: #4c1d95; color: #ede9fe; }
    .aim-note { margin-top: 8px; }
    .aim-state .still { margin-top: 6px; }
    .aim-state .send-again { align-self: flex-start; margin-top: 8px; }
    .notice h2 { margin-bottom: 6px; }
    .notice p { margin: 6px 0; font-size: 14px; line-height: 1.45; }
    .notice p strong { display: block; font-size: 13px; }
    .notice.warn { border-color: #ea580c; }
    .notice p.warn strong { color: #fdba74; }
    .notice p.hint strong { color: var(--muted); }
    .notice .dismiss { margin-top: 6px; }
    .unsupported { margin: 8px 0 12px; padding-left: 20px; font-size: 14px; line-height: 1.5; }
    .region-grid { display: grid; grid-template-columns: repeat(var(--cols, 4), minmax(0, 1fr)); gap: 6px; margin: 12px 0 8px; }
    .region-grid .cell { min-height: 44px; padding: 6px 2px; border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; text-align: center; font-size: 12px; color: var(--muted); background: var(--bg); border: 1px dashed var(--line); transition: background 0.2s, border-color 0.2s; }
    .region-grid .cell small { font-size: 10px; opacity: 0.9; }
    .region-grid .cell.in-region { background: #5b4a86; color: var(--text); border: 1px solid var(--line-2); }
    .region-grid .cell.occupied { background: var(--accent); color: #fff; border: 1px solid #e9d5ff; box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.3); }
    .pill.hot { border-color: var(--accent); color: #f3e8ff; }
    .pill.lost { border-color: #ea580c; color: #fed7aa; background: #3a1708; }

  `];
// src/regions.ts
function at(e, t) {
	if (!Number.isInteger(e.region_id) || e.region_id < 1 || e.region_id > t.max_regions || !Array.isArray(e.zones)) return !1;
	let n = /* @__PURE__ */ new Set();
	for (let r of e.zones) {
		if (!r || !Number.isInteger(r.x) || !Number.isInteger(r.y) || r.x < 1 || r.x > t.columns || r.y < 1 || r.y > t.rows) return !1;
		let e = `${r.x},${r.y}`;
		if (n.has(e)) return !1;
		n.add(e);
	}
	return !0;
}
function ot(e, t, n) {
	return n.filter((n) => n.zones.some((n) => n.x === e && n.y === t)).map((e) => e.region_id).sort((e, t) => e - t);
}
function st(e, t) {
	if (!e.trim()) return [];
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i of e.split(/;|\n|\|/)) {
		let e = i.trim().match(/^(\d+):\s*(.+?)\s*\(\d+ zones?\)$/);
		if (!e) return [];
		let a = Number(e[1]), o = [];
		for (let n of e[2].split(/,\s*/)) {
			let e = n.trim().match(/^y(\d+)=x(\d+)(?:-(\d+))?$/);
			if (!e) return [];
			let r = Number(e[1]), i = Number(e[2]), a = e[3] ? Number(e[3]) : i;
			if (a < i || a - i >= t.columns) return [];
			for (let e = i; e <= a; e++) o.push({
				x: e,
				y: r
			});
		}
		let s = {
			region_id: a,
			zones: o
		};
		if (r.has(a) || !at(s, t)) return [];
		r.add(a), n.push(s);
	}
	return n;
}
// src/regions-view.ts
function ct({ spec: e, regions: t, occupied: n, live: r, t: i = ke }) {
	let a = Array.from({ length: e.columns * e.rows }, (a, o) => {
		let s = o % e.columns + 1, c = Math.floor(o / e.columns) + 1, l = ot(s, c, t), u = r && l.some((e) => n.has(e));
		return I`<div
      class=${[
			"cell",
			l.length ? "in-region" : "",
			u ? "occupied" : ""
		].filter(Boolean).join(" ")}
      title="X${s}, Y${c}"
      data-region-cell="X${s}Y${c}"
      data-regions=${l.join(",")}
      data-occupied=${String(u)}
    >
      <span>X${s} Y${c}</span>
      ${l.length ? I`<small>${i("region", { ids: l.join(", ") })}</small>` : z}
    </div>`;
	});
	return I`<div
    class="region-grid"
    style="--cols: ${e.columns}"
    role="group"
    aria-label=${i("gridAria", {
		cols: e.columns,
		rows: e.rows
	})}
  >${a}</div>`;
}
// src/region-occupancy.ts
function lt(e, t, n) {
	let r = e ?? {
		lastEvent: "",
		occupied: /* @__PURE__ */ new Set()
	};
	if (!t || !t.state || t.state === "unknown" || t.state === "unavailable") return r;
	if (!e) return {
		lastEvent: t.state,
		occupied: /* @__PURE__ */ new Set()
	};
	if (r.lastEvent === t.state) return r;
	let i = t.attributes.event_type, a = Number(t.attributes.region);
	if (!Number.isInteger(a) || a < 1 || a > n) return r;
	let o = i === "region_occupied" || i === "region_enter";
	if (!o && i !== "region_unoccupied" && i !== "region_leave") return r;
	let s = new Set(r.occupied);
	return o ? s.add(a) : s.delete(a), {
		lastEvent: t.state,
		occupied: s
	};
}
// src/setup-checks.ts
var ut = /* @__PURE__ */ new Set([
	"",
	"unknown",
	"unavailable"
]);
function dt(e, t, n) {
	let r = [];
	for (let i of e.setup ?? []) {
		if (!i || !Array.isArray(i.ok) || typeof i.message != "string") continue;
		let e = t[i.role], a = e ? n[e]?.state : void 0;
		a === void 0 || ut.has(a.trim().toLowerCase()) || i.ok.some((e) => String(e).toLowerCase() === a.trim().toLowerCase()) || r.push({
			role: i.role,
			level: i.level === "hint" ? "hint" : "warn",
			message: i.message
		});
	}
	return r.sort((e, t) => e.level === t.level ? 0 : e.level === "warn" ? -1 : 1);
}
function ft(e) {
	let t = e.suffix.replace(/^_/, "").replace(/_/g, " ");
	return t.charAt(0).toUpperCase() + t.slice(1);
}
function pt(e, t) {
	return ["track", "distance"].filter((n) => e.entities[n] && !t[n]).map((t) => ft(e.entities[t]));
}
function mt(e, t, n, r) {
	return r || e === null || t === void 0 ? !1 : e !== n && t === n;
}
function ht(e, t) {
	let n = t === void 0 || ut.has(t.trim().toLowerCase()) ? NaN : Number(t);
	return Number.isFinite(n) ? {
		store: n,
		dropped: e !== null && n < e
	} : {
		store: e,
		dropped: !1
	};
}
// src/panel.ts
var gt = "blip.sensor", _t = (e) => `blip.saved_bands.${e}`, vt = (e) => `blip.outages.${e}`, Q = (e) => `blip.reset_seen.${e}`, yt = 30, bt = 15e3, xt = {
	zigbee2mqtt: "Zigbee2MQTT",
	zha: "ZHA",
	matter: "Matter"
}, St = {
	zha: "ZHA",
	matter: "Matter",
	homekit_controller: "HomeKit",
	deconz: "deCONZ",
	mqtt: "Zigbee2MQTT"
}, Ct = "https://github.com/blip-ha/blip/issues/new";
function wt(e, t, n, r) {
	let i = new URLSearchParams({
		template: "bug_report.yml",
		blip: `v${e}`
	});
	if (t && i.set("ha", t), n) {
		let e = n.profile.name, t = r && !e.toLowerCase().includes(r.toLowerCase()) ? `${e} (${r})` : e;
		i.set("sensor", `${t} via ${xt[n.profile.integration]}`);
	}
	return `${Ct}?${i}`;
}
var $ = {
	get: (e) => {
		try {
			return localStorage.getItem(e);
		} catch {
			return null;
		}
	},
	set: (e, t) => {
		try {
			localStorage.setItem(e, t);
		} catch {}
	},
	remove: (e) => {
		try {
			localStorage.removeItem(e);
		} catch {}
	},
	num: (e) => {
		let t = $.get(e), n = t === null ? NaN : Number(t);
		return Number.isFinite(n) ? n : null;
	}
}, Tt = class extends K {
	static {
		this.properties = {
			hass: { attribute: !1 },
			narrow: { type: Boolean },
			selected: { state: !0 },
			aimOn: { state: !0 },
			regionTestOn: { state: !0 },
			draft: { state: !0 },
			sel: { state: !0 },
			pendingMask: { state: !0 },
			saveError: { state: !0 },
			aimStart: { state: !0 },
			now: { state: !0 }
		};
	}
	static {
		this.styles = it;
	}
	constructor() {
		super(), this.sensors = [], this.fp1Regions = /* @__PURE__ */ new Map(), this.fp1Occupancy = /* @__PURE__ */ new Map(), this.sensorsKey = "", this.t = ke, this.units = Ae, this.langKey = "", this.arrivals = /* @__PURE__ */ new Map(), this.lastWake = 0, this.lastPress = 0, this.narrow = !1, this.selected = "", this.aimOn = !1, this.regionTestOn = !1, this.draft = null, this.sel = 0, this.pendingMask = null, this.saveError = "", this.aimStart = 0, this.now = Date.now();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAim();
	}
	willUpdate(e) {
		e.has("hass") && this.hass ? (this.refreshLocale(), this.refreshSensors(), this.refreshFp1Regions(), this.refreshFp1Occupancy(), this.checkSaveConfirmed(), this.checkOutages(), this.trackArrivals(), this.checkWake()) : e.has("now") && this.hass && this.checkWake();
	}
	checkSaveConfirmed() {
		if (this.pendingMask === null) return;
		let e = this.current(), t = e?.entities.range ? this.hass.states[e.entities.range]?.state : void 0;
		t !== void 0 && t !== "" && Number(t) === this.pendingMask && ($.set(_t(e.key), String(this.pendingMask)), this.pendingMask = null, this.aimOn && this.rearmTrack());
	}
	refreshLocale() {
		let e = Ee(this.hass.locale?.language ?? this.hass.language);
		e !== this.langKey && (this.langKey = e, this.t = De(e)), this.units = Me(this.hass.config?.unit_system?.length);
	}
	checkOutages() {
		let e = this.current(), t = e?.entities.outages;
		if (!e || !t) return;
		let { store: n, dropped: r } = ht($.num(vt(e.key)), this.hass.states[t]?.state);
		n !== null && $.set(vt(e.key), String(n)), r && $.set(Q(e.key), "1");
	}
	checkWake() {
		let e = this.current();
		if (!this.aimOn || !e?.entities.track || e.entities.distance && this.arrivedAt(e.entities.distance) >= this.aimStart) return;
		let t = 0;
		for (let [n, r] of Object.entries(e.entities)) n !== "track" && r && (t = Math.max(t, this.arrivedAt(r)));
		t <= Math.max(this.aimStart, this.lastWake) || Date.now() - this.lastPress < bt || (this.lastWake = t, this.pressTrack());
	}
	trackArrivals() {
		let e = this.current();
		if (e) for (let t of Object.values(e.entities)) {
			let e = t ? this.hass.states[t] : void 0;
			if (!t || !e) continue;
			let n = this.arrivals.get(t);
			n ? n.stamp !== e.last_updated && this.arrivals.set(t, {
				stamp: e.last_updated,
				at: Date.now()
			}) : this.arrivals.set(t, {
				stamp: e.last_updated,
				at: 0
			});
		}
	}
	arrivedAt(e) {
		return this.arrivals.get(e)?.at ?? 0;
	}
	refreshSensors() {
		let e = this.hass, t = Object.keys(e.states).length + "";
		if ((this.registries?.[0] !== e.entities || this.registries?.[1] !== e.devices || t !== this.sensorsKey) && (this.registries = [e.entities, e.devices], this.sensorsKey = t, this.sensors = qe(e, tt), !this.sensors.some((e) => e.key === this.selected))) {
			let e = $.get(gt);
			this.selected = this.sensors.find((t) => t.key === e)?.key ?? this.sensors[0]?.key ?? "";
		}
	}
	refreshFp1Regions() {
		for (let e of this.sensors) {
			let t = e.profile.regions, n = e.entities.configured_regions;
			if (e.profile.mode !== "regions" || !t || !n) continue;
			let r = this.hass.states[n]?.state;
			r !== void 0 && this.fp1Regions.set(e.key, st(r, t));
		}
	}
	refreshFp1Occupancy() {
		if (this.hass) for (let e of this.sensors) {
			if (e.profile.mode !== "regions" || !e.profile.regions) continue;
			let t = e.entities.presence, n = t ? this.hass.states[t]?.state : void 0, r = e.entities.action, i = r ? this.hass.states[r] : void 0;
			if (n !== "on" && n !== "off" || !i) {
				this.fp1Occupancy.delete(e.key);
				continue;
			}
			let a = lt(this.fp1Occupancy.get(e.key), i, e.profile.regions.max_regions);
			this.fp1Occupancy.set(e.key, a);
		}
	}
	toggleRegionTest() {
		let e = this.current();
		if (e && e.profile.mode === "regions" && (this.regionTestOn = !this.regionTestOn, this.regionTestOn)) {
			let t = e.entities.action, n = t ? this.hass?.states[t] : void 0;
			this.fp1Occupancy.set(e.key, {
				lastEvent: n?.state ?? "",
				occupied: /* @__PURE__ */ new Set()
			});
		}
	}
	current() {
		return this.sensors.find((e) => e.key === this.selected);
	}
	call(e, t, n) {
		return this.hass.callService(e, t, n);
	}
	pressTrack() {
		let e = this.current();
		this.hass && e?.entities.track && (this.lastPress = Date.now(), this.call("button", "press", { entity_id: e.entities.track }).catch(() => {}));
	}
	rearmTrack() {
		window.clearInterval(this.rearm), this.pressTrack();
		let e = this.current()?.profile.behavior.track_rearm_min ?? 10;
		this.rearm = window.setInterval(() => this.pressTrack(), e * 60 * 1e3);
	}
	startAim() {
		this.aimOn = !0, this.aimStart = Date.now(), this.now = this.aimStart, this.lastWake = 0, this.rearmTrack(), this.clock = window.setInterval(() => this.now = Date.now(), 250);
	}
	stopAim() {
		this.aimOn = !1, window.clearInterval(this.rearm), window.clearInterval(this.clock);
	}
	toggleAim() {
		this.aimOn ? this.stopAim() : this.startAim();
	}
	startEdit(e) {
		this.draft = [...e], this.sel = 0, this.saveError = "";
	}
	cancelEdit() {
		this.draft = null, this.saveError = "";
	}
	onCancel() {
		this.cancelEdit(), this.aimOn && this.pressTrack();
	}
	toggleBand(e) {
		if (!this.draft) return;
		let t = [...this.draft];
		t[e] = !t[e], this.draft = t;
	}
	async saveBands() {
		let e = this.current();
		if (!this.hass || !e || !this.draft) return;
		if (!this.draft.some(Boolean)) {
			this.saveError = this.t("oneBand");
			return;
		}
		let t = Y(this.draft);
		try {
			await this.call("number", "set_value", {
				entity_id: e.entities.range,
				value: t
			}), this.pendingMask = t, this.draft = null, this.saveError = "";
		} catch {
			this.saveError = this.t("saveFailed");
		}
	}
	sendAgain() {
		this.rearmTrack();
	}
	dismissReset() {
		let e = this.current();
		e && ($.remove(_t(e.key)), $.remove(Q(e.key)), this.requestUpdate());
	}
	pick(e) {
		this.stopAim(), this.regionTestOn = !1, this.cancelEdit(), this.pendingMask = null, this.selected = e.target.value, $.set(gt, this.selected);
	}
	toggleMenu() {
		this.dispatchEvent(new Event("hass-toggle-menu", {
			bubbles: !0,
			composed: !0
		}));
	}
	renderHeader() {
		return I`<header>
      ${this.narrow ? I`<button class="menu" aria-label=${this.t("openSidebar")} @click=${this.toggleMenu}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" fill="currentColor" /></svg>
          </button>` : z}
      <h1 class="title">${ze()}</h1>
    </header>`;
	}
	renderPicker(e) {
		let t = e.detail ? I`<span class="picker-detail">${e.detail}</span>` : z;
		return this.sensors.length < 2 ? I`<span class="picker single">${e.name}</span>${t}` : I`<span class="select-wrap">
        <select class="picker" .value=${e.key} @change=${this.pick}>
          ${this.sensors.map((t) => I`<option value=${t.key} ?selected=${t.key === e.key}>${t.detail ? `${t.name} · ${t.detail}` : t.name}</option>`)}
        </select>
        <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </span>
      ${t}`;
	}
	renderUnsupported() {
		let e = Qe(this.hass, tt, this.sensors);
		return e.length ? I`<ul class="unsupported">
      ${e.map((e) => {
			let t = e.integration ? St[e.integration] ?? e.integration : void 0;
			return I`<li>${t && e.integration !== "mqtt" ? this.t("foundOn", {
				name: e.name,
				model: e.profile.name,
				integration: t
			}) : this.t("foundNoEntities", {
				name: e.name,
				model: e.profile.name
			})}</li>`;
		})}
    </ul>` : z;
	}
	renderFooter() {
		let e = this.current(), t = e ? this.hass?.devices?.[e.key]?.model : void 0;
		return I`<div class="footmark">${Le(44, "blip")}</div>
      <p class="ver">v${"0.6.0"}</p>
      <p class="report"><a href=${wt("0.6.0", this.hass?.config?.version, e, t)} target="_blank" rel="noopener noreferrer">${this.t("reportProblem")}</a></p>`;
	}
	render() {
		if (!this.hass) return I`<main>${this.renderHeader()}<div class="card"><p class="muted">${this.t("connecting")}</p></div></main>`;
		let e = this.current();
		return e ? e.profile.mode === "regions" ? this.renderRegions(e) : this.renderSensor(e) : I`<main>
        ${this.renderHeader()}
        <div class="card">
          <h2>${this.t("noSensor")}</h2>
          ${this.renderUnsupported()}
          <p class="muted">${this.t("worksWith")}</p>
          <ul class="supported">
            ${tt.map((e) => I`<li>${e.name} <span class="muted">(${xt[e.integration]})</span></li>`)}
          </ul>
        </div>
        ${this.renderFooter()}
      </main>`;
	}
	renderRegions(e) {
		let t = e.profile.regions, n = e.entities.presence ? this.hass.states[e.entities.presence]?.state : void 0, r = n === "on", i = n !== "on" && n !== "off", a = i ? /* @__PURE__ */ new Set() : this.fp1Occupancy.get(e.key)?.occupied ?? /* @__PURE__ */ new Set();
		return I`<main>
      ${this.renderHeader()}
      <label class="sensor">
        <span class="sensor-label">${this.t("sensor")}</span>
        ${this.renderPicker(e)}
      </label>
      <section class="card">
        <p class="muted">${e.profile.name} · Regions</p>
      </section>
      <section class="card aim">
        <div class="aim-row">
          <div>
            <h2>${this.t("aimTest")}</h2>
            <p class="muted">${this.t("aimRegions")}</p>
          </div>
          <button
            class="switch ${this.regionTestOn ? "on" : ""}"
            role="switch"
            aria-checked=${this.regionTestOn ? "true" : "false"}
            aria-label=${this.t("aimTest")}
            ?disabled=${i}
            @click=${this.toggleRegionTest}
          ><i></i></button>
        </div>
        ${e.profile.entities.action && !e.entities.action ? I`<p class="muted aim-note">${this.t("noEvents")}</p>` : z}
        ${this.regionTestOn ? I`<div class="aim-state live">
              <strong>${this.t("coverageActive")}</strong>
              <span>${this.t("activeRegions", { list: [...a].sort((e, t) => e - t).join(", ") || this.t("none") })}</span>
            </div>` : z}
      </section>
      <section class="card">
        <h2>${this.t("detectionGrid")}</h2>
        <p class="muted">${this.t("sensorPosition")}</p>
        ${ct({
			spec: t,
			regions: this.fp1Regions.get(e.key) ?? [],
			occupied: a,
			live: this.regionTestOn,
			t: this.t
		})}
        <p class="muted">${this.t("gridInfo", {
			cols: t.columns,
			rows: t.rows,
			max: t.max_regions
		})}</p>
        <p class="muted">${this.t("gridLit")}</p>
      </section>
      <section class="card status ${i ? "" : r ? "present" : ""}">
        <div class="icon" aria-hidden="true">${r ? "●" : "○"}</div>
        <div>
          <h2>${i ? this.t("offline") : r ? this.t("presenceDetected") : this.t("noPresence")}</h2>
          <p class="muted">${this.t("mmwave", { state: i ? this.t("unavailable") : r ? this.t("on") : this.t("off") })}</p>
        </div>
      </section>
      ${this.renderFooter()}
    </main>`;
	}
	renderSensor(e) {
		let { profile: t } = e, n = t.band, r = e.entities, i = (e) => e ? this.hass.states[e] : void 0, a = i(r.range)?.state, o = Number(a), s = a !== void 0 && a !== "" && !Number.isNaN(o), c = s ? J(o, n.count) : Array(n.count).fill(!0), l = this.draft !== null, u = l ? this.draft : this.pendingMask === null ? c : J(this.pendingMask, n.count), d = l ? this.draft.filter(Boolean).length : 0, f = l && Y(this.draft) !== Y(c), p = c.filter(Boolean).length, m = i(r.presence)?.state === "on", h = i(r.pir)?.state === "on", g = i(r.battery)?.state, _ = i(r.presence)?.state === "unavailable", ee = (c.lastIndexOf(!0) + 1) * n.size_m, v = this.t, y = this.units, b = dt(t, r, this.hass.states).map((e) => {
			let n = `setup.${t.id}.${e.role}`;
			return Oe(n) ? {
				...e,
				message: v(n)
			} : e;
		}), x = Y(Array(n.count).fill(!0)), S = $.num(_t(e.key)), C = mt(S, s ? o : void 0, x, this.pendingMask !== null), w = $.get(Q(e.key)) === "1", T = pt(t, r), te = t.entities.distance ? ft(t.entities.distance) : "distance", E = i(r.distance), D = Number(E?.state), O = nt({
			band: n,
			lostMs: (t.behavior.lost_after_s ?? 3) * 1e3,
			aimOn: this.aimOn,
			aimStart: this.aimStart,
			now: this.now,
			presence: m,
			enabled: c,
			distance: E && !Number.isNaN(D) ? {
				meters: D,
				seenAt: this.arrivedAt(r.distance)
			} : void 0
		}), { live: ne, active: k, lost: A, waitedS: j } = O, M = rt({
			band: n,
			editing: l,
			draftOn: d,
			pending: this.pendingMask !== null,
			aimOn: this.aimOn,
			known: s,
			onCount: p,
			maxM: ee,
			t: v,
			units: y,
			view: O
		});
		return I`<main>
      ${this.renderHeader()}

      <label class="sensor">
        <span class="sensor-label">${this.t("sensor")}</span>
        ${this.renderPicker(e)}
      </label>

      <section class="card status ${_ ? "" : m ? "present" : ""}">
        <div class="icon" aria-hidden="true">${m ? "●" : "○"}</div>
        <div>
          <h2>${v(_ ? "offline" : m ? "someoneHere" : "noOne")}</h2>
          <p class="muted">${v("mmwavePir", {
			mm: v(m ? "on" : "off"),
			pir: v(h ? "on" : "off")
		})}</p>
          ${g === void 0 ? z : I`<p class="muted batt">${v("battery", { pct: g })}</p>`}
        </div>
      </section>

      ${C || w ? I`<section class="card notice warn reset" role="alert">
            <h2>${v("looksReset")}</h2>
            ${C ? I`<p>${v("resetBands", {
			count: n.count,
			saved: J(S, n.count).filter(Boolean).length
		})}</p>` : z}
            ${w ? I`<p>${v("resetOutages")}</p>` : z}
            <button class="ghost dismiss" @click=${this.dismissReset}>${v("dismiss")}</button>
          </section>` : z}

      ${b.length ? I`<section class="card notice setup">
            <h2>${v("sensorSetup")}</h2>
            ${b.map((e) => I`<p class="${e.level}"><strong>${e.level === "warn" ? v("needsChange") : v("tip")}</strong> ${e.message}</p>`)}
          </section>` : z}

      <section class="card aim">
        <div class="aim-row">
          <div>
            <h2>${this.t("aimTest")}</h2>
            <p class="muted">${v("aimBands")}</p>
          </div>
          <button
            class="switch ${this.aimOn ? "on" : ""}"
            role="switch"
            aria-checked=${this.aimOn ? "true" : "false"}
            aria-label=${this.t("aimTest")}
            ?disabled=${!r.track || !r.distance}
            @click=${this.toggleAim}
          ><i></i></button>
        </div>
        ${!r.track || !r.distance ? I`<p class="muted aim-note">${T.length ? v(T.length > 1 ? "missingMany" : "missingOne", { names: T.join(` ${v("and")} `) }) : v("noTracking")}</p>` : this.aimOn ? ne ? I`<div class="aim-state live"><strong>${v("coverageActive")}</strong><span>${v("bandLights")}</span></div>` : I`<div class="aim-state wait">
                  ${t.behavior.sleepy ? I`<strong>${v("tapButton")}</strong><span>${v("tapHint", { s: j })}</span>` : I`<strong>${v("waiting")}</strong><span>${v("seconds", { s: j })}</span>`}
                  ${j >= yt ? I`<span class="still">${v("stillNothing", { entity: te })}</span>
                        <button class="ghost send-again" @click=${this.sendAgain}>${v("sendAgain")}</button>` : z}
                </div>` : z}
      </section>

      <div class="pill-row">
        <div class="pill ${A ? "lost" : k === void 0 ? "" : "hot"}" role="status">${M}</div>
        ${l ? z : I`<button class="ghost editbtn" @click=${() => this.startEdit(this.pendingMask === null ? c : J(this.pendingMask, n.count))}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="7" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>
              ${v("editBands")}
            </button>`}
      </div>
      ${this.pendingMask !== null && !l ? I`<p class="muted pending">${v("savedPending")}</p>` : z}

      <div class="fan">${Se({
			band: n,
			angleDeg: t.field_of_view.angle_deg,
			enabled: u,
			presence: !1,
			active: l ? void 0 : k,
			lost: !l && !!A,
			editing: l,
			selected: this.sel,
			metric: y.metric,
			ariaLabel: v("fanAria", { count: n.count })
		})}</div>

      <div class="legend">
        <span><i class="sw here"></i> ${v("legendHere")}</span><span><i class="sw lost"></i> ${v("legendLost")}</span>
        <span><i class="sw on"></i> ${v("legendOn")}</span>
        <span><i class="sw off"></i> ${v("legendOff")}</span>
      </div>
      <p class="note">${v("outline", { deg: t.field_of_view.angle_deg })}</p>

      ${l ? I`<section class="card edit">
            <h2>${v("editBands")}</h2>
            <p class="muted">${v("editHelp")}</p>
            <div class="chips">
              ${this.draft.map((e, t) => I`<button
                  class="chip ${e ? "on" : "off"} ${t === this.sel ? "sel" : ""}"
                  aria-pressed=${e ? "true" : "false"}
                  aria-label=${v("bandAria", {
			n: t + 1,
			from: y.fmt(t * n.size_m),
			to: y.fmt((t + 1) * n.size_m),
			unitLong: v(y.metric ? "meters" : "feet"),
			state: v(e ? "on" : "off")
		})}
                  @click=${() => {
			this.sel = t, this.toggleBand(t);
		}}
                >
                  <strong>${t + 1}</strong>
                  <span>${y.fmt(t * n.size_m)}–${y.fmt((t + 1) * n.size_m)}</span>
                </button>`)}
            </div>
            <p class="chip-unit">${v("distancesIn", { unitLong: v(y.metric ? "meters" : "feet") })}</p>
            <div class="edit-actions">
              <button class="ghost" @click=${() => this.draft = Array(n.count).fill(!0)}>${v("allOn")}</button>
              <button class="ghost" @click=${this.onCancel}>${v("cancel")}</button>
              <button class="primary" ?disabled=${!f} @click=${this.saveBands}>${v("save")}</button>
            </div>
            ${this.saveError ? I`<p class="err">${this.saveError}</p>` : z}
          </section>` : z}

      ${this.renderFooter()}
    </main>`;
	}
};
customElements.get("blip-panel") || customElements.define("blip-panel", Tt);
export { Tt as BlipPanel, wt as reportUrl };
