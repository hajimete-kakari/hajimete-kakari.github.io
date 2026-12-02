(function () {
  var DEMO = location.search.indexOf("demo") >= 0;
  if (location.search.indexOf("mihon") >= 0) document.body.className = "mihon";
  var N = 4;
  function $(id) { return document.getElementById(id); }
  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  function num(id) { var v = String($(id).value).replace(/[,，円\s]/g, ""); if (v === "") return null; var n = Number(v); return isFinite(n) && n >= 0 ? Math.floor(n) : NaN; }
  function tax(a) { return a <= 1000000 ? Math.floor(a * 0.1021) : Math.floor((a - 1000000) * 0.2042 + 102100); }
  function box(k, v, s, no) {
    var el = document.createElement("div"); el.className = "big" + (no ? " no" : "");
    el.innerHTML = '<div class="k"></div><div class="v"></div><div class="s"></div>';
    el.querySelector(".k").textContent = k; el.querySelector(".v").textContent = v; el.querySelector(".s").textContent = s;
    $("sum").appendChild(el);
  }
  function li(t) { var e = document.createElement("li"); e.textContent = t; $("todo").appendChild(e); }

  var h = "";
  for (var i = 1; i <= N; i++) {
    h += '<div class="row"><div class="t">支払い ' + i + '</div>' +
      '<label class="f" for="na' + i + '">支払った会社<span class="hint">メモ用。空けてもよい</span></label><input type="text" id="na' + i + '">' +
      '<label class="f" for="ho' + i + '">報酬の額（円）<span class="hint">消費税を分けていないときは税込みの額</span></label><input type="number" inputmode="numeric" min="0" id="ho' + i + '">' +
      '<label class="f" for="sh' + i + '">消費税の額（円）<span class="hint">分けて書いたときだけ。なければ空けたまま</span></label><input type="number" inputmode="numeric" min="0" id="sh' + i + '">' +
      '<label class="f" for="ny' + i + '">実際に入金された額（円）<span class="hint">わかれば。振込手数料が引かれていたら、その分を足した額</span></label><input type="number" inputmode="numeric" min="0" id="ny' + i + '"></div>';
  }
  $("rows").innerHTML = h;

  function make() {
    $("sum").innerHTML = ""; $("todo").innerHTML = ""; $("result").hidden = true;
    var hiki = $("hiki").value, bun = $("zei").value === "bun";
    var rows = [], memo = [], ng = [], bad = false;
    for (var i = 1; i <= N; i++) {
      var ho = num("ho" + i), sh = num("sh" + i), ny = num("ny" + i);
      if (ho === null) continue;
      if (isNaN(ho) || isNaN(sh) || isNaN(ny)) { bad = true; continue; }
      var name = $("na" + i).value.trim() || ("支払い" + i + "の会社");
      var shv = sh || 0, seikyu = ho + shv;
      var a = bun ? ho : seikyu;
      var t = tax(a);
      rows.push({ name: name, ho: ho, sh: shv, seikyu: seikyu, a: a, t: t, ny: ny });
    }
    if (bad) { alert("額は数字だけで入れてください"); return false; }
    if (!rows.length) { alert("報酬の額を1つ以上入れてください"); return false; }

    if (hiki === "no") {
      box("引かれた税金", "源泉徴収されていない報酬です", "引かれていないので、確定申告で戻る「源泉徴収税額」はありません。収入として申告するかは、1年分の所得で決まります。", true);
    }
    var totT = 0, totS = 0, byName = {}, order = [];
    rows.forEach(function (r, k) {
      var s = "";
      if (hiki !== "no") {
        s = "対象になる額 " + yen(r.a) + (r.a > 1000000 ? "（100万円を超える部分は20.42％）" : "（10.21％）") + " → 計算では " + yen(r.t) + "。";
        if (r.ny !== null) {
          var d = r.seikyu - r.ny;
          if (d === r.t) s += "請求額と入金額の差 " + yen(d) + " と一致します。";
          else if (d === 0) { s += "請求額どおり入金されているので、引かれていないようです。合計とメモでは0円にしています。"; r.t0 = true; }
          else s += "請求額と入金額の差は " + yen(d) + " で、計算と " + yen(Math.abs(d - r.t)) + " ずれています。支払通知書の「源泉徴収税額」の額を使います。";
        }
        totT += r.t0 ? 0 : r.t;
      } else {
        s = "請求額 " + yen(r.seikyu) + "（源泉徴収なし）";
      }
      totS += r.seikyu;
      box(r.name, hiki === "no" ? "引かれた税金 0円" : "計算上の源泉徴収税額 " + yen(r.t), s, false);
      if (!byName[r.name]) { byName[r.name] = { s: 0, t: 0 }; order.push(r.name); }
      byName[r.name].s += r.seikyu; byName[r.name].t += (hiki === "no" || r.t0 ? 0 : r.t);
    });
    if (hiki !== "no") box("1年分の合計（入れた分）", "源泉徴収税額 " + yen(totT), "申告書の第一表「源泉徴収税額」の欄には、給与など他の源泉徴収税額と合わせた合計を書きます。", false);

    memo.push("■第二表「所得の内訳」");
    order.forEach(function (n) {
      memo.push(n);
      memo.push("　支払金額（請求額）：" + yen(byName[n].s));
      memo.push("　源泉徴収税額：" + yen(byName[n].t));
    });
    memo.push("■第一表「源泉徴収税額」");
    memo.push("　上の合計 " + yen(totT) + "＋給与などの分");

    li("1年分の支払いを、会社ごと・1回ごとに書き出す（請求書・入金の記録・支払通知書）");
    if (hiki === "unk") li("支払通知書や入金明細で、「源泉徴収税額」の行があるかを確かめる。なければ会社の経理に聞く");
    li("支払調書（写し）が届いたら、書き出した額と合うかを見る。届かなくても、手元の記録から書き出せる");
    li("確定申告書の第二表「所得の内訳」に、会社ごとの支払金額と源泉徴収税額を書く");
    li("第一表の「源泉徴収税額」の欄に、給与などの分と合わせた合計を書く");
    li("経費を引いた所得の額や、事業所得か雑所得かは、作成コーナーの案内に沿って決める");

    if (hiki === "unk") ng.push("引かれているかがわからないときは、計算の額をそのまま書かず、支払通知書や会社への確認で額を決めます。");
    if (!bun) ng.push("消費税を分けていないときは、税込みの額に10.21％がかかります。分けて書けば、報酬の額だけにかけてよいことになっています。");
    ng.push("業務委託の報酬がすべて源泉徴収の対象ではありません。原稿料・講演料、弁護士・税理士などの報酬といった、決まった種類が対象です。");
    ng.push("申告書に書くのは、実際に引かれた額です。計算と合わないときは、支払通知書の額を使い、違いは会社に聞きます。");
    ng.push("1年分の税額より引かれた額が多ければ差が戻り、少なければ納めます。どちらになるかは、ほかの収入や控除と合わせて作成コーナーで確かめます。");
    $("memo").textContent = memo.join("\n"); $("ng").textContent = ng.join("\n");
    $("result").hidden = false;
    return true;
  }

  $("make").addEventListener("click", make);
  if (DEMO) {
    $("hiki").value = "yes"; $("zei").value = "bun";
    $("na1").value = "A社"; $("ho1").value = "300000"; $("sh1").value = "30000"; $("ny1").value = "299370";
    $("na2").value = "B社"; $("ho2").value = "1200000"; $("sh2").value = "120000"; $("ny2").value = "1177060";
    make();
    if (document.body.className === "mihon") {
      var rs = document.querySelectorAll(".row");
      for (var j = 0; j < rs.length; j++) if (!$("ho" + (j + 1)).value) rs[j].hidden = true;
    }
  }
})();
